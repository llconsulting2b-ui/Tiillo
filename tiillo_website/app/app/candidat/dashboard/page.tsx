
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import MessagingImproved from '@/components/ui/messaging-improved';
import ProfileEditModal from '@/components/ui/profile-edit-modal';
import DetailedJobOfferCard from '@/components/ui/detailed-job-offer-card';
import EstablishmentGroupCard from '@/components/ui/establishment-group-card';
import TopMatchesFeed from '@/components/ui/top-matches-feed';
import EstablishmentNewsFeed from '@/components/ui/establishment-news-feed';
import type { JobFeedOffer } from '@/components/ui/job-feed-card';
import { 
  User, 
  Briefcase, 
  Heart, 
  MessageCircle, 
  Settings, 
  MapPin,
  Calendar,
  Star,
  Search,
  Bell,
  LogOut,
  Edit,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Filter,
  Sliders,
  Home,
  Mail,
  PlusCircle,
  UserPlus,
  Bookmark
} from 'lucide-react';

interface UserSession {
  id: string;
  name: string;
  email: string;
  type: string;
}

interface CandidateExperiencePreview {
  id?: string;
  title?: string;
  companyName?: string;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
  contactName?: string | null;
  contactRole?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
}

interface CandidateProfile {
  id?: string;
  phone?: string | null;
  city?: string | null;
  experience?: string | null;
  availability?: string | null;
  desiredPositions?: string[];
  skills?: string[];
  isVerified: boolean;
  isActive?: boolean;
  rating?: number;
  totalReviews?: number;
  user?: {
    firstName?: string;
    lastName?: string;
  };
  experiences?: CandidateExperiencePreview[];
}

interface JobOffer {
  id: string;
  title: string;
  position: string;
  location: string;
  contractType: string;
  salary?: string;
  description: string;
  requirements?: string;
  startDate?: string;
  isUrgent: boolean;
  createdAt: string;
  positionPhotos: string[];
  workToolsPhotos: string[];
  workEnvironmentDescription?: string;
  benefits: string[];
  workSchedule?: string;
  dresscode?: string;
  physicalRequirements?: string;
  languages: string[];
  includesAccommodation: boolean;
  accommodationDescription?: string;
  matchScore: number;
  establishment: {
    companyName: string;
    companyType: string;
    city: string;
    description?: string;
    rating?: number;
    totalReviews?: number;
    isVerified?: boolean;
    establishmentPhotos: string[];
    hasAccommodation: boolean;
    accommodationDetails?: string;
    accommodationPhotos: string[];
    hasTransport: boolean;
    hasMeals: boolean;
    hasUniform: boolean;
    hasTraining: boolean;
    benefits: string[];
    workEnvironment?: string;
    teamSize?: number;
    cityInfo?: string;
    nearbyAttractions: string[];
    publicTransport?: string;
  };
}

interface EstablishmentGroup {
  establishment: {
    companyName: string;
    companyType: string;
    city: string;
    description?: string;
    rating?: number;
    totalReviews?: number;
    isVerified?: boolean;
    establishmentPhotos: string[];
    hasAccommodation: boolean;
    accommodationDetails?: string;
    accommodationPhotos: string[];
    hasTransport: boolean;
    hasMeals: boolean;
    hasUniform: boolean;
    hasTraining: boolean;
    benefits: string[];
    workEnvironment?: string;
    teamSize?: number;
    cityInfo?: string;
    nearbyAttractions: string[];
    publicTransport?: string;
  };
  offers: JobOffer[];
  totalOffers: number;
  highestScore: number;
  mostRecentDate: string;
  hasUrgentOffer: boolean;
}

interface NewsFeedItem {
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
  establishment: JobFeedOffer['establishment'];
  offer?: JobFeedOffer;
}

interface JobApplication {
  id: string;
  status: string;
  appliedAt: string;
  jobOffer: {
    id: string;
    title: string;
    position: string;
    location: string;
    contractType: string;
    companyName: string;
    isUrgent: boolean;
    createdAt: string;
  };
}

