import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { formatJobKit, jobKitInclude, toStringArray } from '../helpers';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    const jobKit = await prisma.jobKit.findUnique({
      where: { id: params.id },
      include: jobKitInclude,
    });

    if (!jobKit) {
      return NextResponse.json({ message: 'Kit introuvable' }, { status: 404 });
    }

    if (recruiterId && jobKit.recruiterId !== recruiterId) {
      return NextResponse.json({ message: 'Accès non autorisé' }, { status: 403 });
    }

    return NextResponse.json({ jobKit: formatJobKit(jobKit) });
  } catch (error) {
    console.error('Erreur récupération job kit:', error);
    return NextResponse.json({ message: 'Erreur lors de la récupération du kit' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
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
    } = body;

    if (!recruiterId) {
      return NextResponse.json({ message: 'recruiterId requis' }, { status: 400 });
    }

    const existing = await prisma.jobKit.findUnique({
      where: { id: params.id },
      include: jobKitInclude,
    });

    if (!existing || existing.recruiterId !== recruiterId) {
      return NextResponse.json({ message: 'Kit introuvable' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};

    if (typeof position !== 'undefined') updateData.position = position;
    if (typeof positionId !== 'undefined') updateData.positionId = positionId;
    if (typeof title !== 'undefined') updateData.title = title;
    if (typeof description !== 'undefined') updateData.description = description;

    if (typeof workspacePhotos !== 'undefined') {
      const workspaceArray = toStringArray(workspacePhotos);
      if (workspaceArray.length < 2) {
        return NextResponse.json(
          { message: 'Au moins 2 photos du poste sont requises' },
          { status: 400 }
        );
      }
      updateData.workspacePhotos = workspaceArray;
    }

    if (typeof toolsPhotos !== 'undefined') {
      const toolsArray = toStringArray(toolsPhotos);
      if (toolsArray.length < 1) {
        return NextResponse.json(
          { message: 'Au moins 1 photo des outils est requise' },
          { status: 400 }
        );
      }
      updateData.toolsPhotos = toolsArray;
    }

    if (typeof dailyTasks !== 'undefined') updateData.dailyTasks = toStringArray(dailyTasks);
    if (typeof weeklyTasks !== 'undefined') updateData.weeklyTasks = toStringArray(weeklyTasks);
    if (typeof specialTasks !== 'undefined') updateData.specialTasks = toStringArray(specialTasks);
    if (typeof requiredSkills !== 'undefined') updateData.requiredSkills = toStringArray(requiredSkills);
    if (typeof preferredSkills !== 'undefined') updateData.preferredSkills = toStringArray(preferredSkills);
    if (typeof providedEquipment !== 'undefined') updateData.providedEquipment = toStringArray(providedEquipment);
    if (typeof requiredEquipment !== 'undefined') updateData.requiredEquipment = toStringArray(requiredEquipment);
    if (typeof languageRequirements !== 'undefined') updateData.languageRequirements = toStringArray(languageRequirements);

    if (typeof physicalRequirements !== 'undefined') {
      updateData.physicalRequirements =
        typeof physicalRequirements === 'string' ? physicalRequirements : null;
    }

    if (typeof workingHours !== 'undefined') {
      updateData.workingHours = typeof workingHours === 'string' ? workingHours : null;
    }

    if (typeof dresscode !== 'undefined') {
      updateData.dresscode = typeof dresscode === 'string' ? dresscode : null;
    }

    if (typeof trainingProvided !== 'undefined') {
      updateData.trainingProvided = typeof trainingProvided === 'string' ? trainingProvided : null;
    }

    if (typeof careerProgression !== 'undefined') {
      updateData.careerProgression =
        typeof careerProgression === 'string' ? careerProgression : null;
    }

    if (typeof seasonalRequirements !== 'undefined') {
      updateData.seasonalRequirements =
        typeof seasonalRequirements === 'string' ? seasonalRequirements : null;
    }

    if (typeof mentorship !== 'undefined') {
      updateData.mentorship = Boolean(mentorship);
    }

    if (typeof isTemplate !== 'undefined') {
      updateData.isTemplate = Boolean(isTemplate);
    }

    if (typeof isActive !== 'undefined') {
      updateData.isActive = Boolean(isActive);
    }

    const updated = await prisma.jobKit.update({
      where: { id: params.id },
      data: updateData,
      include: jobKitInclude,
    });

    return NextResponse.json({ message: 'Kit de poste mis à jour', jobKit: formatJobKit(updated) });
  } catch (error) {
    console.error('Erreur update job kit:', error);
    return NextResponse.json({ message: 'Erreur lors de la mise à jour du kit' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json({ message: 'recruiterId requis' }, { status: 400 });
    }

    const existing = await prisma.jobKit.findUnique({ where: { id: params.id } });
    if (!existing || existing.recruiterId !== recruiterId) {
      return NextResponse.json({ message: 'Kit introuvable' }, { status: 404 });
    }

    await prisma.jobKit.delete({ where: { id: params.id } });
    return NextResponse.json({ message: 'Kit supprimé' });
  } catch (error) {
    console.error('Erreur suppression job kit:', error);
    return NextResponse.json({ message: 'Erreur lors de la suppression du kit' }, { status: 500 });
  }
}
