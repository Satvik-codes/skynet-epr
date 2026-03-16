import * as dotenv from "dotenv";
dotenv.config();
import { db } from './index';
import { users, courses, enrollments, eprRecords } from './schema';
import { v4 as uuidv4 } from 'uuid';
import { subMonths } from 'date-fns';

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await db.delete(eprRecords);
  await db.delete(enrollments);
  await db.delete(courses);
  await db.delete(users);

  // Create Admins
  const adminId = uuidv4();
  await db.insert(users).values({
    id: adminId,
    name: 'Admin User',
    email: 'admin@skynet.com',
    role: 'admin',
  });

  // Create Instructors
  const inst1Id = uuidv4();
  const inst2Id = uuidv4();
  await db.insert(users).values([
    { id: inst1Id, name: 'Captain Maverick', email: 'maverick@skynet.com', role: 'instructor' },
    { id: inst2Id, name: 'Captain Viper', email: 'viper@skynet.com', role: 'instructor' },
  ]);

  // Create Students
  const students = [
    { id: uuidv4(), name: 'Rooster Bradshaw', email: 'rooster@skynet.com', role: 'student' as const },
    { id: uuidv4(), name: 'Hangman Seresin', email: 'hangman@skynet.com', role: 'student' as const },
    { id: uuidv4(), name: 'Phoenix Trace', email: 'phoenix@skynet.com', role: 'student' as const },
    { id: uuidv4(), name: 'Bob Floyd', email: 'bob@skynet.com', role: 'student' as const },
    { id: uuidv4(), name: 'Payback Fitch', email: 'payback@skynet.com', role: 'student' as const },
    { id: uuidv4(), name: 'Fanboy Garcia', email: 'fanboy@skynet.com', role: 'student' as const },
  ];
  await db.insert(users).values(students);

  // Create Courses
  const cplId = uuidv4();
  const pplId = uuidv4();
  await db.insert(courses).values([
  { id: cplId, name: 'CPL Integrated', licenseType: 'CPL', totalRequiredHours: '200' },
  { id: pplId, name: 'Private Pilot License', licenseType: 'PPL', totalRequiredHours: '45' },
  ]);

  // Create Enrollments
  const enrollmentsData = students.map((s, i) => ({
    id: uuidv4(),
    studentId: s.id,
    courseId: i % 2 === 0 ? cplId : pplId,
  startDate: subMonths(new Date(), i + 1).toISOString().slice(0, 10),
    status: 'active' as const,
  }));
  await db.insert(enrollments).values(enrollmentsData);

  // Create EPR Records
  const eprData = [];
  
  // Student EPRs
  for (let i = 0; i < 3; i++) {
    eprData.push({
      id: uuidv4(),
      personId: students[0].id,
      evaluatorId: inst1Id,
      roleType: 'student' as const,
  periodStart: subMonths(new Date(), i + 2).toISOString().slice(0, 10),
  periodEnd: subMonths(new Date(), i + 1).toISOString().slice(0, 10),
      overallRating: 4,
      technicalSkillsRating: 4,
      nonTechnicalSkillsRating: 5,
      remarks: 'Good progress, needs to work on crosswind landings.',
      status: 'submitted' as const,
    });
  }

  eprData.push({
    id: uuidv4(),
    personId: students[1].id,
    evaluatorId: inst2Id,
    roleType: 'student' as const,
  periodStart: subMonths(new Date(), 1).toISOString().slice(0, 10),
  periodEnd: new Date().toISOString().slice(0, 10),
    overallRating: 3,
    technicalSkillsRating: 3,
    nonTechnicalSkillsRating: 4,
    remarks: 'Average performance. Needs more focus during pre-flight checks.',
    status: 'submitted' as const,
  });

  // Instructor EPR
  eprData.push({
    id: uuidv4(),
    personId: inst1Id,
    evaluatorId: adminId,
    roleType: 'instructor' as const,
  periodStart: subMonths(new Date(), 6).toISOString().slice(0, 10),
  periodEnd: new Date().toISOString().slice(0, 10),
    overallRating: 5,
    technicalSkillsRating: 5,
    nonTechnicalSkillsRating: 5,
    remarks: 'Exceptional instructor. Students consistently rate him highly.',
    status: 'submitted' as const,
  });

  await db.insert(eprRecords).values(eprData);

  console.log('Database seeded successfully!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
