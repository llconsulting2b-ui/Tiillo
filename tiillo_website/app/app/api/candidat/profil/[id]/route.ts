

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Récupérer le profil d'un candidat
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        candidateProfile: true
      }
    });

    if (!user || !user.candidateProfile) {
      return NextResponse.json({ message: 'Candidat non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ 
      profile: user.candidateProfile,
      user: {
        name: user.name,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération du profil' },
      { status: 500 }
    );
  }
}

// PUT - Mettre à jour le profil d'un candidat
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const data = await request.json();

    // Séparer les données utilisateur des données profil
    const { name, firstName, lastName, email, ...profileData } = data;

    // Mettre à jour les informations utilisateur
    if (name || firstName || lastName || email) {
      await prisma.user.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(email && { email })
        }
      });
    }

    // Mettre à jour le profil candidat
    const updatedProfile = await prisma.candidateProfile.upsert({
      where: { userId: id },
      create: {
        userId: id,
        ...profileData
      },
      update: profileData,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    return NextResponse.json({ 
      profile: updatedProfile,
      message: 'Profil mis à jour avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la mise à jour du profil' },
      { status: 500 }
    );
  }
}

