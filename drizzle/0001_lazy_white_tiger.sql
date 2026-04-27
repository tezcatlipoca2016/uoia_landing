CREATE TABLE `activity_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`applicationId` int NOT NULL,
	`action` varchar(200) NOT NULL,
	`note` text,
	`performedBy` varchar(200),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` varchar(32) NOT NULL,
	`studentFirstName` varchar(100) NOT NULL,
	`studentLastName` varchar(100) NOT NULL,
	`studentAge` int,
	`parentName` varchar(200) NOT NULL,
	`parentEmail` varchar(320) NOT NULL,
	`parentPhone` varchar(50),
	`country` varchar(100),
	`programId` int,
	`academicInterest` varchar(100),
	`inquiryType` varchar(100),
	`message` text,
	`entryPoint` varchar(100) DEFAULT 'website',
	`referralName` varchar(200),
	`status` enum('prospective','under_review','interview_scheduled','scholarship_review','accepted','enrolled','declined','withdrawn') NOT NULL DEFAULT 'prospective',
	`scholarshipName` varchar(200),
	`scholarshipPercent` decimal(5,2),
	`scholarshipAmount` decimal(12,2),
	`familyInvestment` decimal(12,2),
	`startDate` varchar(50),
	`residentialPlacement` varchar(200),
	`studentId` varchar(32),
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`acceptedAt` timestamp,
	`enrolledAt` timestamp,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`),
	CONSTRAINT `applications_leadId_unique` UNIQUE(`leadId`)
);
--> statement-breakpoint
CREATE TABLE `programs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`location` varchar(100) NOT NULL,
	`description` text,
	`currency` varchar(10) NOT NULL,
	`baseTuition` decimal(12,2) NOT NULL,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `programs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scholarships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(200) NOT NULL,
	`description` text,
	`percentMin` decimal(5,2) NOT NULL,
	`percentMax` decimal(5,2) NOT NULL,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scholarships_id` PRIMARY KEY(`id`)
);
