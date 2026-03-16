import { pgTable, text, integer, numeric, timestamp, pgEnum, uuid, date, index, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const userRoleEnum = pgEnum('user_role', ['student', 'instructor', 'admin']);
export const enrollmentStatusEnum = pgEnum('enrollment_status', ['active', 'completed', 'dropped']);
export const eprRoleTypeEnum = pgEnum('epr_role_type', ['student', 'instructor']);
export const eprStatusEnum = pgEnum('epr_status', ['draft', 'submitted', 'archived']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  role: userRoleEnum('role').notNull(),
  createdAt: timestamp('created_at', { withTimezone: false }).notNull().default(sql`now()`),
  updatedAt: timestamp('updated_at', { withTimezone: false }).notNull().default(sql`now()`),
});

export const courses = pgTable('courses', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  licenseType: text('license_type').notNull(),
  totalRequiredHours: numeric('total_required_hours').notNull(),
});

export const enrollments = pgTable('enrollments', {
  id: uuid('id').primaryKey(),
  studentId: uuid('student_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'restrict' }),
  startDate: date('start_date').notNull(),
  status: enrollmentStatusEnum('status').notNull(),
});

export const eprRecords = pgTable(
  'epr_records',
  {
    id: uuid('id').primaryKey(),
    personId: uuid('person_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    evaluatorId: uuid('evaluator_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  roleType: eprRoleTypeEnum('role_type').notNull(),
    periodStart: date('period_start').notNull(),
    periodEnd: date('period_end').notNull(),
    overallRating: integer('overall_rating').notNull(),
    technicalSkillsRating: integer('technical_skills_rating').notNull(),
    nonTechnicalSkillsRating: integer('non_technical_skills_rating').notNull(),
    remarks: text('remarks').notNull(),
  status: eprStatusEnum('status').notNull(),
    createdAt: timestamp('created_at', { withTimezone: false }).notNull().default(sql`now()`),
    updatedAt: timestamp('updated_at', { withTimezone: false }).notNull().default(sql`now()`),
  },
  (t) => ({
    // Indexes (assignment requirement)
    idxEprPerson: index('idx_epr_person').on(t.personId),
    idxEprEvaluator: index('idx_epr_evaluator').on(t.evaluatorId),
    idxEprPeriod: index('idx_epr_period').on(t.periodStart, t.periodEnd),

    // Check constraints (assignment requirement)
    chkEprOverallRatingRange: check('chk_epr_overall_rating_range', sql`${t.overallRating} BETWEEN 1 AND 5`),
    chkEprTechnicalRatingRange: check('chk_epr_technical_rating_range', sql`${t.technicalSkillsRating} BETWEEN 1 AND 5`),
    chkEprNonTechnicalRatingRange: check('chk_epr_non_technical_rating_range', sql`${t.nonTechnicalSkillsRating} BETWEEN 1 AND 5`),
    chkEprPeriodValid: check('chk_epr_period_valid', sql`${t.periodEnd} >= ${t.periodStart}`),
  })
);
