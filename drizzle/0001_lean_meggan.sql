ALTER TABLE "courses" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "courses" ALTER COLUMN "total_required_hours" SET DATA TYPE numeric;--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "student_id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "course_id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "enrollments" ALTER COLUMN "start_date" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "person_id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "evaluator_id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "period_start" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "period_end" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "epr_records" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_epr_person" ON "epr_records" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "idx_epr_evaluator" ON "epr_records" USING btree ("evaluator_id");--> statement-breakpoint
CREATE INDEX "idx_epr_period" ON "epr_records" USING btree ("period_start","period_end");--> statement-breakpoint
ALTER TABLE "epr_records" ADD CONSTRAINT "chk_epr_overall_rating_range" CHECK ("epr_records"."overall_rating" BETWEEN 1 AND 5);--> statement-breakpoint
ALTER TABLE "epr_records" ADD CONSTRAINT "chk_epr_technical_rating_range" CHECK ("epr_records"."technical_skills_rating" BETWEEN 1 AND 5);--> statement-breakpoint
ALTER TABLE "epr_records" ADD CONSTRAINT "chk_epr_non_technical_rating_range" CHECK ("epr_records"."non_technical_skills_rating" BETWEEN 1 AND 5);--> statement-breakpoint
ALTER TABLE "epr_records" ADD CONSTRAINT "chk_epr_period_valid" CHECK ("epr_records"."period_end" >= "epr_records"."period_start");