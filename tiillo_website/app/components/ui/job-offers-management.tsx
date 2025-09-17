

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import JobOfferCreationModal from './job-offer-creation-modal';
import { 
  Briefcase, 
  Eye, 
  Edit, 
  Trash2, 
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
  Star
} from 'lucide-react';

interface JobOffersManagementProps {
  recruiterId: string;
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
  isUrgent: boolean;
  isActive: boolean;
  moderationStatus: string;
  moderationNotes: string;
  moderatedAt: string;
  viewCount: number;
  applicationCount: number;
  createdAt: string;
  updatedAt: string;
}

const statusConfig = {
  pending: { label: 'En attente', color: 'bg-yellow-500', icon: Clock },
  approved: { label: 'Approuvée', color: 'bg-green-500', icon: CheckCircle },
  rejected: { label: 'Rejetée', color: 'bg-red-500', icon: XCircle }
};

export default function JobOffersManagement({ recruiterId }: JobOffersManagementProps) {
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);
  const [filteredOffers, setFilteredOffers] = useState<JobOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOffer, setSelectedOffer] = useState<JobOffer | null>(null);

  useEffect(() => {
    loadJobOffers();
  }, []);

  useEffect(() => {
    filterJobOffers();
  }, [jobOffers, searchQuery, statusFilter]);

  const loadJobOffers = async () => {
    try {
      const response = await fetch(`/api/etablissement/offres?recruiterId=${recruiterId}`);
      if (response.ok) {
        const data = await response.json();
        setJobOffers(data.jobOffers || []);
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

  const filterJobOffers = () => {
    let filtered = jobOffers;

    if (searchQuery) {
      filtered = filtered.filter(offer =>
        offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        offer.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
        offer.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(offer => offer.moderationStatus === statusFilter);
    }

    setFilteredOffers(filtered);
  };

  const handleDeleteOffer = async (offerId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
      return;
    }

    try {
      const response = await fetch(`/api/etablissement/offres/${offerId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('Offre supprimée avec succès');
        loadJobOffers();
      } else {
        toast.error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    }
  };

  const handleToggleActive = async (offerId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/etablissement/offres/${offerId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        toast.success(isActive ? 'Offre désactivée' : 'Offre activée');
        loadJobOffers();
      } else {
        toast.error('Erreur lors de la modification');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const pendingCount = jobOffers.filter(offer => offer.moderationStatus === 'pending').length;
  const approvedCount = jobOffers.filter(offer => offer.moderationStatus === 'approved').length;
  const rejectedCount = jobOffers.filter(offer => offer.moderationStatus === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Header avec statistiques */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des offres d'emploi</h2>
          <p className="text-gray-600">Créez et gérez vos offres d'emploi</p>
        </div>
        <JobOfferCreationModal 
          recruiterId={recruiterId}
          onJobOfferCreated={loadJobOffers}
        />
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Briefcase className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">{jobOffers.length}</p>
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
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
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
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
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
                <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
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
                  placeholder="Rechercher par titre, poste ou catégorie..."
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
              <p className="text-gray-600 mb-4">
                {searchQuery || statusFilter !== 'all' 
                  ? 'Aucune offre ne correspond à vos critères de recherche.'
                  : 'Vous n\'avez pas encore créé d\'offre d\'emploi.'
                }
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <JobOfferCreationModal 
                  recruiterId={recruiterId}
                  onJobOfferCreated={loadJobOffers}
                />
              )}
            </CardContent>
          </Card>
        ) : (
          filteredOffers.map((offer) => {
            const statusInfo = statusConfig[offer.moderationStatus as keyof typeof statusConfig];
            const StatusIcon = statusInfo.icon;

            return (
              <Card key={offer.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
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
                          <Eye className="w-4 h-4" />
                          {offer.viewCount} vues
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {offer.applicationCount} candidatures
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(offer.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <p className="text-gray-700 line-clamp-2 mb-3">{offer.description}</p>

                      {/* Statut de modération */}
                      <div className="flex items-center gap-2">
                        <div className={`flex items-center gap-2 px-2 py-1 rounded-full text-xs text-white ${statusInfo.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusInfo.label}
                        </div>
                        {offer.moderationStatus === 'rejected' && offer.moderationNotes && (
                          <div className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                            {offer.moderationNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOffer(offer)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {offer.moderationStatus === 'approved' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleActive(offer.id, offer.isActive)}
                        >
                          {offer.isActive ? 'Désactiver' : 'Activer'}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteOffer(offer.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Modal de détails de l'offre */}
      {selectedOffer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">{selectedOffer.title}</h2>
                <Button
                  variant="outline"
                  onClick={() => setSelectedOffer(null)}
                >
                  Fermer
                </Button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Poste</Label>
                    <p className="text-gray-900">{selectedOffer.position}</p>
                  </div>
                  <div>
                    <Label>Catégorie</Label>
                    <p className="text-gray-900">{selectedOffer.category}</p>
                  </div>
                  <div>
                    <Label>Type de contrat</Label>
                    <p className="text-gray-900">{selectedOffer.contractType}</p>
                  </div>
                  <div>
                    <Label>Lieu</Label>
                    <p className="text-gray-900">{selectedOffer.location}</p>
                  </div>
                </div>

                {selectedOffer.salary && (
                  <div>
                    <Label>Salaire</Label>
                    <p className="text-gray-900">{selectedOffer.salary}</p>
                  </div>
                )}

                <div>
                  <Label>Description</Label>
                  <p className="text-gray-900 whitespace-pre-wrap">{selectedOffer.description}</p>
                </div>

                {selectedOffer.requirements && (
                  <div>
                    <Label>Exigences</Label>
                    <p className="text-gray-900 whitespace-pre-wrap">{selectedOffer.requirements}</p>
                  </div>
                )}

                {selectedOffer.languages.length > 0 && (
                  <div>
                    <Label>Langues</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedOffer.languages.map((lang, index) => (
                        <Badge key={index} variant="outline">{lang}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedOffer.benefits.length > 0 && (
                  <div>
                    <Label>Avantages</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedOffer.benefits.map((benefit, index) => (
                        <Badge key={index} variant="outline">{benefit}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

