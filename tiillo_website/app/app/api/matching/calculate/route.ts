
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

interface MatchingResult {
  score: number;
  jobOfferId: string;
  reasons: string[];
  jobOffer: any;
}

function calculateMatchingScore(candidate: any, jobOffer: any): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const maxScore = 100;

  // 1. Correspondance des compétences (30%)
  if (candidate.skills && jobOffer.requiredSkills) {
    const candidateSkills = candidate.skills.map((s: string) => s.toLowerCase());
    const requiredSkills = jobOffer.requiredSkills.map((s: string) => s.toLowerCase());
    
    const matchingSkills = candidateSkills.filter((skill: string) => 
      requiredSkills.some((required: string) => required.includes(skill) || skill.includes(required))
    );
    
    const skillsScore = (matchingSkills.length / requiredSkills.length) * 30;
    score += skillsScore;
    
    if (matchingSkills.length > 0) {
      reasons.push(`${matchingSkills.length} compétence(s) correspondante(s)`);
    }
  }

  // 2. Correspondance du poste désiré (25%)
  if (candidate.desiredPositions && jobOffer.position) {
    const hasMatchingPosition = candidate.desiredPositions.some((desired: string) => 
      desired.toLowerCase().includes(jobOffer.position.toLowerCase()) ||
      jobOffer.position.toLowerCase().includes(desired.toLowerCase())
    );
    
    if (hasMatchingPosition) {
      score += 25;
      reasons.push('Poste correspond aux souhaits');
    }
  }

  // 3. Correspondance géographique (20%)
  if (candidate.city && jobOffer.location) {
    const candidateCity = candidate.city.toLowerCase();
    const jobLocation = jobOffer.location.toLowerCase();
    
    if (candidateCity === jobLocation) {
      score += 20;
      reasons.push('Même ville');
    } else if (jobLocation.includes(candidateCity) || candidateCity.includes(jobLocation)) {
      score += 15;
      reasons.push('Région proche');
    }
  }

  // 4. Correspondance du salaire (15%)
  if (candidate.desiredSalary && jobOffer.salaryMin) {
    const candidateSalary = typeof candidate.desiredSalary === 'string' 
      ? parseInt(candidate.desiredSalary.replace(/\D/g, ''))
      : candidate.desiredSalary;
    const jobSalaryMin = typeof jobOffer.salaryMin === 'string'
      ? parseInt(jobOffer.salaryMin.replace(/\D/g, ''))
      : jobOffer.salaryMin;
    const jobSalaryMax = jobOffer.salaryMax 
      ? (typeof jobOffer.salaryMax === 'string' ? parseInt(jobOffer.salaryMax.replace(/\D/g, '')) : jobOffer.salaryMax)
      : jobSalaryMin * 1.2;

    if (candidateSalary >= jobSalaryMin && candidateSalary <= jobSalaryMax) {
      score += 15;
      reasons.push('Salaire correspond aux attentes');
    } else if (Math.abs(candidateSalary - jobSalaryMin) / jobSalaryMin <= 0.1) {
      score += 10;
      reasons.push('Salaire proche des attentes');
    }
  }

  // 5. Bonus pour l'expérience (10%)
  if (candidate.experience && jobOffer.experienceRequired) {
    const candidateExp = extractYearsOfExperience(candidate.experience);
    const requiredExp = extractYearsOfExperience(jobOffer.experienceRequired);
    
    if (candidateExp >= requiredExp) {
      score += 10;
      reasons.push('Expérience suffisante');
    } else if (candidateExp >= requiredExp * 0.8) {
      score += 5;
      reasons.push('Expérience presque suffisante');
    }
  }

  // Normaliser le score sur 100
  return { 
    score: Math.min(score, maxScore), 
    reasons: reasons.length > 0 ? reasons : ['Correspondance générale'] 
  };
}

function extractYearsOfExperience(experienceText: string): number {
  const match = experienceText.match(/(\d+)\s*ans?/i);
  return match ? parseInt(match[1]) : 0;
}

