-- Reconcile earlier development databases that used `status` with production,
-- which already uses `emailLogStatus`. The conditional statement is a no-op
-- when the production column is already present.
SET @email_log_status_migration = (
  SELECT IF(
    EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = DATABASE()
        AND table_name = 'email_logs'
        AND column_name = 'status'
    ),
    'ALTER TABLE `email_logs` RENAME COLUMN `status` TO `emailLogStatus`',
    'SELECT 1'
  )
);
PREPARE email_log_status_statement FROM @email_log_status_migration;
EXECUTE email_log_status_statement;
DEALLOCATE PREPARE email_log_status_statement;
