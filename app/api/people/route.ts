import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, enrollments, courses, eprRecords } from '@/db/schema';
import { eq, like, or, and, count } from 'drizzle-orm';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const search = searchParams.get('search');

  try {
    let conditions = [];
    
    if (role && (role === 'student' || role === 'instructor' || role === 'admin')) {
      conditions.push(eq(users.role, role));
    }

    if (search) {
      conditions.push(
        or(
          like(users.name, `%${search}%`),
          like(users.email, `%${search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Fetch users
    const peopleList = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    }).from(users).where(whereClause);

    // Fetch additional details
    const result = await Promise.all(peopleList.map(async (person) => {
      if (person.role === 'student') {
        const enrollment = await db.select({
          status: enrollments.status,
          courseName: courses.name,
        })
        .from(enrollments)
        .leftJoin(courses, eq(enrollments.courseId, courses.id))
        .where(eq(enrollments.studentId, person.id))
        .limit(1);

        return {
          ...person,
          courseName: enrollment[0]?.courseName || null,
          status: enrollment[0]?.status || null,
        };
      } else if (person.role === 'instructor') {
        const eprsWritten = await db.select({ count: count() })
          .from(eprRecords)
          .where(eq(eprRecords.evaluatorId, person.id));
        
        return {
          ...person,
          totalEprsWritten: eprsWritten[0].count,
        };
      }
      return person;
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch people:', error);
    return NextResponse.json({ error: 'Failed to fetch people' }, { status: 500 });
  }
}
