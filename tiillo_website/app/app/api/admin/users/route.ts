
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';
    
    // Récupérer tous les utilisateurs avec leurs profils
    const users = await prisma.user.findMany({
      include: {
        candidateProfile: true,
        recruiterProfile: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Filtrer les utilisateurs selon leur statut actif/inactif
    const filteredUsers = users.filter(user => {
      const isCandidate = !!user.candidateProfile;
      const isRecruiter = !!user.recruiterProfile;
      
      if (isCandidate && user.candidateProfile) {
        const isActive = user.candidateProfile.isActive !== false;
        return includeInactive ? !isActive : isActive;
      } else if (isRecruiter) {
        // Les recruteurs n'ont pas de champ isActive dans le profil
        // Pour le moment, on considère qu'ils sont tous actifs
        return !includeInactive;
      } else {
        // Utilisateurs sans profil (admins, etc.)
        return !includeInactive;
      }
    });

    // Transformer les données pour correspondre au format attendu par le front-end
    const formattedUsers = filteredUsers.map(user => ({
      id: user.id,
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      isActive: user.candidateProfile?.isActive !== false,
      candidateProfile: user.candidateProfile ? {
        phone: user.candidateProfile.phone,
        city: user.candidateProfile.city,
        isVerified: user.candidateProfile.isVerified,
        rating: user.candidateProfile.rating,
        totalReviews: user.candidateProfile.totalReviews || 0
      } : undefined,
      recruiterProfile: user.recruiterProfile ? {
        companyName: user.recruiterProfile.companyName,
        companyType: user.recruiterProfile.companyType,
        city: user.recruiterProfile.city,
        isVerified: user.recruiterProfile.isVerified,
        rating: user.recruiterProfile.rating,
        totalReviews: user.recruiterProfile.totalReviews || 0
      } : undefined
    }));
    
    return NextResponse.json(formattedUsers);
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
