import { NextResponse } from 'next/server';
import type {
  CandidateExperience as CandidateExperienceModel,
  CandidateExperienceSource,
  CandidateExperienceVerificationStatus,
  CandidateExperienceContactStatus,
  Contract,
} from '@prisma/client';
import { prisma } from '@/lib/db';

type SerializedExperienceSource = CandidateExperienceSource | 'tiillo_contract';

type SerializedExperience = {
  id: string;
  title: string;
  companyName: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  source: SerializedExperienceSource;
  verificationStatus: CandidateExperienceVerificationStatus;
  verificationNotes: string | null;
  contactName: string | null;
  contactRole: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  contractId: string | null;
  contractStatus: string | null;
  automaticBadge: boolean;
  moderatorContactStatus: string;
  moderatorContactedAt: string | null;
  moderatorFollowUpNotes: string | null;
  moderatorEvaluationScore: number | null;
  moderatorEvaluationComment: string | null;
};

type ExperienceWithSort = SerializedExperience & { sortKey: number };

type ModeratorExperienceUpdate = {
  contactStatus?: string;
  contactedAt?: string | null;
  followUpNotes?: string | null;
  evaluationScore?: number | null;
  evaluationComment?: string | null;
};

type CandidateVerificationEntry = {
  candidateId: string;
  fullName: string;
  email: string;
  phone: string | null;
  city: string | null;
  isCvVerified: boolean;
  totalExperiences: number;
  pendingManualVerifications: number;
  autoVerifiedExperiences: number;
  lastExperiences: SerializedExperience[];
  profile: {
    phone: string | null;
    address: string | null;
    postalCode: string | null;
    availability: string | null;
    experienceSummary: string | null;
    skills: string[];
    languages: string[];
  };
};

const BADGE_ELIGIBLE_CONTRACT_STATUSES = new Set<Contract['status']>([
  'active',
  'completed',
  'terminated',
]);

const getExperienceSortKey = (startDate: Date | null, endDate: Date | null) => {
  if (endDate) {
    return endDate.getTime();
  }
  if (startDate) {
    return startDate.getTime();
  }
  return 0;
};

const serializeManualExperience = (experience: CandidateExperienceModel): ExperienceWithSort => ({
  id: experience.id,
  title: experience.title,
  companyName: experience.companyName,
  location: experience.location ?? null,
  startDate: experience.startDate ? experience.startDate.toISOString() : null,
  endDate: experience.endDate ? experience.endDate.toISOString() : null,
  source: experience.source,
  verificationStatus: experience.verificationStatus,
  verificationNotes: experience.verificationNotes ?? null,
  contactName: experience.contactName ?? null,
  contactRole: experience.contactRole ?? null,
  contactEmail: experience.contactEmail ?? null,
  contactPhone: experience.contactPhone ?? null,
  verifiedAt: experience.verifiedAt ? experience.verifiedAt.toISOString() : null,
  verifiedBy: experience.verifiedBy ?? null,
  contractId: experience.contractId ?? null,
  contractStatus: null,
  automaticBadge: experience.source === 'tiillo_contract',
  moderatorContactStatus: experience.moderatorContactStatus,
  moderatorContactedAt: experience.moderatorContactedAt ? experience.moderatorContactedAt.toISOString() : null,
  moderatorFollowUpNotes: experience.moderatorFollowUpNotes ?? null,
  moderatorEvaluationScore: experience.moderatorEvaluationScore ?? null,
  moderatorEvaluationComment: experience.moderatorEvaluationComment ?? null,
  sortKey: getExperienceSortKey(experience.startDate ?? null, experience.endDate ?? null),
});

