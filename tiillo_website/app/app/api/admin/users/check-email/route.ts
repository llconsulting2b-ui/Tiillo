

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { error: 'Email requis' },
        { status: 400 }
      );
    }

    // Vérifier si un utilisateur avec cet email existe
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        candidateProfile: true,
        recruiterProfile: true,
      }
    });

    if (existingUser) {
      const isActive = existingUser.candidateProfile?.isActive !== false;
      
      return NextResponse.json({
        exists: true,
        user: {
          id: existingUser.id,
          firstName: existingUser.firstName || '',
          lastName: existingUser.lastName || '',
          email: existingUser.email,
          role: existingUser.role,
          isActive: isActive,
          createdAt: existingUser.createdAt.toISOString(),
        }
      });
    }

    return NextResponse.json({
      exists: false,
      user: null
    });
    
  } catch (error) {
    console.error('Erreur lors de la vérification de l\'email:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
