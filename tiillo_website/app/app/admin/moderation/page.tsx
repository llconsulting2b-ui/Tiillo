
'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle,
  XCircle,
  Eye,
  Flag,
  Users,
  Briefcase,
  MessageSquare,
  Building,
  Shield,
  Search,
  Filter,
  Mail,
  AlertCircle,
  Clock,
  MapPin,
  Phone,
  UserCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { DRAFT_STATUS_LABELS, type ProfileDraftState } from '@/lib/profile-branding';

// Types pour les établissements en attente
interface PendingEstablishment {
  id: string;
  companyName: string;
  email: string;
  siret: string;
  phone?: string;
  address?: string;
  city?: string;
  website?: string;
  createdAt: string;
  siretValidated: boolean;
  isVerified: boolean;
  lastLoginAt?: string;
}

// Types pour les autres éléments de modération
interface ModerationItem {
  id: string;
  type: 'user' | 'job_offer' | 'review' | 'establishment';
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reportedBy: string;
}

type DraftData = Record<string, unknown>;

interface PendingProfileContact {
  email: string | null;
  name: string | null;
  firstName: string | null;
  lastName: string | null;
}

interface PendingProfile {
  profileId: string;
  userId: string;
  companyName: string | null;
  contact: PendingProfileContact;
  draft: {
    status: ProfileDraftState;
    updatedAt: string | null;
    feedback: string | null;
    data: DraftData | null;
  };
  publishedSnapshot: Record<string, unknown>;
  submittedAt: string | null;
  lastPublishedAt: string | null;
}

interface ProfileFieldDescriptor {
  key: string;
  label: string;
}

type ExperienceAction = 'mark_verified' | 'mark_rejected' | 'reset';

interface CandidateExperienceEntry {
  id: string;
  title: string;
  companyName: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  source: string;
  verificationStatus: string;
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
}

interface CandidateVerificationEntry {
  candidateId: string;
  fullName: string;
  email: string;
  phone: string | null;
  city: string | null;
  isCvVerified: boolean;
  totalExperiences: number;
  pendingManualVerifications: number;
  autoVerifiedExperiences: number;
  lastExperiences: CandidateExperienceEntry[];
  profile: {
    phone: string | null;
    address: string | null;
    postalCode: string | null;
    availability: string | null;
    experienceSummary: string | null;
    skills: string[];
    languages: Record<string, unknown> | null;
  };
}

interface ExperienceActionContext {
  candidate: CandidateVerificationEntry;
  experience: CandidateExperienceEntry;
  action: ExperienceAction;
}

type ModeratorField = 'contactStatus' | 'followUpNotes' | 'evaluationScore' | 'evaluationComment';

const PROFILE_FIELD_GROUPS: Array<{ title: string; fields: ProfileFieldDescriptor[] }> = [
  {
    title: "Identité de l'établissement",
    fields: [
      { key: 'companyName', label: 'Nom' },
      { key: 'companyType', label: "Type d'établissement" },
      { key: 'siret', label: 'SIRET' },
      { key: 'description', label: 'Description' },
      { key: 'brandSlogan', label: 'Slogan' },
    ],
  },
  {
    title: 'Coordonnées et contact',
    fields: [
      { key: 'address', label: 'Adresse' },
      { key: 'city', label: 'Ville' },
      { key: 'postalCode', label: 'Code postal' },
      { key: 'phone', label: 'Téléphone' },
      { key: 'website', label: 'Site web' },
    ],
  },
  {
    title: 'Expérience candidat',
    fields: [
      { key: 'hasAccommodation', label: 'Logement proposé' },
      { key: 'hasTransport', label: 'Transport' },
      { key: 'hasMeals', label: 'Repas' },
      { key: 'hasUniform', label: 'Uniforme' },
      { key: 'hasTraining', label: 'Formation' },
      { key: 'benefits', label: 'Avantages' },
    ],
  },
  {
    title: 'Visuels et médias',
    fields: [
      { key: 'logo', label: 'Logo' },
      { key: 'brandPhotos', label: 'Photos marque' },
      { key: 'teamPhotos', label: "Photos d'équipe" },
      { key: 'establishmentPhotos', label: "Photos de l'établissement" },
      { key: 'accommodationPhotos', label: 'Photos du logement' },
      { key: 'heroImage', label: 'Image principale' },
    ],
  },
  {
    title: 'Identité de marque',
    fields: [
      { key: 'brandValues', label: 'Valeurs' },
      { key: 'brandPrimaryColor', label: 'Couleur principale' },
      { key: 'brandSecondaryColor', label: 'Couleur secondaire' },
      { key: 'brandAccentColor', label: "Couleur d'accent" },
      { key: 'workEnvironment', label: 'Environnement de travail' },
      { key: 'brandStory', label: 'Histoire de la marque' },
      { key: 'socialLinks', label: 'Réseaux sociaux' },
      { key: 'openingHours', label: 'Horaires' },
    ],
  },
];

const CONTACT_STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'not_contacted', label: 'Non contacté' },
  { value: 'attempted', label: 'Tentative effectuée' },
  { value: 'awaiting_response', label: 'En attente de réponse' },
  { value: 'confirmed', label: 'Confirmation obtenue' },
  { value: 'refused', label: 'Refusé par le contact' },
];

