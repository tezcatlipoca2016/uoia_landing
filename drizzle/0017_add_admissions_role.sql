ALTER TABLE `staff_accounts` MODIFY COLUMN `staffRole` enum('admin','teacher','admissions') NOT NULL DEFAULT 'teacher';
