
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import { sanitizeNullableString, sanitizeProfileDraft } from '../helpers';
import {
  AVAILABLE_SUBSCRIPTION_PLANS,
  PROFILE_DRAFT_STATUSES,
  type ProfileDraftState,
} from '@/lib/profile-branding';

const prisma = new PrismaClient();

const DraftStatus = PROFILE_DRAFT_STATUSES.reduce(
  (acc, status) => {
    acc[status] = status;
    return acc;
  },
  {} as Record<ProfileDraftState, ProfileDraftState>
);

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        recruiterProfile: true,
      },
    });

    if (!user || !user.recruiterProfile) {
      return NextResponse.json(
        { message: 'Profil établissement non trouvé' },
        { status: 404 }
      );
    }

    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ['active', 'trialing'] },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      profile: user.recruiterProfile,
      draft: {
        data: user.recruiterProfile.draftData,
        status: user.recruiterProfile.draftStatus,
        updatedAt: user.recruiterProfile.draftUpdatedAt,
        feedback: user.recruiterProfile.draftFeedback,
      },
      subscription: {
        current: subscription,
        availablePlans: AVAILABLE_SUBSCRIPTION_PLANS,
      },
    });

  } catch (error) {
    console.error('Erreur lors du chargement du profil:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;
    const body = await request.json();
    const action = typeof body.action === 'string' ? body.action : null;
    const payload = body.data;

    if (!action) {
      return NextResponse.json(
        { message: 'Action requise (saveDraft, submitDraft, discardDraft, publishDraft, rejectDraft)' },
        { status: 400 }
      );
    }

    const profile = await prisma.recruiterProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return NextResponse.json(
        { message: 'Profil établissement non trouvé' },
        { status: 404 }
      );
    }

    const now = new Date();
    let updateData: Prisma.RecruiterProfileUpdateInput = {};
    let successMessage = '';

    switch (action) {
      case 'saveDraft': {
        const sanitizedDraft = sanitizeProfileDraft(payload);
        updateData = {
          draftData: sanitizedDraft,
          draftStatus: DraftStatus.draft,
          draftUpdatedAt: now,
        };
        successMessage = 'Brouillon enregistré';
        break;
      }
      case 'submitDraft': {
        const sanitizedDraft = sanitizeProfileDraft(payload);
        updateData = {
          draftData: sanitizedDraft,
          draftStatus: DraftStatus.submitted,
          draftUpdatedAt: now,
          draftFeedback: null,
        };
        successMessage = 'Brouillon soumis pour validation';
        break;
      }
      case 'discardDraft': {
        updateData = {
          draftData: null,
          draftStatus: DraftStatus.published,
          draftUpdatedAt: now,
          draftFeedback: null,
        };
        successMessage = 'Brouillon annulé';
        break;
      }
      case 'publishDraft': {
        const sourceDraft =
          payload && Object.keys(payload || {}).length
            ? sanitizeProfileDraft(payload)
            : sanitizeProfileDraft(profile.draftData as Record<string, unknown> | undefined);

        if (!Object.keys(sourceDraft).length) {
          return NextResponse.json(
            { message: 'Aucun brouillon à publier' },
            { status: 400 }
          );
        }

        updateData = {
          ...sourceDraft,
          draftData: null,
          draftStatus: DraftStatus.published,
          draftUpdatedAt: now,
          lastPublishedAt: now,
          draftFeedback: null,
        };
        successMessage = 'Profil publié';
        break;
      }
      case 'rejectDraft': {
        const feedback = sanitizeNullableString(body.feedback);
        updateData = {
          draftStatus: DraftStatus.rejected,
          draftFeedback: feedback,
          draftUpdatedAt: now,
        };
        successMessage = 'Brouillon rejeté';
        break;
      }
      default:
        return NextResponse.json(
          { message: `Action inconnue: ${action}` },
          { status: 400 }
        );
    }

    const updatedProfile = await prisma.recruiterProfile.update({
      where: { userId },
      data: updateData,
    });

    return NextResponse.json({
      message: successMessage,
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    const message = error instanceof Error ? error.message : 'Erreur lors de la mise à jour du profil';
    const stack = error instanceof Error ? error.stack : undefined;
    return NextResponse.json(
      { message, details: message, stack },
      { status: 500 }
    );
  }
}