export default function ModerationPage() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('siret_validation');
  const [pendingEstablishments, setPendingEstablishments] = useState<PendingEstablishment[]>([]);
  const [moderationItems, setModerationItems] = useState<ModerationItem[]>([]);
  const [pendingProfiles, setPendingProfiles] = useState<PendingProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<PendingProfile | null>(null);
  const [showPublishDraftDialog, setShowPublishDraftDialog] = useState(false);
  const [showRejectDraftDialog, setShowRejectDraftDialog] = useState(false);
  const [profileRejectionReason, setProfileRejectionReason] = useState('');
  const [selectedEstablishment, setSelectedEstablishment] = useState<PendingEstablishment | null>(null);
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [candidateVerifications, setCandidateVerifications] = useState<CandidateVerificationEntry[]>([]);
  const [experienceActionContext, setExperienceActionContext] = useState<ExperienceActionContext | null>(null);
  const [experienceActionNotes, setExperienceActionNotes] = useState('');
  const [experienceActionLoading, setExperienceActionLoading] = useState(false);
  const [moderatorNotesDraft, setModeratorNotesDraft] = useState<Record<string, {
    contactStatus: string;
    followUpNotes: string;
    evaluationScore: string;
    evaluationComment: string;
  }>>({});

  // Données mockées pour les autres modérations
  const mockModerationItems: ModerationItem[] = [
    {
      id: '1',
      type: 'user',
      title: 'Profile suspect - Jean Dupont',
      description: 'Informations incohérentes dans le profil',
      priority: 'high',
      status: 'pending',
      createdAt: '2024-01-15T10:30:00Z',
      reportedBy: 'Système automatique'
    },
    {
      id: '2',
      type: 'job_offer',
      title: 'Offre douteuse - Restaurant XYZ',
      description: 'Salaire en dessous du minimum légal',
      priority: 'critical',
      status: 'pending',
      createdAt: '2024-01-14T15:20:00Z',
      reportedBy: 'user@example.com'
    },
    {
      id: '3',
      type: 'review',
      title: 'Avis inapproprié',
      description: 'Contenu offensant dans un commentaire',
      priority: 'medium',
      status: 'pending',
      createdAt: '2024-01-13T09:15:00Z',
      reportedBy: 'admin@tiillo.com'
    }
  ];

  const formatDateTime = (value: string | null) => {
    if (!value) {
      return '—';
    }
    try {
      return new Date(value).toLocaleString('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short'
      });
    } catch (error) {
      return value;
    }
  };

  const formatDate = (value: string | null) => {
    if (!value) {
      return '—';
    }
    try {
      return new Date(value).toLocaleDateString('fr-FR', {
        dateStyle: 'medium'
      });
    } catch (error) {
      return value;
    }
  };

  const formatDateRange = (start: string | null, end: string | null) => {
    if (!start && !end) {
      return 'Dates non renseignées';
    }
    const startLabel = formatDate(start);
    const endLabel = end ? formatDate(end) : 'En cours';
    return `${startLabel} → ${endLabel}`;
  };

  const getVerificationStatusBadge = (experience: CandidateExperienceEntry) => {
    if (experience.automaticBadge) {
      return {
        label: 'Vérifié automatiquement',
        className: 'border border-emerald-200 bg-emerald-50 text-emerald-700'
      };
    }

    switch (experience.verificationStatus) {
      case 'verified':
        return {
          label: 'Vérifié',
          className: 'border border-green-200 bg-green-50 text-green-700'
        };
      case 'rejected':
        return {
          label: 'Rejeté',
          className: 'border border-red-200 bg-red-50 text-red-700'
        };
      default:
        return {
          label: 'En attente',
          className: 'border border-orange-200 bg-orange-50 text-orange-700'
        };
    }
  };

  const getExperienceSourceBadge = (experience: CandidateExperienceEntry) => {
    switch (experience.source) {
      case 'tiillo_contract':
        return {
          label: 'Tiillo',
          className: 'border border-blue-200 bg-blue-50 text-blue-700'
        };
      case 'external_reference':
        return {
          label: 'Référence externe',
          className: 'border border-purple-200 bg-purple-50 text-purple-700'
        };
      default:
        return {
          label: 'Déclaré',
          className: 'border border-gray-200 bg-gray-50 text-gray-700'
        };
    }
  };

  const isManualExperience = (experience: CandidateExperienceEntry) => experience.source !== 'tiillo_contract';

  const getExperienceActionLabel = (action: ExperienceAction) => {
    switch (action) {
      case 'mark_verified':
        return 'Marquer comme vérifié';
      case 'mark_rejected':
        return "Rejeter l'expérience";
      default:
        return 'Réinitialiser le statut';
    }
  };

  const getExperienceActionDescription = (action: ExperienceAction) => {
    switch (action) {
      case 'mark_verified':
        return "Confirmez que les informations ont bien été validées auprès de l'employeur.";
      case 'mark_rejected':
        return "Expliquez pourquoi cette expérience ne peut pas être validée. Le candidat ou la modération pourront s'appuyer sur cette note.";
      default:
        return "Revenez à un statut en attente pour reprendre la vérification plus tard.";
    }
  };

  const getExperienceActionToastMessage = (action: ExperienceAction) => {
    switch (action) {
      case 'mark_verified':
        return "Expérience marquée comme vérifiée";
      case 'mark_rejected':
        return "Expérience rejetée";
      default:
        return "Statut de l'expérience réinitialisé";
    }
  };

  const renderFieldValue = (value: unknown): ReactNode => {
    if (value === null || value === undefined || value === '') {
      return <span className="text-gray-400">—</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return <span className="text-gray-400">—</span>;
      }
      return (
        <div className="flex flex-wrap gap-2">
          {value.map((entry, index) => (
            <span
              key={`${entry}-${index}`}
              className="break-words rounded-full bg-gray-200 px-2 py-1 text-xs text-gray-700"
            >
              {typeof entry === 'string' ? entry : JSON.stringify(entry)}
            </span>
          ))}
        </div>
      );
    }

    if (typeof value === 'boolean') {
      return value ? (
        <span className="font-medium text-green-600">Oui</span>
      ) : (
        <span className="text-gray-600">Non</span>
      );
    }

    if (typeof value === 'object') {
      return (
        <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded-md bg-gray-100 p-3 text-xs text-gray-700">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }

    if (typeof value === 'string' && /^https?:\/\//.test(value)) {
      return (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="break-words text-blue-600 hover:underline"
        >
          {value}
        </a>
      );
    }

    return <span className="break-words text-gray-800">{String(value)}</span>;
  };

  const valuesAreEqual = (a: unknown, b: unknown) => {
    if (Array.isArray(a) && Array.isArray(b)) {
      return JSON.stringify(a) === JSON.stringify(b);
    }

    if (
      a && b &&
      typeof a === 'object' &&
      typeof b === 'object'
    ) {
      return JSON.stringify(a) === JSON.stringify(b);
    }

    return a === b;
  };

  useEffect(() => {
    loadModerationData();
  }, []);

  const loadModerationData = async () => {
    setLoading(true);
    try {
      // Charger les établissements en attente de validation SIRET
      const establishmentsResponse = await fetch('/api/admin/establishments/pending-validation');
      if (establishmentsResponse.ok) {
        const data = await establishmentsResponse.json();
        setPendingEstablishments(data.establishments || []);
      } else {
        setPendingEstablishments([]);
        console.error('Erreur lors du chargement des établissements en attente', await establishmentsResponse.text());
        toast.error('Impossible de charger les établissements en attente');
      }

      const profilesResponse = await fetch('/api/admin/establishments/pending-profiles');
      if (profilesResponse.ok) {
        const data = await profilesResponse.json();
        setPendingProfiles(data.pendingProfiles || []);
      } else {
        setPendingProfiles([]);
        console.error('Erreur lors du chargement des profils en attente', await profilesResponse.text());
        toast.error('Impossible de charger les profils soumis');
      }

      const candidateVerificationResponse = await fetch('/api/admin/candidates/experiences');
      if (candidateVerificationResponse.ok) {
        const data = await candidateVerificationResponse.json();
        setCandidateVerifications(data.candidates || []);
      } else {
        setCandidateVerifications([]);
        console.error('Erreur lors du chargement des expériences candidats', await candidateVerificationResponse.text());
        toast.error('Impossible de charger les vérifications candidats');
      }

      // Charger les autres éléments de modération (pour l'instant mockés)
      setModerationItems(mockModerationItems);

    } catch (error) {
      console.error('Erreur chargement modération:', error);
      toast.error('Erreur lors du chargement des données');
      setCandidateVerifications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileModeration = async (
    profile: PendingProfile,
    action: 'publishDraft' | 'rejectDraft',
    feedback?: string
  ) => {
    try {
      const response = await fetch(`/api/etablissement/profil/${profile.userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          ...(action === 'rejectDraft' ? { feedback } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Action de modération échouée');
      }

      toast.success(action === 'publishDraft' ? 'Profil publié' : 'Brouillon rejeté');
      setShowPublishDraftDialog(false);
      setShowRejectDraftDialog(false);
      setSelectedProfile(null);
      setProfileRejectionReason('');
      await loadModerationData();
    } catch (error) {
      console.error('Erreur lors de la modération du profil:', error);
      const message = error instanceof Error ? error.message : "Erreur lors de la modération du profil";
      toast.error(message);
    }
  };

  const handleSiretValidation = async (establishmentId: string, isValid: boolean, reason?: string) => {
    try {
      const response = await fetch('/api/admin/establishments/validate-siret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          establishmentId,
          isValid,
          reason
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success(isValid ? 'SIRET validé avec succès' : 'SIRET rejeté');
        loadModerationData();
        setShowValidationDialog(false);
        setShowRejectionDialog(false);
        setSelectedEstablishment(null);
        setRejectionReason('');
      } else {
        toast.error(data.error || 'Erreur lors de la validation');
      }
    } catch (error) {
      console.error('Erreur validation SIRET:', error);
      toast.error('Erreur lors de la validation SIRET');
    }
  };

  const handleModerationAction = (itemId: string, action: 'approve' | 'reject') => {
    setModerationItems(moderationItems.map(item => 
      item.id === itemId 
        ? { ...item, status: action === 'approve' ? 'approved' : 'rejected' }
        : item
    ));
    toast.success(action === 'approve' ? 'Élément approuvé' : 'Élément rejeté');
  };

  const handleModeratorDraftChange = (experienceId: string, field: ModeratorField, value: string) => {
    setModeratorNotesDraft(prev => ({
      ...prev,
      [experienceId]: {
        contactStatus: prev[experienceId]?.contactStatus ?? 'not_contacted',
        followUpNotes: prev[experienceId]?.followUpNotes ?? '',
        evaluationScore: prev[experienceId]?.evaluationScore ?? '',
        evaluationComment: prev[experienceId]?.evaluationComment ?? '',
        [field]: value,
      },
    }));
  };

  const handleSaveModeratorNotes = async (candidate: CandidateVerificationEntry, experience: CandidateExperienceEntry) => {
    const draft = moderatorNotesDraft[experience.id] ?? {
      contactStatus: experience.moderatorContactStatus ?? 'not_contacted',
      followUpNotes: experience.moderatorFollowUpNotes ?? '',
      evaluationScore: experience.moderatorEvaluationScore !== null && experience.moderatorEvaluationScore !== undefined ? String(experience.moderatorEvaluationScore) : '',
      evaluationComment: experience.moderatorEvaluationComment ?? '',
    };

    const evaluationScore = draft.evaluationScore.trim() === '' ? null : Number(draft.evaluationScore);
    if (evaluationScore !== null && (Number.isNaN(evaluationScore) || evaluationScore < 0 || evaluationScore > 5)) {
      toast.error('La note doit être un nombre entre 0 et 5.');
      return;
    }

    try {
      const response = await fetch('/api/admin/candidates/experiences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experienceId: experience.id,
          action: 'update_moderator_notes',
          moderatorData: {
            contactStatus: draft.contactStatus,
            followUpNotes: draft.followUpNotes || null,
            evaluationScore,
            evaluationComment: draft.evaluationComment || null,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Impossible de sauvegarder le suivi');
      }

      setCandidateVerifications(prev => prev.map(entry => {
        if (entry.candidateId !== candidate.candidateId) {
          return entry;
        }

        const updatedExperiences = entry.lastExperiences.map(item =>
          item.id === data.experience.id ? data.experience : item
        );

        return {
          ...entry,
          lastExperiences: updatedExperiences,
          isCvVerified: data.isCvVerified ?? entry.isCvVerified,
          pendingManualVerifications: data.pendingManualVerifications ?? entry.pendingManualVerifications,
          autoVerifiedExperiences: data.autoVerifiedExperiences ?? entry.autoVerifiedExperiences,
        };
      }));

      toast.success('Suivi modérateur enregistré');
    } catch (error) {
      console.error('Erreur suivi modérateur:', error);
      const message = error instanceof Error ? error.message : 'Impossible de sauvegarder le suivi';
      toast.error(message);
    }
  };

  const submitExperienceAction = async () => {
    if (!experienceActionContext) {
      return;
    }

    const { candidate, experience, action } = experienceActionContext;
    setExperienceActionLoading(true);

    try {
      const response = await fetch('/api/admin/candidates/experiences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experienceId: experience.id,
          action,
          notes: experienceActionNotes.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Impossible de mettre à jour cette expérience");
      }

      setCandidateVerifications(prev => prev.map((entry) => {
        if (entry.candidateId !== candidate.candidateId) {
          return entry;
        }

        const updatedExperiences = entry.lastExperiences.map((item) =>
          item.id === data.experience.id ? data.experience : item
        );

        return {
          ...entry,
          lastExperiences: updatedExperiences,
          isCvVerified: data.isCvVerified ?? entry.isCvVerified,
          pendingManualVerifications: data.pendingManualVerifications ?? entry.pendingManualVerifications,
          autoVerifiedExperiences: data.autoVerifiedExperiences ?? entry.autoVerifiedExperiences,
        };
      }));

      toast.success(getExperienceActionToastMessage(action));
    } catch (error) {
      console.error("Erreur mise à jour expérience candidat:", error);
      const message = error instanceof Error ? error.message : "Impossible de mettre à jour cette expérience";
      toast.error(message);
    } finally {
      setExperienceActionLoading(false);
      setExperienceActionContext(null);
      setExperienceActionNotes('');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-black';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'user': return Users;
      case 'job_offer': return Briefcase;
      case 'review': return MessageSquare;
      case 'establishment': return Building;
      default: return Flag;
    }
  };

  const getSiretStatusBadge = (establishment: PendingEstablishment) => {
    if (establishment.siretValidated) {
      return <Badge className="bg-green-500">Validé</Badge>;
    }
    return <Badge className="bg-orange-500">En attente</Badge>;
  };

  const filteredEstablishments = pendingEstablishments.filter(est => {
    const matchesSearch = searchQuery === '' || 
      est.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      est.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      est.siret.includes(searchQuery);
    
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'validated' && est.siretValidated) ||
      (filterStatus === 'pending' && !est.siretValidated);
    
    return matchesSearch && matchesStatus;
  });

  const pendingItems = moderationItems.filter(item => item.status === 'pending');
  const criticalItems = pendingItems.filter(item => item.priority === 'critical');
  const pendingSiretCount = pendingEstablishments.filter(est => !est.siretValidated).length;
  const pendingProfilesCount = pendingProfiles.length;
  const pendingCandidateVerificationCount = candidateVerifications.filter(candidate => candidate.pendingManualVerifications > 0).length;
  const totalPendingManualExperiences = candidateVerifications.reduce((total, candidate) => total + candidate.pendingManualVerifications, 0);
  const totalAutoVerifiedExperiences = candidateVerifications.reduce((total, candidate) => total + candidate.autoVerifiedExperiences, 0);
  const verifiedCandidateCount = candidateVerifications.filter(candidate => candidate.isCvVerified).length;

  useEffect(() => {
    const draftEntries: Record<string, {
      contactStatus: string;
      followUpNotes: string;
      evaluationScore: string;
      evaluationComment: string;
    }> = {};

    candidateVerifications.forEach((candidate) => {
      candidate.lastExperiences.forEach((experience) => {
        draftEntries[experience.id] = {
          contactStatus: experience.moderatorContactStatus ?? 'not_contacted',
          followUpNotes: experience.moderatorFollowUpNotes ?? '',
          evaluationScore: experience.moderatorEvaluationScore !== null && experience.moderatorEvaluationScore !== undefined
            ? String(experience.moderatorEvaluationScore)
            : '',
          evaluationComment: experience.moderatorEvaluationComment ?? '',
        };
      });
    });

    setModeratorNotesDraft(draftEntries);
  }, [candidateVerifications]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Modération</h1>
        <Button onClick={() => window.location.reload()}>
          Actualiser
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">SIRET en attente</p>
                <p className="text-2xl font-bold text-orange-600">{pendingSiretCount}</p>
              </div>
              <Shield className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Profils à valider</p>
                <p className="text-2xl font-bold text-blue-600">{pendingProfilesCount}</p>
              </div>
              <Building className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Modération en attente</p>
                <p className="text-2xl font-bold">{pendingItems.length}</p>
              </div>
              <Flag className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Critiques</p>
                <p className="text-2xl font-bold text-red-600">{criticalItems.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Urgent Items Alert */}
      {(criticalItems.length > 0 || pendingSiretCount > 5 || pendingProfilesCount > 0) && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Éléments nécessitant une attention immédiate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingSiretCount > 5 && (
                <div className="flex items-center justify-between p-2 bg-white rounded border-red-200 border">
                  <div className="flex items-center space-x-3">
                    <Shield className="h-4 w-4 text-red-600" />
                    <span className="font-medium">Validation SIRET en retard</span>
                    <Badge className="bg-red-500 text-white">Urgent</Badge>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => setActiveTab('siret_validation')}
                  >
                    Traiter
                  </Button>
                </div>
              )}

              {pendingProfilesCount > 0 && (
                <div className="flex items-center justify-between p-2 bg-white rounded border-red-200 border">
                  <div className="flex items-center space-x-3">
                    <Building className="h-4 w-4 text-red-600" />
                    <span className="font-medium">{pendingProfilesCount} profil{pendingProfilesCount > 1 ? 's' : ''} en attente de publication</span>
                    <Badge className="bg-red-500 text-white">Nouveau</Badge>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => setActiveTab('profile_validation')}
                  >
                    Examiner
                  </Button>
                </div>
              )}
              
              {criticalItems.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded border-red-200 border">
                  <div className="flex items-center space-x-3">
                    {(() => {
                      const IconComponent = getTypeIcon(item.type);
                      return <IconComponent className="h-4 w-4 text-red-600" />;
                    })()}
                    <span className="font-medium">{item.title}</span>
                    <Badge className={getPriorityColor(item.priority)}>
                      {item.priority}
                    </Badge>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => handleModerationAction(item.id, 'reject')}
                  >
                    Traiter
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Moderation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="siret_validation" className="flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>Validation SIRET ({pendingSiretCount})</span>
          </TabsTrigger>
          <TabsTrigger value="candidate_verification" className="flex items-center space-x-2">
            <BadgeCheck className="w-4 h-4" />
            <span>CV candidats ({pendingCandidateVerificationCount})</span>
          </TabsTrigger>
          <TabsTrigger value="profile_validation" className="flex items-center space-x-2">
            <Building className="w-4 h-4" />
            <span>Profils à valider ({pendingProfilesCount})</span>
          </TabsTrigger>
          <TabsTrigger value="general_moderation" className="flex items-center space-x-2">
            <Flag className="w-4 h-4" />
            <span>Modération générale ({pendingItems.length})</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Historique</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="candidate_verification" className="mt-6">
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-sm font-medium text-emerald-700">CV vérifiés</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-800">{verifiedCandidateCount}</p>
                    <p className="text-xs text-emerald-700">Candidats avec badge actif</p>
                  </div>
                  <div className="rounded-md border border-orange-200 bg-orange-50 p-4">
                    <p className="text-sm font-medium text-orange-700">Vérifications à traiter</p>
                    <p className="mt-2 text-2xl font-bold text-orange-800">{totalPendingManualExperiences}</p>
                    <p className="text-xs text-orange-700">Expériences en attente de confirmation</p>
                  </div>
                  <div className="rounded-md border border-blue-200 bg-blue-50 p-4">
                    <p className="text-sm font-medium text-blue-700">Emplois Tiillo auto-validés</p>
                    <p className="mt-2 text-2xl font-bold text-blue-800">{totalAutoVerifiedExperiences}</p>
                    <p className="text-xs text-blue-700">Contrats activés via Tiillo</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vérification des expériences candidats</CardTitle>
                <CardDescription>
                  Consultez les trois derniers emplois déclarés par chaque candidat et validez-les auprès des employeurs pour activer le badge CV vérifié.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {candidateVerifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-12 text-gray-500">
                    <BadgeCheck className="h-12 w-12 text-gray-300" />
                    <p>Aucune vérification en attente pour le moment.</p>
                    <p className="text-sm text-gray-400">Les nouveaux dossiers apparaîtront ici automatiquement.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {candidateVerifications.map((candidate) => (
                      <div
                        key={candidate.candidateId}
                        className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-semibold text-gray-900">{candidate.fullName}</h3>
                              {candidate.isCvVerified ? (
                                <Badge className="bg-emerald-500 hover:bg-emerald-600">CV vérifié</Badge>
                              ) : (
                                <Badge className="bg-orange-500 hover:bg-orange-600">Vérification en cours</Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Mail className="h-4 w-4" />
                                <a href={`mailto:${candidate.email}`} className="hover:underline">
                                  {candidate.email}
                                </a>
                              </span>
                              {candidate.phone && (
                                <a href={`tel:${candidate.phone}`} className="flex items-center gap-1 hover:underline">
                                  <Phone className="h-4 w-4" />
                                  {candidate.phone}
                                </a>
                              )}
                              {candidate.city && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {candidate.city}
                                </span>
                              )}
                            </div>
                            {candidate.profile.experienceSummary && (
                              <p className="text-sm text-gray-500">Résumé : {candidate.profile.experienceSummary}</p>
                            )}
                            <div className="grid gap-3 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-600 md:grid-cols-2">
                              <div>
                                <p className="font-medium text-gray-700">Coordonnées</p>
                                <p>Tel : {candidate.profile.phone ?? '—'}</p>
                                <p>Adresse : {candidate.profile.address ?? '—'}</p>
                                <p>Code postal : {candidate.profile.postalCode ?? '—'}</p>
                              </div>
                              <div>
                                <p className="font-medium text-gray-700">Disponibilité & compétences</p>
                                <p>Disponibilité : {candidate.profile.availability ?? 'Non renseignée'}</p>
                                <p>Compétences : {candidate.profile.skills.length > 0 ? candidate.profile.skills.join(', ') : 'Non renseignées'}</p>
                                {candidate.profile.languages && (
                                  <p className="mt-1">
                                    Langues : {Object.entries(candidate.profile.languages as Record<string, unknown>).map(([lang, level]) => `${lang}: ${level}`).join(', ')}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-start gap-2 text-sm text-gray-600 md:items-end">
                            <div className="flex items-center gap-2">
                              <Briefcase className="h-4 w-4 text-gray-500" />
                              <span>{candidate.totalExperiences} expérience(s) suivie(s)</span>
                            </div>
                            <div className="flex items-center gap-2 text-orange-600">
                              <AlertCircle className="h-4 w-4" />
                              <span>{candidate.pendingManualVerifications} vérification(s) restante(s)</span>
                            </div>
                            <div className="flex items-center gap-2 text-blue-600">
                              <Shield className="h-4 w-4" />
                              <span>{candidate.autoVerifiedExperiences} emploi(s) Tiillo</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {candidate.lastExperiences.length === 0 ? (
                            <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-500">
                              Aucune expérience n'a encore été renseignée pour ce candidat.
                            </div>
                          ) : (
                            candidate.lastExperiences.map((experience) => {
                              const statusBadge = getVerificationStatusBadge(experience);
                              const sourceBadge = getExperienceSourceBadge(experience);
                              const canModerate = isManualExperience(experience);
                              const draft = moderatorNotesDraft[experience.id] ?? {
                                contactStatus: experience.moderatorContactStatus ?? 'not_contacted',
                                followUpNotes: experience.moderatorFollowUpNotes ?? '',
                                evaluationScore: experience.moderatorEvaluationScore !== null && experience.moderatorEvaluationScore !== undefined
                                  ? String(experience.moderatorEvaluationScore)
                                  : '',
                                evaluationComment: experience.moderatorEvaluationComment ?? '',
                              };

                              return (
                                <div
                                  key={experience.id}
                                  className="space-y-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                                >
                                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                                    <div>
                                      <p className="text-sm font-medium text-gray-500">{experience.companyName}</p>
                                      <h4 className="text-lg font-semibold text-gray-900">{experience.title}</h4>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                                      <Badge className={sourceBadge.className}>{sourceBadge.label}</Badge>
                                      {experience.contractStatus && (
                                        <Badge className="border border-slate-200 bg-slate-100 text-slate-700">
                                          Contrat {experience.contractStatus}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>

                                  <div className="grid gap-3 md:grid-cols-2">
                                    <div className="text-sm text-gray-600">
                                      <span className="font-medium text-gray-800">Période :</span>{' '}
                                      {formatDateRange(experience.startDate, experience.endDate)}
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      <span className="font-medium text-gray-800">Statut :</span>{' '}
                                      {experience.automaticBadge ? 'Automatique (Tiillo)' : 'À confirmer'}
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                    {experience.contactName && (
                                      <span className="flex items-center gap-1">
                                        <UserCircle className="h-4 w-4" />
                                        {experience.contactName}
                                      </span>
                                    )}
                                    {experience.contactEmail && (
                                      <button
                                        type="button"
                                        className="flex items-center gap-1 text-blue-600 hover:underline"
                                        onClick={() => window.open(`mailto:${experience.contactEmail}`, '_blank')}
                                      >
                                        <Mail className="h-4 w-4" />
                                        Contacter par email
                                      </button>
                                    )}
                                    {experience.contactPhone && (
                                      <a
                                        href={`tel:${experience.contactPhone}`}
                                        className="flex items-center gap-1 text-blue-600 hover:underline"
                                      >
                                        <Phone className="h-4 w-4" />
                                        {experience.contactPhone}
                                      </a>
                                    )}
                                  </div>

                                  {experience.verificationNotes && (
                                    <div className="rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
                                      Note modération : {experience.verificationNotes}
                                    </div>
                                  )}

                                  {experience.verifiedAt && (
                                    <p className="text-xs text-gray-400">
                                      Dernière mise à jour : {formatDateTime(experience.verifiedAt)}
                                    </p>
                                  )}

                                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                      <p className="font-medium text-gray-700">Suivi modérateur</p>
                                      <select
                                        className="rounded-md border border-gray-300 px-3 py-1 text-sm"
                                        value={draft.contactStatus}
                                        onChange={(event) => handleModeratorDraftChange(experience.id, 'contactStatus', event.target.value)}
                                      >
                                        {CONTACT_STATUS_OPTIONS.map(option => (
                                          <option key={option.value} value={option.value}>{option.label}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="grid gap-3 md:grid-cols-2">
                                      <div>
                                        <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">Note (0-5)</label>
                                        <Input
                                          value={draft.evaluationScore}
                                          onChange={(event) => handleModeratorDraftChange(experience.id, 'evaluationScore', event.target.value)}
                                          placeholder="4"
                                          type="number"
                                          min={0}
                                          max={5}
                                          step="0.5"
                                          className="mt-1"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">Commentaire court</label>
                                        <Input
                                          value={draft.evaluationComment}
                                          onChange={(event) => handleModeratorDraftChange(experience.id, 'evaluationComment', event.target.value)}
                                          placeholder="Avis global sur le candidat..."
                                          className="mt-1"
                                        />
                                      </div>
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">Notes de suivi</label>
                                      <Textarea
                                        value={draft.followUpNotes}
                                        onChange={(event) => handleModeratorDraftChange(experience.id, 'followUpNotes', event.target.value)}
                                        placeholder="Détails du contact, informations partagées par l'employeur..."
                                        rows={3}
                                        className="mt-1"
                                      />
                                    </div>
                                    <div className="flex justify-end">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleSaveModeratorNotes(candidate, experience)}
                                      >
                                        Enregistrer le suivi
                                      </Button>
                                    </div>
                                  </div>

                                  {canModerate ? (
                                    <div className="flex flex-wrap gap-2">
                                      <Button
                                        size="sm"
                                        className="bg-green-600 hover:bg-green-700"
                                        disabled={experienceActionLoading}
                                        onClick={() => {
                                          setExperienceActionContext({ candidate, experience, action: 'mark_verified' });
                                          setExperienceActionNotes(experience.verificationNotes ?? '');
                                        }}
                                      >
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        Vérifier
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="destructive"
                                        disabled={experienceActionLoading}
                                        onClick={() => {
                                          setExperienceActionContext({ candidate, experience, action: 'mark_rejected' });
                                          setExperienceActionNotes(experience.verificationNotes ?? '');
                                        }}
                                      >
                                        <XCircle className="mr-2 h-4 w-4" />
                                        Rejeter
                                      </Button>
                                      {experience.verificationStatus !== 'pending' && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          disabled={experienceActionLoading}
                                          onClick={() => {
                                            setExperienceActionContext({ candidate, experience, action: 'reset' });
                                            setExperienceActionNotes('');
                                          }}
                                        >
                                          Réinitialiser
                                        </Button>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 text-sm text-emerald-600">
                                      <Shield className="h-4 w-4" />
                                      Vérification automatique Tiillo
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="profile_validation" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Profils établissements en attente</CardTitle>
              <CardDescription>
                Comparez les données publiées avec les nouveaux contenus soumis avant de prendre une décision.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingProfilesCount === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-gray-500">
                  <Building className="h-12 w-12 text-gray-300" />
                  <p>Aucun profil n'attend de validation pour le moment.</p>
                  <p className="text-sm text-gray-400">Les brouillons soumis apparaîtront ici automatiquement.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {pendingProfiles.map((profile) => {
                    const draftData = (profile.draft.data ?? {}) as DraftData;
                    const publishedData = profile.publishedSnapshot as DraftData;
                    const displayName = profile.companyName ?? 'Nom non renseigné';
                    const lastPublishedUpdateRaw = publishedData['updatedAt'];
                    const lastPublishedUpdate = typeof lastPublishedUpdateRaw === 'string'
                      ? lastPublishedUpdateRaw
                      : null;

                    return (
                      <div
                        key={profile.profileId}
                        className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-semibold text-gray-900">{displayName}</h3>
                              <Badge className="border border-blue-200 bg-blue-100 text-blue-700">
                                {DRAFT_STATUS_LABELS[profile.draft.status]}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                              {profile.contact.name && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-4 w-4" />
                                  {profile.contact.name}
                                </span>
                              )}
                              {profile.contact.email && (
                                <span className="flex items-center gap-1">
                                  <Mail className="h-4 w-4" />
                                  {profile.contact.email}
                                </span>
                              )}
                              {profile.submittedAt && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  Soumis le {formatDateTime(profile.submittedAt)}
                                </span>
                              )}
                              {profile.lastPublishedAt && (
                                <span className="flex items-center gap-1 text-green-700">
                                  <CheckCircle className="h-4 w-4" />
                                  Dernière publication {formatDateTime(profile.lastPublishedAt)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (profile.contact.email) {
                                  window.open(
                                    `mailto:${profile.contact.email}?subject=Tiillo - Validation de votre profil`,
                                    '_blank'
                                  );
                                }
                              }}
                              disabled={!profile.contact.email}
                            >
                              <Mail className="mr-2 h-4 w-4" />
                              Contacter
                            </Button>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => {
                                setSelectedProfile(profile);
                                setShowPublishDraftDialog(true);
                              }}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Publier
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setSelectedProfile(profile);
                                setShowRejectDraftDialog(true);
                              }}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Rejeter
                            </Button>
                          </div>
                        </div>

                        {profile.draft.feedback && (
                          <div className="rounded-md border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
                            Dernier retour partagé : {profile.draft.feedback}
                          </div>
                        )}

                        <div className="rounded-md border border-gray-200 bg-white">
                          <div className="grid gap-4 border-b border-gray-200 p-4 md:grid-cols-2">
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">Version publiée</h4>
                              <p className="text-xs text-gray-500">
                                Mise à jour {formatDateTime(lastPublishedUpdate)}
                              </p>
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">Brouillon soumis</h4>
                              <p className="text-xs text-gray-500">
                                Dernière modification {formatDateTime(profile.draft.updatedAt)}
                              </p>
                            </div>
                          </div>
                          <div className="divide-y divide-gray-200">
                            {PROFILE_FIELD_GROUPS.map((group) => (
                              <div key={group.title} className="space-y-4 p-4">
                                <h5 className="text-sm font-semibold text-gray-700">{group.title}</h5>
                                {group.fields.map((field) => {
                                  const publishedValue = publishedData[field.key];
                                  const hasDraftValue = Object.prototype.hasOwnProperty.call(draftData, field.key);
                                  const draftValue = hasDraftValue ? draftData[field.key] : undefined;
                                  const changed = hasDraftValue && !valuesAreEqual(draftValue, publishedValue);

                                  return (
                                    <div key={field.key} className="grid gap-4 md:grid-cols-2">
                                      <div>
                                        <p className="text-xs uppercase tracking-wide text-gray-500">{field.label} (publié)</p>
                                        <div className="mt-1 min-h-[44px] rounded-md border border-gray-200 bg-gray-50 p-3 text-sm">
                                          {renderFieldValue(publishedValue)}
                                        </div>
                                      </div>
                                      <div>
                                        <div className="flex items-center justify-between">
                                          <p className="text-xs uppercase tracking-wide text-gray-500">{field.label} (brouillon)</p>
                                          {hasDraftValue && changed && (
                                            <Badge className="bg-orange-500 text-white">Modifié</Badge>
                                          )}
                                          {hasDraftValue && !changed && (
                                            <Badge className="bg-gray-200 text-gray-700">Identique</Badge>
                                          )}
                                        </div>
                                        <div
                                          className={`mt-1 min-h-[44px] rounded-md border p-3 text-sm ${
                                            hasDraftValue
                                              ? changed
                                                ? 'border-orange-300 bg-orange-50'
                                                : 'border-emerald-200 bg-emerald-50'
                                              : 'border-gray-200 bg-gray-50'
                                          }`}
                                        >
                                          {hasDraftValue ? (
                                            renderFieldValue(draftValue)
                                          ) : (
                                            <span className="text-gray-400 italic">Non modifié</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Validation SIRET */}
        <TabsContent value="siret_validation" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Validation SIRET des établissements</CardTitle>
              <CardDescription>
                Vérifiez et validez les numéros SIRET des établissements inscrits
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filtres et recherche */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Rechercher par nom, email ou SIRET..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="validated">Validés</option>
                </select>
              </div>

              {/* Table des établissements */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Établissement</TableHead>
                    <TableHead>SIRET</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Inscription</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEstablishments.map((establishment) => (
                    <TableRow key={establishment.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{establishment.companyName}</div>
                          <div className="text-sm text-gray-600">
                            {establishment.city && `${establishment.city} • `}
                            {establishment.website && (
                              <a href={establishment.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                Site web
                              </a>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-sm">{establishment.siret}</div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm">{establishment.email}</div>
                          {establishment.phone && (
                            <div className="text-sm text-gray-600">{establishment.phone}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(establishment.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                        {establishment.lastLoginAt && (
                          <div className="text-xs text-gray-500">
                            Dernière connexion : {new Date(establishment.lastLoginAt).toLocaleDateString('fr-FR')}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {getSiretStatusBadge(establishment)}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              // Ouvrir détails dans un nouvel onglet ou modal
                              alert(`Détails de ${establishment.companyName}`);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          
                          {!establishment.siretValidated && (
                            <>
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => {
                                  setSelectedEstablishment(establishment);
                                  setShowValidationDialog(true);
                                }}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  setSelectedEstablishment(establishment);
                                  setShowRejectionDialog(true);
                                }}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              window.open(`mailto:${establishment.email}?subject=Tiillo - Votre inscription`, '_blank');
                            }}
                          >
                            <Mail className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {filteredEstablishments.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Building className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun établissement ne correspond à vos critères</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Modération générale */}
        <TabsContent value="general_moderation" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Éléments en attente de modération</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Priorité</TableHead>
                    <TableHead>Signalé par</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingItems.map((item) => {
                    const IconComponent = getTypeIcon(item.type);
                    return (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <IconComponent className="h-4 w-4" />
                            <span className="capitalize">{item.type.replace('_', ' ')}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{item.title}</TableCell>
                        <TableCell className="text-sm text-gray-600">{item.description}</TableCell>
                        <TableCell>
                          <Badge className={getPriorityColor(item.priority)}>
                            {item.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{item.reportedBy}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => alert(`Détails de l'élément: ${item.title}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleModerationAction(item.id, 'approve')}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleModerationAction(item.id, 'reject')}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Historique */}
        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Historique des modérations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <Clock className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">Historique complet disponible prochainement</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog publication profil */}
      <Dialog
        open={showPublishDraftDialog}
        onOpenChange={(open) => {
          setShowPublishDraftDialog(open);
          if (!open) {
            setSelectedProfile(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publier le profil établissement</DialogTitle>
            <DialogDescription>
              Confirmez la publication du brouillon soumis. Les informations remplaceront immédiatement la version publique du profil.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4 text-sm text-gray-700">
            <div><strong>Établissement :</strong> {selectedProfile?.companyName ?? '—'}</div>
            <div><strong>Contact :</strong> {selectedProfile?.contact.email ?? '—'}</div>
            <div><strong>Soumis le :</strong> {formatDateTime(selectedProfile?.submittedAt ?? null)}</div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPublishDraftDialog(false);
                setSelectedProfile(null);
              }}
            >
              Annuler
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                if (selectedProfile) {
                  void handleProfileModeration(selectedProfile, 'publishDraft');
                }
              }}
            >
              Publier le brouillon
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog action expérience candidat */}
      <Dialog
        open={Boolean(experienceActionContext)}
        onOpenChange={(open) => {
          if (!open) {
            setExperienceActionContext(null);
            setExperienceActionNotes('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {experienceActionContext
                ? getExperienceActionLabel(experienceActionContext.action)
                : "Action sur l'expérience"}
            </DialogTitle>
            <DialogDescription>
              {experienceActionContext
                ? getExperienceActionDescription(experienceActionContext.action)
                : "Définissez le statut de cette expérience."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2 text-sm text-gray-700">
            <div><strong>Candidat :</strong> {experienceActionContext?.candidate.fullName ?? '—'}</div>
            <div className="grid gap-2 md:grid-cols-2">
              <div><strong>Entreprise :</strong> {experienceActionContext?.experience.companyName ?? '—'}</div>
              <div><strong>Poste :</strong> {experienceActionContext?.experience.title ?? '—'}</div>
            </div>
            <div>
              <label className="text-sm font-medium">Note pour la vérification</label>
              <Textarea
                className="mt-2"
                placeholder="Ajoutez un commentaire ou un rappel pour l'équipe..."
                value={experienceActionNotes}
                onChange={(event) => setExperienceActionNotes(event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setExperienceActionContext(null);
                setExperienceActionNotes('');
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={submitExperienceAction}
              disabled={experienceActionLoading || !experienceActionContext}
              variant={experienceActionContext?.action === 'mark_rejected' ? 'destructive' : 'default'}
              className={experienceActionContext?.action === 'mark_verified' ? 'bg-green-600 hover:bg-green-700' : undefined}
            >
              {experienceActionLoading
                ? 'Traitement...'
                : getExperienceActionLabel(experienceActionContext?.action ?? 'mark_verified')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog rejet profil */}
      <Dialog
        open={showRejectDraftDialog}
        onOpenChange={(open) => {
          setShowRejectDraftDialog(open);
          if (!open) {
            setProfileRejectionReason('');
            setSelectedProfile(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeter le brouillon du profil</DialogTitle>
            <DialogDescription>
              Expliquez brièvement les corrections attendues, l'établissement recevra cette note pour ajuster son profil.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4 text-sm text-gray-700">
            <div><strong>Établissement :</strong> {selectedProfile?.companyName ?? '—'}</div>
            <div><strong>Contact :</strong> {selectedProfile?.contact.email ?? '—'}</div>
            <div>
              <label className="text-sm font-medium">Raison du rejet</label>
              <Textarea
                placeholder="Indiquez les points à corriger ou à préciser..."
                value={profileRejectionReason}
                onChange={(e) => setProfileRejectionReason(e.target.value)}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectDraftDialog(false);
                setProfileRejectionReason('');
                setSelectedProfile(null);
              }}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={!profileRejectionReason.trim() || !selectedProfile}
              onClick={() => {
                if (selectedProfile) {
                  void handleProfileModeration(selectedProfile, 'rejectDraft', profileRejectionReason);
                }
              }}
            >
              Rejeter le brouillon
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de validation SIRET */}
      <Dialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Valider le SIRET</DialogTitle>
            <DialogDescription>
              Vous êtes sur le point de valider le SIRET de {selectedEstablishment?.companyName}.
              Cette action permettra à l'établissement de publier des offres d'emploi.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <div><strong>Établissement :</strong> {selectedEstablishment?.companyName}</div>
              <div><strong>SIRET :</strong> {selectedEstablishment?.siret}</div>
              <div><strong>Email :</strong> {selectedEstablishment?.email}</div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowValidationDialog(false)}>
              Annuler
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => selectedEstablishment && handleSiretValidation(selectedEstablishment.id, true)}
            >
              Valider le SIRET
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de rejet SIRET */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeter le SIRET</DialogTitle>
            <DialogDescription>
              Indiquez la raison du rejet. L'établissement sera notifié et devra corriger ses informations.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <div><strong>Établissement :</strong> {selectedEstablishment?.companyName}</div>
              <div><strong>SIRET :</strong> {selectedEstablishment?.siret}</div>
            </div>
            <div>
              <label className="text-sm font-medium">Raison du rejet</label>
              <Textarea
                placeholder="Expliquez pourquoi ce SIRET ne peut pas être validé..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowRejectionDialog(false);
              setRejectionReason('');
            }}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectionReason.trim()}
              onClick={() => selectedEstablishment && handleSiretValidation(selectedEstablishment.id, false, rejectionReason)}
            >
              Rejeter le SIRET
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
