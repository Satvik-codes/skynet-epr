import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { overallRating, technicalSkillsRating, nonTechnicalSkillsRating } = body;

    if (!overallRating || !technicalSkillsRating || !nonTechnicalSkillsRating) {
      return NextResponse.json({ error: 'Missing ratings' }, { status: 400 });
    }

    let suggestedRemarks = '';

    if (overallRating >= 4) {
      suggestedRemarks += 'The individual demonstrates strong overall performance. ';
    } else if (overallRating === 3) {
      suggestedRemarks += 'The individual shows average performance with room for improvement. ';
    } else {
      suggestedRemarks += 'The individual needs significant improvement in overall performance. ';
    }

    if (technicalSkillsRating >= 4) {
      suggestedRemarks += 'Technical fundamentals are solid. ';
    } else if (technicalSkillsRating <= 2) {
      suggestedRemarks += 'Should focus more on technical procedures and checks. ';
    }

    if (nonTechnicalSkillsRating >= 4) {
      suggestedRemarks += 'Communication and CRM skills are excellent.';
    } else if (nonTechnicalSkillsRating <= 2) {
      suggestedRemarks += 'Needs to improve communication and checklist discipline.';
    }

    return NextResponse.json({ suggestedRemarks: suggestedRemarks.trim() });
  } catch (error) {
    console.error('Failed to generate remarks:', error);
    return NextResponse.json({ error: 'Failed to generate remarks' }, { status: 500 });
  }
}
