'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Building,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Play,
  Plus,
  RefreshCcw,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Users,
  Youtube,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import MediaLibrary from '@/components/ui/media-library';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  AVAILABLE_SUBSCRIPTION_PLANS,
  DRAFT_STATUS_LABELS,
  type ProfileDraftState,
  type SubscriptionPlan,
} from '@/lib/profile-branding';

type DraftStatus = ProfileDraftState;

type WeekdayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

interface OpeningHourEntry {
  open: string;
  close: string;
  closed: boolean;
}

type OpeningHoursState = Record<WeekdayKey, OpeningHourEntry>;

interface SocialLinksState {
  website: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  tiktok: string;
  youtube: string;
  tripadvisor: string;
}

interface DocumentItem {
  name: string;
  url: string;
  uploadedAt?: string;
}

interface AdminDocumentsState {
  kbis: DocumentItem | null;
  insuranceCertificates: DocumentItem[];
  hygieneCertificates: DocumentItem[];
  safetyCertificates: DocumentItem[];
  bankDetails: string;
  otherDocuments: DocumentItem[];
}

interface ProfileSubscription {
  id: string;
  type: string;
  price: number;
  currency: string;
  interval: string;
  status: string;
  startDate?: string;
  endDate?: string | null;
  features: unknown;
}

interface ProfileApiResponse {
  profile: Record<string, any>;
  draft: {
    data: Record<string, any> | null;
    status: DraftStatus;
    updatedAt?: string | null;
    feedback?: string | null;
  };
  subscription: {
    current: ProfileSubscription | null;
    availablePlans: SubscriptionPlan[];
  };
}

type MediaTarget =
  | 'logo'
  | 'heroImage'
  | 'brandPhotos'
  | 'teamPhotos'
  | 'establishmentPhotos'
  | 'ownerPhoto'
  | 'accommodationPhotos';

type DocumentTarget = keyof AdminDocumentsState | 'insuranceCertificates' | 'hygieneCertificates' | 'safetyCertificates' | 'otherDocuments';

interface ProfileBrandingManagerProps {
  recruiterId: string;
}

interface ProfileFormState {
  companyName: string;
  companyType: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  website: string;
  email: string;
  description: string;
  brandSlogan: string;
  brandPrimaryColor: string;
  brandSecondaryColor: string;
  brandAccentColor: string;
  logo: string | null;
  heroImage: string | null;
  establishmentPhotos: string[];
  brandPhotos: string[];
  teamPhotos: string[];
  accommodationPhotos: string[];
  benefits: string;
  brandValues: string;
  nearbyAttractions: string;
  workEnvironment: string;
  accommodationDetails: string;
  cityInfo: string;
  publicTransport: string;
  hasAccommodation: boolean;
  hasMeals: boolean;
  hasTransport: boolean;
  hasUniform: boolean;
  hasTraining: boolean;
  teamSize: string;
  ownerName: string;
  ownerRole: string;
  ownerMessage: string;
  ownerPhoto: string | null;
  socialLinks: SocialLinksState;
  openingHours: OpeningHoursState;
  adminDocuments: AdminDocumentsState;
}

const WEEK_DAYS: { key: WeekdayKey; label: string }[] = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' },
];

const SOCIAL_ICON_MAP: Record<keyof SocialLinksState, JSX.Element> = {
  website: <Globe className="h-4 w-4" />,
  facebook: <ExternalLink className="h-4 w-4" />,
  instagram: <Instagram className="h-4 w-4" />,
  linkedin: <Linkedin className="h-4 w-4" />,
  tiktok: <Play className="h-4 w-4" />,
  youtube: <Youtube className="h-4 w-4" />,
  tripadvisor: <MapPin className="h-4 w-4" />,
};

const createDefaultOpeningHours = (): OpeningHoursState => ({
  monday: { open: '09:00', close: '18:00', closed: false },
  tuesday: { open: '09:00', close: '18:00', closed: false },
  wednesday: { open: '09:00', close: '18:00', closed: false },
  thursday: { open: '09:00', close: '18:00', closed: false },
  friday: { open: '09:00', close: '18:00', closed: false },
  saturday: { open: '10:00', close: '17:00', closed: true },
  sunday: { open: '10:00', close: '16:00', closed: true },
});

const createEmptyDocuments = (): AdminDocumentsState => ({
  kbis: null,
  insuranceCertificates: [],
  hygieneCertificates: [],
  safetyCertificates: [],
  bankDetails: '',
  otherDocuments: [],
});

const DEFAULT_FORM_STATE: ProfileFormState = {
  companyName: '',
  companyType: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  website: '',
  email: '',
  description: '',
  brandSlogan: '',
  brandPrimaryColor: '#0F172A',
  brandSecondaryColor: '#1E293B',
  brandAccentColor: '#F97316',
  logo: null,
  heroImage: null,
  establishmentPhotos: [],
  brandPhotos: [],
  teamPhotos: [],
  accommodationPhotos: [],
  benefits: '',
  brandValues: '',
  nearbyAttractions: '',
  workEnvironment: '',
  accommodationDetails: '',
  cityInfo: '',
  publicTransport: '',
  hasAccommodation: false,
  hasMeals: false,
  hasTransport: false,
  hasUniform: false,
  hasTraining: false,
  teamSize: '',
  ownerName: '',
  ownerRole: '',
  ownerMessage: '',
  ownerPhoto: null,
  socialLinks: {
    website: '',
    facebook: '',
    instagram: '',
    linkedin: '',
    tiktok: '',
    youtube: '',
    tripadvisor: '',
  },
  openingHours: createDefaultOpeningHours(),
  adminDocuments: createEmptyDocuments(),
};

const getCategoryForTarget = (target: MediaTarget | null) => {
  switch (target) {
    case 'logo':
      return 'establishment';
    case 'teamPhotos':
      return 'team';
    case 'establishmentPhotos':
      return 'establishment';
    case 'accommodationPhotos':
      return 'accommodation';
    default:
      return 'workspace';
  }
};

const parseArrayField = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : String(item)))
      .filter((item) => item.length);
  }
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter((item) => item.length);
  }
  return [];
};

