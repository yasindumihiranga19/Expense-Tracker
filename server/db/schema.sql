-- Expense Tracker schema
-- NUMERIC (not FLOAT) keeps money exact; CHECK constraints are the last line of defence.
CREATE TABLE IF NOT EXISTS expenses (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(100)  NOT NULL CHECK (char_length(trim(title)) > 0),
  amount      NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  category    VARCHAR(50)   NOT NULL,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- The list is always shown newest first.
CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses (created_at DESC);
