CREATE TABLE `journal_reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`journalId` int NOT NULL,
	`adminId` int NOT NULL,
	`decision` enum('approved','held','rejected') NOT NULL,
	`internalNotes` text,
	`forwardedToParent` boolean NOT NULL DEFAULT false,
	`forwardedAt` timestamp,
	`parentEmail` varchar(320),
	`reviewedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `journal_reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `journals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`weekNumber` int NOT NULL,
	`schoolYear` varchar(20) DEFAULT '2026-2027',
	`sportsAndPractice` text,
	`academics` text,
	`homeDormLife` text,
	`communityAndSocial` text,
	`overallReflection` text,
	`status` enum('pending','approved','held','forwarded_to_parent','rejected') NOT NULL DEFAULT 'pending',
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `journals_id` PRIMARY KEY(`id`)
);