const extractDocumentName = (url: string, fallback: string) => {
  if (!url) return fallback;
  try {
    const pathname = new URL(url, 'https://example.com').pathname;
    const segments = pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    return last || fallback;
  } catch {
    const segments = url.split('/').filter(Boolean);
    return segments[segments.length - 1] || fallback;
  }
};

const normalizeAdminDocuments = (input: any): AdminDocumentsState => {
  const documents = createEmptyDocuments();
  if (!input || typeof input !== 'object') {
    return documents;
  }

  if (typeof input.kbis === 'string' && input.kbis.length) {
    documents.kbis = {
      name: 'Extrait Kbis',
      url: input.kbis,
    };
  }

  if (Array.isArray(input.insuranceCertificates)) {
    documents.insuranceCertificates = input.insuranceCertificates
      .map((url: unknown) => {
        if (typeof url !== 'string' || !url.length) return null;
        return { name: extractDocumentName(url, 'Assurance'), url };
      })
      .filter(Boolean) as DocumentItem[];
  }

  if (Array.isArray(input.hygieneCertificates)) {
    documents.hygieneCertificates = input.hygieneCertificates
      .map((url: unknown) => {
        if (typeof url !== 'string' || !url.length) return null;
        return { name: extractDocumentName(url, 'Hygiène'), url };
      })
      .filter(Boolean) as DocumentItem[];
  }

  if (Array.isArray(input.safetyCertificates)) {
    documents.safetyCertificates = input.safetyCertificates
      .map((url: unknown) => {
        if (typeof url !== 'string' || !url.length) return null;
        return { name: extractDocumentName(url, 'Sécurité'), url };
      })
      .filter(Boolean) as DocumentItem[];
  }

  if (typeof input.bankDetails === 'string') {
    documents.bankDetails = input.bankDetails;
  }

  if (Array.isArray(input.otherDocuments)) {
    documents.otherDocuments = input.otherDocuments
      .map((entry: any) => {
        if (!entry || typeof entry !== 'object') return null;
        const name = typeof entry.name === 'string' ? entry.name.trim() : '';
        const url = typeof entry.url === 'string' ? entry.url.trim() : '';
        if (!name || !url) return null;
        return { name, url };
      })
      .filter(Boolean) as DocumentItem[];
  }

  return documents;
};

const normalizeOpeningHours = (input: any): OpeningHoursState => {
  const defaultHours = createDefaultOpeningHours();
  if (!input || typeof input !== 'object') {
    return defaultHours;
  }

  const normalized: OpeningHoursState = { ...defaultHours };
  WEEK_DAYS.forEach(({ key }) => {
    if (key in input && typeof input[key] === 'object') {
      const value = input[key];
      normalized[key] = {
        open:
          typeof value.open === 'string' && value.open.length === 5
            ? value.open
            : defaultHours[key].open,
        close:
          typeof value.close === 'string' && value.close.length === 5
            ? value.close
            : defaultHours[key].close,
        closed: Boolean(value.closed),
      };
    }
  });

  return normalized;
};

const normalizeSocialLinks = (profile: Record<string, any>): SocialLinksState => {
  const socialLinksFromJson =
    profile.socialLinks && typeof profile.socialLinks === 'object'
      ? profile.socialLinks
      : {};

  return {
    website: typeof profile.website === 'string' ? profile.website : '',
    facebook: typeof socialLinksFromJson.facebook === 'string' ? socialLinksFromJson.facebook : '',
    instagram:
      typeof socialLinksFromJson.instagram === 'string' ? socialLinksFromJson.instagram : '',
    linkedin: typeof socialLinksFromJson.linkedin === 'string' ? socialLinksFromJson.linkedin : '',
    tiktok: typeof socialLinksFromJson.tiktok === 'string' ? socialLinksFromJson.tiktok : '',
    youtube: typeof socialLinksFromJson.youtube === 'string' ? socialLinksFromJson.youtube : '',
    tripadvisor:
      typeof socialLinksFromJson.tripadvisor === 'string'
        ? socialLinksFromJson.tripadvisor
        : '',
  };
};

const buildFormState = (profile: Record<string, any>): ProfileFormState => ({
  companyName: profile.companyName || '',
  companyType: profile.companyType || '',
  phone: profile.phone || '',
  address: profile.address || '',
  city: profile.city || '',
  postalCode: profile.postalCode || '',
  website: profile.website || '',
  email: profile.contactEmail || profile.email || '',
  description: profile.description || '',
  brandSlogan: profile.brandSlogan || '',
  brandPrimaryColor: profile.brandPrimaryColor || '#0F172A',
  brandSecondaryColor: profile.brandSecondaryColor || '#1E293B',
  brandAccentColor: profile.brandAccentColor || '#F97316',
  logo: profile.logo || null,
  heroImage: profile.heroImage || null,
  establishmentPhotos: parseArrayField(profile.establishmentPhotos),
  brandPhotos: parseArrayField(profile.brandPhotos),
  teamPhotos: parseArrayField(profile.teamPhotos),
  accommodationPhotos: parseArrayField(profile.accommodationPhotos),
  benefits: parseArrayField(profile.benefits).join('\n'),
  brandValues: parseArrayField(profile.brandValues).join('\n'),
  nearbyAttractions: parseArrayField(profile.nearbyAttractions).join('\n'),
  workEnvironment: profile.workEnvironment || '',
  accommodationDetails: profile.accommodationDetails || '',
  cityInfo: profile.cityInfo || '',
  publicTransport: profile.publicTransport || '',
  hasAccommodation: Boolean(profile.hasAccommodation),
  hasMeals: Boolean(profile.hasMeals),
  hasTransport: Boolean(profile.hasTransport),
  hasUniform: Boolean(profile.hasUniform),
  hasTraining: Boolean(profile.hasTraining),
  teamSize: typeof profile.teamSize === 'number' ? String(profile.teamSize) : profile.teamSize || '',
  ownerName: profile.ownerName || '',
  ownerRole: profile.ownerRole || '',
  ownerMessage: profile.ownerMessage || '',
  ownerPhoto: profile.ownerPhoto || null,
  socialLinks: normalizeSocialLinks(profile),
  openingHours: normalizeOpeningHours(profile.openingHours),
  adminDocuments: normalizeAdminDocuments(profile.adminDocuments),
});

