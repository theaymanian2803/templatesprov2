CREATE TABLE `setup_clients` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`user_id` text,
	`magic_token` text NOT NULL,
	`token_revoked_at` integer,
	`created_at` integer NOT NULL,
	`last_seen_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `setup_clients_email_unique` ON `setup_clients` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `setup_clients_magic_token_unique` ON `setup_clients` (`magic_token`);--> statement-breakpoint
CREATE TABLE `setup_credentials` (
	`id` text PRIMARY KEY NOT NULL,
	`job_id` text NOT NULL,
	`hosting_provider` text DEFAULT 'OTHER' NOT NULL,
	`access_method` text DEFAULT 'COLLABORATOR_INVITE' NOT NULL,
	`invite_email` text,
	`target_domain` text,
	`api_token_ciphertext` text,
	`brand_notes` text,
	`submitted_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`job_id`) REFERENCES `setup_jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `setup_credentials_job_id_unique` ON `setup_credentials` (`job_id`);--> statement-breakpoint
CREATE TABLE `setup_deliverables` (
	`id` text PRIMARY KEY NOT NULL,
	`job_id` text NOT NULL,
	`live_url` text NOT NULL,
	`admin_notes` text,
	`delivered_at` integer NOT NULL,
	FOREIGN KEY (`job_id`) REFERENCES `setup_jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `setup_deliverables_job_id_unique` ON `setup_deliverables` (`job_id`);--> statement-breakpoint
CREATE TABLE `setup_events` (
	`id` text PRIMARY KEY NOT NULL,
	`job_id` text NOT NULL,
	`type` text NOT NULL,
	`from_status` text,
	`to_status` text,
	`actor` text NOT NULL,
	`message` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`job_id`) REFERENCES `setup_jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `setup_events_job_idx` ON `setup_events` (`job_id`);--> statement-breakpoint
CREATE TABLE `setup_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`order_id` text,
	`entry_source` text NOT NULL,
	`template_id` text,
	`template_name` text,
	`status` text DEFAULT 'QUEUED' NOT NULL,
	`price_paid` real DEFAULT 0 NOT NULL,
	`queued_at` integer NOT NULL,
	`priority` integer DEFAULT 0 NOT NULL,
	`started_at` integer,
	`completed_at` integer,
	`internal_notes` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `setup_clients`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `setup_jobs_queue_idx` ON `setup_jobs` (`status`,`priority`,`queued_at`);--> statement-breakpoint
CREATE INDEX `setup_jobs_client_idx` ON `setup_jobs` (`client_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `setup_jobs_order_idx` ON `setup_jobs` (`order_id`);