'use client';

import { useMemo, useState, useEffect } from 'react';
import type { ComponentProps, ElementType } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  MapPin,
  Briefcase,
  Star,
  Users,
  Shield,
  Heart,
  Globe,
  Phone,
  Mail,
  Sparkles,
  Building2,
  Home,
  BedDouble,
  Car,
  Utensils,
  Shirt,
  GraduationCap,
  ListChecks,
  Hammer,
  CalendarDays,
  Clock,
  Euro
} from 'lucide-react';
import JobFeedCard from '@/components/ui/job-feed-card';

interface NewsItem {
  job: {
    id: string;
    title: string;
    position: string;
    location: string;
    contractType: string;
    createdAt: string;
    isUrgent?: boolean;
    matchScore?: number | null;
    benefits?: string[];
    includesAccommodation?: boolean;
  };
  establishment: {
    companyName: string;
    companyType: string;
    city?: string;
    logo?: string | null;
    rating?: number | null;
    totalReviews?: number;
    benefits?: string[];
    hasAccommodation?: boolean;
  };
  offer?: JobFeedCardProps['offer'];
}

interface EstablishmentNewsFeedProps {
  news: NewsItem[];
  onApply: (jobId: string) => void;
  onLike?: (jobId: string) => void;
  onShare?: (jobId: string) => void;
  likedJobs?: Set<string>;
}

type JobFeedCardProps = ComponentProps<typeof JobFeedCard>;

interface EstablishmentDetailState {
  offer: JobFeedCardProps['offer'];
  related: JobFeedCardProps['offer'][];
}


export default function EstablishmentNewsFeed({
  news,
  onApply,
  onLike,
  onShare,
  likedJobs,
}: EstablishmentNewsFeedProps) {
  const [detailState, setDetailState] = useState<EstablishmentDetailState | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const buildOfferFromNews = (item: NewsItem): JobFeedCardProps['offer'] => {
    if (item.offer) {
      return item.offer;
    }

    const profile = item.establishment;

    return {
    id: item.job.id,
    title: item.job.title,
    position: item.job.position,
    location: item.job.location,
    contractType: item.job.contractType,
    salary: undefined,
    description: '',
    requirements: undefined,
    startDate: undefined,
    isUrgent: item.job.isUrgent ?? false,
    createdAt: item.job.createdAt,
    positionPhotos: [] as string[],
    workToolsPhotos: [] as string[],
    workEnvironmentDescription: undefined,
    benefits: item.job.benefits ?? [],
    workSchedule: undefined,
    dresscode: undefined,
    physicalRequirements: undefined,
    languages: [] as string[],
    includesAccommodation: item.job.includesAccommodation ?? item.establishment.hasAccommodation ?? false,
    accommodationDescription: undefined,
    matchScore: item.job.matchScore ?? 0,
    jobKit: null,
    establishment: {
      companyName: profile.companyName,
      companyType: profile.companyType,
      city: profile.city ?? '',
      description: undefined,
      rating: profile.rating ?? undefined,
      totalReviews: profile.totalReviews ?? undefined,
      isVerified: false,
      establishmentPhotos: [] as string[],
      heroImage: null,
      brandPhotos: [],
      logo: null,
      brandSlogan: null,
      hasAccommodation: profile.hasAccommodation ?? false,
      accommodationDetails: undefined,
      accommodationPhotos: [] as string[],
      hasTransport: false,
      hasMeals: false,
      hasUniform: false,
      hasTraining: false,
      benefits: profile.benefits ?? [],
      workEnvironment: undefined,
      teamSize: undefined,
      cityInfo: undefined,
      nearbyAttractions: [] as string[],
      publicTransport: undefined,
      address: null,
      postalCode: null,
      website: null,
      phone: null,
      contactEmail: null,
      socialLinks: null,
      openingHours: null,
      ownerName: null,
      ownerRole: null,
      ownerMessage: null,
      ownerPhoto: null,
      brandValues: [],
      brandStory: null,
      accommodations: [],
    },
  };
  };

  const { entries, offersByEstablishment } = useMemo(() => {
    const sorted = news
      .slice()
      .sort((a, b) => new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime())
      .slice(0, 20);

    const map = new Map<string, JobFeedCardProps['offer'][]>();
    const mapped = sorted.map((item) => {
      const offer = buildOfferFromNews(item);
      const key = `${offer.establishment.companyName}|${offer.establishment.city}`;
      const list = map.get(key);
      if (list) {
        list.push(offer);
      } else {
        map.set(key, [offer]);
      }
      return { offer, key };
    });

    map.forEach((list) => {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    });

    return { entries: mapped, offersByEstablishment: map };
  }, [news]);

  if (!entries.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Actualités des établissements</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600">
          Aucun établissement n'a publié récemment. Personnalisez vos filtres pour découvrir de nouvelles opportunités.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actualités des établissements</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {entries.map(({ offer, key }) => {
          const related = offersByEstablishment.get(key) || [offer];

          return (
            <JobFeedCard
              key={`${offer.id}-${offer.createdAt}`}
              offer={offer}
              relatedOffers={related}
              onApply={onApply}
              onLike={onLike}
              onShare={onShare}
              onViewDetails={(selectedOffer, relatedOffers = []) => {
                setDetailState({
                  offer: selectedOffer,
                  related: relatedOffers.length ? relatedOffers : [selectedOffer],
                });
                setDetailOpen(true);
              }}
              isLiked={likedJobs?.has(offer.id) ?? false}
            />
          );
        })}
      </CardContent>

      <EstablishmentDetailModal
        detail={detailState}
        open={detailOpen && detailState !== null}
        onOpenChange={(open) => {
          setDetailOpen(open);
          if (!open) {
            setDetailState(null);
          }
        }}
        onApply={onApply}
        onLike={onLike}
        onShare={onShare}
        likedJobs={likedJobs}
      />
    </Card>
  );
}

