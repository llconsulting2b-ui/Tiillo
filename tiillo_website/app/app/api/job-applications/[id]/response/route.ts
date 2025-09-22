
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status, feedback, recruiterId, interviewDate, interviewLocation, interviewNotes } = await request.json();
    const applicationId = params.id;

    if (!applicationId || !status || !recruiterId) {
      return NextResponse.json({ 
        error: 'ID de candidature, statut et recruiterId requis' 
      }, { status: 400 });
    }

    // Vérifier que la candidature existe et appartient à ce recruteur
    const application = await prisma.jobApplication.findFirst({
      where: {
        id: applicationId,
        jobOffer: {
          recruiterId: recruiterId
        }
      },
      include: {
        candidate: true,
        jobOffer: true
      }
    });

    if (!application) {
      return NextResponse.json({ 
        error: 'Candidature non trouvée ou non autorisée' 
      }, { status: 404 });
    }

    // Mettre à jour le statut de la candidature
    const updatedApplication = await prisma.jobApplication.update({
      where: {
        id: applicationId
      },
      data: {
        status,
        respondedAt: new Date(),
        interviewDate:
          status === 'interview' && interviewDate
            ? new Date(interviewDate)
            : status === 'interview'
            ? application.interviewDate
            : null,
        interviewLocation: status === 'interview' ? interviewLocation || application.interviewLocation || null : null,
        interviewNotes: interviewNotes || null,
        ...(feedback && {
          // Stocker le feedback dans un champ notes si disponible
          // ou l'ajouter aux données JSON
        })
      }
    });

    // Créer ou mettre à jour une conversation si nécessaire
    if (status === 'accepted' || status === 'interview') {
      try {
        await prisma.conversation.upsert({
          where: {
            candidateId_recruiterId_jobOfferId: {
              candidateId: application.candidateId,
              recruiterId: recruiterId,
              jobOfferId: application.jobOfferId
            }
          },
          create: {
            candidateId: application.candidateId,
            recruiterId: recruiterId,
            jobOfferId: application.jobOfferId,
            subject: `Candidature pour ${application.jobOffer.title}`,
            status: 'active',
            lastMessageAt: new Date()
          },
          update: {
            status: 'active',
            lastMessageAt: new Date()
          }
        });
      } catch (conversationError) {
        console.warn('Erreur création conversation:', conversationError);
        // Ne pas faire échouer la réponse pour cela
      }
    }

    let message = '';
    switch (status) {
      case 'accepted':
        message = 'Candidature acceptée avec succès';
        break;
      case 'rejected':
        message = 'Candidature refusée';
        break;
      case 'interview':
        message = 'Candidature marquée pour entretien';
        break;
      default:
        message = 'Statut mis à jour';
    }

    return NextResponse.json({
      success: true,
      message,
      application: updatedApplication
    });

  } catch (error) {
    console.error('Erreur mise à jour candidature:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la mise à jour' },
      { status: 500 }
    );
  }
}
