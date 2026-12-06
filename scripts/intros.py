#!/usr/bin/env python3
"""Spoken introductions (about a minute each) to every lesson, every learning path and every main page.

    .venv/bin/python scripts/intros.py --voice female=.voices/en_US-kristin-medium.onnx --voice male=.voices/en_US-john-medium.onnx
    .venv/bin/python scripts/intros.py ... --dry-run      # list what would be recorded
    .venv/bin/python scripts/intros.py ... --force        # re-record everything

Scripts: lessons and paths are written from website/data/learn.json (title, intro, section headings, quest);
pages come from website/data/intros_pages.json. Only intros whose text changed (or that are missing a voice)
are recorded. Audio is made with Piper (offline, like scripts/narrate.py), uploaded to Azure Blob Storage as
en/intro/<key>.<voice>.<hash>.mp3, and listed with its transcript in website/audio/en/intros.json, which the
site (Listen buttons, the welcome flash card) and scripts/podcast.py (the introductions feed) read.
CI (scripts/ci/check_data.py) fails when an intro is missing or its text no longer matches.
"""
import argparse, hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'website'
OUT = WEB / 'audio' / 'en' / 'intros.json'
LOCAL = WEB / 'audio' / 'en' / 'intro'


def plain(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s)).strip()


def join(items):
    # semicolons: headings often contain commas, and the voice pauses longer at a semicolon
    items = [i.rstrip('.') for i in items]
    return items[0] if len(items) == 1 else '; '.join(items[:-1]) + '; and ' + items[-1]


def scripts():
    """Every intro: key -> {kind, title, href, text}. Pure function of the data files (CI imports it)."""
    cat = json.loads((WEB / 'data' / 'learn.json').read_text(encoding='utf-8'))
    pages = json.loads((WEB / 'data' / 'intros_pages.json').read_text(encoding='utf-8'))
    quests = {q['id']: q for q in cat.get('quests', [])}
    mods = {m['id']: m for m in cat['modules']}
    out = {}
    for p in pages['pages']:
        out['page:' + p['page']] = {'kind': 'page', 'title': p['title'], 'href': p['page'], 'text': p['text'].strip()}
    for m in cat['modules']:
        if m.get('status') == 'outline':
            continue
        heads = [plain(s['h']) for s in m['sections']]
        q = quests.get(m.get('quest'))
        text = 'Lesson %d. %s. %s In this lesson: %s. It takes about %d minutes to read, and it ends with a short quiz%s. You can read it or hear the whole lesson on its page, and every claim is labeled documented, debated, or belief or myth.' % (
            m['num'], m['title'], plain(m.get('intro') or m.get('short', '')), join(heads), m.get('minutes', 8),
            (' and something you can do: ' + q['title'].rstrip('.?!')) if q else '')
        out['lesson:' + m['id']] = {'kind': 'lesson', 'title': '%d. %s' % (m['num'], m['title']), 'href': 'module.html?m=' + m['id'], 'text': text}
    for p in cat.get('paths', []):
        titles = [mods[x]['title'].split(':')[0] for x in p['modules'] if x in mods]
        text = 'Learning path: %s. %s It has %d lessons: %s. Start with the first one; the site keeps track of the lessons you finish.' % (
            p['title'], p.get('desc', '').strip(), len(titles), join(titles))
        out['path:' + p['id']] = {'kind': 'path', 'title': 'Path: ' + p['title'], 'href': 'learn.html#path-' + p['id'], 'text': text}
    for v in out.values():
        v['sha'] = hashlib.sha256(v['text'].encode('utf-8')).hexdigest()[:12]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', action='append', required=True, help='name=path/to/voice.onnx')
    ap.add_argument('--label', action='append', default=[])
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--kbps', type=int, default=48)
    a = ap.parse_args()
    want = scripts()
    cur = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {'voices': {}, 'items': {}}
    voices = dict(v.split('=', 1) for v in a.voice)
    labels = dict(x.split('=', 1) for x in a.label)
    todo = [(k, v) for k in want for v in voices
            if a.force or k not in cur['items'] or cur['items'][k].get('sha') != want[k]['sha'] or not cur['items'][k].get(v)]
    print(len(want), 'intros,', len(todo), 'recordings to make')
    if a.dry_run:
        for k, v in todo: print('  ', k, v)
        return
    sys.path.insert(0, str(ROOT / 'scripts'))
    import narrate, sync_audio, lameenc
    from piper import PiperVoice, SynthesisConfig
    from azure.storage.blob import ContentSettings
    cont = sync_audio.client() if todo else None
    LOCAL.mkdir(parents=True, exist_ok=True)
    items = {k: dict(cur['items'].get(k, {})) for k in want}  # drops intros that no longer exist
    for k in want:
        if items[k].get('sha') != want[k]['sha']:
            items[k] = {}
        items[k].update({x: want[k][x] for x in ('kind', 'title', 'href', 'text', 'sha')})
        items[k].setdefault('duration', {}); items[k].setdefault('bytes', {})
    loaded = {}
    for k, vname in todo:
        if vname not in loaded:
            loaded[vname] = PiperVoice.load(voices[vname])
            cur['voices'][vname] = {'label': labels.get(vname, cur['voices'].get(vname, {}).get('label', vname)), 'model': Path(voices[vname]).stem}
        voice = loaded[vname]; rate = voice.config.sample_rate
        cfg = SynthesisConfig(length_scale=1.05)
        pcm = bytearray(); t = 0.0
        for s in narrate.sentences(want[k]['text']):
            audio = b''.join(c.audio_int16_bytes for c in voice.synthesize(narrate.say(s), syn_config=cfg))
            pcm += audio + b'\x00\x00' * int(rate * 0.35); t += len(audio) / 2 / rate + 0.35
        enc = lameenc.Encoder(); enc.set_bit_rate(a.kbps); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
        mp3 = bytes(enc.encode(bytes(pcm)) + enc.flush())
        slug = k.replace(':', '-').replace('.html', '')
        (LOCAL / ('%s.%s.mp3' % (slug, vname))).write_bytes(mp3)
        name = 'en/intro/%s.%s.%s.mp3' % (slug, vname, hashlib.sha256(mp3).hexdigest()[:10])
        cont.upload_blob(name, mp3, overwrite=True, content_settings=ContentSettings(content_type='audio/mpeg', cache_control='public, max-age=31536000, immutable'))
        items[k][vname] = sync_audio.BASE + name
        items[k]['duration'][vname] = round(t, 1); items[k]['bytes'][vname] = len(mp3)
        print('%s / %s: %.0f s, %d KB' % (k, vname, t, len(mp3) // 1024))
        save(cur, items)  # after every recording, so an interrupted run keeps what it uploaded
    save(cur, items)


def save(cur, items):
    cur['items'] = items
    cur['note'] = 'Generated by scripts/intros.py (Piper TTS, offline). Audio in Azure Blob Storage; text is the transcript.'
    OUT.write_text(json.dumps(cur, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
