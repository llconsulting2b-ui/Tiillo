
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  XCircle,
  CreditCard,
  TrendingUp,
  Users,
  DollarSign,
  Calendar
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Subscription {
  id: string;
  type: string;
  userType: string;
  price: number;
  currency: string;
  interval: string;
  status: string;
  startDate: string;
  endDate?: string;
  stripeId?: string;
  features: any;
  createdAt: string;
  updatedAt: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  };
}

interface SubscriptionStats {
  totalSubscriptions: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  revenueGrowth: number;
  subscriptionsByType: Array<{
    type: string;
    count: number;
    revenue: number;
  }>;
  monthlyRevenueTrend: Array<{
    month: string;
    revenue: number;
    subscriptions: number;
  }>;
}

export default function SubscriptionsManagement() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>([]);
  const [stats, setStats] = useState<SubscriptionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
    fetchStats();
  }, []);

  useEffect(() => {
    filterSubscriptions();
  }, [subscriptions, searchTerm]);

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions');
      const data = await response.json();
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur lors de la récupération des abonnements:', error);
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
    }
  };

  const filterSubscriptions = () => {
    if (!searchTerm) {
      setFilteredSubscriptions(subscriptions);
      return;
    }

    const filtered = subscriptions.filter(sub => 
      sub.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setFilteredSubscriptions(filtered);
  };

  const handleCancelSubscription = async (subscriptionId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/admin/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchSubscriptions();
        fetchStats();
      }
    } catch (error) {
      console.error('Erreur lors de l\'annulation:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'cancelled': return 'Annulé';
      case 'expired': return 'Expiré';
      default: return status;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'free': return 'bg-gray-100 text-gray-800';
      case 'basic': return 'bg-blue-100 text-blue-800';
      case 'premium': return 'bg-purple-100 text-purple-800';
      default: return 'bg-orange-100 text-orange-800';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Abonnements</h1>
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/3"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const activeSubscriptions = filteredSubscriptions.filter(s => s.status === 'active');
  const cancelledSubscriptions = filteredSubscriptions.filter(s => s.status === 'cancelled');
  const expiredSubscriptions = filteredSubscriptions.filter(s => s.status === 'expired');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Abonnements</h1>
        <Button onClick={() => { fetchSubscriptions(); fetchStats(); }}>
          Actualiser
        </Button>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{stats.totalSubscriptions}</p>
                </div>
                <CreditCard className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Actifs</p>
                  <p className="text-2xl font-bold text-green-600">{stats.activeSubscriptions}</p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Revenus mensuel</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {stats.monthlyRevenue.toLocaleString('fr-FR', {
                      style: 'currency',
                      currency: 'EUR'
                    })}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Croissance</p>
                  <p className={`text-2xl font-bold ${stats.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.revenueGrowth > 0 ? '+' : ''}{stats.revenueGrowth.toFixed(1)}%
                  </p>
                </div>
                <TrendingUp className={`h-8 w-8 ${stats.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Revenue Charts */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Évolution des revenus</CardTitle>
              <CardDescription>Revenus mensuels des 12 derniers mois</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.monthlyRevenueTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => [`${value}€`, 'Revenus']} />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#ea580c" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Répartition par type</CardTitle>
              <CardDescription>Nombre d'abonnements par type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.subscriptionsByType}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#ea580c" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher par nom, email ou type d'abonnement..."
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

      {/* Subscriptions Tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">Tous ({filteredSubscriptions.length})</TabsTrigger>
          <TabsTrigger value="active">Actifs ({activeSubscriptions.length})</TabsTrigger>
          <TabsTrigger value="cancelled">Annulés ({cancelledSubscriptions.length})</TabsTrigger>
          <TabsTrigger value="expired">Expirés ({expiredSubscriptions.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <SubscriptionTable 
            subscriptions={filteredSubscriptions}
            onViewDetails={(sub) => {
              setSelectedSubscription(sub);
              setShowDetails(true);
            }}
            onCancel={handleCancelSubscription}
            actionLoading={actionLoading}
          />
        </TabsContent>

        <TabsContent value="active">
          <SubscriptionTable 
            subscriptions={activeSubscriptions}
            onViewDetails={(sub) => {
              setSelectedSubscription(sub);
              setShowDetails(true);
            }}
            onCancel={handleCancelSubscription}
            actionLoading={actionLoading}
          />
        </TabsContent>

        <TabsContent value="cancelled">
          <SubscriptionTable 
            subscriptions={cancelledSubscriptions}
            onViewDetails={(sub) => {
              setSelectedSubscription(sub);
              setShowDetails(true);
            }}
            onCancel={handleCancelSubscription}
            actionLoading={actionLoading}
          />
        </TabsContent>

        <TabsContent value="expired">
          <SubscriptionTable 
            subscriptions={expiredSubscriptions}
            onViewDetails={(sub) => {
              setSelectedSubscription(sub);
              setShowDetails(true);
            }}
            onCancel={handleCancelSubscription}
            actionLoading={actionLoading}
          />
        </TabsContent>
      </Tabs>

      {/* Subscription Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails de l'abonnement</DialogTitle>
            <DialogDescription>
              Informations détaillées et actions disponibles
            </DialogDescription>
          </DialogHeader>

          {selectedSubscription && (
            <div className="space-y-6">
              {/* Subscription Header */}
              <div className="border-b pb-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-semibold capitalize">
                    Abonnement {selectedSubscription.type}
                  </h3>
                  <Badge className={getStatusColor(selectedSubscription.status)}>
                    {getStatusName(selectedSubscription.status)}
                  </Badge>
                </div>
                
                <p className="text-gray-600">
                  {selectedSubscription.user.firstName} {selectedSubscription.user.lastName}
                </p>
                <p className="text-sm text-gray-500">{selectedSubscription.user.email}</p>
              </div>

              {/* Subscription Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Informations de facturation</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <span className="font-medium">Type:</span>
                      <Badge className={`ml-2 ${getTypeColor(selectedSubscription.type)}`}>
                        {selectedSubscription.type}
                      </Badge>
                    </div>
                    <div>
                      <span className="font-medium">Prix:</span>
                      <span className="ml-2">
                        {selectedSubscription.price.toLocaleString('fr-FR', {
                          style: 'currency',
                          currency: selectedSubscription.currency
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Périodicité:</span>
                      <span className="ml-2 capitalize">{selectedSubscription.interval}</span>
                    </div>
                    <div>
                      <span className="font-medium">Type d'utilisateur:</span>
                      <span className="ml-2 capitalize">{selectedSubscription.userType}</span>
                    </div>
                    {selectedSubscription.stripeId && (
                      <div>
                        <span className="font-medium">ID Stripe:</span>
                        <span className="ml-2 text-sm font-mono">{selectedSubscription.stripeId}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Dates importantes</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <span className="font-medium">Début:</span>
                      <span className="ml-2">
                        {new Date(selectedSubscription.startDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    {selectedSubscription.endDate && (
                      <div>
                        <span className="font-medium">Fin:</span>
                        <span className="ml-2">
                          {new Date(selectedSubscription.endDate).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="font-medium">Créé le:</span>
                      <span className="ml-2">
                        {new Date(selectedSubscription.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Modifié le:</span>
                      <span className="ml-2">
                        {new Date(selectedSubscription.updatedAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Features */}
              <Card>
                <CardHeader>
                  <CardTitle>Fonctionnalités incluses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(selectedSubscription.features).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                        <span className="font-medium">
                          {typeof value === 'boolean' 
                            ? (value ? 'Oui' : 'Non')
                            : String(value)
                          }
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Fermer
            </Button>
            {selectedSubscription && selectedSubscription.status === 'active' && (
              <Button
                variant="destructive"
                onClick={() => handleCancelSubscription(selectedSubscription.id)}
                disabled={actionLoading}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Annuler l'abonnement
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubscriptionTable({ 
  subscriptions, 
  onViewDetails, 
  onCancel, 
  actionLoading 
}: {
  subscriptions: Subscription[];
  onViewDetails: (subscription: Subscription) => void;
  onCancel: (subscriptionId: string) => void;
  actionLoading: boolean;
}) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case 'active': return 'Actif';
      case 'cancelled': return 'Annulé';
      case 'expired': return 'Expiré';
      default: return status;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'free': return 'bg-gray-100 text-gray-800';
      case 'basic': return 'bg-blue-100 text-blue-800';
      case 'premium': return 'bg-purple-100 text-purple-800';
      default: return 'bg-orange-100 text-orange-800';
    }
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Utilisateur</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Prix</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Début</TableHead>
            <TableHead>Fin</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subscriptions.map((subscription) => (
            <TableRow key={subscription.id}>
              <TableCell>
                <div>
                  <div className="font-medium">
                    {subscription.user.firstName} {subscription.user.lastName}
                  </div>
                  <div className="text-sm text-gray-500">{subscription.user.email}</div>
                  <div className="text-xs text-gray-400 capitalize">{subscription.userType}</div>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getTypeColor(subscription.type)}>
                  {subscription.type}
                </Badge>
              </TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">
                    {subscription.price.toLocaleString('fr-FR', {
                      style: 'currency',
                      currency: subscription.currency
                    })}
                  </div>
                  <div className="text-sm text-gray-500 capitalize">
                    /{subscription.interval}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(subscription.status)}>
                  {getStatusName(subscription.status)}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {new Date(subscription.startDate).toLocaleDateString('fr-FR')}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {subscription.endDate 
                    ? new Date(subscription.endDate).toLocaleDateString('fr-FR')
                    : '-'
                  }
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
                    <DropdownMenuItem onClick={() => onViewDetails(subscription)}>
                      <Eye className="mr-2 h-4 w-4" />
                      Voir les détails
                    </DropdownMenuItem>
                    {subscription.status === 'active' && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => onCancel(subscription.id)}
                          disabled={actionLoading}
                          className="text-red-600"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Annuler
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
