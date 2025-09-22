
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Récupérer tous les établissements (users avec role recruiter) et leurs profils
    const establishments = await prisma.user.findMany({
      where: {
        role: 'recruiter'
      },
      include: {
        recruiterProfile: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Transformer les données pour le format attendu
    const formattedEstablishments = establishments.map((user: typeof establishments[number]) => ({
      id: user.id,
      companyName: user.recruiterProfile?.companyName || user.name || 'Nom non renseigné',
      email: user.email,
      siret: user.recruiterProfile?.siret || 'Non renseigné',
      phone: user.recruiterProfile?.phone,
      address: user.recruiterProfile?.address,
      city: user.recruiterProfile?.city,
      website: user.recruiterProfile?.website,
      createdAt: user.createdAt.toISOString(),
      siretValidated: user.recruiterProfile?.siretValidated || false,
      isVerified: user.recruiterProfile?.isVerified || false,
      lastLoginAt: null // À implémenter si nécessaire
    }));

    return NextResponse.json({
      success: true,
      establishments: formattedEstablishments
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des établissements:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur lors de la récupération des établissements'
    }, { status: 500 });
  }
}
