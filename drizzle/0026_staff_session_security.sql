-- Apply before deploying the staff-session verifier. No existing account, role,
-- password, Google identity, or activation state is changed. Old JWTs intentionally
-- require a fresh login because they are not bound to this revocation counter.
ALTER TABLE `staff_accounts` ADD COLUMN `sessionVersion` int NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE `admin_google_accounts` ADD COLUMN `sessionVersion` int NOT NULL DEFAULT 0;
