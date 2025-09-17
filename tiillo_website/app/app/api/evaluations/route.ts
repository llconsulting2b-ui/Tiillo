
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { 
  validateEvaluation, 
  calculateOverallRating, 
  EvaluationData, 
  EvaluationCriteria, 
  EstablishmentEvaluationCriteria 
} from '@/lib/evaluation-system';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// POST - Créer une nouvelle évaluation
export async function POST(request: NextRequest) {
  try {
    const evaluationData: Partial<EvaluationData> = await request.json();

    // Valider l'évaluation
    const validation = validateEvaluation(evaluationData);
    if (!validation.isValid) {
      return NextResponse.json(
        { message: 'Données d\'évaluation invalides', errors: validation.errors },
        { status: 400 }
      );
    }

    // Vérifier que le contrat existe et que l'évaluateur est autorisé
    const contract = await prisma.contract.findUnique({
      where: { id: evaluationData.contractId! },
      include: {
        candidate: true,
        recruiter: true
      }
    });

    if (!contract) {
      return NextResponse.json(
        { message: 'Contrat non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que l'évaluateur fait partie du contrat
    const isAuthorized = evaluationData.evaluatorId === contract.candidateId || 
                        evaluationData.evaluatorId === contract.recruiterId;

    if (!isAuthorized) {
      return NextResponse.json(
        { message: 'Non autorisé à évaluer ce contrat' },
        { status: 403 }
      );
    }

    // Vérifier qu'une évaluation n'existe pas déjà
    const existingEvaluation = await prisma.evaluation.findUnique({
      where: {
        contractId_evaluatorId_type: {
          contractId: evaluationData.contractId!,
          evaluatorId: evaluationData.evaluatorId!,
          type: evaluationData.type!
        }
      }
    });

    if (existingEvaluation) {
      return NextResponse.json(
        { message: 'Vous avez déjà évalué ce contrat' },
        { status: 409 }
      );
    }

    // Calculer la note globale
    const overallRating = calculateOverallRating(evaluationData.criteria!);

    // Créer l'évaluation
    const evaluation = await prisma.evaluation.create({
      data: {
        contractId: evaluationData.contractId!,
        evaluatorId: evaluationData.evaluatorId!,
        evaluatedId: evaluationData.evaluatedId!,
        type: evaluationData.type!,
        criteria: evaluationData.criteria! as any,
        overallRating,
        comment: evaluationData.comment!,
        wouldRecommend: evaluationData.wouldRecommend!,
        strengths: evaluationData.strengths || [],
        improvements: evaluationData.improvements || [],
        isPublic: evaluationData.isPublic !== false // Par défaut public
      }
    });

    // Mettre à jour le reminder d'évaluation
    await prisma.evaluationReminder.upsert({
      where: { contractId: evaluationData.contractId! },
      create: {
        contractId: evaluationData.contractId!,
        candidateId: contract.candidateId,
        recruiterId: contract.recruiterId,
        contractEndDate: contract.endDate || new Date(),
        candidateEvaluated: evaluationData.evaluatorId === contract.candidateId,
        recruiterEvaluated: evaluationData.evaluatorId === contract.recruiterId
      },
      update: {
        candidateEvaluated: evaluationData.evaluatorId === contract.candidateId ? true : undefined,
        recruiterEvaluated: evaluationData.evaluatorId === contract.recruiterId ? true : undefined
      }
    });

    // Mettre à jour la note moyenne du profil évalué
    await updateProfileRating(evaluationData.evaluatedId!, evaluationData.type!);

    return NextResponse.json({
      message: 'Évaluation créée avec succès',
      evaluation: {
        id: evaluation.id,
        overallRating: evaluation.overallRating,
        createdAt: evaluation.createdAt
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'évaluation:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la création de l\'évaluation' },
      { status: 500 }
    );
  }
}

// GET - Récupérer les évaluations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const evaluatedId = searchParams.get('evaluatedId');
    const type = searchParams.get('type'); // 'candidate' | 'establishment'
    const contractId = searchParams.get('contractId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let whereClause: any = {};

    if (evaluatedId) whereClause.evaluatedId = evaluatedId;
    if (type) whereClause.type = type;
    if (contractId) whereClause.contractId = contractId;

    // Seulement les évaluations publiques sauf si c'est pour un contrat spécifique
    if (!contractId) {
      whereClause.isPublic = true;
    }

    const evaluations = await prisma.evaluation.findMany({
      where: whereClause,
      include: {
        evaluator: {
          select: {
            id: true,
            name: true,
            candidateProfile: {
              select: {
                city: true
              }
            },
            recruiterProfile: {
              select: {
                companyName: true,
                companyType: true,
                city: true
              }
            }
          }
        },
        contract: {
          select: {
            title: true,
            position: true,
            startDate: true,
            endDate: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });

    const total = await prisma.evaluation.count({ where: whereClause });

    return NextResponse.json({
      evaluations: evaluations.map(evaluation => ({
        id: evaluation.id,
        type: evaluation.type,
        overallRating: evaluation.overallRating,
        comment: evaluation.comment,
        wouldRecommend: evaluation.wouldRecommend,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        createdAt: evaluation.createdAt,
        evaluator: {
          name: evaluation.type === 'candidate' ? 
                evaluation.evaluator.recruiterProfile?.companyName || evaluation.evaluator.name :
                evaluation.evaluator.name,
          type: evaluation.type === 'candidate' ? 'establishment' : 'candidate',
          location: evaluation.type === 'candidate' ? 
                   evaluation.evaluator.recruiterProfile?.city :
                   evaluation.evaluator.candidateProfile?.city
        },
        contract: evaluation.contract
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des évaluations:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des évaluations' },
      { status: 500 }
    );
  }
}

// Fonction utilitaire pour mettre à jour la note moyenne d'un profil
async function updateProfileRating(userId: string, type: string) {
  try {
    // Récupérer toutes les évaluations publiques pour ce profil
    const evaluations = await prisma.evaluation.findMany({
      where: {
        evaluatedId: userId,
        type: type,
        isPublic: true
      }
    });

    if (evaluations.length === 0) return;

    // Calculer la moyenne
    const averageRating = evaluations.reduce((sum, evaluation) => sum + evaluation.overallRating, 0) / evaluations.length;
    const totalReviews = evaluations.length;

    // Mettre à jour le profil correspondant
    if (type === 'candidate') {
      await prisma.candidateProfile.update({
        where: { userId },
        data: {
          rating: averageRating,
          totalReviews
        }
      });
    } else if (type === 'establishment') {
      await prisma.recruiterProfile.update({
        where: { userId },
        data: {
          rating: averageRating,
          totalReviews
        }
      });
    }

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la note du profil:', error);
  }
}
