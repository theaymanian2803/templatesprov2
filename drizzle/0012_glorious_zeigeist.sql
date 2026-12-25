ALTER TABLE `downloads` ADD `kind` text DEFAULT 'package' NOT NULL;--> statement-breakpoint
ALTER TABLE `template_downloads` ADD `package_file_url` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `templates` ADD `source_price` real DEFAULT 49 NOT NULL;