-- Sapphire EMS — upgrade for the 18 Dec 2026 release (self-registration + per-employee leave adjustments).
-- Run once in phpMyAdmin on the live database (SQL tab), after the 14 Dec upgrade.
-- Locally, update-database.bat does the same thing.

CREATE TABLE `registration_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password` varchar(191) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `cnic` varchar(30) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('male','female','other') DEFAULT NULL,
  `address` varchar(191) DEFAULT NULL,
  `department_id` bigint unsigned DEFAULT NULL,
  `designation` varchar(191) DEFAULT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `rejection_reason` varchar(500) DEFAULT NULL,
  `reviewed_by` bigint unsigned DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `registration_requests_email_index` (`email`),
  KEY `registration_requests_status_index` (`status`),
  KEY `registration_requests_department_id_foreign` (`department_id`),
  KEY `registration_requests_reviewed_by_foreign` (`reviewed_by`),
  KEY `registration_requests_user_id_foreign` (`user_id`),
  CONSTRAINT `registration_requests_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `registration_requests_reviewed_by_foreign` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `registration_requests_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_18_000001_create_registration_requests_table', COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`;

CREATE TABLE `leave_adjustments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `leave_type_id` bigint unsigned NOT NULL,
  `kind` enum('allowance','adjust') NOT NULL,
  `year` smallint unsigned NOT NULL,
  `days` decimal(5,1) DEFAULT NULL,
  `reason` varchar(500) NOT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `leave_adjustments_leave_type_id_foreign` (`leave_type_id`),
  KEY `leave_adjustments_created_by_foreign` (`created_by`),
  KEY `leave_adjustments_user_id_leave_type_id_year_index` (`user_id`,`leave_type_id`,`year`),
  CONSTRAINT `leave_adjustments_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `leave_adjustments_leave_type_id_foreign` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE CASCADE,
  CONSTRAINT `leave_adjustments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `migrations` (`migration`, `batch`)
SELECT '2026_12_18_000002_create_leave_adjustments_table', COALESCE(MAX(`batch`), 0) + 1 FROM `migrations`;
