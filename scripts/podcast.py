#!/usr/bin/env python3
"""Build podcast RSS feeds from the narrated Learn lessons.

    python3 scripts/podcast.py            # writes website/podcast/<lang>-<voice>.xml for every language and voice
Run after scripts/narrate.py. Feeds point at the GitHub Pages copy of the audio.
"""
import email.utils, html, json, re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'website'
SITE = 'https://prodataman.github.io/CAREN-Act/website/'
TEXT = {
    'en': {'title': 'How We Got Here: Lessons on Systemic Racism', 'author': 'Federal CAREN Act campaign',
           'desc': 'Short, sourced lessons on how systemic racism was built in America, from the first slave laws to the weaponized 911 call, and what has worked to undo it. Every claim is labeled documented, debated, or belief or myth. Narrated by computer voices; full text, sources and quizzes at the link for each episode.',
           'voice': {'female': 'female voice', 'male': 'male voice'}},
    'es': {'title': 'Cómo llegamos aquí: lecciones sobre el racismo sistémico', 'author': 'Campaña por la Ley CAREN federal',
           'desc': 'Lecciones breves y con fuentes sobre cómo se construyó el racismo sistémico en Estados Unidos y qué ha funcionado para deshacerlo. Cada afirmación está etiquetada como documentada, debatida o creencia o mito. Narradas con voces de computadora; texto completo, fuentes y cuestionarios en el enlace de cada episodio.',
           'voice': {'female': 'voz femenina', 'male': 'voz masculina'}},
}


def esc(s):
    return html.escape(s, quote=True)


