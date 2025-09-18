

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// GET - Récupérer les hébergements d'un établissement
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    const accommodations = await prisma.accommodationUnit.findMany({
      where: { 
        recruiterId: recruiterId 
      },
      orderBy: { 
        createdAt: 'desc' 
      }
    });

    return NextResponse.json({
      success: true,
      accommodations: accommodations.map(acc => ({
        ...acc,
        monthlyRent: acc.monthlyRent || null,
        deposit: acc.deposit || null,
      }))
    });

  } catch (error) {
    console.error('Erreur récupération hébergements:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Créer un nouvel hébergement
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const {
      recruiterId,
      name,
      type,
      capacity,
      description,
      surface,
      address,
      monthlyRent,
      deposit,
      minStayMonths,
      maxStayMonths,
      distanceFromWork,
      transportInfo,
      hasKitchen,
      hasPrivateBathroom,
      hasWifi,
      hasAirConditioning,
      hasHeating,
      hasBalcony,
      hasParking,
      cleaningIncluded,
      linensProvided,
      utilitiesIncluded,
      smokingAllowed,
      petsAllowed,
      guestsAllowed,
      photos = []
    } = data;

    // Validation des champs obligatoires
    if (!recruiterId || !name || !type || capacity < 1) {
      return NextResponse.json(
        { success: false, error: 'Champs obligatoires manquants ou invalides' },
        { status: 400 }
      );
    }

    const accommodation = await prisma.accommodationUnit.create({
      data: {
        recruiterId,
        name,
        type,
        capacity,
        description: description || null,
        surface: surface || null,
        address: address || null,
        monthlyRent: monthlyRent || null,
        deposit: deposit || null,
        minStayMonths: minStayMonths || null,
        maxStayMonths: maxStayMonths || null,
        distanceFromWork: distanceFromWork || null,
        transportInfo: transportInfo || null,
        hasKitchen: !!hasKitchen,
        hasPrivateBathroom: !!hasPrivateBathroom,
        hasWifi: hasWifi !== undefined ? !!hasWifi : true,
        hasAirConditioning: !!hasAirConditioning,
        hasHeating: hasHeating !== undefined ? !!hasHeating : true,
        hasBalcony: !!hasBalcony,
        hasParking: !!hasParking,
        cleaningIncluded: !!cleaningIncluded,
        linensProvided: !!linensProvided,
        utilitiesIncluded: utilitiesIncluded !== undefined ? !!utilitiesIncluded : true,
        smokingAllowed: !!smokingAllowed,
        petsAllowed: !!petsAllowed,
        guestsAllowed: !!guestsAllowed,
        isAvailable: true,
        photos: Array.isArray(photos) ? photos : []
      }
    });

    // Log de l'action
    try {
      await prisma.actionLog.create({
        data: {
          userId: recruiterId,
          action: 'accommodation_created',
          entityType: 'accommodation',
          entityId: accommodation.id,
          description: `Hébergement créé: ${name}`,
          newData: {
            type,
            capacity,
            hasKitchen,
            hasParking: hasParking
          }
        }
      });
    } catch (logError) {
      console.log('Erreur log (non bloquant):', logError);
    }

    return NextResponse.json({
      success: true,
      accommodation: {
        ...accommodation,
        monthlyRent: accommodation.monthlyRent || null,
        deposit: accommodation.deposit || null,
      }
    });

  } catch (error) {
    console.error('Erreur création hébergement:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
