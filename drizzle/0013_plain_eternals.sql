CREATE TABLE `admin_google_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`name` varchar(200),
	`googleId` varchar(128),
	`googleAdminRole` enum('admin','teacher') NOT NULL DEFAULT 'teacher',
	`isActive` boolean NOT NULL DEFAULT true,
	`addedBy` varchar(200),
	`lastLoginAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_google_accounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_google_accounts_email_unique` UNIQUE(`email`),
	CONSTRAINT `admin_google_accounts_googleId_unique` UNIQUE(`googleId`)
);
