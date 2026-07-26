CREATE TABLE `email_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`toEmail` varchar(320) NOT NULL,
	`toName` varchar(128),
	`cc` text,
	`bcc` text,
	`subject` varchar(256) NOT NULL,
	`body` text NOT NULL,
	`templateId` int,
	`templateName` varchar(128),
	`applicationId` int,
	`staffAppId` int,
	`sentBy` varchar(128) NOT NULL,
	`status` enum('sent','failed') NOT NULL DEFAULT 'sent',
	`errorMessage` text,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `email_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `email_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(128) NOT NULL,
	`subject` varchar(256) NOT NULL,
	`body` text NOT NULL,
	`category` enum('admissions','staff','general') NOT NULL DEFAULT 'general',
	`createdBy` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `email_templates_id` PRIMARY KEY(`id`)
);