def main():
    cat = json.loads((ROOT / 'data' / 'learn.json').read_text(encoding='utf-8'))
    out = ROOT / 'podcast'
    out.mkdir(exist_ok=True)
    feeds = []
    for lang in ('en', 'es'):
        idx_p = ROOT / 'audio' / lang / 'index.json'
        if not idx_p.exists():
            continue
        idx = json.loads(idx_p.read_text(encoding='utf-8'))
        o = json.loads((ROOT / 'data' / 'learn.es.json').read_text(encoding='utf-8')) if lang == 'es' else {'modules': {}}
        t = TEXT[lang]
        for voice in idx['voices']:
            items = []
            base = datetime(2026, 11, 1, 12, tzinfo=timezone.utc)  # stable dates keep episodes in lesson order
            for n, m in enumerate(cat['modules']):
                if voice not in idx['modules'].get(m['id'], []):
                    continue
                meta = json.loads((ROOT / 'audio' / lang / ('%s.%s.json' % (m['id'], voice))).read_text(encoding='utf-8'))
                if not meta.get('audio'):
                    continue  # not uploaded yet: run scripts/sync_audio.py
                tr = o['modules'].get(m['id'], {})
                title, short = tr.get('title', m['title']), tr.get('short', m['short'])
                link = SITE + 'module.html?m=%s&lang=%s' % (m['id'], lang)
                d = int(meta['duration'])
                items.append(
                    '<item><title>%s</title><description>%s</description><link>%s</link><guid isPermaLink="false">caren-%s-%s-%s</guid>'
                    '<pubDate>%s</pubDate><enclosure url="%s" length="%d" type="audio/mpeg"/><itunes:duration>%d:%02d</itunes:duration>'
                    '<itunes:episode>%d</itunes:episode><itunes:explicit>false</itunes:explicit></item>' % (
                        esc('%d. %s' % (m['num'], title)), esc(short + ' ' + link), esc(link), lang, voice, m['id'],
                        email.utils.format_datetime(datetime.fromtimestamp(base.timestamp() + m['num'] * 3600, timezone.utc)),
                        esc(meta['audio']), meta.get('bytes') or 0, d // 60, d % 60, m['num']))
            if not items:
                continue
            name = '%s-%s.xml' % (lang, voice)
            feed_title = '%s (%s)' % (t['title'], t['voice'][voice])
            xml = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
                   '<title>%s</title><link>%s</link><language>%s</language><description>%s</description>'
                   '<atom:link href="%s" rel="self" type="application/rss+xml"/><itunes:author>%s</itunes:author><itunes:summary>%s</itunes:summary>'
                   '<itunes:image href="%s"/><image><url>%s</url><title>%s</title><link>%s</link></image>'
                   '<itunes:category text="History"/><itunes:category text="Education"/><itunes:explicit>false</itunes:explicit><itunes:type>serial</itunes:type>'
                   '%s</channel></rss>\n') % (
                esc(feed_title), esc(SITE + 'learn.html'), lang, esc(t['desc']), esc(SITE + 'podcast/' + name), esc(t['author']), esc(t['desc']),
                esc(SITE + 'podcast/cover.png'), esc(SITE + 'podcast/cover.png'), esc(feed_title), esc(SITE + 'learn.html'), ''.join(items))
            (out / name).write_text(xml, encoding='utf-8')
            feeds.append({'lang': lang, 'voice': voice, 'file': 'podcast/' + name, 'title': feed_title, 'episodes': len(items)})
            print(name, len(items), 'episodes')
    # Introductions feed: a one-minute spoken intro to every page, learning path and lesson (scripts/intros.py).
    ip = ROOT / 'audio' / 'en' / 'intros.json'
    if ip.exists():
        it = json.loads(ip.read_text(encoding='utf-8'))
        order = {'page': 0, 'path': 1, 'lesson': 2}
        keys = sorted(it['items'], key=lambda k: (order.get(it['items'][k]['kind'], 9), list(it['items']).index(k)))
        desc = 'One-minute introductions to every part of the Federal CAREN Act site: the map, the draft bill, the tools, each learning path and each lesson. Start here, then follow the links to the full lessons.'
        for voice, vl in (('female', 'female voice'), ('male', 'male voice')):
            items = []
            base = datetime(2026, 12, 1, 12, tzinfo=timezone.utc)
            for n, k in enumerate(keys, 1):
                x = it['items'][k]
                if not x.get(voice):
                    continue
                link = SITE + x['href']; d = int(x['duration'][voice])
                items.append('<item><title>%s</title><description>%s</description><link>%s</link><guid isPermaLink="false">caren-intro-%s-%s-%s</guid>'
                             '<pubDate>%s</pubDate><enclosure url="%s" length="%d" type="audio/mpeg"/><itunes:duration>%d:%02d</itunes:duration>'
                             '<itunes:episode>%d</itunes:episode><itunes:explicit>false</itunes:explicit></item>' % (
                                 esc('Intro: ' + x['title']), esc(x['text'] + ' ' + link), esc(link), voice, k.replace(':', '-'), x['sha'],
                                 email.utils.format_datetime(datetime.fromtimestamp(base.timestamp() + n * 3600, timezone.utc)),
                                 esc(x[voice]), x['bytes'][voice], d // 60, d % 60, n))
            if not items:
                continue
            name = 'en-intros-%s.xml' % voice
            title = 'Federal CAREN Act: Start Here (%s)' % vl
            xml = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
                   '<title>%s</title><link>%s</link><language>en</language><description>%s</description>'
                   '<atom:link href="%s" rel="self" type="application/rss+xml"/><itunes:author>%s</itunes:author><itunes:summary>%s</itunes:summary>'
                   '<itunes:image href="%s"/><image><url>%s</url><title>%s</title><link>%s</link></image>'
                   '<itunes:category text="History"/><itunes:category text="Education"/><itunes:explicit>false</itunes:explicit><itunes:type>serial</itunes:type>'
                   '%s</channel></rss>\n') % (esc(title), esc(SITE), esc(desc), esc(SITE + 'podcast/' + name), esc(TEXT['en']['author']), esc(desc),
                                              esc(SITE + 'podcast/cover.png'), esc(SITE + 'podcast/cover.png'), esc(title), esc(SITE), ''.join(items))
            (out / name).write_text(xml, encoding='utf-8')
            feeds.append({'lang': 'en', 'voice': voice, 'file': 'podcast/' + name, 'title': title, 'episodes': len(items), 'kind': 'intros'})
            print(name, len(items), 'episodes')
    (out / 'feeds.json').write_text(json.dumps(feeds, ensure_ascii=False, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
