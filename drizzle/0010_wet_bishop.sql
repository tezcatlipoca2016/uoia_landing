ALTER TABLE `applications` ADD `isReturning` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `applications` ADD `existingStudentId` varchar(32);--> statement-breakpoint
ALTER TABLE `applications` ADD `currentTuition` decimal(12,2);--> statement-breakpoint
ALTER TABLE `applications` ADD `tuitionCurrency` varchar(10);--> statement-breakpoint
ALTER TABLE `applications` ADD `enrollmentYear` int;--> statement-breakpoint
ALTER TABLE `applications` ADD `yearsEnrolled` int;--> statement-breakpoint
ALTER TABLE `applications` ADD `nextYearTuition` decimal(12,2);