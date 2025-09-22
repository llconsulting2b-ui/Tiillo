import { NextResponse } from 'next/server';
import type { ProfileDraftStatus } from '@prisma/client';
import { prisma } from '@/lib/db';

interface PendingProfileResponse {
  profileId: string;
  userId: string;
  companyName: string | null;
  contact: {
    email: string | null;
    name: string | null;
    firstName: string | null;
    lastName: string | null;
  };
  draft: {
    status: ProfileDraftStatus;
    updatedAt: string | null;
    feedback: string | null;
    data: Record<string, unknown> | null;
  };
  publishedSnapshot: Record<string, unknown>;
  submittedAt: string | null;
  lastPublishedAt: string | null;
}

const serializeDraftData = (data: unknown): Record<string, unknown> | null => {
  if (!data || typeof data !== 'object') {
    return null;
  }

  try {
    return JSON.parse(JSON.stringify(data));
  } catch (error) {
    console.error('Impossible de sérialiser le draftData:', error);
    return null;
  }
};

export async function GET() {
  try {
    const profiles = await prisma.recruiterProfile.findMany({
      where: { draftStatus: 'submitted' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: [
        { draftUpdatedAt: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    const pendingProfiles: PendingProfileResponse[] = profiles.map((profile) => {
      const {
        user,
        draftData,
        draftFeedback,
        draftStatus,
        draftUpdatedAt,
        lastPublishedAt,
        ...publishedBase
      } = profile;

      const publishedSnapshot = JSON.parse(JSON.stringify(publishedBase)) as Record<string, unknown>;
      const serializedDraft = serializeDraftData(draftData);

      const companyNameFromDraft =
        serializedDraft && typeof serializedDraft.companyName === 'string'
          ? serializedDraft.companyName
          : null;

      return {
        profileId: profile.id,
        userId: profile.userId,
        companyName: companyNameFromDraft ?? profile.companyName ?? null,
        contact: {
          email: user?.email ?? null,
          name: user?.name ?? null,
          firstName: user?.firstName ?? null,
          lastName: user?.lastName ?? null,
        },
        draft: {
          status: draftStatus,
          updatedAt: draftUpdatedAt ? draftUpdatedAt.toISOString() : null,
          feedback: draftFeedback,
          data: serializedDraft,
        },
        publishedSnapshot,
        submittedAt: draftUpdatedAt ? draftUpdatedAt.toISOString() : null,
        lastPublishedAt: lastPublishedAt ? lastPublishedAt.toISOString() : null,
      };
    });

    return NextResponse.json({ pendingProfiles });
  } catch (error) {
    console.error('Erreur lors du chargement des profils soumis:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des profils soumis' },
      { status: 500 }
    );
  }
}
