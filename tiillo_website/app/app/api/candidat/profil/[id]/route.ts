import { NextRequest, NextResponse } from 'next/server';
import type { CandidateExperience as PrismaCandidateExperience } from '@prisma/client';
import { prisma } from '@/lib/db';

const REQUIRED_EXPERIENCE_COUNT = 3;
const MANUAL_SOURCE = 'manual';

interface ExperienceInput {
  id?: string;
  title?: string;
  companyName?: string;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
  contactName?: string;
  contactRole?: string | null;
  contactEmail?: string;
  contactPhone?: string;
}

interface SanitizedExperience {
  id?: string;
  title: string;
  companyName: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  description: string | null;
  contactName: string;
  contactRole: string | null;
  contactEmail: string;
  contactPhone: string;
}

const sanitizeDate = (value: string | null | undefined): Date | null => {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const stripExperience = (experience: PrismaCandidateExperience) => ({
  id: experience.id,
  title: experience.title,
  companyName: experience.companyName,
  location: experience.location ?? null,
  startDate: experience.startDate ? experience.startDate.toISOString() : null,
  endDate: experience.endDate ? experience.endDate.toISOString() : null,
  description: experience.description ?? null,
  contactName: experience.contactName ?? '',
  contactRole: experience.contactRole ?? null,
  contactEmail: experience.contactEmail ?? '',
  contactPhone: experience.contactPhone ?? '',
});

const validateAndSanitizeExperiences = (experiences: unknown): SanitizedExperience[] => {
  if (!Array.isArray(experiences) || experiences.length !== REQUIRED_EXPERIENCE_COUNT) {
    throw new Error(`Merci de renseigner exactement ${REQUIRED_EXPERIENCE_COUNT} expériences professionnelles.`);
  }

  const sanitized: SanitizedExperience[] = experiences.map((item, index) => {
    const exp = item as ExperienceInput;

    const title = (exp.title ?? '').trim();
    const companyName = (exp.companyName ?? '').trim();
    const contactName = (exp.contactName ?? '').trim();
    const contactEmail = (exp.contactEmail ?? '').trim().toLowerCase();
    const contactPhone = (exp.contactPhone ?? '').trim();
    const startDate = sanitizeDate(exp.startDate ?? null);
    const endDate = sanitizeDate(exp.endDate ?? null);

    if (!title || !companyName || !contactName) {
      throw new Error(`Expérience ${index + 1}: le poste, l'entreprise et le contact sont obligatoires.`);
    }

    if (!startDate) {
      throw new Error(`Expérience ${index + 1}: la date de début est obligatoire.`);
    }

    if (!contactEmail || !contactEmail.includes('@')) {
      throw new Error(`Expérience ${index + 1}: l'email du contact doit être valide.`);
    }

    if (!contactPhone) {
      throw new Error(`Expérience ${index + 1}: le téléphone du contact est obligatoire.`);
    }

    if (endDate && endDate < startDate) {
      throw new Error(`Expérience ${index + 1}: la date de fin ne peut pas être antérieure à la date de début.`);
    }

    const location = (exp.location ?? '').trim() || null;
    const description = (exp.description ?? '').trim() || null;
    const contactRole = (exp.contactRole ?? '').trim() || null;

    return {
      id: exp.id,
      title,
      companyName,
      location,
      startDate,
      endDate,
      description,
      contactName,
      contactRole,
      contactEmail,
      contactPhone,
    };
  });

  return sanitized;
};

const syncCandidateBadge = async (candidateId: string) => {
  const [manualVerifiedCount, tiilloCount, profile] = await prisma.$transaction([
    prisma.candidateExperience.count({
      where: {
        candidateId,
        verificationStatus: 'verified',
      },
    }),
    prisma.contract.count({
      where: {
        candidateId,
        activatedAt: {
          not: null,
        },
        status: {
          in: ['active', 'completed', 'terminated'],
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

  return shouldBeVerified;
};

// GET - Récupérer le profil d'un candidat
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    let user = await prisma.user.findUnique({
      where: { id },
      include: {
        candidateProfile: true,
        candidateExperiences: {
          where: { source: MANUAL_SOURCE },
          orderBy: [
            { startDate: 'desc' },
            { createdAt: 'desc' },
          ],
        },
      },
    });

    if (!user) {
      return NextResponse.json({ message: 'Candidat non trouvé' }, { status: 404 });
    }

    if (!user.candidateProfile) {
      await prisma.candidateProfile.create({
        data: {
          userId: id,
          skills: [],
          languages: null,
          workType: [],
          desiredPositions: [],
        },
      });

      user = await prisma.user.findUnique({
        where: { id },
        include: {
          candidateProfile: true,
          candidateExperiences: {
            where: { source: MANUAL_SOURCE },
            orderBy: [
              { startDate: 'desc' },
              { createdAt: 'desc' },
            ],
          },
        },
      });

      if (!user?.candidateProfile) {
        return NextResponse.json({ message: 'Profil candidat introuvable' }, { status: 404 });
      }
    }

    const profile = {
      ...user.candidateProfile,
      user: {
        name: user.name,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };

    return NextResponse.json({
      profile,
      experiences: user.candidateExperiences.map(stripExperience),
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération du profil' },
      { status: 500 }
    );
  }
}

// PUT - Mettre à jour le profil d'un candidat
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const data = await request.json();

    const { name, firstName, lastName, email, experiences, ...profileData } = data as Record<string, unknown> & {
      experiences?: unknown;
    };

    const sanitizedExperiences = validateAndSanitizeExperiences(experiences);

    let updatedProfile;

    await prisma.$transaction(async (tx) => {
      if (name || firstName || lastName || email) {
        await tx.user.update({
          where: { id },
          data: {
            ...(name ? { name: String(name) } : {}),
            ...(firstName ? { firstName: String(firstName) } : {}),
            ...(lastName ? { lastName: String(lastName) } : {}),
            ...(email ? { email: String(email) } : {}),
          },
        });
      }

      updatedProfile = await tx.candidateProfile.upsert({
        where: { userId: id },
        create: {
          userId: id,
          ...(profileData as Record<string, unknown>),
        },
        update: profileData as Record<string, unknown>,
        include: {
          user: {
            select: {
              name: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      const idsToKeep: string[] = [];

      for (const experience of sanitizedExperiences) {
        if (experience.id) {
          idsToKeep.push(experience.id);
          await tx.candidateExperience.update({
            where: { id: experience.id },
            data: {
              title: experience.title,
              companyName: experience.companyName,
              location: experience.location,
              startDate: experience.startDate,
              endDate: experience.endDate,
              description: experience.description,
              contactName: experience.contactName,
              contactRole: experience.contactRole,
              contactEmail: experience.contactEmail,
              contactPhone: experience.contactPhone,
              source: MANUAL_SOURCE,
              contractId: null,
              verificationStatus: 'pending',
              verificationNotes: null,
              verifiedAt: null,
              verifiedBy: null,
            },
          });
        } else {
          const created = await tx.candidateExperience.create({
            data: {
              candidateId: id,
              title: experience.title,
              companyName: experience.companyName,
              location: experience.location,
              startDate: experience.startDate,
              endDate: experience.endDate,
              description: experience.description,
              contactName: experience.contactName,
              contactRole: experience.contactRole,
              contactEmail: experience.contactEmail,
              contactPhone: experience.contactPhone,
              source: MANUAL_SOURCE,
              verificationStatus: 'pending',
            },
          });
          idsToKeep.push(created.id);
        }
      }

      await tx.candidateExperience.deleteMany({
        where: {
          candidateId: id,
          source: MANUAL_SOURCE,
          id: { notIn: idsToKeep },
        },
      });
    });

    const isVerified = await syncCandidateBadge(id);

    const refreshedExperiences = await prisma.candidateExperience.findMany({
      where: { candidateId: id, source: MANUAL_SOURCE },
      orderBy: [
        { startDate: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({
      profile: {
        ...updatedProfile!,
        isVerified,
      },
      experiences: refreshedExperiences.map(stripExperience),
      message: 'Profil mis à jour avec succès',
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    const message =
      error instanceof Error ? error.message : 'Erreur lors de la mise à jour du profil';

    const status = message.startsWith('Merci de renseigner') || message.includes('Expérience')
      ? 400
      : 500;

    return NextResponse.json(
      { message },
      { status }
    );
  }
}
