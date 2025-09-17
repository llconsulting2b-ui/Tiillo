
'use client';

import { useState, useEffect } from 'react';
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
  Clock
} from 'lucide-react';
import { toast } from 'sonner';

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

export default function ModerationPage() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('siret_validation');
  const [pendingEstablishments, setPendingEstablishments] = useState<PendingEstablishment[]>([]);
  const [moderationItems, setModerationItems] = useState<ModerationItem[]>([]);
  const [selectedEstablishment, setSelectedEstablishment] = useState<PendingEstablishment | null>(null);
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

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
      }

      // Charger les autres éléments de modération (pour l'instant mockés)
      setModerationItems(mockModerationItems);

    } catch (error) {
      console.error('Erreur chargement modération:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Traités aujourd'hui</p>
                <p className="text-2xl font-bold text-green-600">8</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Urgent Items Alert */}
      {(criticalItems.length > 0 || pendingSiretCount > 5) && (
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="siret_validation" className="flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>Validation SIRET ({pendingSiretCount})</span>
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
