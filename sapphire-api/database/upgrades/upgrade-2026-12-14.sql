-- Sapphire EMS — database upgrade for the 14 Dec 2026 release
-- (Work From Home / Half Day, early check-out, password reset codes)
--
-- Run ONCE in phpMyAdmin: select your live database → SQL tab → paste everything → Go.
-- If you see "Duplicate column name 'early_leave'", this upgrade was already applied — stop there.

ALTER TABLE `attendances`
  ADD `early_leave` TINYINT(1) NOT NULL DEFAULT '0' AFTER `late_minutes`,
  ADD `early_minutes` INT UNSIGNED NOT NULL DEFAULT '0' AFTER `early_leave`;

ALTER TABLE `leave_requests`
  ADD `annual_days_charged` DECIMAL(5,1) NOT NULL DEFAULT '0' AFTER `decision_note`,
  ADD `salary_days_charged` DECIMAL(5,1) NOT NULL DEFAULT '0' AFTER `annual_days_charged`;

CREATE TABLE `password_reset_codes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL,
  `code_hash` VARCHAR(191) NOT NULL,
  `attempts` TINYINT UNSIGNED NOT NULL DEFAULT '0',
  `expires_at` TIMESTAMP NOT NULL,
  `created_at` TIMESTAMP NULL,
  `updated_at` TIMESTAMP NULL,
  INDEX `password_reset_codes_email_index` (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE 'utf8mb4_unicode_ci';

INSERT INTO `leave_types` (`name`, `code`, `days_per_year`, `unit_label`, `is_paid`, `tag_label`, `notice_hours`, `carry_over_max`, `is_active`, `created_at`, `updated_at`, `description`)
SELECT 'Work From Home', 'wfh', 0, 'per day', 1, 'WFH', 0, 0, 1, NOW(), NOW(),
       'Approved by HR Manager. Every 2 Work From Home / Half Days (not necessarily consecutive) count as 1 Annual Leave day; with no annual leave left, 1 day salary is deducted.'
WHERE NOT EXISTS (SELECT 1 FROM `leave_types` WHERE `code` = 'wfh');

INSERT INTO `leave_types` (`name`, `code`, `days_per_year`, `unit_label`, `is_paid`, `tag_label`, `notice_hours`, `carry_over_max`, `is_active`, `created_at`, `updated_at`, `description`)
SELECT 'Half Day', 'half_day', 0, 'per half day', 1, 'Half', 0, 0, 1, NOW(), NOW(),
       'Approved by HR Manager. Every 2 Half Days / Work From Home days (not necessarily consecutive) count as 1 Annual Leave day; with no annual leave left, 1 day salary is deducted.'
WHERE NOT EXISTS (SELECT 1 FROM `leave_types` WHERE `code` = 'half_day');

UPDATE `leave_types`
SET `description` = '12 days per year. Approved by HR Manager. 48h advance notice required. Every 2 Work From Home / Half Days also use 1 annual day.'
WHERE `code` = 'annual';

-- Tell Laravel this migration has been applied.
INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_14_000001_wfh_halfday_early_leave_password_reset', COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`
WHERE NOT EXISTS (SELECT 1 FROM `migrations` WHERE `migration` = '2026_12_14_000001_wfh_halfday_early_leave_password_reset');
