
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      establishmentPhotos,
      hasAccommodation,
      accommodationDetails,
      accommodationPhotos,
      hasTransport,
      hasMeals,
      hasUniform,
      hasTraining,
      benefits,
      workEnvironment,
      teamSize,
      cityInfo,
      nearbyAttractions,
      publicTransport
    } = body;

    // Validation : si hébergement proposé, photos obligatoires
    if (hasAccommodation && (!accommodationPhotos || accommodationPhotos.length === 0)) {
      return NextResponse.json(
        { error: 'Des photos du logement sont obligatoires si vous proposez un hébergement' },
        { status: 400 }
      );
    }

    // Mettre à jour le profil de l'établissement
    const updatedProfile = await prisma.recruiterProfile.update({
      where: { userId },
      data: {
        establishmentPhotos: establishmentPhotos || [],
        hasAccommodation: hasAccommodation || false,
        accommodationDetails,
        accommodationPhotos: accommodationPhotos || [],
        hasTransport: hasTransport || false,
        hasMeals: hasMeals || false,
        hasUniform: hasUniform || false,
        hasTraining: hasTraining || false,
        benefits: benefits || [],
        workEnvironment,
        teamSize: teamSize ? parseInt(teamSize) : null,
        cityInfo,
        nearbyAttractions: nearbyAttractions || [],
        publicTransport
      }
    });

    return NextResponse.json({ 
      message: 'Informations détaillées mises à jour avec succès',
      profile: updatedProfile 
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour des informations détaillées:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour des informations détaillées' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
