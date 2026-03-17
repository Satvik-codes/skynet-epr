import { NextResponse } from 'next/server';
import { db } from '@/db';
import { eprRecords, users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const record = await db.select({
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
    .where(eq(eprRecords.id, id))
    .limit(1);

    if (!record || record.length === 0) {
      return NextResponse.json({ error: 'EPR record not found' }, { status: 404 });
    }

    return NextResponse.json(record[0]);
  } catch (error) {
    console.error('Failed to fetch EPR record:', error);
    return NextResponse.json({ error: 'Failed to fetch EPR record' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const body = await request.json();
    const {
      overallRating,
      technicalSkillsRating,
      nonTechnicalSkillsRating,
      remarks,
      status,
    } = body;

    // Validation
  if (overallRating !== undefined && (Number(overallRating) < 1 || Number(overallRating) > 5)) {
      return NextResponse.json({ error: 'overallRating must be between 1 and 5' }, { status: 400 });
    }
  if (technicalSkillsRating !== undefined && (Number(technicalSkillsRating) < 1 || Number(technicalSkillsRating) > 5)) {
      return NextResponse.json({ error: 'technicalSkillsRating must be between 1 and 5' }, { status: 400 });
    }
  if (nonTechnicalSkillsRating !== undefined && (Number(nonTechnicalSkillsRating) < 1 || Number(nonTechnicalSkillsRating) > 5)) {
      return NextResponse.json({ error: 'nonTechnicalSkillsRating must be between 1 and 5' }, { status: 400 });
    }

    const updateData: any = {};
    if (overallRating !== undefined) updateData.overallRating = overallRating;
    if (technicalSkillsRating !== undefined) updateData.technicalSkillsRating = technicalSkillsRating;
    if (nonTechnicalSkillsRating !== undefined) updateData.nonTechnicalSkillsRating = nonTechnicalSkillsRating;
    if (remarks !== undefined) updateData.remarks = remarks;
    if (status !== undefined) updateData.status = status;
    updateData.updatedAt = new Date();

    await db.update(eprRecords)
      .set(updateData)
      .where(eq(eprRecords.id, id));

    return NextResponse.json({ message: 'EPR record updated successfully' });
  } catch (error) {
    console.error('Failed to update EPR record:', error);
    return NextResponse.json({ error: 'Failed to update EPR record' }, { status: 500 });
  }
}