const serializeContractExperience = (params: {
  contract: Contract & {
    recruiter: {
      id: string;
      email: string | null;
      firstName: string | null;
      lastName: string | null;
      name: string | null;
      recruiterProfile: {
        companyName: string;
        phone: string | null;
        city: string | null;
      } | null;
    } | null;
    jobOffer: {
      title: string | null;
      location: string | null;
    } | null;
  };
}): ExperienceWithSort => {
  const { contract } = params;
  const recruiter = contract.recruiter;
  const recruiterProfile = recruiter?.recruiterProfile;

  const companyName =
    recruiterProfile?.companyName ||
    recruiter?.name ||
    (recruiter?.firstName && recruiter?.lastName
      ? `${recruiter.firstName ?? ''} ${recruiter.lastName ?? ''}`.trim()
      : 'Employeur Tiillo');

  const contactName =
    recruiter?.name ||
    [recruiter?.firstName, recruiter?.lastName].filter(Boolean).join(' ') ||
    null;

  const startDate = contract.startDate ?? null;
  const endDate = contract.endDate ?? null;

  return {
    id: `contract-${contract.id}`,
    title: contract.title || contract.position || contract.jobOffer?.title || 'Poste Tiillo',
    companyName,
    location: contract.location || recruiterProfile?.city || contract.jobOffer?.location || null,
    startDate: startDate ? startDate.toISOString() : null,
    endDate: endDate ? endDate.toISOString() : null,
    source: 'tiillo_contract',
    verificationStatus: 'verified',
    verificationNotes: 'Contrat validé automatiquement via Tiillo',
    contactName,
    contactRole: recruiterProfile ? 'Employeur Tiillo' : null,
    contactEmail: recruiter?.email ?? null,
    contactPhone: recruiterProfile?.phone ?? null,
    verifiedAt: (contract.activatedAt ?? contract.createdAt).toISOString(),
    verifiedBy: 'system',
    contractId: contract.id,
    contractStatus: contract.status,
    automaticBadge: true,
    moderatorContactStatus: 'confirmed',
    moderatorContactedAt: (contract.activatedAt ?? contract.createdAt).toISOString(),
    moderatorFollowUpNotes: 'Contrat validé automatiquement via Tiillo',
    moderatorEvaluationScore: null,
    moderatorEvaluationComment: null,
    sortKey: getExperienceSortKey(startDate, endDate),
  };
};

const stripSortKey = ({ sortKey: _sortKey, ...experience }: ExperienceWithSort): SerializedExperience =>
  experience;

const syncCandidateBadge = async (candidateId: string) => {
  const [manualVerifiedCount, manualPendingCount, tiilloCount, profile] = await prisma.$transaction([
    prisma.candidateExperience.count({
      where: {
        candidateId,
        verificationStatus: 'verified',
      },
    }),
    prisma.candidateExperience.count({
      where: {
        candidateId,
        verificationStatus: 'pending',
      },
    }),
    prisma.contract.count({
      where: {
        candidateId,
        activatedAt: {
          not: null,
        },
        status: {
          in: Array.from(BADGE_ELIGIBLE_CONTRACT_STATUSES),
        },
      },
    }),
    prisma.candidateProfile.findUnique({
      where: { userId: candidateId },
      select: { id: true, isVerified: true },
    }),
  ]);

  const shouldBeVerified = manualVerifiedCount + tiilloCount >= 3;

  if (profile && profile.isVerified !== shouldBeVerified) {
    await prisma.candidateProfile.update({
      where: { id: profile.id },
      data: { isVerified: shouldBeVerified },
    });
  }

  return {
    isCvVerified: shouldBeVerified,
    pendingManualVerifications: manualPendingCount,
    autoVerifiedExperiences: tiilloCount,
  };
};

