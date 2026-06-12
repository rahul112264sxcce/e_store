-- Migration: Add is_deleted and deleted_at to categories
-- Upgrade: add columns
ALTER TABLE categories ADD COLUMN is_deleted BOOLEAN DEFAULT FALSE;
ALTER TABLE categories ADD COLUMN deleted_at TIMESTAMP NULL;

-- Downgrade: drop columns (use with caution)
-- ALTER TABLE categories DROP COLUMN deleted_at;
-- ALTER TABLE categories DROP COLUMN is_deleted;
