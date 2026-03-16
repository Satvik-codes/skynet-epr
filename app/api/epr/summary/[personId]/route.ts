import { NextResponse } from 'next/server';
import { db } from '@/db';
import { eprRecords } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { format } from 'date-fns';

export async function GET(request: Request, { params }: { params: Promise<{ personId: string }> }) {
  const { personId } = await params;
  const currentUserId = request.headers.get('x-user-id');
  const currentUserRole = request.headers.get('x-user-role');

  // Role-based access control
  if (currentUserRole === 'student' && personId !== currentUserId) {
    return NextResponse.json({ error: 'Forbidden: Students can only view their own summary' }, { status: 403 });
  }

  try {
    const records = await db.select({
      overallRating: eprRecords.overallRating,
      technicalSkillsRating: eprRecords.technicalSkillsRating,
      nonTechnicalSkillsRating: eprRecords.nonTechnicalSkillsRating,
      periodStart: eprRecords.periodStart,
      periodEnd: eprRecords.periodEnd,
      roleType: eprRecords.roleType,
    })
    .from(eprRecords)
    .where(eq(eprRecords.personId, personId))
    .orderBy(desc(eprRecords.periodStart));

    if (!records || records.length === 0) {
      return NextResponse.json({ error: 'No EPR records found for this person' }, { status: 404 });
    }

    const eprCount = records.length;
    let totalOverall = 0;
    let totalTechnical = 0;
    let totalNonTechnical = 0;

    records.forEach(r => {
      totalOverall += r.overallRating;
      totalTechnical += r.technicalSkillsRating;
      totalNonTechnical += r.nonTechnicalSkillsRating;
    });

    const averageOverallRating = Number((totalOverall / eprCount).toFixed(1));
    const averageTechnicalRating = Number((totalTechnical / eprCount).toFixed(1));
    const averageNonTechnicalRating = Number((totalNonTechnical / eprCount).toFixed(1));

    const lastThreePeriods = records.slice(0, 3).map(r => ({
      periodLabel: `${format(new Date(r.periodStart), 'MMM yyyy')} - ${format(new Date(r.periodEnd), 'MMM yyyy')}`,
      overallRating: r.overallRating,
    }));

    return NextResponse.json({
      personId,
      roleType: records[0].roleType,
      averageOverallRating,
      averageTechnicalRating,
      averageNonTechnicalRating,
      eprCount,
      lastThreePeriods,
    });
  } catch (error) {
    console.error('Failed to fetch EPR summary:', error);
    return NextResponse.json({ error: 'Failed to fetch EPR summary' }, { status: 500 });
  }
}