export async function GET() {
  try {
    const candidates = await prisma.user.findMany({
      where: {
        role: 'user',
        AND: {
          candidateProfile: {
            isNot: null,
          },
        },
        OR: [
          {
            candidateExperiences: {
              some: {},
            },
          },
          {
            candidateContracts: {
              some: {
                activatedAt: {
                  not: null,
                },
                status: {
                  in: Array.from(BADGE_ELIGIBLE_CONTRACT_STATUSES),
                },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        firstName: true,
        lastName: true,
        updatedAt: true,
        candidateProfile: {
          select: {
            phone: true,
            city: true,
            experience: true,
            address: true,
            postalCode: true,
            availability: true,
            skills: true,
            languages: true,
            isVerified: true,
          },
        },
        candidateExperiences: {
          orderBy: [
            { endDate: 'desc' },
            { startDate: 'desc' },
            { createdAt: 'desc' },
          ],
        },
        candidateContracts: {
          where: {
            activatedAt: {
              not: null,
            },
            status: {
              in: Array.from(BADGE_ELIGIBLE_CONTRACT_STATUSES),
            },
          },
          orderBy: [
            { startDate: 'desc' },
            { createdAt: 'desc' },
          ],
          include: {
            recruiter: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                name: true,
                recruiterProfile: {
                  select: {
                    companyName: true,
                    phone: true,
                    city: true,
                  },
                },
              },
            },
            jobOffer: {
              select: {
                title: true,
                location: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    const payload: CandidateVerificationEntry[] = candidates.map((candidate) => {
      const manualExperiences = candidate.candidateExperiences.map((experience) => serializeManualExperience(experience));
      const contractExperiences = candidate.candidateContracts.map((contract) =>
        serializeContractExperience({ contract })
      );

      const experiences = [...manualExperiences, ...contractExperiences].sort(
        (a, b) => b.sortKey - a.sortKey
      );

      const lastExperiences = experiences.slice(0, 3).map(stripSortKey);

      const pendingManualVerifications = manualExperiences.filter(
        (experience) => experience.verificationStatus === 'pending'
      ).length;

      return {
        candidateId: candidate.id,
        fullName:
          candidate.name ||
          [candidate.firstName, candidate.lastName].filter(Boolean).join(' ') ||
          'Candidat Tiillo',
        email: candidate.email,
        phone: candidate.candidateProfile?.phone ?? null,
        city: candidate.candidateProfile?.city ?? null,
        isCvVerified: candidate.candidateProfile?.isVerified ?? false,
        totalExperiences: experiences.length,
        pendingManualVerifications,
        autoVerifiedExperiences: contractExperiences.length,
        lastExperiences,
        profile: {
          phone: candidate.candidateProfile?.phone ?? null,
          address: candidate.candidateProfile?.address ?? null,
          postalCode: candidate.candidateProfile?.postalCode ?? null,
          availability: candidate.candidateProfile?.availability ?? null,
          experienceSummary: candidate.candidateProfile?.experience ?? null,
          skills: candidate.candidateProfile?.skills ?? [],
          languages: Array.isArray(candidate.candidateProfile?.languages)
            ? (candidate.candidateProfile!.languages as string[]).filter(
                (language): language is string => typeof language === 'string'
              )
            : [],
        },
      };
    });

    return NextResponse.json({ candidates: payload });
  } catch (error) {
    console.error('Erreur chargement expériences candidats:', error);
    return NextResponse.json(
      { message: "Erreur lors du chargement des expériences candidats" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { experienceId, action, notes, moderatorId, moderatorData } = await request.json();

    if (!experienceId || !action) {
      return NextResponse.json(
        { message: 'experienceId et action sont requis' },
        { status: 400 }
      );
    }

    if (!['mark_verified', 'mark_rejected', 'reset', 'update_moderator_notes'].includes(action)) {
      return NextResponse.json(
        { message: "Action invalide. Utilisez 'mark_verified', 'mark_rejected', 'reset' ou 'update_moderator_notes'" },
        { status: 400 }
      );
    }

    const experience = await prisma.candidateExperience.findUnique({
      where: { id: experienceId },
    });

    if (!experience) {
      return NextResponse.json(
        { message: "Expérience introuvable" },
        { status: 404 }
      );
    }

    if (experience.source === 'tiillo_contract' && action !== 'update_moderator_notes') {
      return NextResponse.json(
        { message: "Les expériences Tiillo ne peuvent pas être modifiées manuellement" },
        { status: 400 }
      );
    }

    const now = new Date();
    const data: Partial<CandidateExperienceModel> = {};

    if (action === 'mark_verified') {
      data.verificationStatus = 'verified';
      data.verificationNotes = notes ?? null;
      data.verifiedAt = now;
      data.verifiedBy = moderatorId ?? null;
    } else if (action === 'mark_rejected') {
      data.verificationStatus = 'rejected';
      data.verificationNotes = notes ?? null;
      data.verifiedAt = now;
      data.verifiedBy = moderatorId ?? null;
    } else if (action === 'reset') {
      data.verificationStatus = 'pending';
      data.verificationNotes = notes ?? null;
      data.verifiedAt = null;
      data.verifiedBy = null;
    }

    if (moderatorData) {
      const parsed: ModeratorExperienceUpdate = moderatorData;
      if (parsed.contactStatus) {
        data.moderatorContactStatus = parsed.contactStatus as CandidateExperienceContactStatus;
        if (['attempted', 'awaiting_response', 'confirmed', 'refused'].includes(parsed.contactStatus)) {
          data.moderatorContactedAt = parsed.contactedAt ? new Date(parsed.contactedAt) : now;
        }
      }
      if (parsed.followUpNotes !== undefined) {
        data.moderatorFollowUpNotes = parsed.followUpNotes;
      }
      if (parsed.evaluationScore !== undefined) {
        data.moderatorEvaluationScore = parsed.evaluationScore;
      }
      if (parsed.evaluationComment !== undefined) {
        data.moderatorEvaluationComment = parsed.evaluationComment;
      }
    }

    if (action === 'update_moderator_notes' && Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: 'Aucune donnée de suivi à mettre à jour' },
        { status: 400 }
      );
    }

    const updatedExperience = await prisma.candidateExperience.update({
      where: { id: experienceId },
      data,
    });

    const {
      isCvVerified,
      pendingManualVerifications,
      autoVerifiedExperiences,
    } = await syncCandidateBadge(experience.candidateId);

    return NextResponse.json({
      experience: stripSortKey(serializeManualExperience(updatedExperience)),
      isCvVerified,
      pendingManualVerifications,
      autoVerifiedExperiences,
    });
  } catch (error) {
    console.error('Erreur mise à jour expérience candidat:', error);
    return NextResponse.json(
      { message: "Erreur lors de la mise à jour de l'expérience" },
      { status: 500 }
    );
  }
}
