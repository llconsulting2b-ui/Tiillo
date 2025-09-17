
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      recruiterId,
      title,
      positionId,
      description,
      requirements,
      contractType,
      salary,
      location,
      startDate,
      endDate,
      isUrgent,
      category,
      languages,
      benefits,
      workSchedule,
      dresscode,
      physicalRequirements,
      workEnvironmentDescription,
      accommodationDescription,
      includesAccommodation
    } = body;

    if (!recruiterId || !title || !positionId || !description || !contractType || !location) {
      return NextResponse.json(
        { message: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier que l'établissement existe et est connecté
    const recruiter = await prisma.user.findUnique({
      where: { id: recruiterId },
      include: { recruiterProfile: true }
    });

    if (!recruiter || recruiter.role !== 'recruiter') {
      return NextResponse.json(
        { message: 'Établissement non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que la position existe
    const position = await prisma.position.findUnique({
      where: { id: positionId }
    });

    if (!position) {
      return NextResponse.json(
        { message: 'Position non trouvée' },
        { status: 404 }
      );
    }

    // Créer l'offre d'emploi
    const jobOffer = await prisma.jobOffer.create({
      data: {
        recruiterId,
        positionId,
        position: position.name, // Legacy field
        title,
        category: category || 'Autre',
        description,
        requirements: requirements || '',
        contractType,
        salary: salary || null,
        location,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        workSchedule: workSchedule || '',
        dresscode: dresscode || '',
        physicalRequirements: physicalRequirements || '',
        workEnvironmentDescription: workEnvironmentDescription || '',
        accommodationDescription: accommodationDescription || '',
        includesAccommodation: includesAccommodation || false,
        languages: languages || [],
        benefits: benefits || [],
        isUrgent: isUrgent || false,
        moderationStatus: 'pending',
        applicationCount: 0,
        viewCount: 0
      }
    });

    return NextResponse.json({
      message: 'Offre d\'emploi créée avec succès',
      offer: jobOffer
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'offre:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json(
        { message: 'ID de l\'établissement requis' },
        { status: 400 }
      );
    }

    const offers = await prisma.jobOffer.findMany({
      where: { recruiterId },
      orderBy: { createdAt: 'desc' },
      include: {
        positionRef: true,
        recruiter: {
          include: {
            recruiterProfile: true
          }
        },
        applications: {
          include: {
            candidate: {
              include: {
                candidateProfile: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json({ jobOffers: offers });

  } catch (error) {
    console.error('Erreur lors de la récupération des offres:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