interface Contract {
  id: string;
  title: string;
  position: string;
  description?: string;
  contractType: string;
  salary?: string;
  location: string;
  workHours?: string;
  startDate: string;
  endDate?: string;
  status: string;
  signedAt?: string;
  activatedAt?: string;
  completedAt?: string;
  terminatedAt?: string;
  terminationReason?: string;
  candidateRating?: number;
  candidateComment?: string;
  recruiterRating?: number;
  recruiterComment?: string;
  createdAt: string;
  recruiter: {
    id: string;
    name: string;
    email: string;
    recruiterProfile?: {
      companyName: string;
      companyType: string;
      phone: string;
      city: string;
      rating: number;
    };
  };
  jobOffer?: {
    id: string;
    title: string;
    position: string;
  };
}

export default function CandidateDashboard() {
  const router = useRouter();
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [establishmentGroups, setEstablishmentGroups] = useState<EstablishmentGroup[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  
  // États pour le feed social
  const [activeView, setActiveView] = useState<'feed' | 'applications' | 'messages' | 'profile'>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    contractType: '',
    location: '',
    salaryRange: '',
    hasAccommodation: false,
    isUrgent: false
  });
  const [likedJobs, setLikedJobs] = useState<Set<string>>(new Set());
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  useEffect(() => {
    const session = localStorage.getItem('userSession');
    if (!session) {
      router.push('/candidat/connexion');
      return;
    }

    const userSessionData = JSON.parse(session);
    if (userSessionData.type !== 'candidate') {
      router.push('/candidat/connexion');
      return;
    }

    setUserSession(userSessionData);
    loadDashboardData(userSessionData.id);
  }, [router]);

  const loadDashboardData = async (userId: string) => {
    try {
      // Charger le profil
      const profileResponse = await fetch(`/api/candidat/profil/${userId}`);
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setProfile({
          ...profileData.profile,
          isVerified: Boolean(profileData.profile?.isVerified),
          experiences: profileData.experiences || [],
        });
      }

      // Charger les groupes d'établissements avec offres détaillées
      const offersResponse = await fetch('/api/candidat/offres-detaillees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: userId,
          limit: 20,
          offset: 0
        })
      });
      if (offersResponse.ok) {
        const offersData = await offersResponse.json();
        setEstablishmentGroups(offersData.establishmentGroups || []);
      }

      // Charger les candidatures
      const applicationsResponse = await fetch(`/api/candidat/candidatures/${userId}`);
      if (applicationsResponse.ok) {
        const applicationsData = await applicationsResponse.json();
        setApplications(applicationsData.applications);
      }

      // Charger les contrats
      const contractsResponse = await fetch(`/api/contracts?userId=${userId}&userType=candidate`);
      if (contractsResponse.ok) {
        const contractsData = await contractsResponse.json();
        setContracts(contractsData.contracts);
      }

    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userSession');
    router.push('/');
  };

  const handleApplyToJob = async (jobId: string) => {
    if (!userSession) return;

    try {
      const response = await fetch('/api/candidat/postuler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: userSession.id,
          jobOfferId: jobId
        })
      });

      if (response.ok) {
        toast.success('Candidature envoyée avec succès !');
        loadDashboardData(userSession.id);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Erreur lors de la candidature');
      }
    } catch (error) {
      toast.error('Erreur lors de la candidature');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'accepted': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      case 'interview': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'accepted': return 'Acceptée';
      case 'rejected': return 'Refusée';
      case 'interview': return 'Entretien';
      default: return status;
    }
  };

  const getContractStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-500';
      case 'sent': return 'bg-blue-500';
      case 'accepted': return 'bg-green-500';
      case 'active': return 'bg-emerald-500';
      case 'completed': return 'bg-purple-500';
      case 'terminated': return 'bg-red-500';
      case 'rejected': return 'bg-red-400';
      default: return 'bg-gray-500';
    }
  };

  const formatExperienceDateRange = (start?: string | null, end?: string | null) => {
    if (!start && !end) {
      return 'Dates non renseignées';
    }

    const formatter = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' });
    const startLabel = start ? formatter.format(new Date(start)) : 'Début inconnu';
    const endLabel = end ? formatter.format(new Date(end)) : 'En cours';
    return `${startLabel} – ${endLabel}`;
  };

  const getContractStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Brouillon';
      case 'sent': return 'Envoyé';
      case 'accepted': return 'Accepté';
      case 'active': return 'Actif';
      case 'completed': return 'Terminé';
      case 'terminated': return 'Résilié';
      case 'rejected': return 'Refusé';
      default: return status;
    }
  };

  const handleContractAction = async (contractId: string, action: string, data?: any) => {
    if (!userSession) return;

    try {
      const response = await fetch(`/api/contracts/${contractId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userSession.id,
          userType: 'candidate',
          ...data
        })
      });

      if (response.ok) {
        toast.success('Contrat mis à jour avec succès !');
        loadDashboardData(userSession.id);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du contrat');
    }
  };

  const getProfileCompletion = () => {
    if (!profile) return 0;
    let completion = 0;
    const fields = [
      profile.phone,
      profile.city,
      profile.experience,
      profile.desiredPositions?.length > 0,
      profile.skills?.length > 0
    ];
    
    fields.forEach(field => {
      if (field) completion += 20;
    });
    
    return completion;
  };

  // Fonctions pour le feed social
  const handleLikeJob = (jobId: string) => {
    setLikedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  const handleSaveJob = (jobId: string) => {
    setSavedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
        toast.success('Offre retirée des favoris');
      } else {
        newSet.add(jobId);
        toast.success('Offre sauvegardée !');
      }
      return newSet;
    });
  };

  const handleShareJob = (jobId: string) => {
    const url = `${window.location.origin}/offres/${jobId}`;
    navigator.clipboard.writeText(url);
    toast.success('Lien copié !');
  };

  const handleTopMatchClick = (match: any) => {
    // Faire défiler vers l'établissement correspondant dans le feed principal
    const establishmentCard = document.querySelector(`[data-establishment="${match.establishment.companyName}"]`);
    if (establishmentCard) {
      establishmentCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Effet de surbrillance temporaire
      establishmentCard.classList.add('ring-4', 'ring-orange-300', 'ring-opacity-50');
      setTimeout(() => {
        establishmentCard.classList.remove('ring-4', 'ring-orange-300', 'ring-opacity-50');
      }, 3000);
    }
    toast.success(`Établissement ${match.establishment.companyName} mis en évidence !`);
  };

  const newsItems = useMemo<NewsFeedItem[]>(() => {
    return establishmentGroups
      .flatMap((group) =>
        group.offers.map((offer) => ({
          offer: {
            ...offer,
            createdAt: new Date(offer.createdAt).toISOString(),
            establishment: offer.establishment,
          } as JobFeedOffer,
          job: {
            id: offer.id,
            title: offer.title,
            position: offer.position,
            location: offer.location,
            contractType: offer.contractType,
            createdAt: new Date(offer.createdAt).toISOString(),
            isUrgent: offer.isUrgent,
            matchScore: offer.matchScore ?? null,
            benefits: offer.benefits,
            includesAccommodation: offer.includesAccommodation || group.establishment.hasAccommodation,
          },
          establishment: offer.establishment,
          offer,
        }))
      )
      .sort((a, b) => new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime())
      .slice(0, 20);
  }, [establishmentGroups]);

  const filteredEstablishmentGroups = establishmentGroups.filter(group => {
    // Filtrer par recherche textuelle
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = group.establishment.companyName.toLowerCase().includes(searchLower) ||
                           group.establishment.city.toLowerCase().includes(searchLower) ||
                           group.offers.some(offer => 
                             offer.title.toLowerCase().includes(searchLower) ||
                             offer.position.toLowerCase().includes(searchLower) ||
                             offer.location.toLowerCase().includes(searchLower)
                           );
      if (!matchesSearch) return false;
    }

    // Filtrer par type de contrat
    if (selectedFilters.contractType) {
      const hasMatchingContract = group.offers.some(offer => offer.contractType === selectedFilters.contractType);
      if (!hasMatchingContract) return false;
    }

    // Filtrer par localisation
    if (selectedFilters.location) {
      const locationLower = selectedFilters.location.toLowerCase();
      const hasMatchingLocation = group.establishment.city.toLowerCase().includes(locationLower) ||
                                  group.offers.some(offer => offer.location.toLowerCase().includes(locationLower));
      if (!hasMatchingLocation) return false;
    }

    // Filtrer par logement
    if (selectedFilters.hasAccommodation) {
      const hasAccommodation = group.establishment.hasAccommodation ||
                               group.offers.some(offer => offer.includesAccommodation);
      if (!hasAccommodation) return false;
    }

    // Filtrer par urgent
    if (selectedFilters.isUrgent && !group.hasUrgentOffer) {
      return false;
    }

    return true;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-6">
              <div className="relative w-20 h-6">
                <Image
                  src="/logo-tiillo.png"
                  alt="Tiillo"
                  fill
                  style={{ objectFit: 'contain' }}
                  className="cursor-pointer"
                />
              </div>
              
              {/* Search Bar */}
              <div className="hidden lg:block relative w-96">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher des offres, établissements..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setActiveView('feed')}
                className={activeView === 'feed' ? 'bg-orange-100 text-orange-600' : ''}
              >
                <Home className="w-4 h-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setActiveView('applications')}
                className={activeView === 'applications' ? 'bg-orange-100 text-orange-600' : ''}
              >
                <Briefcase className="w-4 h-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setActiveView('messages')}
                className={activeView === 'messages' ? 'bg-orange-100 text-orange-600' : ''}
              >
                <Mail className="w-4 h-4" />
              </Button>
              
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4" />
              </Button>
              
              <div 
                className="flex items-center space-x-2 cursor-pointer"
                onClick={() => setActiveView('profile')}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    {userSession?.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium hidden md:block">{userSession?.name}</span>
              </div>
              
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Rendu sticky */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
            {/* Profile Card */}
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <Avatar className="w-20 h-20 mx-auto mb-4">
                    <AvatarFallback className="text-lg">
                      {userSession?.name?.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold text-lg">{userSession?.name}</h3>
                  <p className="text-gray-600 text-sm">{profile?.city}</p>
                  
                  {profile?.rating && (
                    <div className="flex items-center justify-center mt-2">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span className="ml-1 text-sm">{profile.rating.toFixed(1)}</span>
                    </div>
                  )}
                  
                  <Button 
                    onClick={() => setIsProfileEditOpen(true)}
                    variant="outline" 
                    size="sm" 
                    className="mt-4 w-full"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier profil
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Profile Completion */}
            {profile && getProfileCompletion() < 100 && (
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-medium mb-2">Complétez votre profil</h4>
                  <Progress value={getProfileCompletion()} className="mb-2" />
                  <p className="text-xs text-gray-600">
                    {getProfileCompletion()}% complété
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <Card>
              <CardContent className="p-6">
                <h4 className="font-medium mb-4">Mes statistiques</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Candidatures</span>
                    <span className="font-medium">{applications.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>En attente</span>
                    <span className="font-medium text-yellow-600">
                      {applications.filter(app => app.status === 'pending').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Acceptées</span>
                    <span className="font-medium text-green-600">
                      {applications.filter(app => app.status === 'accepted').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Contrats</span>
                    <span className="font-medium text-blue-600">{contracts.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Filters */}
            <Card>
              <CardContent className="p-6">
                <h4 className="font-medium mb-4">Filtres rapides</h4>
                <div className="space-y-3">
                  <div>
                    <select
                      value={selectedFilters.contractType}
                      onChange={(e) => setSelectedFilters(prev => ({ ...prev, contractType: e.target.value }))}
                      className="w-full text-sm border border-gray-300 rounded px-3 py-2"
                    >
                      <option value="">Tous les contrats</option>
                      <option value="CDI">CDI</option>
                      <option value="CDD">CDD</option>
                      <option value="Intérim">Intérim</option>
                      <option value="Stage">Stage</option>
                      <option value="Saisonnier">Saisonnier</option>
                    </select>
                  </div>
                  
                  <div>
                    <input
                      type="text"
                      value={selectedFilters.location}
                      onChange={(e) => setSelectedFilters(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Ville..."
                      className="w-full text-sm border border-gray-300 rounded px-3 py-2"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="hasAccommodation"
                      checked={selectedFilters.hasAccommodation}
                      onChange={(e) => setSelectedFilters(prev => ({ ...prev, hasAccommodation: e.target.checked }))}
                    />
                    <label htmlFor="hasAccommodation" className="text-sm">Avec logement</label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isUrgent"
                      checked={selectedFilters.isUrgent}
                      onChange={(e) => setSelectedFilters(prev => ({ ...prev, isUrgent: e.target.checked }))}
                    />
                    <label htmlFor="isUrgent" className="text-sm">Offres urgentes</label>
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeView === 'feed' && (
              <div className="space-y-6">
                {/* Welcome Section */}
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Bonjour {userSession?.name?.split(' ')[0]} 👋
                  </h2>
                  <p className="text-gray-600">
                    Découvrez les établissements qui recherchent des talents comme vous !
                  </p>
                </div>

                {/* Top Matches Feed */}
                {filteredEstablishmentGroups.length > 0 && (
                  <TopMatchesFeed 
                    matches={filteredEstablishmentGroups.slice(0, 8)}
                    onMatchClick={handleTopMatchClick}
                  />
                )}

                <EstablishmentNewsFeed
                  news={newsItems}
                  onApply={handleApplyToJob}
                  onLike={handleLikeJob}
                  onShare={handleShareJob}
                  likedJobs={likedJobs}
                />

                {/* Establishment Groups Feed */}
                {filteredEstablishmentGroups.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Aucun établissement correspondant
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Ajustez vos filtres ou complétez votre profil pour voir plus d'établissements
                      </p>
                      <Button onClick={() => setIsProfileEditOpen(true)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Compléter mon profil
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {filteredEstablishmentGroups.map((group, index) => (
                      <div
                        key={`${group.establishment.companyName}_${group.establishment.city}_${index}`}
                        data-establishment={group.establishment.companyName}
                      >
                        <EstablishmentGroupCard
                          establishmentGroup={group}
                          onApply={handleApplyToJob}
                          onLike={handleLikeJob}
                          onShare={handleShareJob}
                          likedJobs={likedJobs}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeView === 'applications' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes candidatures</h2>
                {applications.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune candidature</h3>
                      <p className="text-gray-600 mb-4">Commencez à postuler aux offres qui vous intéressent</p>
                      <Button onClick={() => setActiveView('feed')}>
                        Voir les offres
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {applications.map((application) => (
                      <Card key={application.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold">{application.jobOffer.title}</h3>
                              <p className="text-gray-600 mb-2">{application.jobOffer.companyName}</p>
                              
                              <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                                <span className="flex items-center">
                                  <MapPin className="w-4 h-4 mr-1" />
                                  {application.jobOffer.location}
                                </span>
                                <span className="flex items-center">
                                  <Calendar className="w-4 h-4 mr-1" />
                                  {new Date(application.appliedAt).toLocaleDateString('fr-FR')}
                                </span>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <Badge className={`${getStatusColor(application.status)} text-white mb-2`}>
                                {getStatusText(application.status)}
                              </Badge>
                              <p className="text-sm text-gray-500">
                                {application.jobOffer.contractType}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeView === 'messages' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Messagerie</h2>
                <Card>
                  <CardContent className="p-6">
                    {userSession && <MessagingImproved userSession={userSession} />}
                  </CardContent>
                </Card>
              </div>
            )}

            {activeView === 'profile' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Mon profil</h2>
                <Card>
                  <CardContent className="p-6">
                    {profile ? (
                      <div className="space-y-6">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-20 h-20">
                            <AvatarFallback className="text-lg">
                              {userSession?.name?.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="text-xl font-semibold">{userSession?.name}</h3>
                            <p className="text-gray-600">{profile.city}</p>
                            <p className="text-sm text-gray-500">{userSession?.email}</p>
                            
                            <div className="flex items-center mt-2">
                              {profile.isVerified ? (
                                <Badge className="bg-green-100 text-green-800">
                                  Profil vérifié
                                </Badge>
                              ) : (
                                <Badge className="bg-yellow-100 text-yellow-800">
                                  En attente de vérification
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-medium mb-3">Informations générales</h4>
                            <div className="space-y-2 text-sm">
                              <p><span className="font-medium">Téléphone:</span> {profile.phone || 'Non renseigné'}</p>
                              <p><span className="font-medium">Expérience:</span> {profile.experience || 'Non renseigné'}</p>
                              <p><span className="font-medium">Ville:</span> {profile.city || 'Non renseigné'}</p>
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium mb-3">Postes recherchés</h4>
                            <div className="flex flex-wrap gap-2">
                              {profile.desiredPositions?.map((position, index) => (
                                <Badge key={index} variant="secondary">
                                  {position}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium mb-3">Compétences</h4>
                            <div className="flex flex-wrap gap-2">
                              {profile.skills?.map((skill, index) => (
                                <Badge key={index} variant="outline">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium mb-3">Évaluations</h4>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-4 h-4 ${
                                      star <= (profile.rating || 0)
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-gray-600">
                                ({profile.totalReviews} avis)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="font-medium">Derniers emplois déclarés</h4>
                          {profile.experiences && profile.experiences.length > 0 ? (
                            <div className="space-y-3">
                              {profile.experiences.map((experience, index) => (
                                <div
                                  key={experience.id ?? `experience-${index}`}
                                  className="rounded-md border border-gray-200 bg-white p-4"
                                >
                                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                    <div>
                                      <p className="font-semibold text-gray-900">{experience.title || 'Poste non renseigné'}</p>
                                      <p className="text-sm text-gray-600">{experience.companyName || 'Entreprise non renseignée'}</p>
                                    </div>
                                    <Badge variant="outline">{formatExperienceDateRange(experience.startDate, experience.endDate)}</Badge>
                                  </div>
                                  {experience.location && (
                                    <p className="text-sm text-gray-500 mt-1">Lieu : {experience.location}</p>
                                  )}
                                  <p className="text-xs text-gray-500 mt-2">
                                    Contact : {experience.contactName || '—'}
                                    {experience.contactRole ? ` • ${experience.contactRole}` : ''}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Email : {experience.contactEmail || '—'} • Téléphone : {experience.contactPhone || '—'}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">Ajoutez vos trois dernières expériences pour accélérer la vérification de votre CV.</p>
                          )}
                        </div>

                        <Button 
                          className="w-full md:w-auto"
                          onClick={() => setIsProfileEditOpen(true)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Modifier mon profil
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Profil non trouvé</h3>
                        <p className="text-gray-600">Une erreur est survenue lors du chargement de votre profil</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile Edit Modal */}
      {userSession && profile && (
        <ProfileEditModal 
          isOpen={isProfileEditOpen}
          onClose={() => setIsProfileEditOpen(false)}
          userSession={userSession}
          profile={profile}
          onUpdate={() => {
            if (userSession) {
              loadDashboardData(userSession.id);
            }
          }}
        />
      )}
    </div>
  );
}
