
'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  UserX, 
  CheckCircle, 
  XCircle,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  Plus,
  UserPlus,
  RefreshCw,
  Trash2,
  AlertTriangle
} from 'lucide-react';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: string;
  isActive?: boolean;
  candidateProfile?: {
    phone?: string;
    city?: string;
    isVerified: boolean;
    rating?: number;
    totalReviews: number;
    isActive?: boolean;
  };
  recruiterProfile?: {
    companyName: string;
    companyType: string;
    city?: string;
    isVerified: boolean;
    rating?: number;
    totalReviews: number;
    isActive?: boolean;
  };
}

interface CreateUserData {
  email: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'recruiter';
  // Candidat specific
  phone?: string;
  city?: string;
  desiredPositions?: string[];
  // Recruteur specific
  companyName?: string;
  companyType?: string;
  siret?: string;
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  
  // États pour la création d'utilisateurs
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createUserData, setCreateUserData] = useState<CreateUserData>({
    email: '',
    firstName: '',
    lastName: '',
    role: 'user',
  });
  const [existingUserFound, setExistingUserFound] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [activeTab]);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm]);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`/api/admin/users?includeInactive=${activeTab === 'inactive'}`);
      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    if (!searchTerm) {
      setFilteredUsers(users);
      return;
    }

    const filtered = users.filter(user => 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.recruiterProfile?.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    setFilteredUsers(filtered);
  };

  const handleVerifyUser = async (userId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}/verify`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Erreur lors de la vérification:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBlockUser = async (userId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}/block`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Erreur lors du blocage:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivateUser = async (userId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}/deactivate`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchUsers();
        toast.success('Utilisateur mis en sommeil');
      }
    } catch (error) {
      console.error('Erreur lors de la désactivation:', error);
      toast.error('Erreur lors de la désactivation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivateUser = async (userId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}/reactivate`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchUsers();
        toast.success('Utilisateur réactivé');
      }
    } catch (error) {
      console.error('Erreur lors de la réactivation:', error);
      toast.error('Erreur lors de la réactivation');
    } finally {
      setActionLoading(false);
    }
  };

  const checkExistingUser = async (email: string) => {
    if (!email) return;
    
    try {
      const response = await fetch(`/api/admin/users/check-email?email=${encodeURIComponent(email)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.exists) {
          setExistingUserFound(data.user);
        } else {
          setExistingUserFound(null);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'email:', error);
    }
  };

  const handleCreateUser = async () => {
    if (!createUserData.email || !createUserData.firstName || !createUserData.lastName) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setCreateLoading(true);
    try {
      const response = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(createUserData),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(`Utilisateur créé avec succès. Mot de passe temporaire: ${data.tempPassword}`);
        setShowCreateModal(false);
        setCreateUserData({
          email: '',
          firstName: '',
          lastName: '',
          role: 'user',
        });
        setExistingUserFound(null);
        fetchUsers();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    } finally {
      setCreateLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'recruiter': return 'bg-blue-100 text-blue-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrateur';
      case 'recruiter': return 'Recruteur';
      default: return 'Candidat';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/3"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const candidates = filteredUsers.filter(u => u.role === 'user');
  const recruiters = filteredUsers.filter(u => u.role === 'recruiter');
  const activeUsers = filteredUsers.filter(u => u.isActive !== false);
  const inactiveUsers = filteredUsers.filter(u => u.isActive === false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={fetchUsers}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Créer un utilisateur
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher par nom, email ou entreprise..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filtres
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="active">Actifs ({activeUsers.length})</TabsTrigger>
          <TabsTrigger value="inactive">En sommeil ({inactiveUsers.length})</TabsTrigger>
          <TabsTrigger value="candidates">Candidats ({candidates.length})</TabsTrigger>
          <TabsTrigger value="recruiters">Recruteurs ({recruiters.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <UserTable 
            users={activeUsers}
            onViewDetails={(user) => {
              setSelectedUser(user);
              setShowDetails(true);
            }}
            onVerify={handleVerifyUser}
            onBlock={handleBlockUser}
            onDeactivate={handleDeactivateUser}
            onReactivate={handleReactivateUser}
            actionLoading={actionLoading}
            showInactiveActions={false}
          />
        </TabsContent>

        <TabsContent value="inactive">
          <UserTable 
            users={inactiveUsers}
            onViewDetails={(user) => {
              setSelectedUser(user);
              setShowDetails(true);
            }}
            onVerify={handleVerifyUser}
            onBlock={handleBlockUser}
            onDeactivate={handleDeactivateUser}
            onReactivate={handleReactivateUser}
            actionLoading={actionLoading}
            showInactiveActions={true}
          />
        </TabsContent>

        <TabsContent value="candidates">
          <UserTable 
            users={candidates}
            onViewDetails={(user) => {
              setSelectedUser(user);
              setShowDetails(true);
            }}
            onVerify={handleVerifyUser}
            onBlock={handleBlockUser}
            onDeactivate={handleDeactivateUser}
            onReactivate={handleReactivateUser}
            actionLoading={actionLoading}
            showInactiveActions={false}
          />
        </TabsContent>

        <TabsContent value="recruiters">
          <UserTable 
            users={recruiters}
            onViewDetails={(user) => {
              setSelectedUser(user);
              setShowDetails(true);
            }}
            onVerify={handleVerifyUser}
            onBlock={handleBlockUser}
            onDeactivate={handleDeactivateUser}
            onReactivate={handleReactivateUser}
            actionLoading={actionLoading}
            showInactiveActions={false}
          />
        </TabsContent>
      </Tabs>

      {/* User Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails de l'utilisateur</DialogTitle>
            <DialogDescription>
              Informations détaillées et actions disponibles
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-6">
              {/* User Basic Info */}
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {(selectedUser.firstName && selectedUser.firstName[0]) || 'U'}{(selectedUser.lastName && selectedUser.lastName[0]) || ''}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                  <Badge className={getRoleColor(selectedUser.role)}>
                    {getRoleName(selectedUser.role)}
                  </Badge>
                </div>
              </div>

              {/* Profile Details */}
              {selectedUser.candidateProfile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Profil Candidat</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span>{selectedUser.candidateProfile.phone || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{selectedUser.candidateProfile.city || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="h-4 w-4 text-gray-400" />
                      <span>
                        {selectedUser.candidateProfile.rating?.toFixed(1) || 'N/A'} 
                        ({selectedUser.candidateProfile.totalReviews} avis)
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-gray-400" />
                      <span>
                        Statut: {selectedUser.candidateProfile.isVerified ? 'Vérifié' : 'Non vérifié'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {selectedUser.recruiterProfile && (
                <Card>
                  <CardHeader>
                    <CardTitle>Profil Recruteur</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">Entreprise:</span>
                      <span>{selectedUser.recruiterProfile.companyName}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">Type:</span>
                      <span className="capitalize">{selectedUser.recruiterProfile.companyType}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{selectedUser.recruiterProfile.city || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="h-4 w-4 text-gray-400" />
                      <span>
                        {selectedUser.recruiterProfile.rating?.toFixed(1) || 'N/A'} 
                        ({selectedUser.recruiterProfile.totalReviews} avis)
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-gray-400" />
                      <span>
                        Statut: {selectedUser.recruiterProfile.isVerified ? 'Vérifié' : 'Non vérifié'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                <span>Inscrit le {new Date(selectedUser.createdAt).toLocaleDateString('fr-FR')}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Fermer
            </Button>
            {selectedUser && (
              <div className="space-x-2">
                <Button
                  variant="default"
                  onClick={() => handleVerifyUser(selectedUser.id)}
                  disabled={actionLoading}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Vérifier
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleBlockUser(selectedUser.id)}
                  disabled={actionLoading}
                >
                  <UserX className="h-4 w-4 mr-2" />
                  Bloquer
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create User Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Créer un nouvel utilisateur</DialogTitle>
            <DialogDescription>
              Créer un compte candidat ou établissement et pré-remplir son profil
            </DialogDescription>
          </DialogHeader>

          {existingUserFound && (
            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-yellow-800">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-medium">Utilisateur existant détecté</span>
                </div>
                <p className="text-yellow-700 mt-2">
                  Un utilisateur avec cet email existe déjà ({existingUserFound.firstName} {existingUserFound.lastName}).
                  {existingUserFound.isActive === false ? ' Il est actuellement en sommeil.' : ' Il est actuellement actif.'}
                </p>
                {existingUserFound.isActive === false && (
                  <Button 
                    className="mt-3" 
                    onClick={() => handleReactivateUser(existingUserFound.id)}
                    disabled={actionLoading}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Réactiver cet utilisateur
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {/* Informations de base */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <Input
                  type="email"
                  value={createUserData.email}
                  onChange={(e) => {
                    setCreateUserData({ ...createUserData, email: e.target.value });
                    if (e.target.value && e.target.value.includes('@')) {
                      checkExistingUser(e.target.value);
                    }
                  }}
                  placeholder="email@exemple.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de compte *
                </label>
                <Select 
                  value={createUserData.role} 
                  onValueChange={(value: 'user' | 'recruiter') => 
                    setCreateUserData({ ...createUserData, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Candidat</SelectItem>
                    <SelectItem value="recruiter">Établissement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom *
                </label>
                <Input
                  value={createUserData.firstName}
                  onChange={(e) => setCreateUserData({ ...createUserData, firstName: e.target.value })}
                  placeholder="Prénom"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <Input
                  value={createUserData.lastName}
                  onChange={(e) => setCreateUserData({ ...createUserData, lastName: e.target.value })}
                  placeholder="Nom"
                />
              </div>
            </div>

            {/* Champs spécifiques aux candidats */}
            {createUserData.role === 'user' && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Informations candidat</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone
                    </label>
                    <Input
                      value={createUserData.phone || ''}
                      onChange={(e) => setCreateUserData({ ...createUserData, phone: e.target.value })}
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ville
                    </label>
                    <Input
                      value={createUserData.city || ''}
                      onChange={(e) => setCreateUserData({ ...createUserData, city: e.target.value })}
                      placeholder="Paris, Lyon, Marseille..."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Champs spécifiques aux établissements */}
            {createUserData.role === 'recruiter' && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Informations établissement</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom de l'établissement *
                    </label>
                    <Input
                      value={createUserData.companyName || ''}
                      onChange={(e) => setCreateUserData({ ...createUserData, companyName: e.target.value })}
                      placeholder="Restaurant Le Gourmet"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Type d'établissement
                      </label>
                      <Select 
                        value={createUserData.companyType || ''} 
                        onValueChange={(value) => setCreateUserData({ ...createUserData, companyType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="restaurant">Restaurant</SelectItem>
                          <SelectItem value="hotel">Hôtel</SelectItem>
                          <SelectItem value="brasserie">Brasserie</SelectItem>
                          <SelectItem value="bistrot">Bistrot</SelectItem>
                          <SelectItem value="pizzeria">Pizzeria</SelectItem>
                          <SelectItem value="bar">Bar</SelectItem>
                          <SelectItem value="cafe">Café</SelectItem>
                          <SelectItem value="traiteur">Traiteur</SelectItem>
                          <SelectItem value="autre">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ville
                      </label>
                      <Input
                        value={createUserData.city || ''}
                        onChange={(e) => setCreateUserData({ ...createUserData, city: e.target.value })}
                        placeholder="Paris, Lyon, Marseille..."
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      SIRET (optionnel)
                    </label>
                    <Input
                      value={createUserData.siret || ''}
                      onChange={(e) => setCreateUserData({ ...createUserData, siret: e.target.value })}
                      placeholder="12345678901234"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowCreateModal(false);
              setCreateUserData({
                email: '',
                firstName: '',
                lastName: '',
                role: 'user',
              });
              setExistingUserFound(null);
            }}>
              Annuler
            </Button>
            <Button 
              onClick={handleCreateUser} 
              disabled={createLoading || !createUserData.email || !createUserData.firstName || !createUserData.lastName || !!existingUserFound}
            >
              {createLoading ? 'Création...' : 'Créer l\'utilisateur'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function UserTable({ 
  users, 
  onViewDetails, 
  onVerify, 
  onBlock, 
  onDeactivate,
  onReactivate,
  actionLoading,
  showInactiveActions = false 
}: {
  users: User[];
  onViewDetails: (user: User) => void;
  onVerify: (userId: string) => void;
  onBlock: (userId: string) => void;
  onDeactivate?: (userId: string) => void;
  onReactivate?: (userId: string) => void;
  actionLoading: boolean;
  showInactiveActions?: boolean;
}) {
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'recruiter': return 'bg-blue-100 text-blue-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'recruiter': return 'Recruteur';
      default: return 'Candidat';
    }
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Utilisateur</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Note</TableHead>
            <TableHead>Inscription</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {(user.firstName && user.firstName[0]) || 'U'}{(user.lastName && user.lastName[0]) || ''}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                    {user.recruiterProfile && (
                      <div className="text-sm text-gray-500">
                        {user.recruiterProfile.companyName}
                      </div>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getRoleColor(user.role)}>
                  {getRoleName(user.role)}
                </Badge>
              </TableCell>
              <TableCell>
                {user.candidateProfile && (
                  <Badge variant={user.candidateProfile.isVerified ? 'default' : 'secondary'}>
                    {user.candidateProfile.isVerified ? 'Vérifié' : 'Non vérifié'}
                  </Badge>
                )}
                {user.recruiterProfile && (
                  <Badge variant={user.recruiterProfile.isVerified ? 'default' : 'secondary'}>
                    {user.recruiterProfile.isVerified ? 'Vérifié' : 'Non vérifié'}
                  </Badge>
                )}
                {!user.candidateProfile && !user.recruiterProfile && (
                  <Badge variant="outline">-</Badge>
                )}
              </TableCell>
              <TableCell>
                {user.candidateProfile && user.candidateProfile.rating && (
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{user.candidateProfile.rating.toFixed(1)}</span>
                    <span className="text-sm text-gray-500">
                      ({user.candidateProfile.totalReviews})
                    </span>
                  </div>
                )}
                {user.recruiterProfile && user.recruiterProfile.rating && (
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{user.recruiterProfile.rating.toFixed(1)}</span>
                    <span className="text-sm text-gray-500">
                      ({user.recruiterProfile.totalReviews})
                    </span>
                  </div>
                )}
                {(!user.candidateProfile?.rating && !user.recruiterProfile?.rating) && (
                  <span className="text-gray-500">-</span>
                )}
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => onViewDetails(user)}>
                      <Eye className="mr-2 h-4 w-4" />
                      Voir les détails
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    
                    {!showInactiveActions ? (
                      <>
                        <DropdownMenuItem 
                          onClick={() => onVerify(user.id)}
                          disabled={actionLoading}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Vérifier
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDeactivate?.(user.id)}
                          disabled={actionLoading}
                          className="text-orange-600"
                        >
                          <UserX className="mr-2 h-4 w-4" />
                          Mettre en sommeil
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onBlock(user.id)}
                          disabled={actionLoading}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Bloquer
                        </DropdownMenuItem>
                      </>
                    ) : (
                      <>
                        <DropdownMenuItem 
                          onClick={() => onReactivate?.(user.id)}
                          disabled={actionLoading}
                          className="text-green-600"
                        >
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Réactiver
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onBlock(user.id)}
                          disabled={actionLoading}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Supprimer définitivement
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
