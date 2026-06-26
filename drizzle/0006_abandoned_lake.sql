CREATE TABLE `visit_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentName` varchar(200) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(50),
	`studentName` varchar(200),
	`studentAge` varchar(10),
	`preferredDate` varchar(20) NOT NULL,
	`preferredTime` varchar(20),
	`visitType` varchar(50) DEFAULT 'campus_tour',
	`questions` text,
	`leadId` varchar(30),
	`status` varchar(50) DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `visit_requests_id` PRIMARY KEY(`id`)
);
