PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_course_ratings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`course_id` integer NOT NULL,
	`rating` integer NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "rating_range" CHECK("__new_course_ratings"."rating" between 1 and 5)
);
--> statement-breakpoint
INSERT INTO `__new_course_ratings`("id", "user_id", "course_id", "rating", "created_at", "updated_at") SELECT "id", "user_id", "course_id", "rating", "created_at", "updated_at" FROM `course_ratings`;--> statement-breakpoint
DROP TABLE `course_ratings`;--> statement-breakpoint
ALTER TABLE `__new_course_ratings` RENAME TO `course_ratings`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `course_ratings_user_course_unique` ON `course_ratings` (`user_id`,`course_id`);