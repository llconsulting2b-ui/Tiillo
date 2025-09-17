
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      recruiterId,
      title,
      position,
      category,
      description,
      requirements,
      contractType,
      salary,
      location,
      startDate,
      endDate,
      isUrgent,
      positionPhotos,
      workToolsPhotos,
      workEnvironmentDescription,
      benefits,
      workSchedule,
      dresscode,
      physicalRequirements,
      languages,
      includesAccommodation,
      accommodationDescription
    } = body;

    // Vérifier que l'utilisateur a un profil recruteur
    const recruiterProfile = await prisma.recruiterProfile.findUnique({
      where: { userId: recruiterId }
    });

    if (!recruiterProfile) {
      return NextResponse.json(
        { error: 'Profil établissement non trouvé' },
        { status: 404 }
      );
    }

    // Si hébergement inclus dans l'offre, vérifier que l'établissement propose l'hébergement
    if (includesAccommodation && !recruiterProfile.hasAccommodation) {
      return NextResponse.json(
        { error: 'Vous devez d\'abord configurer l\'hébergement dans votre profil établissement pour l\'inclure dans une offre' },
        { status: 400 }
      );
    }

    // Créer l'offre d'emploi avec les détails
    const jobOffer = await prisma.jobOffer.create({
      data: {
        recruiterId,
        title,
        position,
        category: category || position,
        description,
        requirements,
        contractType,
        salary,
        location,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isUrgent: isUrgent || false,
        positionPhotos: positionPhotos || [],
        workToolsPhotos: workToolsPhotos || [],
        workEnvironmentDescription,
        benefits: benefits || [],
        workSchedule,
        dresscode,
        physicalRequirements,
        languages: languages || [],
        includesAccommodation: includesAccommodation || false,
        accommodationDescription
      }
    });

    return NextResponse.json({ 
      message: 'Offre d\'emploi créée avec succès',
      jobOffer
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'offre détaillée:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'offre d\'emploi' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
