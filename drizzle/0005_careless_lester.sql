ALTER TABLE `applications` ADD `scholarshipRequest` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `applications` ADD `monthlyBudget` varchar(100);--> statement-breakpoint
ALTER TABLE `applications` ADD `scholarshipEssay` text;--> statement-breakpoint
ALTER TABLE `applications` ADD `gradesDescription` varchar(500);--> statement-breakpoint
ALTER TABLE `applications` ADD `extracurriculars` text;