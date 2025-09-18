

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { headers } from 'next/headers';

const prisma = new PrismaClient();

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const candidateId = params.id;

    const candidate = await prisma.candidateProfile.findUnique({
      where: { userId: candidateId },
      select: { cv: true }
    });

    if (!candidate || !candidate.cv) {
      return NextResponse.json({ message: 'CV non trouvé' }, { status: 404 });
    }

    const response = NextResponse.redirect(candidate.cv, 302);
    response.headers.set('Cache-Control', 'private, max-age=60');
    return response;

  } catch (error) {
    console.error('Erreur lors de la récupération du CV:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération du CV' },
      { status: 500 }
    );
  }
}
