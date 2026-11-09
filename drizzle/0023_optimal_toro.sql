CREATE TABLE `enrollment_access_challenges` (
	`id` varchar(36) NOT NULL,
	`applicationId` int NOT NULL,
	`codeHash` varchar(64) NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`createdAtMs` bigint NOT NULL,
	`expiresAtMs` bigint NOT NULL,
	`consumedAtMs` bigint,
	CONSTRAINT `enrollment_access_challenges_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `enrollment_documents` (
	`id` varchar(36) NOT NULL,
	`packetId` varchar(36) NOT NULL,
	`requirementId` varchar(60) NOT NULL,
	`storageKey` varchar(500) NOT NULL,
	`fileName` varchar(140) NOT NULL,
	`mimeType` varchar(60) NOT NULL,
	`sizeBytes` int NOT NULL,
	`contentHash` varchar(64) NOT NULL,
	`uploadedAtMs` bigint NOT NULL,
	CONSTRAINT `enrollment_documents_id` PRIMARY KEY(`id`),
	CONSTRAINT `enrollment_document_requirement_idx` UNIQUE(`packetId`,`requirementId`)
);
--> statement-breakpoint
CREATE TABLE `enrollment_packets` (
	`id` varchar(36) NOT NULL,
	`applicationId` int NOT NULL,
	`schoolLevel` varchar(32),
	`profile` text,
	`status` enum('draft','submitted','changes_requested','verified') NOT NULL DEFAULT 'draft',
	`revision` int NOT NULL DEFAULT 0,
	`createdAtMs` bigint NOT NULL,
	`updatedAtMs` bigint NOT NULL,
	`submittedAtMs` bigint,
	`reviewedAtMs` bigint,
	`reviewedBy` varchar(200),
	`reviewNote` text,
	CONSTRAINT `enrollment_packets_id` PRIMARY KEY(`id`),
	CONSTRAINT `enrollment_packets_applicationId_unique` UNIQUE(`applicationId`)
);
--> statement-breakpoint
CREATE INDEX `enrollment_access_application_idx` ON `enrollment_access_challenges` (`applicationId`,`createdAtMs`);--> statement-breakpoint
CREATE INDEX `enrollment_packet_status_idx` ON `enrollment_packets` (`status`);