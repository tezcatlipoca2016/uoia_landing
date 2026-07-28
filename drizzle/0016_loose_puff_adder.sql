CREATE TABLE `track_selections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentName` varchar(128) NOT NULL,
	`gradeLevel` varchar(64) NOT NULL,
	`parentName` varchar(128) NOT NULL,
	`contactEmail` varchar(320) NOT NULL,
	`whatsapp` varchar(64),
	`choice1` varchar(128) NOT NULL,
	`choice2` varchar(128) NOT NULL,
	`choice3` varchar(128) NOT NULL,
	`intensiveBlock` varchar(64) NOT NULL,
	`priorExperience` text,
	`deviceConfirmed` boolean NOT NULL DEFAULT false,
	`parentSignature` varchar(128) NOT NULL,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `track_selections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `staff_accounts` MODIFY COLUMN `staffRole` enum('admin','teacher','admissions') NOT NULL DEFAULT 'teacher';