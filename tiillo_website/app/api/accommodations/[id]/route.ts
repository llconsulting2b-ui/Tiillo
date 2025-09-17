
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accommodationId = params.id;

    const accommodation = await prisma.accommodationUnit.findUnique({
      where: { id: accommodationId },
      include: {
        rooms: {
          orderBy: { roomNumber: 'asc' }
        },
        commonArea: true,
        otherSpaces: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!accommodation) {
      return NextResponse.json({ 
        success: false, 
        error: 'Hébergement non trouvé' 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      accommodation 
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'hébergement:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la récupération de l\'hébergement' 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
    }

    const accommodationId = params.id;
    const data = await request.json();

    // Vérifier que l'hébergement existe et appartient au bon utilisateur
    const existingAccommodation = await prisma.accommodationUnit.findFirst({
      where: { 
        id: accommodationId,
        recruiterId: session.user.id 
      },
      include: {
        rooms: true,
        commonArea: true,
        otherSpaces: true
      }
    });

    if (!existingAccommodation) {
      return NextResponse.json({ 
        success: false, 
        error: 'Hébergement non trouvé ou accès refusé' 
      }, { status: 404 });
    }

    const {
      name,
      type,
      capacity,
      photos = [],
      description,
      surface,
      address,
      distanceFromWork,
      transportInfo,
      monthlyRent,
      deposit,
      minStayMonths,
      maxStayMonths,
      numberOfRooms,
      hasCommonArea,
      rooms = [],
      commonArea,
      otherSpaces = [],
      // Équipements généraux
      hasKitchen,
      hasPrivateBathroom,
      hasWifi = true,
      hasAirConditioning,
      hasHeating = true,
      hasBalcony,
      hasParking,
      cleaningIncluded,
      linensProvided,
      utilitiesIncluded = true,
      smokingAllowed,
      petsAllowed,
      guestsAllowed
    } = data;

    // Mettre à jour l'hébergement principal
    const accommodation = await prisma.accommodationUnit.update({
      where: { id: accommodationId },
      data: {
        name,
        type,
        capacity: parseInt(capacity) || 1,
        photos,
        description,
        surface: surface ? parseInt(surface) : null,
        address,
        distanceFromWork: distanceFromWork ? parseInt(distanceFromWork) : null,
        transportInfo,
        monthlyRent: monthlyRent ? parseFloat(monthlyRent) : null,
        deposit: deposit ? parseFloat(deposit) : null,
        minStayMonths: minStayMonths ? parseInt(minStayMonths) : null,
        maxStayMonths: maxStayMonths ? parseInt(maxStayMonths) : null,
        numberOfRooms: numberOfRooms ? parseInt(numberOfRooms) : null,
        hasCommonArea: hasCommonArea || false,
        // Équipements généraux
        hasKitchen: hasKitchen || false,
        hasPrivateBathroom: hasPrivateBathroom || false,
        hasWifi,
        hasAirConditioning: hasAirConditioning || false,
        hasHeating,
        hasBalcony: hasBalcony || false,
        hasParking: hasParking || false,
        cleaningIncluded: cleaningIncluded || false,
        linensProvided: linensProvided || false,
        utilitiesIncluded,
        smokingAllowed: smokingAllowed || false,
        petsAllowed: petsAllowed || false,
        guestsAllowed: guestsAllowed || false
      }
    });

    // Supprimer les anciennes chambres
    await prisma.accommodationRoom.deleteMany({
      where: { accommodationId }
    });

    // Recréer les chambres
    if (numberOfRooms && rooms.length > 0) {
      await Promise.all(rooms.map(async (room: any, index: number) => {
        return prisma.accommodationRoom.create({
          data: {
            accommodationId,
            name: room.name || `Chambre ${index + 1}`,
            roomNumber: index + 1,
            photos: room.photos || [],
            description: room.description,
            ...room
          }
        });
      }));
    }

    // Gérer l'espace commun
    if (existingAccommodation.commonArea) {
      await prisma.accommodationCommonArea.delete({
        where: { accommodationId }
      });
    }

    if (hasCommonArea && commonArea) {
      await prisma.accommodationCommonArea.create({
        data: {
          accommodationId,
          name: commonArea.name || 'Espace commun',
          photos: commonArea.photos || [],
          description: commonArea.description,
          ...commonArea
        }
      });
    }

    // Supprimer les anciens autres espaces
    await prisma.accommodationOtherSpace.deleteMany({
      where: { accommodationId }
    });

    // Recréer les autres espaces
    if (otherSpaces.length > 0) {
      await Promise.all(otherSpaces.map(async (space: any) => {
        return prisma.accommodationOtherSpace.create({
          data: {
            accommodationId,
            name: space.name,
            spaceType: space.spaceType,
            photos: space.photos || [],
            description: space.description,
            equipment: space.equipment || {}
          }
        });
      }));
    }

    // Récupérer l'hébergement complet mis à jour
    const fullAccommodation = await prisma.accommodationUnit.findUnique({
      where: { id: accommodationId },
      include: {
        rooms: { orderBy: { roomNumber: 'asc' } },
        commonArea: true,
        otherSpaces: true
      }
    });

    return NextResponse.json({ 
      success: true, 
      accommodation: fullAccommodation,
      message: 'Hébergement mis à jour avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'hébergement:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la mise à jour de l\'hébergement' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
    }

    const accommodationId = params.id;

    // Vérifier que l'hébergement existe et appartient au bon utilisateur
    const existingAccommodation = await prisma.accommodationUnit.findFirst({
      where: { 
        id: accommodationId,
        recruiterId: session.user.id 
      }
    });

    if (!existingAccommodation) {
      return NextResponse.json({ 
        success: false, 
        error: 'Hébergement non trouvé ou accès refusé' 
      }, { status: 404 });
    }

    // Supprimer l'hébergement (les relations sont supprimées en cascade)
    await prisma.accommodationUnit.delete({
      where: { id: accommodationId }
    });

    return NextResponse.json({ 
      success: true,
      message: 'Hébergement supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de l\'hébergement:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la suppression de l\'hébergement' 
    }, { status: 500 });
  }
}
