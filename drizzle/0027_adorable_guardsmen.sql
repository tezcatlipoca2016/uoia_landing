CREATE TABLE `identity_oauth_states` (
	`stateHash` varchar(64) NOT NULL,
	`browserHash` varchar(64) NOT NULL,
	`purpose` varchar(32) NOT NULL,
	`expiresAtMs` bigint NOT NULL,
	`consumedAtMs` bigint,
	CONSTRAINT `identity_oauth_states_stateHash` PRIMARY KEY(`stateHash`)
);
--> statement-breakpoint
CREATE TABLE `identity_sessions` (
	`tokenHash` varchar(64) NOT NULL,
	`purpose` varchar(32) NOT NULL,
	`principalHash` varchar(64) NOT NULL,
	`bindingHash` varchar(64) NOT NULL,
	`createdAtMs` bigint NOT NULL,
	`expiresAtMs` bigint NOT NULL,
	`lastSeenAtMs` bigint NOT NULL,
	`revokedAtMs` bigint,
	CONSTRAINT `identity_sessions_tokenHash` PRIMARY KEY(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `identity_throttles` (
	`keyHash` varchar(64) NOT NULL,
	`attempts` int NOT NULL DEFAULT 0,
	`windowEndsAtMs` bigint NOT NULL,
	`blockedUntilMs` bigint NOT NULL DEFAULT 0,
	CONSTRAINT `identity_throttles_keyHash` PRIMARY KEY(`keyHash`)
);
--> statement-breakpoint
CREATE INDEX `identity_oauth_expiry_idx` ON `identity_oauth_states` (`expiresAtMs`);--> statement-breakpoint
CREATE INDEX `identity_session_expiry_idx` ON `identity_sessions` (`expiresAtMs`);--> statement-breakpoint
CREATE INDEX `identity_throttle_expiry_idx` ON `identity_throttles` (`windowEndsAtMs`);