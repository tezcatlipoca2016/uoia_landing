CREATE TABLE `school_email_replies` (
	`requestId` varchar(36) NOT NULL,
	`receivedEmailId` varchar(36) NOT NULL,
	`fingerprint` varchar(64) NOT NULL,
	`state` enum('pending','accepted','failed') NOT NULL DEFAULT 'pending',
	`providerMessageId` varchar(128),
	`subject` varchar(256) NOT NULL,
	`body` mediumtext NOT NULL,
	`recipient` varchar(320) NOT NULL,
	`mailbox` varchar(320) NOT NULL,
	`actor` varchar(128) NOT NULL,
	`createdAtMs` bigint NOT NULL,
	`updatedAtMs` bigint NOT NULL,
	`error` text,
	`outboundPayload` mediumtext NOT NULL,
	CONSTRAINT `school_email_replies_requestId` PRIMARY KEY(`requestId`)
);
--> statement-breakpoint
CREATE INDEX `school_email_replies_received_idx` ON `school_email_replies` (`receivedEmailId`,`createdAtMs`);