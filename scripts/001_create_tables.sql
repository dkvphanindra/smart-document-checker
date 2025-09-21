-- Creating database schema for Smart Doc Checker
-- Documents table to store uploaded files
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  content_text TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  status VARCHAR(50) DEFAULT 'uploaded'
);

-- Analysis sessions to group document comparisons
CREATE TABLE IF NOT EXISTS analysis_sessions (
  id SERIAL PRIMARY KEY,
  session_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'active'
);

-- Link documents to analysis sessions
CREATE TABLE IF NOT EXISTS session_documents (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES analysis_sessions(id) ON DELETE CASCADE,
  document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(session_id, document_id)
);

-- Store detected conflicts and contradictions
CREATE TABLE IF NOT EXISTS conflicts (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES analysis_sessions(id) ON DELETE CASCADE,
  document1_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
  document2_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
  conflict_type VARCHAR(100) NOT NULL,
  severity VARCHAR(50) DEFAULT 'medium',
  description TEXT NOT NULL,
  document1_excerpt TEXT,
  document2_excerpt TEXT,
  suggested_resolution TEXT,
  status VARCHAR(50) DEFAULT 'open',
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports generated from analysis
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES analysis_sessions(id) ON DELETE CASCADE,
  report_type VARCHAR(100) NOT NULL,
  content JSONB NOT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  file_path TEXT
);

-- Usage tracking for billing
CREATE TABLE IF NOT EXISTS usage_logs (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES analysis_sessions(id),
  action_type VARCHAR(100) NOT NULL,
  details JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  billable BOOLEAN DEFAULT true
);

-- External document monitoring
CREATE TABLE IF NOT EXISTS external_monitors (
  id SERIAL PRIMARY KEY,
  session_id INTEGER REFERENCES analysis_sessions(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  last_checked TIMESTAMP,
  last_modified TIMESTAMP,
  content_hash VARCHAR(64),
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_conflicts_session ON conflicts(session_id);
CREATE INDEX IF NOT EXISTS idx_conflicts_status ON conflicts(status);
CREATE INDEX IF NOT EXISTS idx_usage_logs_timestamp ON usage_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_external_monitors_url ON external_monitors(url);
