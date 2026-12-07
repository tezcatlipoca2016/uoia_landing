CREATE TABLE `upload_rate_buckets` (
	`bucket_key` varchar(64) NOT NULL,
	`window_start` bigint unsigned NOT NULL,
	`attempts` int unsigned NOT NULL DEFAULT 0,
	`reserved_bytes` bigint unsigned NOT NULL DEFAULT 0,
	`expires_at` bigint unsigned NOT NULL,
	CONSTRAINT `upload_rate_buckets_bucket_key_window_start_pk` PRIMARY KEY(`bucket_key`,`window_start`)
);
--> statement-breakpoint
CREATE INDEX `upload_rate_buckets_expiry` ON `upload_rate_buckets` (`expires_at`);