
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!candidateId) {
      return NextResponse.json({ error: 'ID candidat requis' }, { status: 400 });
    }

    // Récupérer le profil du candidat pour connaître ses préférences
    const candidateProfile = await prisma.candidateProfile.findUnique({
      where: { userId: candidateId },
      select: {
        desiredPositions: true, // Legacy field
        skills: true,
        experience: true,
        city: true,
        isVerified: true,
        desiredPositionIds: {
          include: {
            position: true
          }
        }
      }
    });

    if (!candidateProfile) {
      return NextResponse.json({ error: 'Profil candidat non trouvé' }, { status: 404 });
    }

    // Construire la requête de base pour les offres approuvées
    let whereConditions: Prisma.JobOfferWhereInput = {
      moderationStatus: 'approved',
      isActive: true,
      startDate: {
        gte: new Date() // Offres avec date de début dans le futur ou aujourd'hui
      }
    };

    // Récupérer les positions désirées (nouveau système ou legacy)
    let desiredPositionIds: string[] = [];
    let desiredPositionNames: string[] = [];

    // Si le nouveau système de positions est utilisé
    if (candidateProfile.desiredPositionIds && candidateProfile.desiredPositionIds.length > 0) {
      type DesiredPositionRelation = NonNullable<typeof candidateProfile.desiredPositionIds>[number];
      const desiredPositionRecords: DesiredPositionRelation[] = candidateProfile.desiredPositionIds;
      desiredPositionIds = desiredPositionRecords.map((dp) => dp.position.id);
      desiredPositionNames = desiredPositionRecords.map((dp) => dp.position.name);
      
      whereConditions.positionId = {
        in: desiredPositionIds
      };
    } else if (candidateProfile.desiredPositions && candidateProfile.desiredPositions.length > 0) {
      // Legacy: recherche par nom de position (insensible à la casse) 
      desiredPositionNames = candidateProfile.desiredPositions;
      
      // Recherche d'abord par positions standardisées
      const standardPositions = await prisma.position.findMany({
        where: {
          isActive: true,
          name: {
            in: candidateProfile.desiredPositions,
            mode: 'insensitive' as const
          }
        }
      });

      if (standardPositions.length > 0) {
        whereConditions.positionId = {
          in: standardPositions.map(p => p.id)
        };
      } else {
        // Fallback: recherche legacy insensible à la casse
        whereConditions.OR = candidateProfile.desiredPositions.map((pos) => ({
          position: {
            contains: pos,
            mode: 'insensitive' as const
          }
        }));
      }
    }

    // Récupérer les candidatures existantes du candidat pour éviter de montrer les offres déjà postulées
    const existingApplications = await prisma.jobApplication.findMany({
      where: { candidateId },
      select: { jobOfferId: true }
    });

    const appliedJobIds = existingApplications.map(app => app.jobOfferId);
    if (appliedJobIds.length > 0) {
      whereConditions.id = {
        notIn: appliedJobIds
      };
    }

    // Récupérer les offres avec tous les détails nécessaires
    const jobOffers = await prisma.jobOffer.findMany({
      where: whereConditions,
      include: {
        recruiter: {
          include: {
            recruiterProfile: {
              select: {
                companyName: true,
                companyType: true,
                city: true,
                description: true,
                rating: true,
                totalReviews: true,
                isVerified: true,
                establishmentPhotos: true,
                hasAccommodation: true,
                accommodationDetails: true,
                accommodationPhotos: true,
                hasTransport: true,
                hasMeals: true,
                hasUniform: true,
                hasTraining: true,
                benefits: true,
                workEnvironment: true,
                teamSize: true,
                cityInfo: true,
                nearbyAttractions: true,
                publicTransport: true
              }
            }
          }
        },
        positionRef: true,
        jobKit: {
          select: {
            title: true,
            description: true,
            workspacePhotos: true,
            toolsPhotos: true,
            requiredSkills: true,
            preferredSkills: true,
            dailyTasks: true,
            weeklyTasks: true,
            specialTasks: true
          }
        }
      },
      orderBy: [
        { isUrgent: 'desc' }, // Offres urgentes en premier
        { createdAt: 'desc' }  // Plus récentes en premier
      ],
      take: limit
    });

    // Transformer les données pour l'interface
    const transformedOffers = jobOffers.map(offer => {
      // Calculer un score de correspondance simple
      let matchScore = 0;
      const reasons: string[] = [];

      // Score basé sur la correspondance de poste (nouveau système ou legacy)
      if (offer.positionRef && desiredPositionNames.some(name => 
        name.toLowerCase() === offer.positionRef!.name.toLowerCase())) {
        matchScore += 50;
        reasons.push('Poste correspond parfaitement');
      } else if (desiredPositionNames.some(name => 
        offer.position.toLowerCase().includes(name.toLowerCase()) || 
        name.toLowerCase().includes(offer.position.toLowerCase()))) {
        matchScore += 25;
        reasons.push('Poste partiellement correspondant');
      }

      // Score basé sur les compétences
      if (candidateProfile.skills && candidateProfile.skills.length > 0) {
        const offerSkills = [
          ...(offer.jobKit?.requiredSkills || []),
          ...(offer.jobKit?.preferredSkills || [])
        ].map(skill => skill.toLowerCase());
        
        const matchingSkills = candidateProfile.skills.filter(skill => 
          offerSkills.some(offerSkill => 
            offerSkill.includes(skill.toLowerCase()) || 
            skill.toLowerCase().includes(offerSkill)
          )
        );
        
        if (matchingSkills.length > 0) {
          matchScore += matchingSkills.length * 10;
          reasons.push(`${matchingSkills.length} compétence(s) correspondante(s)`);
        }
      }
      
      // Bonus pour les offres urgentes
      if (offer.isUrgent) {
        matchScore += 20;
        reasons.push('Offre urgente');
      }
      
      // Bonus pour les établissements vérifiés
      if (offer.recruiter.recruiterProfile?.isVerified) {
        matchScore += 15;
        reasons.push('Établissement vérifié');
      }
      
      // Bonus pour les offres récentes
      const daysSinceCreated = Math.floor((Date.now() - new Date(offer.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceCreated <= 7) {
        matchScore += 10;
        reasons.push('Offre récente');
      }

      return {
        id: offer.id,
        title: offer.title,
        position: offer.positionRef?.name || offer.position, // Utiliser le nom standardisé si disponible
        location: offer.location,
        contractType: offer.contractType,
        salary: offer.salary,
        description: offer.description,
        requirements: offer.requirements,
        startDate: offer.startDate,
        isUrgent: offer.isUrgent,
        createdAt: offer.createdAt,
        positionPhotos: offer.positionPhotos,
        workToolsPhotos: offer.workToolsPhotos,
        workEnvironmentDescription: offer.workEnvironmentDescription,
        benefits: offer.benefits,
        workSchedule: offer.workSchedule,
        dresscode: offer.dresscode,
        physicalRequirements: offer.physicalRequirements,
        languages: offer.languages,
        includesAccommodation: offer.includesAccommodation,
        accommodationDescription: offer.accommodationDescription,
        
        // Score et raisons de matching
        matchingScore: Math.min(matchScore, 100),
        matchingReasons: reasons,
        
        establishment: {
          companyName: offer.recruiter.recruiterProfile?.companyName || 'Entreprise',
          companyType: offer.recruiter.recruiterProfile?.companyType || '',
          city: offer.recruiter.recruiterProfile?.city || offer.location,
          description: offer.recruiter.recruiterProfile?.description,
          rating: offer.recruiter.recruiterProfile?.rating,
          totalReviews: offer.recruiter.recruiterProfile?.totalReviews,
          isVerified: offer.recruiter.recruiterProfile?.isVerified,
          establishmentPhotos: offer.recruiter.recruiterProfile?.establishmentPhotos || [],
          hasAccommodation: offer.recruiter.recruiterProfile?.hasAccommodation || false,
          accommodationDetails: offer.recruiter.recruiterProfile?.accommodationDetails,
          accommodationPhotos: offer.recruiter.recruiterProfile?.accommodationPhotos || [],
          hasTransport: offer.recruiter.recruiterProfile?.hasTransport || false,
          hasMeals: offer.recruiter.recruiterProfile?.hasMeals || false,
          hasUniform: offer.recruiter.recruiterProfile?.hasUniform || false,
          hasTraining: offer.recruiter.recruiterProfile?.hasTraining || false,
          benefits: offer.recruiter.recruiterProfile?.benefits || [],
          workEnvironment: offer.recruiter.recruiterProfile?.workEnvironment,
          teamSize: offer.recruiter.recruiterProfile?.teamSize,
          cityInfo: offer.recruiter.recruiterProfile?.cityInfo,
          nearbyAttractions: offer.recruiter.recruiterProfile?.nearbyAttractions || [],
          publicTransport: offer.recruiter.recruiterProfile?.publicTransport
        },
        jobKit: offer.jobKit ? {
          title: offer.jobKit.title,
          description: offer.jobKit.description,
          workspacePhotos: offer.jobKit.workspacePhotos,
          toolsPhotos: offer.jobKit.toolsPhotos,
          requiredSkills: offer.jobKit.requiredSkills,
          preferredSkills: offer.jobKit.preferredSkills,
          dailyTasks: offer.jobKit.dailyTasks,
          weeklyTasks: offer.jobKit.weeklyTasks,
          specialTasks: offer.jobKit.specialTasks
        } : null
      };
    });

    // Trier par score de correspondance décroissant
    transformedOffers.sort((a, b) => b.matchingScore - a.matchingScore);

    return NextResponse.json({
      success: true,
      offers: transformedOffers,
      total: transformedOffers.length,
      candidateProfile: {
        desiredPositions: desiredPositionNames,
        skills: candidateProfile.skills,
        isVerified: candidateProfile.isVerified,
        city: candidateProfile.city
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des offres recommandées:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Méthode POST pour compatibilité
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { candidateId, limit = 20, offset = 0 } = body;

    if (!candidateId) {
      return NextResponse.json({ error: 'candidateId requis' }, { status: 400 });
    }

    // Rediriger vers GET avec les paramètres appropriés
    const url = new URL(request.url);
    url.searchParams.set('candidateId', candidateId);
    url.searchParams.set('limit', limit.toString());
    
    // Appeler GET avec les mêmes paramètres
    const getRequest = new NextRequest(url.toString(), {
      method: 'GET',
      headers: request.headers
    });

    return GET(getRequest);

  } catch (error) {
    console.error('Erreur POST:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
