CREATE TABLE `staff_applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`appId` varchar(32) NOT NULL,
	`fullName` varchar(200) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(50),
	`positionInterest` varchar(200) NOT NULL,
	`cvKey` varchar(500),
	`cvUrl` varchar(1000),
	`coverLetter` text,
	`staffAppStatus` enum('new','reviewing','interview','hired','declined') NOT NULL DEFAULT 'new',
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `staff_applications_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_applications_appId_unique` UNIQUE(`appId`)
);
