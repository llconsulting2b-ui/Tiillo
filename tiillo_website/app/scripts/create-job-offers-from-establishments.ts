import 'dotenv/config';
import { PrismaClient, Position } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_PHOTOS = [
  'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1280&q=80',
  'https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=1280&q=80'
];

const DEFAULT_BENEFITS = [
  'Équipe bienveillante',
  'Mutuelle d\'entreprise',
  'Plan de formation interne'
];

const DEFAULT_LANGUAGES = ['Français'];

function normalize(text?: string | null) {
  return text?.trim().toLowerCase() ?? '';
}

function pickPositionName(companyType?: string | null) {
  const normalized = normalize(companyType);

  if (normalized.includes('hôtel') || normalized.includes('hotel')) {
    return 'Receptionniste';
  }
  if (normalized.includes('spa') || normalized.includes('resort')) {
    return 'Receptionniste';
  }
  if (normalized.includes('bar')) {
    return 'Barman';
  }
  if (normalized.includes('chef')) {
    return 'Chef de cuisine';
  }
  if (normalized.includes('brasserie')) {
    return 'Serveur';
  }

  return 'Serveur';
}

function nextMonths(months: number) {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 21);
  endDate.setMonth(endDate.getMonth() + months);
  return endDate;
}

async function main() {
  console.log('🔄 Création d\'offres pour les établissements sans annonce...');

  const positions = await prisma.position.findMany();
  if (positions.length === 0) {
    console.error('❌ Aucune position disponible. Veuillez lancer le seeding des positions au préalable.');
    return;
  }

  const positionByName = new Map(positions.map((position) => [normalize(position.name), position]));
  const fallbackPosition = positions[0];

  const recruiterProfiles = await prisma.recruiterProfile.findMany({
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true
        }
      }
    }
  });

  let createdOffers = 0;

  for (const recruiter of recruiterProfiles) {
    const offerCount = await prisma.jobOffer.count({
      where: { recruiterId: recruiter.userId }
    });

    if (offerCount > 0) {
      console.log(`✅ ${recruiter.companyName} (${recruiter.user.email}) dispose déjà de ${offerCount} offre(s).`);
      continue;
    }

    const positionName = pickPositionName(recruiter.companyType);
    const selectedPosition: Position = positionByName.get(normalize(positionName)) ?? fallbackPosition;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 21);
    const endDate = nextMonths(6);

    const benefits = recruiter.benefits.length > 0 ? recruiter.benefits : DEFAULT_BENEFITS;
    const languages = recruiter.companyType && normalize(recruiter.companyType).includes('hôtel')
      ? ['Français', 'Anglais']
      : DEFAULT_LANGUAGES;

    const includesAccommodation = recruiter.hasAccommodation ?? false;
    const accommodationDescription = includesAccommodation
      ? recruiter.accommodationDetails ?? 'Logement mis à disposition pour le personnel saisonnier.'
      : null;

    const photos = recruiter.establishmentPhotos.length > 0
      ? recruiter.establishmentPhotos
      : DEFAULT_PHOTOS;

    const workEnvironmentDescription = recruiter.workEnvironment
      ?? recruiter.description
      ?? `Rejoignez l'équipe ${recruiter.companyName} pour offrir une expérience client premium.`;

    const jobTitle = `${selectedPosition.name} confirmé(e) - ${recruiter.companyName}`;
    const jobDescription = recruiter.description
      ? `${recruiter.description}\n\nNous recherchons un(e) ${normalize(selectedPosition.name)} pour renforcer notre équipe.`
      : `Nous recherchons un(e) ${normalize(selectedPosition.name)} motivé(e) pour rejoindre ${recruiter.companyName}.`;

    const requirements = `Expérience confirmée en tant que ${normalize(selectedPosition.name)} et sens du service client.`;
    const salary = includesAccommodation ? 'Contrat saisonnier, package complet logement + repas.' : 'Salaire selon profil avec primes collectives.';

    const offer = await prisma.jobOffer.create({
      data: {
        title: jobTitle,
        position: selectedPosition.name,
        positionId: selectedPosition.id,
        category: selectedPosition.category ?? 'Autre',
        description: jobDescription,
        requirements,
        contractType: includesAccommodation ? 'seasonal' : 'CDI',
        salary,
        location: recruiter.city
          ? `${recruiter.city}${recruiter.postalCode ? `, ${recruiter.postalCode}` : ''}`
          : 'France',
        startDate,
        endDate,
        positionPhotos: photos,
        workToolsPhotos: photos.slice(0, 1),
        workEnvironmentDescription,
        benefits,
        workSchedule: includesAccommodation ? '39h hebdomadaires - 2 jours de repos consécutifs' : '35h hebdomadaires - planning tournant',
        dresscode: normalize(recruiter.companyType).includes('hôtel') ? 'Uniforme fourni et entretenu par l\'établissement' : 'Tenue professionnelle soignée',
        physicalRequirements: 'Bonne condition physique, sens du relationnel, respect des standards qualité.',
        languages,
        includesAccommodation,
        accommodationDescription,
        jobKitId: null,
        isUrgent: false,
        isActive: true,
        moderationStatus: 'approved',
        moderationNotes: 'Offre générée automatiquement pour garantir une présence par établissement.',
        moderatedAt: new Date(),
        moderatedBy: 'system_seed',
        viewCount: 0,
        applicationCount: 0,
        recruiterId: recruiter.userId
      }
    });

    createdOffers += 1;
    console.log(`➕ Offre créée pour ${recruiter.companyName}: ${offer.title}`);
  }

  if (createdOffers === 0) {
    console.log("ℹ️ Tous les établissements disposaient déjà d'au moins une offre.");
  } else {
    console.log(`🟢 ${createdOffers} nouvelle(s) offre(s) créée(s).`);
  }
}

main()
  .catch((error) => {
    console.error('❌ Erreur lors de la création des offres:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