// POST - Calculer le matching entre un candidat et une offre spécifique
export async function POST(request: NextRequest) {
  try {
    const { candidateId, jobOfferId } = await request.json();

    if (!candidateId || !jobOfferId) {
      return NextResponse.json(
        { error: 'candidateId et jobOfferId sont requis' },
        { status: 400 }
      );
    }

    // Récupérer les données du candidat
    const candidate = await prisma.user.findUnique({
      where: { id: candidateId },
      include: {
        candidateProfile: true
      }
    });

    if (!candidate || !candidate.candidateProfile) {
      return NextResponse.json(
        { error: 'Candidat non trouvé' },
        { status: 404 }
      );
    }

    // Récupérer les données de l'offre
    const jobOffer = await prisma.jobOffer.findUnique({
      where: { id: jobOfferId },
      include: {
        recruiter: {
          include: {
            recruiterProfile: true
          }
        }
      }
    });

    if (!jobOffer) {
      return NextResponse.json(
        { error: 'Offre d\'emploi non trouvée' },
        { status: 404 }
      );
    }

    // Calculer le score de matching
    const matching = calculateMatchingScore(candidate.candidateProfile, jobOffer);

    return NextResponse.json({
      success: true,
      matching: {
        score: matching.score,
        reasons: matching.reasons,
        candidateId,
        jobOfferId,
        jobOffer: {
          id: jobOffer.id,
          title: jobOffer.title,
          position: jobOffer.position,
          location: jobOffer.location,
          companyName: jobOffer.recruiter.recruiterProfile?.companyName
        }
      }
    });

  } catch (error) {
    console.error('Erreur calcul matching:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors du calcul de matching' },
      { status: 500 }
    );
  }
}

// GET - Obtenir les meilleures offres pour un candidat
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!candidateId) {
      return NextResponse.json(
        { error: 'candidateId est requis' },
        { status: 400 }
      );
    }

    // Récupérer les données du candidat
    const candidate = await prisma.user.findUnique({
      where: { id: candidateId },
      include: {
        candidateProfile: true
      }
    });

    if (!candidate || !candidate.candidateProfile) {
      return NextResponse.json(
        { error: 'Candidat non trouvé' },
        { status: 404 }
      );
    }

    // Récupérer toutes les offres actives
    const jobOffers = await prisma.jobOffer.findMany({
      where: {
        isActive: true,
        // Exclure les offres pour lesquelles le candidat a déjà postulé
        NOT: {
          applications: {
            some: {
              candidateId: candidateId
            }
          }
        }
      },
      include: {
        recruiter: {
          include: {
            recruiterProfile: true
          }
        },
        applications: true
      },
      take: 50 // Limiter pour les performances
    });

    // Calculer le score pour chaque offre
    const matchingResults: MatchingResult[] = [];

    for (const jobOffer of jobOffers) {
      const matching = calculateMatchingScore(candidate.candidateProfile, jobOffer);
      
      matchingResults.push({
        score: matching.score,
        jobOfferId: jobOffer.id,
        reasons: matching.reasons,
        jobOffer: {
          id: jobOffer.id,
          title: jobOffer.title,
          position: jobOffer.position,
          location: jobOffer.location,
          contractType: jobOffer.contractType,
          salary: jobOffer.salary,
          description: jobOffer.description,
          isUrgent: jobOffer.isUrgent,
          createdAt: jobOffer.createdAt,
          companyName: jobOffer.recruiter.recruiterProfile?.companyName || 'Établissement',
          companyType: jobOffer.recruiter.recruiterProfile?.companyType,
          isVerified: jobOffer.recruiter.recruiterProfile?.isVerified || false
        }
      });
    }

    // Trier par score décroissant
    matchingResults.sort((a, b) => b.score - a.score);

    // Limiter les résultats
    const limitedResults = matchingResults.slice(0, limit);

    return NextResponse.json({
      success: true,
      matches: limitedResults,
      total: limitedResults.length,
      candidateId
    });

  } catch (error) {
    console.error('Erreur récupération matching:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des correspondances' },
      { status: 500 }
    );
  }
}
