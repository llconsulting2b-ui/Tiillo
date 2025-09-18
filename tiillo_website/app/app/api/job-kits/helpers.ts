import { JobKit, User } from '@prisma/client';

type JobKitWithRelations = JobKit & {
  recruiter?: Pick<User, 'firstName' | 'lastName' | 'email'> | null;
  _count?: { jobOffers?: number | null } | null;
};

export const jobKitInclude = {
  recruiter: {
    select: {
      firstName: true,
      lastName: true,
      email: true,
    },
  },
  _count: {
    select: {
      jobOffers: true,
    },
  },
} as const;

export const toStringArray = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item : String(item)))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const formatJobKit = (kit: JobKitWithRelations | null) => {
  if (!kit) {
    return null;
  }

  const recruiterName = [kit.recruiter?.firstName, kit.recruiter?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  return {
    id: kit.id,
    recruiterId: kit.recruiterId,
    position: kit.position,
    positionId: kit.positionId,
    title: kit.title,
    description: kit.description,
    workspacePhotos: kit.workspacePhotos || [],
    toolsPhotos: kit.toolsPhotos || [],
    tasks: {
      daily: kit.dailyTasks || [],
      weekly: kit.weeklyTasks || [],
      special: kit.specialTasks || [],
    },
    skills: {
      required: kit.requiredSkills || [],
      preferred: kit.preferredSkills || [],
    },
    requirements: {
      physical: kit.physicalRequirements || null,
      languages: kit.languageRequirements || [],
      seasonal: kit.seasonalRequirements || null,
    },
    equipment: {
      provided: kit.providedEquipment || [],
      required: kit.requiredEquipment || [],
    },
    conditions: {
      workingHours: kit.workingHours || null,
      dresscode: kit.dresscode || null,
      trainingProvided: kit.trainingProvided || null,
      careerProgression: kit.careerProgression || null,
      mentorship: kit.mentorship ?? false,
    },
    status: {
      isActive: kit.isActive,
      isTemplate: kit.isTemplate,
    },
    stats: {
      jobOffersCount: kit._count?.jobOffers ?? 0,
    },
    recruiter: kit.recruiter
      ? {
          name: recruiterName || null,
          email: kit.recruiter.email,
        }
      : null,
    meta: {
      createdAt: kit.createdAt.toISOString(),
      updatedAt: kit.updatedAt.toISOString(),
    },
  };
};

