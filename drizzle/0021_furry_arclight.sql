CREATE TABLE `parent_contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentName` varchar(200) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(50),
	`studentNames` text,
	`source` varchar(100) NOT NULL DEFAULT 'staff_import',
	`tags` varchar(500),
	`notes` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdBy` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parent_contacts_id` PRIMARY KEY(`id`),
	CONSTRAINT `parent_contacts_email_unique` UNIQUE(`email`)
);
