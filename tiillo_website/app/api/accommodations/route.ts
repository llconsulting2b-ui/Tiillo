
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json({ success: false, error: 'ID recruteur requis' }, { status: 400 });
    }

    const accommodations = await prisma.accommodationUnit.findMany({
      where: { recruiterId },
      include: {
        rooms: {
          orderBy: { roomNumber: 'asc' }
        },
        commonArea: true,
        otherSpaces: {
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ 
      success: true, 
      accommodations 
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des hébergements:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la récupération des hébergements' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
    }

    const data = await request.json();
    const {
      recruiterId,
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
      // Équipements généraux hérités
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

    if (!name || !type) {
      return NextResponse.json({ 
        success: false, 
        error: 'Nom et type sont requis' 
      }, { status: 400 });
    }

    // Créer l'hébergement principal
    const accommodation = await prisma.accommodationUnit.create({
      data: {
        recruiterId,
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

    // Créer les chambres si nécessaire
    if (numberOfRooms && rooms.length > 0) {
      await Promise.all(rooms.map(async (room: any, index: number) => {
        return prisma.accommodationRoom.create({
          data: {
            accommodationId: accommodation.id,
            name: room.name || `Chambre ${index + 1}`,
            roomNumber: index + 1,
            photos: room.photos || [],
            description: room.description,
            ...room // Tous les équipements de la chambre
          }
        });
      }));
    }

    // Créer l'espace commun si nécessaire
    if (hasCommonArea && commonArea) {
      await prisma.accommodationCommonArea.create({
        data: {
          accommodationId: accommodation.id,
          name: commonArea.name || 'Espace commun',
          photos: commonArea.photos || [],
          description: commonArea.description,
          ...commonArea // Tous les équipements de l'espace commun
        }
      });
    }

    // Créer les autres espaces
    if (otherSpaces.length > 0) {
      await Promise.all(otherSpaces.map(async (space: any) => {
        return prisma.accommodationOtherSpace.create({
          data: {
            accommodationId: accommodation.id,
            name: space.name,
            spaceType: space.spaceType,
            photos: space.photos || [],
            description: space.description,
            equipment: space.equipment || {}
          }
        });
      }));
    }

    // Récupérer l'hébergement complet créé
    const fullAccommodation = await prisma.accommodationUnit.findUnique({
      where: { id: accommodation.id },
      include: {
        rooms: { orderBy: { roomNumber: 'asc' } },
        commonArea: true,
        otherSpaces: true
      }
    });

    return NextResponse.json({ 
      success: true, 
      accommodation: fullAccommodation,
      message: 'Hébergement créé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'hébergement:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur lors de la création de l\'hébergement' 
    }, { status: 500 });
  }
}
