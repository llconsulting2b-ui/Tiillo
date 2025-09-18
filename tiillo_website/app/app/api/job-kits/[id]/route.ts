import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

const arrayFrom = (value: any): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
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
      isTemplate,
      isActive,
    } = body;

    if (!recruiterId) {
      return NextResponse.json({ message: 'recruiterId requis' }, { status: 400 });
    }

    const existing = await prisma.jobKit.findUnique({
      where: { id: params.id },
    });

    if (!existing || existing.recruiterId !== recruiterId) {
      return NextResponse.json({ message: 'Kit introuvable' }, { status: 404 });
    }

    if (workspacePhotos && workspacePhotos.length < 2) {
      return NextResponse.json({ message: 'Au moins 2 photos du poste sont requises' }, { status: 400 });
    }

    if (toolsPhotos && toolsPhotos.length < 1) {
      return NextResponse.json({ message: 'Au moins 1 photo des outils est requise' }, { status: 400 });
    }

    const updated = await prisma.jobKit.update({
      where: { id: params.id },
      data: {
        position: position ?? existing.position,
        title: title ?? existing.title,
        description: description ?? existing.description,
        workspacePhotos: workspacePhotos ?? existing.workspacePhotos,
        toolsPhotos: toolsPhotos ?? existing.toolsPhotos,
        dailyTasks: dailyTasks ? arrayFrom(dailyTasks) : existing.dailyTasks,
        weeklyTasks: weeklyTasks ? arrayFrom(weeklyTasks) : existing.weeklyTasks,
        specialTasks: specialTasks ? arrayFrom(specialTasks) : existing.specialTasks,
        requiredSkills: requiredSkills ? arrayFrom(requiredSkills) : existing.requiredSkills,
        preferredSkills: preferredSkills ? arrayFrom(preferredSkills) : existing.preferredSkills,
        physicalRequirements: physicalRequirements ?? existing.physicalRequirements,
        workingHours: workingHours ?? existing.workingHours,
        dresscode: dresscode ?? existing.dresscode,
        providedEquipment: providedEquipment ? arrayFrom(providedEquipment) : existing.providedEquipment,
        requiredEquipment: requiredEquipment ? arrayFrom(requiredEquipment) : existing.requiredEquipment,
        trainingProvided: trainingProvided ?? existing.trainingProvided,
        careerProgression: careerProgression ?? existing.careerProgression,
        mentorship: mentorship ?? existing.mentorship,
        seasonalRequirements: seasonalRequirements ?? existing.seasonalRequirements,
        languageRequirements: languageRequirements ? arrayFrom(languageRequirements) : existing.languageRequirements,
        isTemplate: isTemplate ?? existing.isTemplate,
        isActive: isActive ?? existing.isActive,
      },
    });

    return NextResponse.json({ message: 'Kit de poste mis à jour', jobKit: updated });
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
