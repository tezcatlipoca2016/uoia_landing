ALTER TABLE `applications` ADD `isArchived` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `applications` ADD `archivedAt` timestamp;--> statement-breakpoint
ALTER TABLE `applications` ADD `isDeleted` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `applications` ADD `deletedAt` timestamp;