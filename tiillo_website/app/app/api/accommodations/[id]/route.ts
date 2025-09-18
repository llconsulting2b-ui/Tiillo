

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// GET - Récupérer un hébergement spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const accommodationId = params.id;

    const accommodation = await prisma.accommodationUnit.findUnique({
      where: { id: accommodationId }
    });

    if (!accommodation) {
      return NextResponse.json(
        { success: false, error: 'Hébergement non trouvé' },
        { status: 404 }
      );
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
    console.error('Erreur récupération hébergement:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Modifier un hébergement
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const accommodationId = params.id;
    const data = await request.json();

    // Vérifier que l'hébergement existe
    const existingAccommodation = await prisma.accommodationUnit.findUnique({
      where: { id: accommodationId }
    });

    if (!existingAccommodation) {
      return NextResponse.json(
        { success: false, error: 'Hébergement non trouvé' },
        { status: 404 }
      );
    }

    const {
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
      isAvailable,
      photos
    } = data;

    const updatedAccommodation = await prisma.accommodationUnit.update({
      where: { id: accommodationId },
      data: {
        name: name || existingAccommodation.name,
        type: type || existingAccommodation.type,
        capacity: capacity || existingAccommodation.capacity,
        description: description !== undefined ? description : existingAccommodation.description,
        surface: surface !== undefined ? surface : existingAccommodation.surface,
        address: address !== undefined ? address : existingAccommodation.address,
        monthlyRent: monthlyRent !== undefined ? monthlyRent : existingAccommodation.monthlyRent,
        deposit: deposit !== undefined ? deposit : existingAccommodation.deposit,
        minStayMonths: minStayMonths !== undefined ? minStayMonths : existingAccommodation.minStayMonths,
        maxStayMonths: maxStayMonths !== undefined ? maxStayMonths : existingAccommodation.maxStayMonths,
        distanceFromWork: distanceFromWork !== undefined ? distanceFromWork : existingAccommodation.distanceFromWork,
        transportInfo: transportInfo !== undefined ? transportInfo : existingAccommodation.transportInfo,
        hasKitchen: hasKitchen !== undefined ? hasKitchen : existingAccommodation.hasKitchen,
        hasPrivateBathroom: hasPrivateBathroom !== undefined ? hasPrivateBathroom : existingAccommodation.hasPrivateBathroom,
        hasWifi: hasWifi !== undefined ? hasWifi : existingAccommodation.hasWifi,
        hasAirConditioning: hasAirConditioning !== undefined ? hasAirConditioning : existingAccommodation.hasAirConditioning,
        hasHeating: hasHeating !== undefined ? hasHeating : existingAccommodation.hasHeating,
        hasBalcony: hasBalcony !== undefined ? hasBalcony : existingAccommodation.hasBalcony,
        hasParking: hasParking !== undefined ? hasParking : existingAccommodation.hasParking,
        cleaningIncluded: cleaningIncluded !== undefined ? cleaningIncluded : existingAccommodation.cleaningIncluded,
        linensProvided: linensProvided !== undefined ? linensProvided : existingAccommodation.linensProvided,
        utilitiesIncluded: utilitiesIncluded !== undefined ? utilitiesIncluded : existingAccommodation.utilitiesIncluded,
        smokingAllowed: smokingAllowed !== undefined ? smokingAllowed : existingAccommodation.smokingAllowed,
        petsAllowed: petsAllowed !== undefined ? petsAllowed : existingAccommodation.petsAllowed,
        guestsAllowed: guestsAllowed !== undefined ? guestsAllowed : existingAccommodation.guestsAllowed,
        isAvailable: isAvailable !== undefined ? isAvailable : existingAccommodation.isAvailable,
        photos: photos !== undefined ? (Array.isArray(photos) ? photos : existingAccommodation.photos) : existingAccommodation.photos,
        updatedAt: new Date()
      }
    });

    // Log de l'action
    try {
      await prisma.actionLog.create({
        data: {
          userId: existingAccommodation.recruiterId,
          action: 'accommodation_updated',
          entityType: 'accommodation',
          entityId: accommodationId,
          description: `Hébergement modifié: ${updatedAccommodation.name}`,
          newData: data
        }
      });
    } catch (logError) {
      console.log('Erreur log (non bloquant):', logError);
    }

    return NextResponse.json({
      success: true,
      accommodation: {
        ...updatedAccommodation,
        monthlyRent: updatedAccommodation.monthlyRent || null,
        deposit: updatedAccommodation.deposit || null,
      }
    });

  } catch (error) {
    console.error('Erreur modification hébergement:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Supprimer un hébergement
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const accommodationId = params.id;

    // Vérifier que l'hébergement existe
    const existingAccommodation = await prisma.accommodationUnit.findUnique({
      where: { id: accommodationId }
    });

    if (!existingAccommodation) {
      return NextResponse.json(
        { success: false, error: 'Hébergement non trouvé' },
        { status: 404 }
      );
    }

    // Log avant suppression
    try {
      await prisma.actionLog.create({
        data: {
          userId: existingAccommodation.recruiterId,
          action: 'accommodation_deleted',
          entityType: 'accommodation',
          entityId: accommodationId,
          description: `Hébergement supprimé: ${existingAccommodation.name}`,
          previousData: {
            name: existingAccommodation.name,
            type: existingAccommodation.type,
            capacity: existingAccommodation.capacity
          }
        }
      });
    } catch (logError) {
      console.log('Erreur log (non bloquant):', logError);
    }

    // Supprimer l'hébergement
    await prisma.accommodationUnit.delete({
      where: { id: accommodationId }
    });

    return NextResponse.json({
      success: true,
      message: 'Hébergement supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression hébergement:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