const serializeDocuments = (documents: AdminDocumentsState) => ({
  kbis: documents.kbis?.url || null,
  insuranceCertificates: documents.insuranceCertificates.map((doc) => doc.url),
  hygieneCertificates: documents.hygieneCertificates.map((doc) => doc.url),
  safetyCertificates: documents.safetyCertificates.map((doc) => doc.url),
  bankDetails: documents.bankDetails || null,
  otherDocuments: documents.otherDocuments.map((doc) => ({
    name: doc.name,
    url: doc.url,
  })),
});

const serializeSocialLinks = (links: SocialLinksState) => {
  const sanitizedEntries = Object.entries(links).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      if (value && value.trim().length) {
        acc[key] = value.trim();
      }
      return acc;
    },
    {}
  );
  return Object.keys(sanitizedEntries).length ? sanitizedEntries : null;
};

const serializeOpeningHours = (openingHours: OpeningHoursState) => {
  const serialized: Record<string, OpeningHourEntry> = {};
  WEEK_DAYS.forEach(({ key }) => {
    serialized[key] = {
      open: openingHours[key].open,
      close: openingHours[key].close,
      closed: openingHours[key].closed,
    };
  });
  return serialized;
};

const ProfileBrandingManager = ({ recruiterId }: ProfileBrandingManagerProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [form, setForm] = useState<ProfileFormState>(DEFAULT_FORM_STATE);
  const [draftStatus, setDraftStatus] = useState<DraftStatus>('published');
  const [draftUpdatedAt, setDraftUpdatedAt] = useState<string | null>(null);
  const [draftFeedback, setDraftFeedback] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<ProfileSubscription | null>(null);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>(AVAILABLE_SUBSCRIPTION_PLANS);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget | null>(null);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  const documentInputRef = useRef<HTMLInputElement | null>(null);
  const [documentTarget, setDocumentTarget] = useState<DocumentTarget | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/etablissement/profil/${recruiterId}`);
      if (!response.ok) {
        throw new Error('Erreur de chargement du profil');
      }
      const data: ProfileApiResponse = await response.json();
      const baseProfile = data.profile || {};
      setProfile(baseProfile);

      const draftData = data.draft?.data || null;
      const hasDraft = draftData && Object.keys(draftData).length > 0;
      const sourceProfile = hasDraft ? { ...baseProfile, ...draftData } : baseProfile;

      setDraftStatus(data.draft?.status || 'published');
      setDraftUpdatedAt(data.draft?.updatedAt || null);
      setDraftFeedback(data.draft?.feedback || null);
      setForm(buildFormState(sourceProfile));

      if (data.subscription?.availablePlans?.length) {
        setAvailablePlans(data.subscription.availablePlans);
      }

      if (data.subscription?.current) {
        setSubscription(data.subscription.current);
        setSelectedPlan(data.subscription.current.type);
      } else if (data.subscription?.availablePlans?.[0]) {
        setSelectedPlan(data.subscription.availablePlans[0].id);
      }
    } catch (error) {
      console.error(error);
      toast.error("Impossible de charger le profil");
    } finally {
      setIsLoading(false);
    }
  }, [recruiterId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFieldChange = <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSocialLinkChange = (field: keyof SocialLinksState, value: string) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [field]: value,
      },
    }));
  };

  const handleOpeningHoursChange = (
    day: WeekdayKey,
    field: 'open' | 'close' | 'closed',
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      openingHours: {
        ...prev.openingHours,
        [day]: {
          ...prev.openingHours[day],
          [field]: value,
        },
      },
    }));
  };

  const openMediaSelector = (target: MediaTarget) => {
    setMediaTarget(target);
    setShowMediaLibrary(true);
  };

  const handleMediaSelect = (url: string) => {
    if (!mediaTarget) return;

    setForm((prev) => {
      if (mediaTarget === 'logo') {
        return { ...prev, logo: url };
      }
      if (mediaTarget === 'heroImage') {
        return { ...prev, heroImage: url };
      }
      if (mediaTarget === 'ownerPhoto') {
        return { ...prev, ownerPhoto: url };
      }

      const listFieldMap: Record<Exclude<MediaTarget, 'logo' | 'heroImage' | 'ownerPhoto'>, keyof ProfileFormState> = {
        brandPhotos: 'brandPhotos',
        teamPhotos: 'teamPhotos',
        establishmentPhotos: 'establishmentPhotos',
        accommodationPhotos: 'accommodationPhotos',
      };

      const field = listFieldMap[mediaTarget as Exclude<MediaTarget, 'logo' | 'heroImage' | 'ownerPhoto'>];

      if (!field) {
        return prev;
      }

      const currentList = prev[field] as string[];
      if (currentList.includes(url)) {
        return prev;
      }

      return {
        ...prev,
        [field]: [...currentList, url],
      };
    });

    setShowMediaLibrary(false);
    setMediaTarget(null);
  };

  const removeMediaItem = (field: keyof ProfileFormState, index: number) => {
    setForm((prev) => {
      const current = (prev as Record<string, unknown>)[field];
      if (!Array.isArray(current)) {
        return prev;
      }
      return {
        ...prev,
        [field]: current.filter((_, idx) => idx !== index),
      } as ProfileFormState;
    });
  };

  const handleDocumentUpload = async (file: File) => {
    if (!documentTarget) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'documents');
    formData.append('type', 'document');
    formData.append('recruiterId', recruiterId);

    try {
      setIsUploadingDocument(true);
      const response = await fetch('/api/etablissement/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload échoué');
      }

      const data = await response.json();
      const asset = data.asset;
      if (!asset) {
        throw new Error('Réponse serveur invalide');
      }

      const uploadedDocument: DocumentItem = {
        name: asset.originalName || file.name,
        url: asset.url,
        uploadedAt: asset.createdAt,
      };

      setForm((prev) => {
        const nextDocuments = { ...prev.adminDocuments };
        if (documentTarget === 'kbis') {
          nextDocuments.kbis = uploadedDocument;
        } else if (documentTarget === 'bankDetails') {
          nextDocuments.bankDetails = uploadedDocument.url;
        } else if (documentTarget === 'insuranceCertificates') {
          nextDocuments.insuranceCertificates = [
            ...nextDocuments.insuranceCertificates,
            uploadedDocument,
          ];
        } else if (documentTarget === 'hygieneCertificates') {
          nextDocuments.hygieneCertificates = [
            ...nextDocuments.hygieneCertificates,
            uploadedDocument,
          ];
        } else if (documentTarget === 'safetyCertificates') {
          nextDocuments.safetyCertificates = [
            ...nextDocuments.safetyCertificates,
            uploadedDocument,
          ];
        } else if (documentTarget === 'otherDocuments') {
          nextDocuments.otherDocuments = [...nextDocuments.otherDocuments, uploadedDocument];
        }

        return {
          ...prev,
          adminDocuments: nextDocuments,
        };
      });

      toast.success('Document téléversé');
      setDocumentTarget(null);
    } catch (error) {
      console.error(error);
      toast.error("Impossible d'uploader le document");
    } finally {
      setIsUploadingDocument(false);
    }
  };

  const triggerDocumentUpload = (target: DocumentTarget) => {
    setDocumentTarget(target);
    documentInputRef.current?.click();
  };

  const removeDocument = (target: DocumentTarget, index?: number) => {
    setForm((prev) => {
      const nextDocuments = { ...prev.adminDocuments };
      if (target === 'kbis') {
        nextDocuments.kbis = null;
      } else if (target === 'bankDetails') {
        nextDocuments.bankDetails = '';
      } else if (target === 'insuranceCertificates' && typeof index === 'number') {
        nextDocuments.insuranceCertificates = nextDocuments.insuranceCertificates.filter(
          (_, idx) => idx !== index
        );
      } else if (target === 'hygieneCertificates' && typeof index === 'number') {
        nextDocuments.hygieneCertificates = nextDocuments.hygieneCertificates.filter(
          (_, idx) => idx !== index
        );
      } else if (target === 'safetyCertificates' && typeof index === 'number') {
        nextDocuments.safetyCertificates = nextDocuments.safetyCertificates.filter(
          (_, idx) => idx !== index
        );
      } else if (target === 'otherDocuments' && typeof index === 'number') {
        nextDocuments.otherDocuments = nextDocuments.otherDocuments.filter(
          (_, idx) => idx !== index
        );
      }
      return {
        ...prev,
        adminDocuments: nextDocuments,
      };
    });
  };

  const resetToPublishedProfile = () => {
    if (!profile) return;
    setForm(buildFormState(profile));
    setUseDraftSource(false);
    toast.success('Champs réinitialisés sur la version publiée');
  };

  const buildPayload = () => {
    const parseTextBlock = (value: string) =>
      value
        .split('\n')
        .map((item) => item.trim())
        .filter((item) => item.length);

    return {
      companyName: form.companyName.trim() || null,
      companyType: form.companyType.trim() || null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      postalCode: form.postalCode.trim() || null,
      website: form.website.trim() || null,
      description: form.description.trim() || null,
      brandSlogan: form.brandSlogan.trim() || null,
      brandPrimaryColor: form.brandPrimaryColor,
      brandSecondaryColor: form.brandSecondaryColor,
      brandAccentColor: form.brandAccentColor,
      logo: form.logo,
      heroImage: form.heroImage,
      establishmentPhotos: form.establishmentPhotos,
      brandPhotos: form.brandPhotos,
      teamPhotos: form.teamPhotos,
      accommodationPhotos: form.accommodationPhotos,
      benefits: parseTextBlock(form.benefits),
      brandValues: parseTextBlock(form.brandValues),
      nearbyAttractions: parseTextBlock(form.nearbyAttractions),
      workEnvironment: form.workEnvironment.trim() || null,
      accommodationDetails: form.accommodationDetails.trim() || null,
      cityInfo: form.cityInfo.trim() || null,
      publicTransport: form.publicTransport.trim() || null,
      hasAccommodation: form.hasAccommodation,
      hasMeals: form.hasMeals,
      hasTransport: form.hasTransport,
      hasUniform: form.hasUniform,
      hasTraining: form.hasTraining,
      teamSize: form.teamSize ? Number.parseInt(form.teamSize, 10) || null : null,
      ownerName: form.ownerName.trim() || null,
      ownerRole: form.ownerRole.trim() || null,
      ownerMessage: form.ownerMessage.trim() || null,
      ownerPhoto: form.ownerPhoto,
      socialLinks: serializeSocialLinks(form.socialLinks),
      openingHours: serializeOpeningHours(form.openingHours),
      adminDocuments: serializeDocuments(form.adminDocuments),
    };
  };

  const submitDraft = async (action: 'saveDraft' | 'submitDraft' | 'discardDraft') => {
    try {
      setIsSubmitting(true);
      const payload = action === 'discardDraft' ? {} : { data: buildPayload() };
      const response = await fetch(`/api/etablissement/profil/${recruiterId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, ...payload }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.message || 'Erreur lors de la sauvegarde');
      }

      const data = await response.json();
      setProfile(data.profile);
      toast.success(data.message || 'Profil mis à jour');
      await loadProfile();
    } catch (error) {
      console.error(error);
      toast.error("Impossible d'enregistrer les modifications");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePlanChange = (nextPlanId: string) => {
    setSelectedPlan(nextPlanId);
  };

  const applySubscriptionChange = async () => {
    try {
      const response = await fetch(`/api/etablissement/subscription/${recruiterId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planId: selectedPlan }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.message || 'Erreur lors du changement d\'offre');
      }

      const data = await response.json();
      if (data.subscription) {
        setSubscription(data.subscription);
      }
      toast.success('Offre d\'abonnement mise à jour');
    } catch (error) {
      console.error(error);
      toast.error("Impossible de modifier l'offre");
    }
  };

  const draftLabel = useMemo(() => {
    return DRAFT_STATUS_LABELS[draftStatus] || 'Statut inconnu';
  }, [draftStatus]);

  const previewData = useMemo(() => buildPayload(), [form]);

  return (
    <div className="space-y-6">
      <input
        ref={documentInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            handleDocumentUpload(file);
          }
          if (event.target.value) {
            event.target.value = '';
          }
        }}
      />

      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-2xl">Profil & Branding</CardTitle>
            <CardDescription>
              Gérez l'image publique de votre établissement et préparez vos éléments pour validation.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-3">
            <Badge variant={draftStatus === 'published' ? 'default' : draftStatus === 'submitted' ? 'secondary' : draftStatus === 'rejected' ? 'destructive' : 'outline'}>
              {draftLabel}
            </Badge>
            {draftUpdatedAt && (
              <span className="text-sm text-muted-foreground">
                MAJ brouillon : {new Date(draftUpdatedAt).toLocaleString('fr-FR')}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => submitDraft('saveDraft')}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Enregistrer le brouillon
          </Button>
          <Button
            onClick={() => submitDraft('submitDraft')}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Soumettre à validation
          </Button>
          <Button
            variant="ghost"
            onClick={resetToPublishedProfile}
            disabled={isSubmitting}
            className="flex items-center gap-2"
          >
            <RefreshCcw className="h-4 w-4" />
            Revenir à la version publiée
          </Button>
          {draftStatus !== 'published' && (
            <Button
              variant="outline"
              onClick={() => submitDraft('discardDraft')}
              disabled={isSubmitting}
              className="flex items-center gap-2 text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Annuler le brouillon
            </Button>
          )}
        </CardContent>
        {draftFeedback && (
          <CardContent className="pt-0">
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4" />
                Retour de l'équipe Tiillo
              </div>
              <p className="mt-1 whitespace-pre-line">{draftFeedback}</p>
            </div>
          </CardContent>
        )}
      </Card>

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[2fr,1.2fr]">
          <Card className="p-6 space-y-4">
            {[...Array(5)].map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full" />
            ))}
          </Card>
          <Card className="p-6 space-y-3">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-1/2" />
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[2fr,1.2fr]">
          <Card>
            <CardHeader>
              <CardTitle>Identité & présentation</CardTitle>
              <CardDescription>
                Donnez aux candidats un aperçu clair de votre établissement et de sa culture.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <section className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nom de l'établissement</Label>
                  <Input
                    value={form.companyName}
                    onChange={(event) => handleFieldChange('companyName', event.target.value)}
                    placeholder="Restaurant Demo"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type d'établissement</Label>
                  <Input
                    value={form.companyType}
                    onChange={(event) => handleFieldChange('companyType', event.target.value)}
                    placeholder="Hôtel, Restaurant, Resort..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Téléphone</Label>
                  <Input
                    value={form.phone}
                    onChange={(event) => handleFieldChange('phone', event.target.value)}
                    placeholder="+33 4 56 78 90 00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email de contact</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(event) => handleFieldChange('email', event.target.value)}
                    placeholder="contact@etablissement.fr"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Site web</Label>
                  <Input
                    value={form.website}
                    onChange={(event) => handleFieldChange('website', event.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Adresse</Label>
                  <Input
                    value={form.address}
                    onChange={(event) => handleFieldChange('address', event.target.value)}
                    placeholder="12 rue Exemple"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ville</Label>
                  <Input
                    value={form.city}
                    onChange={(event) => handleFieldChange('city', event.target.value)}
                    placeholder="Paris"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Code postal</Label>
                  <Input
                    value={form.postalCode}
                    onChange={(event) => handleFieldChange('postalCode', event.target.value)}
                    placeholder="75000"
                  />
                </div>
              </section>

              <section className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(event) => handleFieldChange('description', event.target.value)}
                  rows={5}
                  placeholder="Présentez brièvement votre établissement, les valeurs et l'ambiance proposée."
                />
              </section>

              <section className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Slogan / Accroche</Label>
                  <Input
                    value={form.brandSlogan}
                    onChange={(event) => handleFieldChange('brandSlogan', event.target.value)}
                    placeholder="Une expérience gastronomique durable"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Couleur principale</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="color"
                      className="h-10 w-16"
                      value={form.brandPrimaryColor}
                      onChange={(event) => handleFieldChange('brandPrimaryColor', event.target.value)}
                    />
                    <Input
                      value={form.brandPrimaryColor}
                      onChange={(event) => handleFieldChange('brandPrimaryColor', event.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Couleur secondaire</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="color"
                      className="h-10 w-16"
                      value={form.brandSecondaryColor}
                      onChange={(event) => handleFieldChange('brandSecondaryColor', event.target.value)}
                    />
                    <Input
                      value={form.brandSecondaryColor}
                      onChange={(event) => handleFieldChange('brandSecondaryColor', event.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Couleur d'accent</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="color"
                      className="h-10 w-16"
                      value={form.brandAccentColor}
                      onChange={(event) => handleFieldChange('brandAccentColor', event.target.value)}
                    />
                    <Input
                      value={form.brandAccentColor}
                      onChange={(event) => handleFieldChange('brandAccentColor', event.target.value)}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div>
                  <Label className="mb-2 block">Logo & visuels</Label>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Logo</Label>
                      <div className="flex items-center gap-3">
                        {form.logo ? (
                          <div className="relative h-16 w-16 overflow-hidden rounded border">
                            <Image src={form.logo} alt="Logo" fill className="object-cover" unoptimized />
                            <Button
                              size="icon"
                              variant="secondary"
                              className="absolute right-1 top-1 h-6 w-6"
                              onClick={() => handleFieldChange('logo', null)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded border bg-muted text-muted-foreground">
                            <Building className="h-6 w-6" />
                          </div>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openMediaSelector('logo')}
                          className="flex items-center gap-2"
                        >
                          <Camera className="h-4 w-4" />
                          Sélectionner
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Visuel principal</Label>
                      <div className="flex items-center gap-3">
                        {form.heroImage ? (
                          <div className="relative h-16 w-28 overflow-hidden rounded border">
                            <Image
                              src={form.heroImage}
                              alt="Visuel principal"
                              fill
                              className="object-cover"
                              unoptimized
                            />
                            <Button
                              size="icon"
                              variant="secondary"
                              className="absolute right-1 top-1 h-6 w-6"
                              onClick={() => handleFieldChange('heroImage', null)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex h-16 w-28 items-center justify-center rounded border bg-muted text-muted-foreground">
                            <Image
                              src="/placeholder.svg"
                              alt="placeholder"
                              width={64}
                              height={32}
                              className="opacity-0"
                            />
                            <span className="absolute text-xs text-muted-foreground">Aucun visuel</span>
                          </div>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openMediaSelector('heroImage')}
                          className="flex items-center gap-2"
                        >
                          <Camera className="h-4 w-4" />
                          Choisir
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Photos de l'établissement</Label>
                      <div className="flex flex-wrap gap-2">
                        {form.establishmentPhotos.map((photo, index) => (
                          <div key={`${photo}-${index}`} className="relative h-12 w-16 overflow-hidden rounded border">
                            <Image src={photo} alt="Établissement" fill className="object-cover" unoptimized />
                            <Button
                              size="icon"
                              variant="secondary"
                              className="absolute right-1 top-1 h-5 w-5"
                              onClick={() => removeMediaItem('establishmentPhotos', index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                        <Button size="sm" variant="outline" onClick={() => openMediaSelector('establishmentPhotos')}>
                          <Plus className="mr-2 h-4 w-4" />
                          Ajouter
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Photos du quotidien</Label>
                    <div className="flex flex-wrap gap-2">
                      {form.brandPhotos.map((photo, index) => (
                        <div key={`${photo}-${index}`} className="relative h-12 w-16 overflow-hidden rounded border">
                          <Image src={photo} alt="Brand" fill className="object-cover" unoptimized />
                          <Button
                            size="icon"
                            variant="secondary"
                            className="absolute right-1 top-1 h-5 w-5"
                            onClick={() => removeMediaItem('brandPhotos', index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button size="sm" variant="outline" onClick={() => openMediaSelector('brandPhotos')}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Photos de l'équipe</Label>
                    <div className="flex flex-wrap gap-2">
                      {form.teamPhotos.map((photo, index) => (
                        <div key={`${photo}-${index}`} className="relative h-12 w-16 overflow-hidden rounded border">
                          <Image src={photo} alt="Équipe" fill className="object-cover" unoptimized />
                          <Button
                            size="icon"
                            variant="secondary"
                            className="absolute right-1 top-1 h-5 w-5"
                            onClick={() => removeMediaItem('teamPhotos', index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button size="sm" variant="outline" onClick={() => openMediaSelector('teamPhotos')}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                      </Button>
                    </div>
                  </div>
                </div>
              </section>

              <Separator />

              <section className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Avantages & bénéfices</Label>
                  <Textarea
                    value={form.benefits}
                    onChange={(event) => handleFieldChange('benefits', event.target.value)}
                    rows={4}
                    placeholder="Logement fourni\nPrime de fin de saison\nRepas assurés"
                  />
                  <p className="text-xs text-muted-foreground">Une ligne par avantage.</p>
                </div>
                <div className="space-y-2">
                  <Label>Valeurs de marque</Label>
                  <Textarea
                    value={form.brandValues}
                    onChange={(event) => handleFieldChange('brandValues', event.target.value)}
                    rows={4}
                    placeholder="Durabilité\nEsprit d'équipe\nGastronomie locale"
                  />
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Environnement de travail</Label>
                  <Textarea
                    value={form.workEnvironment}
                    onChange={(event) => handleFieldChange('workEnvironment', event.target.value)}
                    rows={3}
                    placeholder="Ambiance, style de management, outils mis à disposition..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Attractions à proximité</Label>
                  <Textarea
                    value={form.nearbyAttractions}
                    onChange={(event) => handleFieldChange('nearbyAttractions', event.target.value)}
                    rows={3}
                    placeholder="Mer à 5 minutes\nSentiers de randonnée\nCentre-ville historique"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Informations logement</Label>
                  <Textarea
                    value={form.accommodationDetails}
                    onChange={(event) => handleFieldChange('accommodationDetails', event.target.value)}
                    rows={3}
                    placeholder="Appartement partagé à 10min à pied, charges incluses..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Transports publics</Label>
                  <Textarea
                    value={form.publicTransport}
                    onChange={(event) => handleFieldChange('publicTransport', event.target.value)}
                    rows={3}
                    placeholder="Bus ligne 12 toutes les 15min, gare à 20min..."
                  />
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Taille de l'équipe</Label>
                  <Input
                    value={form.teamSize}
                    onChange={(event) => handleFieldChange('teamSize', event.target.value)}
                    placeholder="25"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Photos des logements</Label>
                  <div className="flex flex-wrap gap-2">
                    {form.accommodationPhotos.map((photo, index) => (
                      <div key={`${photo}-${index}`} className="relative h-12 w-16 overflow-hidden rounded border">
                        <Image src={photo} alt="Logement" fill className="object-cover" unoptimized />
                        <Button
                          size="icon"
                          variant="secondary"
                          className="absolute right-1 top-1 h-5 w-5"
                          onClick={() => removeMediaItem('accommodationPhotos', index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    <Button size="sm" variant="outline" onClick={() => openMediaSelector('accommodationPhotos')}>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter
                    </Button>
                  </div>
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between rounded-md border p-4">
                  <div>
                    <Label>Logement fourni</Label>
                    <p className="text-xs text-muted-foreground">
                      Hébergement proposé aux collaborateurs.
                    </p>
                  </div>
                  <Switch
                    checked={form.hasAccommodation}
                    onCheckedChange={(checked) => handleFieldChange('hasAccommodation', checked)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border p-4">
                  <div>
                    <Label>Repas</Label>
                    <p className="text-xs text-muted-foreground">Repas inclus ou pris en charge.</p>
                  </div>
                  <Switch
                    checked={form.hasMeals}
                    onCheckedChange={(checked) => handleFieldChange('hasMeals', checked)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border p-4">
                  <div>
                    <Label>Transport</Label>
                    <p className="text-xs text-muted-foreground">Navettes, indemnités mobilité...</p>
                  </div>
                  <Switch
                    checked={form.hasTransport}
                    onCheckedChange={(checked) => handleFieldChange('hasTransport', checked)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border p-4">
                  <div>
                    <Label>Uniforme</Label>
                    <p className="text-xs text-muted-foreground">Tenue fournie par l'établissement.</p>
                  </div>
                  <Switch
                    checked={form.hasUniform}
                    onCheckedChange={(checked) => handleFieldChange('hasUniform', checked)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-md border p-4">
                  <div>
                    <Label>Formation</Label>
                    <p className="text-xs text-muted-foreground">Programme d'accueil & montée en compétences.</p>
                  </div>
                  <Switch
                    checked={form.hasTraining}
                    onCheckedChange={(checked) => handleFieldChange('hasTraining', checked)}
                  />
                </div>
              </section>

              <Separator />

              <section className="space-y-4">
                <div>
                  <Label className="mb-2 block">Message du dirigeant</Label>
                  <p className="text-sm text-muted-foreground">
                    Humanisez votre établissement avec un mot personnel du directeur ou du gérant.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-[auto,1fr]">
                  <div className="space-y-2">
                    <Label>Photo du dirigeant</Label>
                    <div className="flex items-center gap-3">
                      {form.ownerPhoto ? (
                        <div className="relative h-20 w-20 overflow-hidden rounded-full border">
                          <Image src={form.ownerPhoto} alt="Dirigeant" fill className="object-cover" unoptimized />
                          <Button
                            size="icon"
                            variant="secondary"
                            className="absolute right-1 top-1 h-6 w-6"
                            onClick={() => handleFieldChange('ownerPhoto', null)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full border bg-muted text-muted-foreground">
                          <User className="h-8 w-8" />
                        </div>
                      )}
                      <Button variant="outline" onClick={() => openMediaSelector('ownerPhoto')} className="flex items-center gap-2">
                        <Camera className="h-4 w-4" />
                        Ajouter une photo
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Nom du dirigeant</Label>
                        <Input
                          value={form.ownerName}
                          onChange={(event) => handleFieldChange('ownerName', event.target.value)}
                          placeholder="Laurent Lafarge"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Rôle</Label>
                        <Input
                          value={form.ownerRole}
                          onChange={(event) => handleFieldChange('ownerRole', event.target.value)}
                          placeholder="Directeur général"
                        />
                      </div>
                    </div>
                    <Textarea
                      value={form.ownerMessage}
                      onChange={(event) => handleFieldChange('ownerMessage', event.target.value)}
                      rows={5}
                      placeholder="Bienvenue dans notre maison : ici, chaque talent compte et participe à une aventure singulière..."
                    />
                  </div>
                </div>
              </section>

              <Separator />

              <section className="space-y-2">
                <Label>Liens & réseaux sociaux</Label>
                <div className="grid gap-4 sm:grid-cols-2">
                  {(
                    Object.keys(form.socialLinks) as (keyof SocialLinksState)[]
                  ).map((key) => (
                    <div key={key} className="space-y-2">
                      <Label className="flex items-center gap-2 capitalize">
                        {SOCIAL_ICON_MAP[key]}
                        {key}
                      </Label>
                      <Input
                        value={form.socialLinks[key]}
                        onChange={(event) => handleSocialLinkChange(key, event.target.value)}
                        placeholder={`Lien ${key}`}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <Separator />

              <section className="space-y-3">
                <Label>Horaires d'ouverture</Label>
                <div className="grid gap-3">
                  {WEEK_DAYS.map(({ key, label }) => (
                    <div
                      key={key}
                      className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[120px,repeat(2,140px),auto] sm:items-center"
                    >
                      <span className="text-sm font-medium">{label}</span>
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={form.openingHours[key].open}
                          disabled={form.openingHours[key].closed}
                          onChange={(event) =>
                            handleOpeningHoursChange(key, 'open', event.target.value)
                          }
                        />
                        <span className="text-xs text-muted-foreground">à</span>
                        <Input
                          type="time"
                          value={form.openingHours[key].close}
                          disabled={form.openingHours[key].closed}
                          onChange={(event) =>
                            handleOpeningHoursChange(key, 'close', event.target.value)
                          }
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={form.openingHours[key].closed}
                          onCheckedChange={(checked) => handleOpeningHoursChange(key, 'closed', checked)}
                        />
                        <span className="text-xs text-muted-foreground">Fermé ce jour</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div
              className="relative h-40 w-full"
              style={{
                backgroundColor: form.brandPrimaryColor,
              }}
            >
              {form.heroImage && (
                <Image
                  src={form.heroImage}
                  alt="Visuel principal"
                  fill
                  className="object-cover"
                  unoptimized
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/70" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                <div className="flex items-center gap-3">
                  {form.logo ? (
                    <div className="relative h-12 w-12 overflow-hidden rounded bg-white/10">
                      <Image src={form.logo} alt="logo" fill className="object-contain p-2" unoptimized />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded bg-white/10">
                      <Users className="h-6 w-6" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-semibold">{form.companyName || 'Nom de l’établissement'}</h2>
                    <p className="text-sm text-white/80">
                      {form.brandSlogan || 'Slogan / promesse de marque'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <CardContent className="space-y-6">
              <section className="space-y-2">
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-green-500" /> Ce que nous offrons
                </h3>
                <div className="flex flex-wrap gap-2">
                  {previewData.benefits?.map((benefit: string, index: number) => (
                    <Badge key={`${benefit}-${index}`} variant="secondary">
                      {benefit}
                    </Badge>
                  )) || (
                    <p className="text-sm text-muted-foreground">
                      Ajoutez vos avantages pour les candidats.
                    </p>
                  )}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-lg font-semibold">Le mot du dirigeant</h3>
                <div className="flex items-start gap-3">
                  {form.ownerPhoto ? (
                    <div className="relative h-14 w-14 overflow-hidden rounded-full border">
                      <Image src={form.ownerPhoto} alt="Dirigeant" fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border bg-muted">
                      <User className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="text-sm text-muted-foreground">
                    <p className="font-semibold text-foreground">
                      {form.ownerName || 'Nom du dirigeant'}
                      {form.ownerRole && <span className="font-normal text-muted-foreground"> – {form.ownerRole}</span>}
                    </p>
                    <p className="mt-1 whitespace-pre-line">
                      {form.ownerMessage || 'Ajoutez un message pour incarner votre établissement.'}
                    </p>
                  </div>
                </div>
              </section>

              <section className="grid gap-3">
                <h3 className="text-lg font-semibold">Coordonnées</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{form.address || 'Adresse à préciser'}, {form.city || 'Ville'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 text-primary" />
                  <span>{form.phone || 'Téléphone non renseigné'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>{form.email || 'Email non renseigné'}</span>
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="text-lg font-semibold">Réseaux & liens</h3>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(form.socialLinks) as (keyof SocialLinksState)[])
                    .filter((key) => form.socialLinks[key])
                    .map((key) => (
                      <Button
                        key={key}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                        onClick={() => {
                          const url = form.socialLinks[key];
                          if (url) {
                            window.open(url, '_blank', 'noopener');
                          }
                        }}
                      >
                        {SOCIAL_ICON_MAP[key]}
                        {key}
                      </Button>
                    ))}
                  {!(Object.values(form.socialLinks).some((value) => value.length)) && (
                    <p className="text-sm text-muted-foreground">
                      Ajoutez vos liens sociaux pour renforcer votre visibilité.
                    </p>
                  )}
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  <Clock className="h-5 w-5 text-primary" /> Horaires
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  {WEEK_DAYS.map(({ key, label }) => (
                    <div key={key} className="flex justify-between rounded bg-muted/50 px-3 py-2">
                      <span>{label}</span>
                      <span>
                        {form.openingHours[key].closed
                          ? 'Fermé'
                          : `${form.openingHours[key].open} - ${form.openingHours[key].close}`}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Documents administratifs</CardTitle>
          <CardDescription>
            Déposez vos documents obligatoires pour validation (Kbis, assurances, hygiène...).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Kbis</Label>
              {form.adminDocuments.kbis ? (
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{form.adminDocuments.kbis.name}</p>
                      <a
                        href={form.adminDocuments.kbis.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary underline"
                      >
                        Ouvrir
                      </a>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeDocument('kbis')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => triggerDocumentUpload('kbis')}
                  disabled={isUploadingDocument}
                >
                  {isUploadingDocument ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Téléverser le Kbis
                </Button>
              )}
            </div>
            <div className="space-y-2">
              <Label>RIB / Coordonnées bancaires</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={form.adminDocuments.bankDetails}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      adminDocuments: {
                        ...prev.adminDocuments,
                        bankDetails: event.target.value,
                      },
                    }))
                  }
                  placeholder="Saisir ou déposer un lien"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => triggerDocumentUpload('bankDetails')}
                  disabled={isUploadingDocument}
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {(
              [
                {
                  label: 'Assurances',
                  target: 'insuranceCertificates' as DocumentTarget,
                  items: form.adminDocuments.insuranceCertificates,
                },
                {
                  label: 'Hygiène & sécurité alimentaire',
                  target: 'hygieneCertificates' as DocumentTarget,
                  items: form.adminDocuments.hygieneCertificates,
                },
                {
                  label: 'Sécurité & conformité',
                  target: 'safetyCertificates' as DocumentTarget,
                  items: form.adminDocuments.safetyCertificates,
                },
              ] as const
            ).map(({ label, target, items }) => (
              <div key={target} className="space-y-2 rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <Label>{label}</Label>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => triggerDocumentUpload(target)}
                    disabled={isUploadingDocument}
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
                {items.length ? (
                  <ul className="space-y-2 text-sm">
                    {items.map((doc, index) => (
                      <li key={`${doc.url}-${index}`} className="flex items-center justify-between">
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-primary underline"
                        >
                          <FileText className="h-4 w-4" />
                          {doc.name}
                        </a>
                        <Button variant="ghost" size="icon" onClick={() => removeDocument(target, index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">Aucun document déposé.</p>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <Label>Autres documents</Label>
            <div className="space-y-2">
              {form.adminDocuments.otherDocuments.length ? (
                <ul className="space-y-2 text-sm">
                  {form.adminDocuments.otherDocuments.map((doc, index) => (
                    <li key={`${doc.url}-${index}`} className="flex items-center justify-between rounded border p-2">
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary underline"
                        >
                          Consulter
                        </a>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeDocument('otherDocuments', index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Déposez vos attestations complémentaires (assurance RC, sécurité incendie, etc.).
                </p>
              )}
              <Button
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => triggerDocumentUpload('otherDocuments')}
                disabled={isUploadingDocument}
              >
                <Upload className="h-4 w-4" />
                Ajouter un document
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Abonnement</CardTitle>
            <CardDescription>
              Consultez votre offre actuelle et changez de plan selon vos besoins.
            </CardDescription>
          </div>
          {subscription && (
            <Badge variant="outline" className="flex items-center gap-2">
              Offre active : <span className="font-semibold uppercase">{subscription.type}</span>
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup
            value={selectedPlan}
            onValueChange={handlePlanChange}
            className="grid gap-4 md:grid-cols-3"
          >
            {availablePlans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-lg border p-4 transition ${
                  selectedPlan === plan.id ? 'border-primary shadow-sm' : 'border-border'
                }`}
              >
                <RadioGroupItem value={plan.id} className="sr-only" />
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  {selectedPlan === plan.id && <CheckCircle2 className="h-5 w-5 text-primary" />}
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{plan.price}€</span>
                  <span className="text-sm text-muted-foreground">/ {plan.interval}</span>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </RadioGroup>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
            <div>
              <p className="text-sm text-muted-foreground">
                Changez d'offre à tout moment. Les modifications prennent effet immédiatement et une validation peut être nécessaire.
              </p>
            </div>
            <Button onClick={applySubscriptionChange} className="flex items-center gap-2">
              <RefreshCcw className="h-4 w-4" />
              Mettre à jour l'abonnement
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={showMediaLibrary}
        onOpenChange={(open) => {
          setShowMediaLibrary(open);
          if (!open) {
            setMediaTarget(null);
          }
        }}
      >
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Sélectionner un média</DialogTitle>
            <DialogDescription>
              Choisissez un visuel depuis votre médiathèque pour compléter votre profil.
            </DialogDescription>
          </DialogHeader>
          <MediaLibrary
            recruiterId={recruiterId}
            selectionMode
            categoryFilter={getCategoryForTarget(mediaTarget)}
            onSelectMedia={(media) => handleMediaSelect(media.url)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfileBrandingManager;
