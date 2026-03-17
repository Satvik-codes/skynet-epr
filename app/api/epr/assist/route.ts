import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { overallRating, technicalSkillsRating, nonTechnicalSkillsRating } = body;

    if (overallRating === undefined || technicalSkillsRating === undefined || nonTechnicalSkillsRating === undefined) {
      return NextResponse.json({ error: 'Missing ratings' }, { status: 400 });
    }

    const o = Number(overallRating);
    const t = Number(technicalSkillsRating);
    const n = Number(nonTechnicalSkillsRating);

    const isValid = (x: number) => Number.isFinite(x) && x >= 1 && x <= 5;
    if (!isValid(o) || !isValid(t) || !isValid(n)) {
      return NextResponse.json({ error: 'Ratings must be between 1 and 5' }, { status: 400 });
    }

    // Concise, to-the-point suggestion generator.
    // Goal: 1 short sentence highlighting strengths + 1 short action item (max ~140 chars).

    const strengthBuckets = {
      technical: t >= 4 ? 'strong technical execution' : t <= 2 ? null : 'steady technical fundamentals',
      nonTechnical: n >= 4 ? 'clear communication/CRM' : n <= 2 ? null : 'consistent teamwork/communication',
      overall: o >= 4 ? 'strong overall performance' : o <= 2 ? null : 'reliable overall performance',
    } as const;

    const strengths = [strengthBuckets.overall, strengthBuckets.technical, strengthBuckets.nonTechnical].filter(Boolean) as string[];
    const topStrength = strengths[0] ?? 'solid effort';

    const actionItems: string[] = [];
    if (t <= 2) actionItems.push('tighten technical procedures');
    if (n <= 2) actionItems.push('improve communication discipline');
    if (o <= 2) actionItems.push('increase consistency');

    // If nothing is "low", pick the weakest dimension as a minor improvement.
    if (actionItems.length === 0) {
      const weakest = Math.min(t, n, o);
      if (weakest === t) actionItems.push('keep refining technical precision');
      else if (weakest === n) actionItems.push('keep sharpening communication');
      else actionItems.push('keep raising consistency');
    }

    const action = actionItems[0];

    // Small tone adjustments based on overall score.
    const opener = o >= 4 ? 'Excellent' : o === 3 ? 'Good' : 'Needs improvement';
    let suggestedRemarks = `${opener}: ${topStrength}; ${action}.`;

    // Hard cap length so it's always concise.
    if (suggestedRemarks.length > 140) {
      suggestedRemarks = suggestedRemarks.slice(0, 137).trimEnd() + '...';
    }

    return NextResponse.json({ suggestedRemarks });
  } catch (error) {
    console.error('Failed to generate remarks:', error);
    return NextResponse.json({ error: 'Failed to generate remarks' }, { status: 500 });
  }
}
