
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// GET - Récupérer toutes les candidatures d'un candidat
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');
    
    if (!candidateId) {
      return NextResponse.json(
        { success: false, error: 'ID candidat manquant' },
        { status: 400 }
      );
    }

    // Vérifier que l'utilisateur est un candidat
    const user = await prisma.user.findUnique({
      where: { id: candidateId },
      include: { candidateProfile: true }
    });

    if (!user || !user.candidateProfile) {
      return NextResponse.json(
        { success: false, error: 'Candidat introuvable' },
        { status: 404 }
      );
    }

    // Récupérer toutes les candidatures du candidat
    const applications = await prisma.jobApplication.findMany({
      where: {
        candidateId: candidateId
      },
      include: {
        jobOffer: {
          include: {
            recruiter: {
              include: {
                recruiterProfile: true
              }
            }
          }
        }
      },
      orderBy: {
        appliedAt: 'desc'
      }
    });

    // Formater les données pour le frontend
    const formattedApplications = applications.map(app => ({
      id: app.id,
      status: app.status,
      appliedAt: app.appliedAt,
      interviewDate: app.interviewDate,
      interviewLocation: app.interviewLocation,
      interviewNotes: app.interviewNotes,
      jobOffer: {
        id: app.jobOffer.id,
        title: app.jobOffer.title,
        position: app.jobOffer.position,
        location: app.jobOffer.location,
        contractType: app.jobOffer.contractType,
        companyName: app.jobOffer.recruiter.recruiterProfile?.companyName || app.jobOffer.recruiter.name,
        isUrgent: app.jobOffer.isUrgent || false,
        createdAt: app.jobOffer.createdAt
      }
    }));

    return NextResponse.json({
      success: true,
      applications: formattedApplications
    });

  } catch (error) {
    console.error('Erreur récupération candidatures:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
