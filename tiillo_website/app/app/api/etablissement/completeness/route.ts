
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Calcul du score de complétude selon les règles du cahier des charges
async function calculateCompletenessScore(recruiterId: string, entityType: string, entityId: string) {
  let overallScore = 0;
  let profileScore = 0;
  let mediaScore = 0;
  let infoScore = 0;
  let missingElements: string[] = [];
  let blockers: string[] = [];

  try {
    switch (entityType) {
      case 'profile':
        const profile = await prisma.recruiterProfile.findUnique({
          where: { userId: recruiterId },
          include: {
            user: true
          }
        });

        if (profile) {
          // Éléments obligatoires du profil (selon cahier des charges)
          const requiredFields = {
            companyName: profile.companyName,
            companyType: profile.companyType,
            address: profile.address,
            city: profile.city,
            phone: profile.phone,
            description: profile.description,
            logo: profile.logo
          };

          let completedRequired = 0;
          const totalRequired = Object.keys(requiredFields).length;

          Object.entries(requiredFields).forEach(([key, value]) => {
            if (value && value.trim() !== '') {
              completedRequired++;
            } else {
              missingElements.push(`Champ obligatoire: ${key}`);
              if (['companyName', 'address', 'city'].includes(key)) {
                blockers.push(`Champ critique manquant: ${key}`);
              }
            }
          });

          profileScore = Math.round((completedRequired / totalRequired) * 100);

          // Score médias
          const establishmentPhotos = profile.establishmentPhotos || [];
          if (establishmentPhotos.length >= 3) {
            mediaScore = 100;
          } else if (establishmentPhotos.length > 0) {
            mediaScore = Math.round((establishmentPhotos.length / 3) * 100);
          } else {
            mediaScore = 0;
            missingElements.push('Au moins 3 photos de l\'établissement');
          }

          // Score informations détaillées
          let infoCount = 0;
          const infoFields = [
            profile.hasAccommodation,
            profile.hasTransport,
            profile.hasMeals,
            profile.hasUniform,
            profile.hasTraining,
            profile.benefits?.length > 0,
            profile.workEnvironment,
            profile.teamSize,
            profile.cityInfo
          ];

          infoFields.forEach(field => {
            if (field) infoCount++;
          });

          infoScore = Math.round((infoCount / infoFields.length) * 100);
        }
        break;

      case 'job_kit':
        const jobKit = await prisma.jobKit.findUnique({
          where: { id: entityId }
        });

        if (jobKit) {
          // Éléments obligatoires pour un kit de poste
          const requiredElements = [
            jobKit.position,
            jobKit.title,
            jobKit.description,
            jobKit.workspacePhotos?.length >= 2,
            jobKit.toolsPhotos?.length >= 1,
            jobKit.dailyTasks?.length > 0,
            jobKit.requiredSkills?.length > 0
          ];

          const completed = requiredElements.filter(Boolean).length;
          profileScore = Math.round((completed / requiredElements.length) * 100);

          // Photos obligatoires
          const workspacePhotos = jobKit.workspacePhotos?.length || 0;
          const toolsPhotos = jobKit.toolsPhotos?.length || 0;

          if (workspacePhotos < 2) {
            missingElements.push(`Photos poste de travail: ${workspacePhotos}/2 minimum`);
            blockers.push('Photos poste de travail insuffisantes');
          }

          if (toolsPhotos < 1) {
            missingElements.push('Au moins 1 photo des outils/équipements');
            blockers.push('Photo outils/équipements manquante');
          }

          mediaScore = Math.min(100, Math.round(((workspacePhotos / 2) + (toolsPhotos / 1)) * 50));
        }
        break;

      case 'accommodation_unit':
        const unit = await prisma.accommodationUnit.findUnique({
          where: { id: entityId }
        });

        if (unit) {
          // Éléments obligatoires pour un hébergement
          const requiredFields = [
            unit.name,
            unit.type,
            unit.capacity > 0,
            unit.description,
            unit.photos?.length >= 3
          ];

          const completed = requiredFields.filter(Boolean).length;
          profileScore = Math.round((completed / requiredFields.length) * 100);

          // Photos obligatoires
          const photosCount = unit.photos?.length || 0;
          if (photosCount < 3) {
            missingElements.push(`Photos hébergement: ${photosCount}/3 minimum`);
            blockers.push('Photos hébergement insuffisantes');
          }

          mediaScore = Math.min(100, Math.round((photosCount / 3) * 100));
        }
        break;

      case 'job_offer':
        const offer = await prisma.jobOffer.findUnique({
          where: { id: entityId },
          include: {
            jobKit: true
          }
        });

        if (offer) {
          // Vérification SIRET obligatoire
          const recruiterProfile = await prisma.recruiterProfile.findUnique({
            where: { userId: recruiterId }
          });

          if (!recruiterProfile?.siretValidated) {
            blockers.push('SIRET non vérifié - Publication impossible');
          }

          // Éléments obligatoires pour une offre
          const requiredFields = [
            offer.title,
            offer.position,
            offer.description,
            offer.contractType,
            offer.location,
            offer.salary
          ];

          const completed = requiredFields.filter(field => field && field.trim() !== '').length;
          profileScore = Math.round((completed / requiredFields.length) * 100);

          // Kit de poste associé
          if (offer.jobKitId && offer.jobKit) {
            const kitScore = await calculateCompletenessScore(recruiterId, 'job_kit', offer.jobKitId);
            if (kitScore.overallScore < 80) {
              missingElements.push('Kit de poste incomplet');
              if (kitScore.blockers.length > 0) {
                blockers.push('Kit de poste avec éléments bloquants');
              }
            }
          } else {
            missingElements.push('Kit de poste non associé (recommandé)');
          }

          // Photos du poste
          const positionPhotos = offer.positionPhotos?.length || 0;
          if (positionPhotos < 2) {
            missingElements.push(`Photos du poste: ${positionPhotos}/2 recommandées`);
          }

          mediaScore = Math.min(100, Math.round((positionPhotos / 2) * 100));
        }
        break;
    }

    // Calcul du score global
    overallScore = Math.round((profileScore + mediaScore + infoScore) / 3);

    return {
      overallScore,
      profileScore,
      mediaScore,
      infoScore,
      missingElements,
      blockers,
      canPublish: blockers.length === 0 && overallScore >= 70
    };

  } catch (error) {
    console.error('Erreur calcul score complétude:', error);
    return {
      overallScore: 0,
      profileScore: 0,
      mediaScore: 0,
      infoScore: 0,
      missingElements: ['Erreur de calcul'],
      blockers: ['Erreur technique'],
      canPublish: false
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    const { recruiterId, entityType, entityId } = await request.json();

    if (!recruiterId || !entityType) {
      return NextResponse.json(
        { success: false, error: 'Paramètres manquants' },
        { status: 400 }
      );
    }

    // Calcul du score
    const scoreData = await calculateCompletenessScore(recruiterId, entityType, entityId);

    // Enregistrement ou mise à jour du score
    const completenessScore = await prisma.completenessScore.upsert({
      where: {
        recruiterId_entityType_entityId: {
          recruiterId,
          entityType,
          entityId: entityId || recruiterId
        }
      },
      update: {
        overallScore: scoreData.overallScore,
        profileScore: scoreData.profileScore,
        mediaScore: scoreData.mediaScore,
        infoScore: scoreData.infoScore,
        missingElements: scoreData.missingElements,
        blockers: scoreData.blockers,
        lastCalculated: new Date()
      },
      create: {
        recruiterId,
        entityType,
        entityId: entityId || recruiterId,
        overallScore: scoreData.overallScore,
        profileScore: scoreData.profileScore,
        mediaScore: scoreData.mediaScore,
        infoScore: scoreData.infoScore,
        missingElements: scoreData.missingElements,
        blockers: scoreData.blockers,
        lastCalculated: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      completeness: {
        ...scoreData,
        id: completenessScore.id,
        lastCalculated: completenessScore.lastCalculated
      }
    });

  } catch (error) {
    console.error('Erreur API complétude:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');
    const entityType = searchParams.get('entityType');

    if (!recruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    let whereClause: any = { recruiterId };
    if (entityType) {
      whereClause.entityType = entityType;
    }

    const scores = await prisma.completenessScore.findMany({
      where: whereClause,
      orderBy: { lastCalculated: 'desc' }
    });

    return NextResponse.json({
      success: true,
      scores
    });

  } catch (error) {
    console.error('Erreur récupération scores:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
