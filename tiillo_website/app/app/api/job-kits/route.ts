import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { formatJobKit, jobKitInclude, toStringArray } from './helpers';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// POST - Créer un nouveau kit de poste
export async function POST(request: NextRequest) {
  try {
    const {
      recruiterId,
      position,
      positionId,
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
      isTemplate,
      isActive,
    } = await request.json();

    if (!recruiterId || !position || !title) {
      return NextResponse.json(
        { message: 'recruiterId, position et title sont requis' },
        { status: 400 }
      );
    }

    const workspacePhotosArray = toStringArray(workspacePhotos);
    const toolsPhotosArray = toStringArray(toolsPhotos);

    if (workspacePhotosArray.length < 2) {
      return NextResponse.json(
        { message: 'Au moins 2 photos du poste de travail sont requises' },
        { status: 400 }
      );
    }

    if (toolsPhotosArray.length < 1) {
      return NextResponse.json(
        { message: 'Au moins 1 photo des outils/équipements est requise' },
        { status: 400 }
      );
    }

    const recruiter = await prisma.user.findUnique({
      where: { id: recruiterId },
      include: { recruiterProfile: true },
    });

    if (!recruiter || !recruiter.recruiterProfile) {
      return NextResponse.json(
        { message: 'Profil recruteur non trouvé' },
        { status: 404 }
      );
    }

    const jobKit = await prisma.jobKit.create({
      data: {
        recruiterId,
        position,
        positionId,
        title,
        description,
        workspacePhotos: workspacePhotosArray,
        toolsPhotos: toolsPhotosArray,
        dailyTasks: toStringArray(dailyTasks),
        weeklyTasks: toStringArray(weeklyTasks),
        specialTasks: toStringArray(specialTasks),
        requiredSkills: toStringArray(requiredSkills),
        preferredSkills: toStringArray(preferredSkills),
        physicalRequirements: typeof physicalRequirements === 'string' ? physicalRequirements : null,
        workingHours: typeof workingHours === 'string' ? workingHours : null,
        dresscode: typeof dresscode === 'string' ? dresscode : null,
        providedEquipment: toStringArray(providedEquipment),
        requiredEquipment: toStringArray(requiredEquipment),
        trainingProvided: typeof trainingProvided === 'string' ? trainingProvided : null,
        careerProgression: typeof careerProgression === 'string' ? careerProgression : null,
        mentorship: Boolean(mentorship),
        seasonalRequirements: typeof seasonalRequirements === 'string' ? seasonalRequirements : null,
        languageRequirements: toStringArray(languageRequirements),
        isTemplate: Boolean(isTemplate),
        isActive: typeof isActive === 'boolean' ? isActive : true,
      },
      include: jobKitInclude,
    });

    return NextResponse.json({
      message: 'Kit de poste créé avec succès',
      jobKit: formatJobKit(jobKit),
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
    const positionId = searchParams.get('positionId');
    const isTemplateParam = searchParams.get('isTemplate');
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const whereClause: Record<string, unknown> = {};

    if (recruiterId) whereClause.recruiterId = recruiterId;
    if (position) whereClause.position = position;
    if (positionId) whereClause.positionId = positionId;
    if (isTemplateParam !== null) whereClause.isTemplate = isTemplateParam === 'true';
    if (!includeInactive) whereClause.isActive = true;

    const jobKits = await prisma.jobKit.findMany({
      where: whereClause,
      include: jobKitInclude,
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      jobKits: jobKits.map((kit) => formatJobKit(kit)),
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des kits de poste:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des kits de poste' },
      { status: 500 }
    );
  }
}
