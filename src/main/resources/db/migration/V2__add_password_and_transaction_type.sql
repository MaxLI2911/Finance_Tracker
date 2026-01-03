-- Users: add password
ALTER TABLE users
ADD COLUMN password TEXT;

UPDATE users
SET password = '';

ALTER TABLE users
ALTER COLUMN password SET NOT NULL;

-- Rename payments -> transactions
ALTER TABLE payments RENAME TO transactions;
ALTER INDEX idx_payments_user_id RENAME TO idx_transactions_user_id;

-- Add income/expense flag
ALTER TABLE transactions
ADD COLUMN is_income BOOLEAN NOT NULL;

-- Add description field to transactions
ALTER TABLE transactions
ADD COLUMN description TEXT;

-- Make tags per user instead of shared
-- That makes things simpler to manage
-- Advantages:
-- no reference counting when deleting tags
-- when user changes his tag only that one changes
-- Disadvatages:
-- no more multiple tags per payment
-- possible duplicate tags

-- Drop join table
DROP TABLE IF EXISTS payment_tags;

-- Add user_id to users
ALTER TABLE tags
ADD COLUMN user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE;

-- Add tag_id to transactions
ALTER TABLE transactions
ADD COLUMN tag_id BIGINT REFERENCES tags(id);

CREATE UNIQUE INDEX idx_tags_user_name
ON tags(user_id, name);

CREATE INDEX idx_transactions_user_date
ON transactions(user_id, date);