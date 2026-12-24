-- Sapphire EMS — upgrade for the 18 Dec 2026 notifications release (email settings + event emails).
-- Run once in phpMyAdmin on the live database (SQL tab), AFTER upgrade-2026-12-18.sql.
-- Locally, update-database.bat does the same thing.

ALTER TABLE `users` ADD COLUMN `email_prefs` json DEFAULT NULL AFTER `avatar_path`;
ALTER TABLE `events` ADD COLUMN `send_email` tinyint(1) NOT NULL DEFAULT 0 AFTER `notify`;

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_18_000003_notification_settings', COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`;
