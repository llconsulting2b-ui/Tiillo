
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// POST - Créer un nouveau kit de poste
export async function POST(request: NextRequest) {
  try {
    const {
      recruiterId,
      position,
      title,
      description,
      workspacePhotos,
      toolsPhotos,
      dailyTasks,
      weeklyTasks,
      specialTasks,
      requiredSkills,
      preferredSkills,
      physicalRequirements,
      workingHours,
      dresscode,
      providedEquipment,
      requiredEquipment,
      trainingProvided,
      careerProgression,
      mentorship,
      seasonalRequirements,
      languageRequirements,
      isTemplate
    } = await request.json();

    // Validation des champs obligatoires
    if (!recruiterId || !position || !title) {
      return NextResponse.json(
        { message: 'recruiterId, position et title sont requis' },
        { status: 400 }
      );
    }

    // Validation des photos obligatoires
    if (!workspacePhotos || workspacePhotos.length < 2) {
      return NextResponse.json(
        { message: 'Au moins 2 photos du poste de travail sont requises' },
        { status: 400 }
      );
    }

    if (!toolsPhotos || toolsPhotos.length < 1) {
      return NextResponse.json(
        { message: 'Au moins 1 photo des outils/équipements est requise' },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est un recruteur
    const recruiter = await prisma.user.findUnique({
      where: { id: recruiterId },
      include: { recruiterProfile: true }
    });

    if (!recruiter || !recruiter.recruiterProfile) {
      return NextResponse.json(
        { message: 'Profil recruteur non trouvé' },
        { status: 404 }
      );
    }

    // Créer le kit de poste
    const jobKit = await prisma.jobKit.create({
      data: {
        recruiterId,
        position,
        title,
        description,
        workspacePhotos,
        toolsPhotos,
        dailyTasks: dailyTasks || [],
        weeklyTasks: weeklyTasks || [],
        specialTasks: specialTasks || [],
        requiredSkills: requiredSkills || [],
        preferredSkills: preferredSkills || [],
        physicalRequirements,
        workingHours,
        dresscode,
        providedEquipment: providedEquipment || [],
        requiredEquipment: requiredEquipment || [],
        trainingProvided,
        careerProgression,
        mentorship: mentorship || false,
        seasonalRequirements,
        languageRequirements: languageRequirements || [],
        isTemplate: isTemplate || false
      }
    });

    return NextResponse.json({
      message: 'Kit de poste créé avec succès',
      jobKit: {
        id: jobKit.id,
        position: jobKit.position,
        title: jobKit.title,
        createdAt: jobKit.createdAt
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création du kit de poste:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la création du kit de poste' },
      { status: 500 }
    );
  }
}

// GET - Récupérer les kits de poste
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');
    const position = searchParams.get('position');
    const isTemplate = searchParams.get('isTemplate') === 'true';

    let whereClause: any = {};

    if (recruiterId) whereClause.recruiterId = recruiterId;
    if (position) whereClause.position = position;
    if (isTemplate !== null) whereClause.isTemplate = isTemplate;

    whereClause.isActive = true;

    const jobKits = await prisma.jobKit.findMany({
      where: whereClause,
      include: {
        recruiter: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        _count: {
          select: {
            jobOffers: true
          }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    const kitsWithDetails = jobKits.map(kit => ({
      id: kit.id,
      position: kit.position,
      title: kit.title,
      description: kit.description,
      workspacePhotos: kit.workspacePhotos,
      toolsPhotos: kit.toolsPhotos,
      
      tasks: {
        daily: kit.dailyTasks,
        weekly: kit.weeklyTasks,
        special: kit.specialTasks
      },
      
      skills: {
        required: kit.requiredSkills,
        preferred: kit.preferredSkills
      },
      
      requirements: {
        physical: kit.physicalRequirements,
        languages: kit.languageRequirements,
        seasonal: kit.seasonalRequirements
      },
      
      equipment: {
        provided: kit.providedEquipment,
        required: kit.requiredEquipment
      },
      
      conditions: {
        workingHours: kit.workingHours,
        dresscode: kit.dresscode,
        trainingProvided: kit.trainingProvided,
        careerProgression: kit.careerProgression,
        mentorship: kit.mentorship
      },
      
      company: {
        name: kit.recruiter?.firstName + ' ' + kit.recruiter?.lastName,
        type: 'Restaurant',
        logo: null
      },
      
      usage: {
        jobOffersCount: kit._count?.jobOffers || 0,
        isTemplate: kit.isTemplate
      },
      
      createdAt: kit.createdAt,
      updatedAt: kit.updatedAt
    }));

    return NextResponse.json({ jobKits: kitsWithDetails });

  } catch (error) {
    console.error('Erreur lors de la récupération des kits de poste:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des kits de poste' },
      { status: 500 }
    );
  }
}
