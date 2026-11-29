-- Feedback from any page (corrections, new topics, lesson updates, map data, site problems), reviewed in admin.html.
CREATE TABLE dbo.feedback (
  id INT IDENTITY(1,1) PRIMARY KEY,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  updated_at DATETIME2 NULL,
  user_id INT NULL REFERENCES dbo.users(id) ON DELETE SET NULL,
  kind NVARCHAR(20) NOT NULL,
  page NVARCHAR(300) NULL,
  module_id NVARCHAR(60) NULL,
  section NVARCHAR(200) NULL,
  message NVARCHAR(MAX) NOT NULL,
  source_url NVARCHAR(500) NULL,
  name NVARCHAR(80) NULL,
  contact_email NVARCHAR(320) NULL,
  lang CHAR(2) NOT NULL DEFAULT 'en',
  status NVARCHAR(20) NOT NULL DEFAULT 'new',
  admin_note NVARCHAR(1000) NULL
);
CREATE INDEX ix_feedback_status ON dbo.feedback(status, created_at);

-- Draft-bill comments are kept here first. An editor publishes each one to the public GitHub thread
-- (where the existing workflow handles labels, accepted edits and gold stars) or declines it.
CREATE TABLE dbo.bill_comments (
  id INT IDENTITY(1,1) PRIMARY KEY,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  user_id INT NULL REFERENCES dbo.users(id) ON DELETE SET NULL,
  para NVARCHAR(40) NOT NULL,
  token NVARCHAR(40) NOT NULL,
  title NVARCHAR(200) NOT NULL,
  body NVARCHAR(MAX) NOT NULL,
  author NVARCHAR(80) NOT NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'new',
  issue_number INT NULL,
  issue_url NVARCHAR(300) NULL,
  reviewed_at DATETIME2 NULL
);
CREATE INDEX ix_bill_comments_status ON dbo.bill_comments(status, created_at);
CREATE INDEX ix_bill_comments_token ON dbo.bill_comments(token);
