

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  Briefcase, 
  Eye, 
  Check, 
  X, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Search,
  Filter,
  Calendar,
  MapPin,
  Euro,
  Users,
  Star,
  Building,
  MessageSquare,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface AdminJobModerationProps {
  adminId: string;
}

interface JobOffer {
  id: string;
  title: string;
  position: string;
  category: string;
  description: string;
  requirements: string;
  contractType: string;
  salary: string;
  location: string;
  startDate: string;
  endDate: string;
  languages: string[];
  benefits: string[];
  includesAccommodation: boolean;
  accommodationDescription: string;
  workSchedule: string;
  dresscode: string;
  physicalRequirements: string;
  workEnvironmentDescription: string;
  isUrgent: boolean;
  isActive: boolean;
  moderationStatus: string;
  moderationNotes: string;
  moderatedAt: string;
  moderatedBy: string;
  viewCount: number;
  applicationCount: number;
  createdAt: string;
  updatedAt: string;
  recruiter: {
    id: string;
    name: string;
    email: string;
    recruiterProfile: {
      companyName: string;
      siret: string;
      city: string;
    };
  };
  applications: any[];
}

interface Statistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

const statusConfig = {
  pending: { label: 'En attente', color: 'bg-yellow-500', icon: Clock },
  approved: { label: 'Approuvée', color: 'bg-green-500', icon: CheckCircle },
  rejected: { label: 'Rejetée', color: 'bg-red-500', icon: XCircle }
};

