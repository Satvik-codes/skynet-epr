import { NextResponse } from 'next/server';
import { db } from '@/db';
import { eprRecords, users } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const personId = searchParams.get('personId');
  const currentUserId = request.headers.get('x-user-id');
  const currentUserRole = request.headers.get('x-user-role');

  if (!personId) {
    return NextResponse.json({ error: 'personId is required' }, { status: 400 });
  }

  // Role-based access control
  if (currentUserRole === 'student' && personId !== currentUserId) {
    return NextResponse.json({ error: 'Forbidden: Students can only view their own records' }, { status: 403 });
  }

  try {
    const records = await db.select({
      id: eprRecords.id,
      personId: eprRecords.personId,
      evaluatorId: eprRecords.evaluatorId,
      roleType: eprRecords.roleType,
      periodStart: eprRecords.periodStart,
      periodEnd: eprRecords.periodEnd,
      overallRating: eprRecords.overallRating,
      technicalSkillsRating: eprRecords.technicalSkillsRating,
      nonTechnicalSkillsRating: eprRecords.nonTechnicalSkillsRating,
      remarks: eprRecords.remarks,
      status: eprRecords.status,
      createdAt: eprRecords.createdAt,
      updatedAt: eprRecords.updatedAt,
      evaluatorName: users.name,
    })
    .from(eprRecords)
    .leftJoin(users, eq(eprRecords.evaluatorId, users.id))
    .where(eq(eprRecords.personId, personId))
    .orderBy(desc(eprRecords.periodStart));

    return NextResponse.json(records);
  } catch (error) {
    console.error('Failed to fetch EPR records:', error);
    return NextResponse.json({ error: 'Failed to fetch EPR records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      personId,
      evaluatorId,
      roleType,
      periodStart,
      periodEnd,
      overallRating,
      technicalSkillsRating,
      nonTechnicalSkillsRating,
      remarks,
      status,
    } = body;

    // Validation
    if (
      !personId ||
      !evaluatorId ||
      !roleType ||
      !periodStart ||
      !periodEnd ||
      overallRating === undefined ||
      technicalSkillsRating === undefined ||
      nonTechnicalSkillsRating === undefined ||
      !remarks ||
      !status
    ) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const o = Number(overallRating);
    const t = Number(technicalSkillsRating);
    const n = Number(nonTechnicalSkillsRating);

    if (o < 1 || o > 5 || t < 1 || t > 5 || n < 1 || n > 5) {
      return NextResponse.json({ error: 'Ratings must be between 1 and 5' }, { status: 400 });
    }

    const start = new Date(periodStart);
    const end = new Date(periodEnd);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return NextResponse.json({ error: 'Invalid periodStart/periodEnd date format' }, { status: 400 });
    }

    if (end < start) {
      return NextResponse.json({ error: 'periodEnd must be after periodStart' }, { status: 400 });
    }

    // Ensure personId + evaluatorId exist (assessment requirement)
    const [personExists] = await db.select({ id: users.id }).from(users).where(eq(users.id, personId)).limit(1);
    if (!personExists) {
      return NextResponse.json({ error: 'personId does not exist' }, { status: 400 });
    }
    const [evaluatorExists] = await db.select({ id: users.id }).from(users).where(eq(users.id, evaluatorId)).limit(1);
    if (!evaluatorExists) {
      return NextResponse.json({ error: 'evaluatorId does not exist' }, { status: 400 });
    }

    const newRecord = {
      id: uuidv4(),
      personId,
      evaluatorId,
      roleType,
  // These columns are DATE in PostgreSQL; Drizzle expects a string (YYYY-MM-DD) for DATE.
  periodStart: start.toISOString().slice(0, 10),
  periodEnd: end.toISOString().slice(0, 10),
      overallRating: o,
      technicalSkillsRating: t,
      nonTechnicalSkillsRating: n,
      remarks,
      status,
    };

    await db.insert(eprRecords).values(newRecord);

    return NextResponse.json(newRecord, { status: 201 });
  } catch (error) {
    console.error('Failed to create EPR record:', error);
    return NextResponse.json({ error: 'Failed to create EPR record' }, { status: 500 });
  }
}