interface DetailModalProps {
  detail: EstablishmentDetailState | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (jobId: string) => void;
  onLike?: (jobId: string) => void;
  onShare?: (jobId: string) => void;
  likedJobs?: Set<string>;
}

function EstablishmentDetailModal({
  detail,
  open,
  onOpenChange,
  onApply,
  onLike,
  onShare,
  likedJobs,
}: DetailModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'about' | 'opportunities' | 'services'>('about');

  useEffect(() => {
    setCurrentImageIndex(0);
    setActiveTab('about');
  }, [detail?.offer.id, open]);

  if (!detail) {
    return null;
  }

  const { offer, related } = detail;
  const establishment = offer.establishment;
  const additionalOffers = related.filter((item) => item.id !== offer.id);
  const heroCandidates = [
    establishment.heroImage,
    ...(establishment.brandPhotos || []),
    ...(establishment.establishmentPhotos || []),
    ...offer.positionPhotos,
    ...(offer.jobKit?.workspacePhotos || []),
    ...(offer.jobKit?.toolsPhotos || []),
  ].filter((src): src is string => Boolean(src && src.trim().length > 0));
  const allPhotos = heroCandidates.length > 0
    ? heroCandidates
    : [
        ...offer.positionPhotos,
        ...offer.workToolsPhotos,
        ...(offer.jobKit?.workspacePhotos || []),
        ...(offer.jobKit?.toolsPhotos || []),
      ];
  const heroImage = allPhotos[currentImageIndex] ?? allPhotos[0];

  const timeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "À l'instant";
    if (diffInHours < 24) return `Il y a ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Il y a ${diffInDays}j`;
    return past.toLocaleDateString('fr-FR');
  };

  const handleApply = (jobId: string) => {
    onApply(jobId);
  };

  const handleLike = (jobId: string) => {
    onLike?.(jobId);
  };

  const handleShare = (jobId: string) => {
    onShare?.(jobId);
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(`${window.location.origin}/offres/${jobId}`);
    }
  };

  const openingHours = establishment.openingHours && typeof establishment.openingHours === 'object'
    ? establishment.openingHours
    : null;

  const openingOrder = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
  const dayLabels: Record<string, string> = {
    monday: 'Lundi',
    tuesday: 'Mardi',
    wednesday: 'Mercredi',
    thursday: 'Jeudi',
    friday: 'Vendredi',
    saturday: 'Samedi',
    sunday: 'Dimanche',
  };

  const displaySocialLinks = establishment.socialLinks && typeof establishment.socialLinks === 'object'
    ? Object.entries(establishment.socialLinks).filter(([, url]) => typeof url === 'string' && url.length > 0)
    : [];

  const formatDescription = (value?: string | null) => {
    if (!value) return null;
    const paragraphs = value
      .split('\n')
      .map((paragraph) => paragraph.trim())
      .filter((paragraph) => paragraph.length > 0);

    return paragraphs.length ? paragraphs : null;
  };

  const heroDescription = establishment.brandSlogan || establishment.cityInfo;
  const aboutParagraphs = formatDescription(
    establishment.workEnvironment ||
    establishment.brandStory ||
    establishment.description
  );
  const jobKit = offer.jobKit;
  const jobDescriptionParagraphs = formatDescription(offer.description);
  const requirementParagraphs = formatDescription(offer.requirements);
  const workEnvironmentParagraphs = formatDescription(
    offer.workEnvironmentDescription || establishment.workEnvironment
  );
  const languages = (offer.languages || []).filter((lang) => lang && lang.trim().length > 0);
  const accommodations = establishment.accommodations || [];
  const accommodationParagraphs = formatDescription(
    establishment.accommodationDetails || offer.accommodationDescription
  );
  const accommodationPhotos = (establishment.accommodationPhotos || []).filter(
    (src) => typeof src === 'string' && src.trim().length > 0
  );
  const hasAccommodationSection =
    establishment.hasAccommodation ||
    offer.includesAccommodation ||
    accommodations.length > 0 ||
    Boolean(accommodationParagraphs) ||
    accommodationPhotos.length > 0;

  const workspacePhotos = (jobKit?.workspacePhotos || []).filter(
    (src) => typeof src === 'string' && src.trim().length > 0
  );
  const toolsPhotos = (jobKit?.toolsPhotos || []).filter(
    (src) => typeof src === 'string' && src.trim().length > 0
  );

  const formatCurrency = (value?: number | null) => {
    if (typeof value !== 'number') return null;
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (value?: string) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const buildBadge = (
    condition: boolean,
    icon: ElementType,
    label: string
  ) => (condition ? { icon, label } : null);

  const serviceBadges = [
    buildBadge(establishment.hasAccommodation || offer.includesAccommodation, Home, 'Logement'),
    buildBadge(establishment.hasMeals ?? false, Utensils, 'Repas'),
    buildBadge(establishment.hasTransport ?? false, Car, 'Transport'),
    buildBadge(establishment.hasUniform ?? false, Shirt, 'Uniforme'),
    buildBadge(establishment.hasTraining ?? false, GraduationCap, 'Formation'),
  ].filter((badge): badge is { icon: ElementType; label: string } => Boolean(badge));

  const jobMetaEntries = [
    formatDate(offer.startDate) && {
      icon: CalendarDays as ElementType,
      label: 'Date de début',
      value: formatDate(offer.startDate) as string,
    },
    offer.workSchedule && {
      icon: Clock as ElementType,
      label: 'Horaires',
      value: offer.workSchedule,
    },
    offer.dresscode && {
      icon: Shirt as ElementType,
      label: 'Dresscode',
      value: offer.dresscode,
    },
    offer.physicalRequirements && {
      icon: Hammer as ElementType,
      label: 'Pré-requis physiques',
      value: offer.physicalRequirements,
    },
  ].filter((entry): entry is { icon: ElementType; label: string; value: string } => Boolean(entry));

  const jobBenefits = (offer.benefits || []).filter((benefit) => benefit && benefit.trim().length > 0);
  const requiredSkills = (jobKit?.requiredSkills || []).filter((skill) => skill && skill.trim().length > 0);
  const preferredSkills = (jobKit?.preferredSkills || []).filter((skill) => skill && skill.trim().length > 0);
  const dailyTasks = (jobKit?.dailyTasks || []).filter((task) => task && task.trim().length > 0);
  const weeklyTasks = (jobKit?.weeklyTasks || []).filter((task) => task && task.trim().length > 0);
  const specialTasks = (jobKit?.specialTasks || []).filter((task) => task && task.trim().length > 0);

  const aboutTabContent = (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Sparkles className="h-5 w-5 text-orange-500" /> À propos
          </h3>
          <div className="mt-4 space-y-4 text-sm text-gray-700">
            {aboutParagraphs?.map((paragraph, index) => (
              <p key={`about-${index}`}>{paragraph}</p>
            )) || (
              <p>{establishment.description || "Découvrez l'établissement et son environnement."}</p>
            )}
            {establishment.nearbyAttractions.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-900">À proximité</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {establishment.nearbyAttractions.map((attraction, index) => (
                    <Badge key={`${attraction}-${index}`} variant="secondary" className="text-xs">
                      {attraction}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {establishment.brandValues && establishment.brandValues.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-900">Nos valeurs</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {establishment.brandValues.map((value, index) => (
                    <Badge key={`${value}-${index}`} className="bg-orange-50 text-orange-700">
                      {value}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {establishment.benefits.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-900">Avantages proposés</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {establishment.benefits.map((benefit, index) => (
                    <Badge key={`${benefit}-${index}`} variant="outline" className="border-orange-200 text-orange-700">
                      {benefit}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {(establishment.ownerName || establishment.ownerMessage) && (
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900">Mot du dirigeant</h3>
            <div className="mt-4 flex gap-4">
              {establishment.ownerPhoto && (
                <Image
                  src={establishment.ownerPhoto}
                  alt={establishment.ownerName || 'Dirigeant'}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full object-cover"
                />
              )}
              <div className="space-y-1 text-sm text-gray-700">
                <p className="font-medium text-gray-900">{establishment.ownerName}</p>
                {establishment.ownerRole && <p className="text-xs text-gray-500">{establishment.ownerRole}</p>}
                {establishment.ownerMessage && <p>{establishment.ownerMessage}</p>}
              </div>
            </div>
          </section>
        )}
      </div>

      <div className="space-y-6">
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Informations clés</h3>
          <div className="mt-4 space-y-3 text-sm text-gray-700">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-4 w-4 text-orange-500" />
              <div>
                <p className="font-medium">Localisation</p>
                <p>{establishment.address || establishment.city}</p>
                {establishment.postalCode && <p className="text-xs text-gray-500">{establishment.postalCode}</p>}
                {establishment.publicTransport && (
                  <p className="text-xs text-gray-500">Transports : {establishment.publicTransport}</p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Briefcase className="mt-1 h-4 w-4 text-orange-500" />
              <div>
                <p className="font-medium">Secteur</p>
                <p>{establishment.companyType}</p>
              </div>
            </div>
            {establishment.teamSize && (
              <div className="flex items-start gap-3">
                <Users className="mt-1 h-4 w-4 text-orange-500" />
                <div>
                  <p className="font-medium">Taille de l'équipe</p>
                  <p>{establishment.teamSize} personne{establishment.teamSize > 1 ? 's' : ''}</p>
                </div>
              </div>
            )}
            {establishment.rating && (
              <div className="flex items-start gap-3">
                <Star className="mt-1 h-4 w-4 text-yellow-500" />
                <div>
                  <p className="font-medium">Satisfaction</p>
                  <p>
                    {establishment.rating.toFixed(1)} / 5
                    {establishment.totalReviews ? ` • ${establishment.totalReviews} avis` : ''}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );

  const opportunitiesTabContent = (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{offer.title}</h3>
              <p className="text-sm text-gray-600">{offer.position} • {offer.contractType}</p>
              <p className="text-xs text-gray-500">Lieu : {offer.location}</p>
            </div>
            {typeof offer.matchScore === 'number' && (
              <Badge variant="secondary" className="self-start text-xs">
                {Math.round(offer.matchScore)}% match
              </Badge>
            )}
          </div>

          {jobDescriptionParagraphs?.map((paragraph, index) => (
            <p key={`main-description-${index}`}>{paragraph}</p>
          )) || (
            <p>Découvrez les missions quotidiennes et les attentes de ce poste au sein de l'établissement.</p>
          )}

          {requirementParagraphs && (
            <div>
              <p className="text-sm font-medium text-gray-900">Profil recherché</p>
              <div className="mt-2 space-y-2">
                {requirementParagraphs.map((paragraph, index) => (
                  <p key={`profile-${index}`}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}

          {jobMetaEntries.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {jobMetaEntries.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <Icon className="mt-0.5 h-4 w-4 text-orange-500" />
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">{label}</p>
                    <p className="text-sm text-gray-800">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(dailyTasks.length > 0 || weeklyTasks.length > 0 || specialTasks.length > 0) && (
            <div className="grid gap-4 md:grid-cols-2">
              {dailyTasks.length > 0 && (
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-gray-900">
                    <ListChecks className="h-4 w-4 text-orange-500" /> Quotidien
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {dailyTasks.map((task, index) => (
                      <li key={`daily-${index}`}>{task}</li>
                    ))}
                  </ul>
                </div>
              )}
              {weeklyTasks.length > 0 && (
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-gray-900">
                    <ListChecks className="h-4 w-4 text-orange-500" /> Hebdomadaire
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {weeklyTasks.map((task, index) => (
                      <li key={`weekly-${index}`}>{task}</li>
                    ))}
                  </ul>
                </div>
              )}
              {specialTasks.length > 0 && (
                <div className="md:col-span-2">
                  <p className="flex items-center gap-2 text-sm font-medium text-gray-900">
                    <ListChecks className="h-4 w-4 text-orange-500" /> Missions ponctuelles
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {specialTasks.map((task, index) => (
                      <li key={`special-${index}`}>{task}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {(requiredSkills.length > 0 || preferredSkills.length > 0 || languages.length > 0 || jobBenefits.length > 0) && (
            <div className="grid gap-4 md:grid-cols-2">
              {requiredSkills.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-900">Compétences indispensables</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {requiredSkills.map((skill, index) => (
                      <Badge key={`required-${index}`} variant="outline" className="border-orange-200 text-orange-700">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {preferredSkills.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-900">Atouts appréciés</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {preferredSkills.map((skill, index) => (
                      <Badge key={`preferred-${index}`} className="bg-orange-50 text-orange-700">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {languages.length > 0 && (
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-gray-900">Langues requises</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {languages.map((language, index) => (
                      <Badge key={`language-${index}`} variant="secondary" className="text-xs">
                        {language}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {jobBenefits.length > 0 && (
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-gray-900">Avantages du poste</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {jobBenefits.map((benefit, index) => (
                      <Badge key={`job-benefit-${index}`} variant="outline" className="border-green-200 text-green-700">
                        {benefit}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {additionalOffers.length > 0 && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Autres opportunités chez {establishment.companyName}</h3>
            <span className="text-xs text-gray-500">{additionalOffers.length} opportunité{additionalOffers.length > 1 ? 's' : ''}</span>
          </div>
          <div className="mt-4 space-y-3">
            {additionalOffers.map((otherOffer) => (
              <div key={otherOffer.id} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{otherOffer.title}</p>
                    <p className="text-xs text-gray-600">
                      {otherOffer.position} • {otherOffer.contractType}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {otherOffer.location}
                    </span>
                    {typeof otherOffer.matchScore === 'number' && (
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(otherOffer.matchScore)}% match
                      </Badge>
                    )}
                    {otherOffer.includesAccommodation && (
                      <Badge variant="outline" className="border-green-200 text-green-700">
                        Logement
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={() => handleApply(otherOffer.id)}>
                    Postuler
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleShare(otherOffer.id)}>
                    Partager
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleLike(otherOffer.id)}
                    className={likedJobs?.has(otherOffer.id) ? 'text-red-600 hover:text-red-700' : 'text-gray-500 hover:text-red-500'}
                  >
                    <Heart className={`h-4 w-4 ${likedJobs?.has(otherOffer.id) ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  const servicesTabContent = (
    <div className="space-y-6">
      {hasAccommodationSection && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Home className="h-5 w-5 text-orange-500" /> Hébergement proposé
          </h3>
          <div className="mt-4 space-y-4 text-sm text-gray-700">
            {offer.includesAccommodation && (
              <Badge className="bg-green-100 text-green-700">Logement inclus dans le contrat</Badge>
            )}
            {accommodationParagraphs?.map((paragraph, index) => (
              <p key={`services-accommodation-${index}`}>{paragraph}</p>
            ))}
            {accommodationPhotos.length > 0 && (
              <div className="flex gap-3 overflow-x-auto">
                {accommodationPhotos.map((photo, index) => (
                  <div key={`services-accommodation-photo-${index}`} className="relative h-32 w-48 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    <Image src={photo} alt={`Logement ${index + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            )}
            {accommodations.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {accommodations.map((unit) => {
                  const amenities = [
                    unit.numberOfRooms ? `${unit.numberOfRooms} chambre${unit.numberOfRooms > 1 ? 's' : ''}` : null,
                    unit.capacity ? `${unit.capacity} personne${unit.capacity > 1 ? 's' : ''}` : null,
                    unit.surface ? `${unit.surface} m²` : null,
                    unit.transportInfo ? `Transport : ${unit.transportInfo}` : null,
                    unit.utilitiesIncluded ? 'Charges incluses' : null,
                    unit.linensProvided ? 'Linge fourni' : null,
                    unit.cleaningIncluded ? 'Ménage inclus' : null,
                    unit.hasKitchen ? 'Cuisine équipée' : null,
                    unit.hasPrivateBathroom ? 'Salle de bain privée' : null,
                    unit.hasCommonArea ? 'Espaces communs' : null,
                  ].filter((item): item is string => Boolean(item));

                  const rent = formatCurrency(unit.monthlyRent);

                  return (
                    <div key={unit.id} className="overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                      {unit.photos && unit.photos.length > 0 && (
                        <div className="relative h-40 w-full overflow-hidden bg-gray-100">
                          <Image
                            src={unit.photos[0]}
                            alt={unit.name || 'Logement proposé'}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="space-y-3 p-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{unit.name || unit.type}</p>
                          {unit.address && (
                            <p className="text-xs text-gray-500">{unit.address}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                          {unit.type && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1">
                              <BedDouble className="h-3 w-3 text-orange-500" />
                              {unit.type}
                            </span>
                          )}
                          {rent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1">
                              <Euro className="h-3 w-3 text-orange-500" />
                              {rent}
                            </span>
                          )}
                          {unit.isAvailable === false && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-red-600">
                              Indisponible
                            </span>
                          )}
                        </div>
                        {unit.description && (
                          <p className="text-sm text-gray-700">{unit.description}</p>
                        )}
                        {amenities.length > 0 && (
                          <div className="flex flex-wrap gap-2 text-xs">
                            {amenities.map((amenity, index) => (
                              <span key={`${unit.id}-services-amenity-${index}`} className="rounded-full bg-white px-2 py-1 text-gray-600">
                                {amenity}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {accommodations.length === 0 && !accommodationParagraphs && accommodationPhotos.length === 0 && (
              <p className="text-sm text-gray-600">Les détails complets du logement seront partagés lors de l'entretien.</p>
            )}
          </div>
        </section>
      )}

      {(workEnvironmentParagraphs || workspacePhotos.length > 0 || toolsPhotos.length > 0 || serviceBadges.length > 0) && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Users className="h-5 w-5 text-orange-500" /> Vie quotidienne & environnement
          </h3>
          <div className="mt-4 space-y-4 text-sm text-gray-700">
            {workEnvironmentParagraphs?.map((paragraph, index) => (
              <p key={`services-environment-${index}`}>{paragraph}</p>
            ))}

            {serviceBadges.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-900">Services proposés</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {serviceBadges.map(({ icon: Icon, label }) => (
                    <span key={label} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-700">
                      <Icon className="h-3.5 w-3.5 text-orange-500" />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(workspacePhotos.length > 0 || toolsPhotos.length > 0) && (
              <div className="space-y-3">
                {workspacePhotos.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-900">Espaces de travail</p>
                    <div className="mt-2 flex gap-3 overflow-x-auto">
                      {workspacePhotos.map((photo, index) => (
                        <div key={`services-workspace-${index}`} className="relative h-32 w-48 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          <Image src={photo} alt={`Espace de travail ${index + 1}`} fill className="object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {toolsPhotos.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-900">Outils & équipements</p>
                    <div className="mt-2 flex gap-3 overflow-x-auto">
                      {toolsPhotos.map((photo, index) => (
                        <div key={`services-tool-${index}`} className="relative h-32 w-48 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          <Image src={photo} alt={`Équipement ${index + 1}`} fill className="object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {(establishment.phone || establishment.contactEmail || establishment.website || displaySocialLinks.length > 0) && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Coordonnées (sur demande)</h3>
          <p className="text-xs text-gray-500">Initiez la discussion via Tiillo pour obtenir un contact direct.</p>
          <div className="mt-4 space-y-3 text-sm text-gray-700">
            {establishment.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-orange-500" />
                <span>{establishment.phone}</span>
              </div>
            )}
            {establishment.contactEmail && (
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-orange-500" />
                <span>{establishment.contactEmail}</span>
              </div>
            )}
            {establishment.website && (
              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-orange-500" />
                <span>{establishment.website.replace(/^https?:\/\//, '')}</span>
              </div>
            )}
            {displaySocialLinks.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase text-gray-500">Réseaux</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {displaySocialLinks.map(([network]) => (
                    <span
                      key={network}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                    >
                      {network}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {openingHours && (
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Horaires</h3>
          <div className="mt-4 space-y-2 text-sm text-gray-700">
            {openingOrder.map((dayKey) => {
              if (!(dayKey in openingHours)) return null;
              const entry = (openingHours as Record<string, any>)[dayKey];
              const label = dayLabels[dayKey] || dayKey;
              const display = entry?.closed
                ? 'Fermé'
                : entry?.open && entry?.close
                  ? `${entry.open} - ${entry.close}`
                  : 'Sur demande';
              return (
                <div key={dayKey} className="flex items-center justify-between">
                  <span>{label}</span>
                  <span className="text-gray-500">{display}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-5xl max-h-[90vh] overflow-y-auto p-0">
        <div className="space-y-6 p-4 pb-8 sm:p-6 sm:pb-10">
          <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-gray-200 sm:h-64">
            {heroImage ? (
              <Image
                src={heroImage}
                alt={`Photo de ${establishment.companyName}`}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-100 via-white to-orange-50 text-orange-600">
                <Building2 className="h-16 w-16" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            {allPhotos.length > 1 && (
              <div className="absolute inset-0 flex items-center justify-between px-3 py-6">
                <button
                  onClick={() => setCurrentImageIndex((currentImageIndex - 1 + allPhotos.length) % allPhotos.length)}
                  className="rounded-full bg-black/40 p-2 text-white shadow backdrop-blur transition hover:bg-black/60"
                >
                  ←
                </button>
                <button
                  onClick={() => setCurrentImageIndex((currentImageIndex + 1) % allPhotos.length)}
                  className="rounded-full bg-black/40 p-2 text-white shadow backdrop-blur transition hover:bg-black/60"
                >
                  →
                </button>
              </div>
            )}
            {allPhotos.length > 1 && (
              <div className="absolute bottom-4 right-6 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                {currentImageIndex + 1}/{allPhotos.length}
              </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {establishment.logo && (
                      <Image
                        src={establishment.logo}
                        alt={`${establishment.companyName} logo`}
                        width={40}
                        height={40}
                        className="rounded-full border border-white/40 bg-white/20 object-cover"
                      />
                    )}
                    <div>
                      <DialogTitle className="text-3xl font-semibold">
                        {establishment.companyName}
                      </DialogTitle>
                      {establishment.brandSlogan && (
                        <p className="text-sm opacity-80">{establishment.brandSlogan}</p>
                      )}
                    </div>
                  </div>
                  {heroDescription && (
                    <p className="mt-2 text-sm opacity-75 line-clamp-3">
                      {heroDescription}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="bg-white/90 text-orange-600">
                    {establishment.companyType}
                  </Badge>
                  {establishment.isVerified && (
                    <Badge className="bg-blue-100 text-blue-800">
                      <Shield className="mr-1 h-3 w-3" /> Vérifié
                    </Badge>
                  )}
                  <span className="text-xs font-medium opacity-75">
                    Publié {timeAgo(offer.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'about' | 'opportunities' | 'services')} className="space-y-6">
            <TabsList className="w-full justify-start rounded-none border-b border-gray-200 bg-transparent p-0">
              <TabsTrigger
                value="about"
                className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium text-gray-600 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600"
              >
                À propos
              </TabsTrigger>
              <TabsTrigger
                value="opportunities"
                className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium text-gray-600 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600"
              >
                Opportunités
              </TabsTrigger>
              <TabsTrigger
                value="services"
                className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium text-gray-600 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600"
              >
                Services & cadre
              </TabsTrigger>
            </TabsList>

            <TabsContent value="about" className="mt-6">
              {aboutTabContent}
            </TabsContent>
            <TabsContent value="opportunities" className="mt-6">
              {opportunitiesTabContent}
            </TabsContent>
            <TabsContent value="services" className="mt-6">
              {servicesTabContent}
            </TabsContent>
          </Tabs>
          <DialogFooter className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => handleShare(offer.id)}>
                Partager
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleLike(offer.id)}
                className={likedJobs?.has(offer.id) ? 'text-red-600 hover:text-red-700' : 'text-gray-600 hover:text-red-600'}
              >
                <Heart className={`h-4 w-4 ${likedJobs?.has(offer.id) ? 'fill-current' : ''}`} />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => handleApply(offer.id)} className="bg-orange-600 hover:bg-orange-700 text-white">
                <Briefcase className="mr-2 h-4 w-4" /> Postuler
              </Button>
              <DialogClose asChild>
                <Button variant="outline">Fermer</Button>
              </DialogClose>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