export default function AdminJobModeration({ adminId }: AdminJobModerationProps) {
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOffer, setSelectedOffer] = useState<JobOffer | null>(null);
  const [moderationAction, setModerationAction] = useState<'approve' | 'reject' | null>(null);
  const [moderationNotes, setModerationNotes] = useState('');
  const [expandedOffers, setExpandedOffers] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadJobOffers();
  }, [currentPage, statusFilter]);

  const loadJobOffers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/jobs?status=${statusFilter}&page=${currentPage}&limit=10`);
      if (response.ok) {
        const data = await response.json();
        setJobOffers(data.jobOffers || []);
        setStatistics(data.statistics || { total: 0, pending: 0, approved: 0, rejected: 0 });
        setTotalPages(data.pagination?.totalPages || 1);
      } else {
        toast.error('Erreur lors du chargement des offres');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeration = async () => {
    if (!selectedOffer || !moderationAction) return;

    if (moderationAction === 'reject' && !moderationNotes.trim()) {
      toast.error('Veuillez indiquer la raison du rejet');
      return;
    }

    try {
      const response = await fetch(`/api/admin/jobs/${selectedOffer.id}/${moderationAction}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminId,
          notes: moderationNotes.trim(),
        }),
      });

      if (response.ok) {
        toast.success(`Offre ${moderationAction === 'approve' ? 'approuvée' : 'rejetée'} avec succès`);
        setSelectedOffer(null);
        setModerationAction(null);
        setModerationNotes('');
        loadJobOffers();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Erreur lors de la modération');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    }
  };

  const toggleExpandOffer = (offerId: string) => {
    setExpandedOffers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(offerId)) {
        newSet.delete(offerId);
      } else {
        newSet.add(offerId);
      }
      return newSet;
    });
  };

  const filteredOffers = jobOffers.filter(offer => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return offer.title.toLowerCase().includes(query) ||
             offer.position.toLowerCase().includes(query) ||
             offer.category.toLowerCase().includes(query) ||
             (offer.recruiter.recruiterProfile?.companyName?.toLowerCase().includes(query));
    }
    return true;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header avec statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">{statistics.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-yellow-600">{statistics.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Approuvées</p>
                <p className="text-2xl font-bold text-green-600">{statistics.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Rejetées</p>
                <p className="text-2xl font-bold text-red-600">{statistics.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Rechercher</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Rechercher par titre, poste, établissement..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Label htmlFor="status">Statut</Label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="approved">Approuvées</option>
                <option value="rejected">Rejetées</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des offres */}
      <div className="grid gap-4">
        {filteredOffers.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune offre trouvée</h3>
              <p className="text-gray-600">
                {searchQuery || statusFilter !== 'all' 
                  ? 'Aucune offre ne correspond à vos critères de recherche.'
                  : 'Aucune offre d\'emploi n\'a été soumise pour validation.'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOffers.map((offer) => {
            const statusInfo = statusConfig[offer.moderationStatus as keyof typeof statusConfig];
            const StatusIcon = statusInfo.icon;
            const isExpanded = expandedOffers.has(offer.id);

            return (
              <Card key={offer.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{offer.title}</h3>
                        <Badge variant={offer.isActive ? "default" : "secondary"}>
                          {offer.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {offer.isUrgent && (
                          <Badge variant="destructive">Urgent</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Building className="w-4 h-4" />
                          {offer.recruiter.recruiterProfile?.companyName || offer.recruiter.name || 'Entreprise'}
                        </div>
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {offer.position}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {offer.location}
                        </div>
                        {offer.salary && (
                          <div className="flex items-center gap-1">
                            <Euro className="w-4 h-4" />
                            {offer.salary}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {offer.applications.length} candidatures
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(offer.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Statut de modération */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm text-white ${statusInfo.color}`}>
                          <StatusIcon className="w-4 h-4" />
                          {statusInfo.label}
                        </div>
                        {offer.moderatedAt && (
                          <div className="text-xs text-gray-500">
                            {new Date(offer.moderatedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>

                      {offer.moderationNotes && (
                        <div className="bg-gray-50 p-3 rounded-md mb-3">
                          <p className="text-sm text-gray-700">
                            <strong>Notes de modération:</strong> {offer.moderationNotes}
                          </p>
                        </div>
                      )}

                      <p className="text-gray-700 line-clamp-2">{offer.description}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleExpandOffer(offer.id)}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </Button>
                      {offer.moderationStatus === 'pending' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedOffer(offer);
                              setModerationAction('approve');
                            }}
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedOffer(offer);
                              setModerationAction('reject');
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Détails étendus */}
                  {isExpanded && (
                    <div className="border-t pt-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Catégorie</Label>
                          <p className="text-gray-900">{offer.category}</p>
                        </div>
                        <div>
                          <Label>Type de contrat</Label>
                          <p className="text-gray-900">{offer.contractType}</p>
                        </div>
                      </div>

                      {offer.requirements && (
                        <div>
                          <Label>Exigences</Label>
                          <p className="text-gray-900 whitespace-pre-wrap">{offer.requirements}</p>
                        </div>
                      )}

                      {offer.workSchedule && (
                        <div>
                          <Label>Horaires</Label>
                          <p className="text-gray-900">{offer.workSchedule}</p>
                        </div>
                      )}

                      {offer.languages.length > 0 && (
                        <div>
                          <Label>Langues</Label>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {offer.languages.map((lang, index) => (
                              <Badge key={index} variant="outline">{lang}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {offer.benefits.length > 0 && (
                        <div>
                          <Label>Avantages</Label>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {offer.benefits.map((benefit, index) => (
                              <Badge key={index} variant="outline">{benefit}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {offer.includesAccommodation && offer.accommodationDescription && (
                        <div>
                          <Label>Logement fourni</Label>
                          <p className="text-gray-900">{offer.accommodationDescription}</p>
                        </div>
                      )}

                      <div className="bg-gray-50 p-4 rounded-md">
                        <Label>Établissement</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                          <p><strong>Nom:</strong> {offer.recruiter.recruiterProfile?.companyName || offer.recruiter.name || 'Entreprise'}</p>
                          <p><strong>SIRET:</strong> {offer.recruiter.recruiterProfile?.siret || 'Non renseigné'}</p>
                          <p><strong>Ville:</strong> {offer.recruiter.recruiterProfile?.city || 'Non renseignée'}</p>
                          <p><strong>Contact:</strong> {offer.recruiter.email}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Précédent
          </Button>
          <span className="px-4 py-2">
            Page {currentPage} sur {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Suivant
          </Button>
        </div>
      )}

      {/* Modal de modération */}
      <Dialog open={selectedOffer !== null} onOpenChange={() => {
        setSelectedOffer(null);
        setModerationAction(null);
        setModerationNotes('');
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {moderationAction === 'approve' ? 'Approuver' : 'Rejeter'} l'offre d'emploi
            </DialogTitle>
            <DialogDescription>
              {selectedOffer?.title} - {selectedOffer?.recruiter.recruiterProfile?.companyName || selectedOffer?.recruiter.name || 'Entreprise'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {moderationAction === 'approve' ? (
              <div className="bg-green-50 p-4 rounded-md">
                <div className="flex items-center gap-2 text-green-800 mb-2">
                  <CheckCircle className="w-5 h-5" />
                  <strong>Approuver cette offre</strong>
                </div>
                <p className="text-green-700">
                  L'offre sera activée et visible par les candidats. L'établissement recevra une notification de validation.
                </p>
              </div>
            ) : (
              <div className="bg-red-50 p-4 rounded-md">
                <div className="flex items-center gap-2 text-red-800 mb-2">
                  <XCircle className="w-5 h-5" />
                  <strong>Rejeter cette offre</strong>
                </div>
                <p className="text-red-700 mb-4">
                  L'offre sera désactivée et l'établissement recevra une notification avec la raison du rejet.
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="notes">
                {moderationAction === 'approve' ? 'Notes (optionnel)' : 'Raison du rejet *'}
              </Label>
              <Textarea
                id="notes"
                value={moderationNotes}
                onChange={(e) => setModerationNotes(e.target.value)}
                placeholder={
                  moderationAction === 'approve' 
                    ? 'Notes internes ou commentaires pour l\'établissement...'
                    : 'Expliquez la raison du rejet (obligatoire)...'
                }
                rows={4}
                required={moderationAction === 'reject'}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setSelectedOffer(null);
              setModerationAction(null);
              setModerationNotes('');
            }}>
              Annuler
            </Button>
            <Button
              onClick={handleModeration}
              className={moderationAction === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {moderationAction === 'approve' ? 'Approuver' : 'Rejeter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

