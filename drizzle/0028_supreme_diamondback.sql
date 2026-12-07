CREATE TABLE `identity_mfa_credentials` (
	`principalHash` varchar(64) NOT NULL,
	`secretCiphertext` text,
	`pendingCiphertext` text,
	`pendingExpiresAtMs` bigint,
	`enabledAtMs` bigint,
	`lastUsedStep` bigint NOT NULL DEFAULT -1,
	`recoveryHashes` text NOT NULL,
	CONSTRAINT `identity_mfa_credentials_principalHash` PRIMARY KEY(`principalHash`)
);
