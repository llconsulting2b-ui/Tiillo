
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { candidateId, limit = 20, offset = 0 } = body;

    if (!candidateId) {
      return NextResponse.json({ error: 'candidateId requis' }, { status: 400 });
    }

    // Récupérer le profil du candidat pour connaître ses préférences
    const candidateProfile = await prisma.candidateProfile.findUnique({
      where: { userId: candidateId },
      include: {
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

    // Récupérer toutes les positions désirées (legacy + nouveau système)
    let desiredPositions: string[] = [];
    
    // Legacy field
    if (candidateProfile.desiredPositions && candidateProfile.desiredPositions.length > 0) {
      desiredPositions = [...candidateProfile.desiredPositions];
    }
    
    // New field
    if (candidateProfile.desiredPositionIds && candidateProfile.desiredPositionIds.length > 0) {
      const newPositions = candidateProfile.desiredPositionIds.map(dp => dp.position.name);
      desiredPositions = [...desiredPositions, ...newPositions];
    }
    
    // Supprimer les doublons
    desiredPositions = [...new Set(desiredPositions)];

    // Construire la requête de base
    let whereConditions: any = {
      moderationStatus: 'approved',
      isActive: true,
      AND: [
        {
          OR: [
            { startDate: { gte: new Date() } }, // Offres avec date de début dans le futur
            { startDate: null } // Offres sans date de début spécifiée
          ]
        }
      ]
    };

    // Si le candidat a des postes souhaités, ajouter le filtre de position
    if (desiredPositions.length > 0) {
      // Recherche flexible qui inclut les correspondances partielles
      const positionConditions = desiredPositions.flatMap(position => [
        { position: { contains: position, mode: 'insensitive' } },
        { title: { contains: position, mode: 'insensitive' } }
      ]);
      
      whereConditions.AND.push({ OR: positionConditions });
    } else {
      // Si pas de position définie, montrer toutes les offres
      console.log(`Candidat ${candidateId} sans positions définies - affichage de toutes les offres`);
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
            recruiterProfile: true,
            accommodationUnits: {
              orderBy: { createdAt: 'desc' }
            }
          }
        },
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
      skip: offset,
      take: limit
    });

    // Transformer les données pour l'interface
    const transformedOffers = jobOffers.map(offer => {
      const profile = offer.recruiter.recruiterProfile;
      const draft = (profile?.draftData as Record<string, any> | null) ?? null;

      const arrayFallback = (primary?: string[] | null, fallback?: any, defaultValue: string[] = []) => {
        if (primary && primary.length > 0) return primary;
        if (Array.isArray(fallback) && fallback.length > 0) return fallback;
        return defaultValue;
      };

      const boolFallback = (primary?: boolean | null, fallback?: any, defaultValue = false) => {
        if (typeof primary === 'boolean') return primary;
        if (typeof fallback === 'boolean') return fallback;
        return defaultValue;
      };

      const stringFallback = (primary?: string | null, fallback?: any, defaultValue: string | null = null) => {
        if (typeof primary === 'string' && primary.trim().length > 0) return primary;
        if (typeof fallback === 'string' && fallback.trim().length > 0) return fallback;
        return defaultValue;
      };

      const numberFallback = (primary?: number | null, fallback?: any, defaultValue: number | null = null) => {
        if (typeof primary === 'number') return primary;
        if (typeof fallback === 'number') return fallback;
        return defaultValue;
      };

      const heroImage = stringFallback(profile?.heroImage, draft?.heroImage);
      const brandPhotos = arrayFallback(profile?.brandPhotos, draft?.brandPhotos);
      const teamPhotos = arrayFallback(profile?.teamPhotos, draft?.teamPhotos);
      const establishmentPhotos = arrayFallback(profile?.establishmentPhotos, draft?.establishmentPhotos);
      const accommodationPhotos = arrayFallback(profile?.accommodationPhotos, draft?.accommodationPhotos);
      const benefits = arrayFallback(profile?.benefits, draft?.benefits, []);
      const brandValues = arrayFallback(profile?.brandValues, draft?.brandValues, []);
      const nearbyAttractions = arrayFallback(profile?.nearbyAttractions, draft?.nearbyAttractions, []);

      const socialLinks = (profile?.socialLinks as Record<string, string> | null)
        ?? (typeof draft?.socialLinks === 'object' ? draft.socialLinks : null);

      const openingHours = (profile?.openingHours as Record<string, any> | null)
        ?? (typeof draft?.openingHours === 'object' ? draft.openingHours : null);

      const description = stringFallback(profile?.description, draft?.description, offer.description);
      const workEnvironment = stringFallback(profile?.workEnvironment, draft?.workEnvironment);
      const cityInfo = stringFallback(profile?.cityInfo, draft?.cityInfo);
      const publicTransport = stringFallback(profile?.publicTransport, draft?.publicTransport);
      const accommodationDetails = stringFallback(profile?.accommodationDetails, draft?.accommodationDetails);
      const website = stringFallback(profile?.website, draft?.website);
      const phone = stringFallback(profile?.phone, draft?.phone);
      const address = stringFallback(profile?.address, draft?.address);
      const postalCode = stringFallback(profile?.postalCode, draft?.postalCode);
      const brandSlogan = stringFallback(profile?.brandSlogan, draft?.brandSlogan);
      const ownerName = stringFallback(profile?.ownerName, draft?.ownerName);
      const ownerRole = stringFallback(profile?.ownerRole, draft?.ownerRole);
      const ownerMessage = stringFallback(profile?.ownerMessage, draft?.ownerMessage);
      const ownerPhoto = stringFallback(profile?.ownerPhoto, draft?.ownerPhoto);
      const brandStory = stringFallback(profile?.brandStory, draft?.brandStory);

      return {
        id: offer.id,
        title: offer.title,
        position: offer.position,
        location: offer.location,
        contractType: offer.contractType,
        salary: offer.salary,
        description: offer.description,
        requirements: offer.requirements,
        startDate: offer.startDate,
        isUrgent: offer.isUrgent,
        createdAt: offer.createdAt.toISOString(),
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
        establishment: {
          companyName: profile?.companyName || stringFallback(undefined, draft?.companyName, 'Entreprise')!,
          companyType: profile?.companyType || stringFallback(undefined, draft?.companyType, '' )!,
          city: profile?.city || draft?.city || offer.location,
          description,
          rating: numberFallback(profile?.rating, draft?.rating),
          totalReviews: numberFallback(profile?.totalReviews, draft?.totalReviews, 0) ?? 0,
          isVerified: boolFallback(profile?.isVerified, draft?.isVerified),
          establishmentPhotos,
          heroImage,
          brandPhotos,
          logo: stringFallback(profile?.logo, draft?.logo),
          brandSlogan,
          hasAccommodation: boolFallback(profile?.hasAccommodation, draft?.hasAccommodation),
          accommodationDetails,
          accommodationPhotos,
          hasTransport: boolFallback(profile?.hasTransport, draft?.hasTransport),
          hasMeals: boolFallback(profile?.hasMeals, draft?.hasMeals),
          hasUniform: boolFallback(profile?.hasUniform, draft?.hasUniform),
          hasTraining: boolFallback(profile?.hasTraining, draft?.hasTraining),
          benefits,
          workEnvironment,
          teamSize: numberFallback(profile?.teamSize, draft?.teamSize),
          cityInfo,
          nearbyAttractions,
          publicTransport,
          address,
          postalCode,
          website,
          phone,
          contactEmail: stringFallback(profile?.contactEmail, draft?.contactEmail, offer.recruiter.email),
          socialLinks,
          openingHours,
          ownerName,
          ownerRole,
          ownerMessage,
          ownerPhoto,
          brandValues,
          brandStory,
          accommodations: offer.recruiter.accommodationUnits?.map((unit) => ({
            id: unit.id,
            name: unit.name,
            type: unit.type,
            capacity: unit.capacity,
            description: unit.description,
            surface: unit.surface,
            address: unit.address,
            monthlyRent: unit.monthlyRent,
            photos: unit.photos,
            numberOfRooms: unit.numberOfRooms,
            hasCommonArea: unit.hasCommonArea,
            isAvailable: unit.isAvailable,
            transportInfo: unit.transportInfo,
            utilitiesIncluded: unit.utilitiesIncluded,
            linensProvided: unit.linensProvided,
            cleaningIncluded: unit.cleaningIncluded,
            hasKitchen: unit.hasKitchen,
            hasPrivateBathroom: unit.hasPrivateBathroom
          })) || []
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

    // Calculer le score de correspondance basique pour chaque offre
    const scoredOffers = transformedOffers.map(offer => {
      let score = 0;
      
      // Score basé sur la correspondance de poste (utilise les positions combinées)
      const positionMatch = desiredPositions.some(position => 
        offer.position.toLowerCase().includes(position.toLowerCase()) ||
        position.toLowerCase().includes(offer.position.toLowerCase()) ||
        offer.title.toLowerCase().includes(position.toLowerCase())
      );
      
      if (positionMatch) {
        score += 50;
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
        
        score += matchingSkills.length * 10;
      }
      
      // Bonus pour les offres urgentes
      if (offer.isUrgent) {
        score += 20;
      }
      
      // Bonus pour les établissements vérifiés
      if (offer.establishment.isVerified) {
        score += 15;
      }
      
      // Bonus pour les offres récentes
      const daysSinceCreated = Math.floor((Date.now() - new Date(offer.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceCreated <= 7) {
        score += 10;
      }
      
      // Si le candidat n'a pas de positions définies, donner un score de base à toutes les offres
      if (desiredPositions.length === 0) {
        score = Math.max(score, 25); // Score minimum pour assurer la visibilité
      }
      
      return { ...offer, matchScore: score };
    });

    // Trier par score de correspondance décroissant
    scoredOffers.sort((a, b) => b.matchScore - a.matchScore);

    // Grouper les offres par établissement
    const groupedByEstablishment = new Map();
    
    scoredOffers.forEach(offer => {
      const establishmentKey = offer.establishment.companyName + '_' + offer.establishment.city;
      
      if (!groupedByEstablishment.has(establishmentKey)) {
        groupedByEstablishment.set(establishmentKey, {
          establishment: offer.establishment,
          offers: [],
          totalOffers: 0,
          highestScore: offer.matchScore,
          mostRecentDate: offer.createdAt,
          hasUrgentOffer: offer.isUrgent
        });
      }
      
      const group = groupedByEstablishment.get(establishmentKey);
      group.offers.push(offer);
      group.totalOffers += 1;
      group.highestScore = Math.max(group.highestScore, offer.matchScore);
      group.mostRecentDate = new Date(Math.max(new Date(group.mostRecentDate).getTime(), new Date(offer.createdAt).getTime()));
      group.hasUrgentOffer = group.hasUrgentOffer || offer.isUrgent;
    });

    // Convertir en tableau et trier les groupes
    const establishmentGroups = Array.from(groupedByEstablishment.values())
      .sort((a, b) => {
        // D'abord les offres urgentes
        if (a.hasUrgentOffer && !b.hasUrgentOffer) return -1;
        if (!a.hasUrgentOffer && b.hasUrgentOffer) return 1;
        // Ensuite par score
        if (a.highestScore !== b.highestScore) return b.highestScore - a.highestScore;
        // Enfin par date
        return new Date(b.mostRecentDate).getTime() - new Date(a.mostRecentDate).getTime();
      });

    // Appliquer la pagination aux groupes d'établissements
    const paginatedGroups = establishmentGroups.slice(offset, offset + limit);

    return NextResponse.json({
      success: true,
      establishmentGroups: paginatedGroups,
      total: establishmentGroups.length,
      totalOffers: scoredOffers.length,
      hasMore: offset + limit < establishmentGroups.length,
      candidateProfile: {
        desiredPositions: candidateProfile.desiredPositions,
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
