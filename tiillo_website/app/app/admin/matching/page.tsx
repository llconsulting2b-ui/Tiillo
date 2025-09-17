'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  GitMerge, 
  Users, 
  Briefcase, 
  TrendingUp,
  Eye,
  CheckCircle,
  XCircle,
  Star,
  Target
} from 'lucide-react';

const mockMatches = [
  {
    id: '1',
    score: 95,
    status: 'pending',
    createdAt: '2024-01-15T10:30:00Z',
    candidate: {
      firstName: 'Marie',
      lastName: 'Martin',
      email: 'marie.martin@email.com'
    },
    job: {
      title: 'Chef de Cuisine',
      establishment: {
        name: 'Restaurant Le Gourmet'
      }
    }
  },
  {
    id: '2',
    score: 88,
    status: 'approved',
    createdAt: '2024-01-14T15:20:00Z',
    candidate: {
      firstName: 'Pierre',
      lastName: 'Dubois',
      email: 'pierre.dubois@email.com'
    },
    job: {
      title: 'Serveur',
      establishment: {
        name: 'Café de la Paix'
      }
    }
  },
  {
    id: '3',
    score: 76,
    status: 'pending',
    createdAt: '2024-01-13T09:15:00Z',
    candidate: {
      firstName: 'Sophie',
      lastName: 'Leroy',
      email: 'sophie.leroy@email.com'
    },
    job: {
      title: 'Réceptionniste',
      establishment: {
        name: 'Hôtel Belle Vue'
      }
    }
  }
];

export default function MatchingPage() {
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState(mockMatches);

  useEffect(() => {
    // Simulation du chargement
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const handleAction = (matchId: string, action: 'approve' | 'reject') => {
    setMatches(matches.map(match => 
      match.id === matchId 
        ? { ...match, status: action === 'approve' ? 'approved' : 'rejected' }
        : match
    ));
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-orange-600';
    return 'text-red-600';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary">En attente</Badge>;
      case 'approved': return <Badge className="bg-green-500 text-white">Approuvé</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejeté</Badge>;
      default: return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const pendingMatches = matches.filter(m => m.status === 'pending');
  const approvedMatches = matches.filter(m => m.status === 'approved');
  const highScoreMatches = matches.filter(m => m.score >= 80);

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
        <h1 className="text-3xl font-bold text-gray-900">Gestion du Matching</h1>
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
                <p className="text-sm font-medium text-gray-600">Total Matches</p>
                <p className="text-2xl font-bold">{matches.length}</p>
              </div>
              <GitMerge className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Matches Réussis</p>
                <p className="text-2xl font-bold text-green-600">{approvedMatches.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Score Moyen</p>
                <p className="text-2xl font-bold text-purple-600">
                  {(matches.reduce((sum, m) => sum + m.score, 0) / matches.length).toFixed(1)}%
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-orange-600">{pendingMatches.length}</p>
              </div>
              <Star className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* High Score Matches Alert */}
      {highScoreMatches.filter(m => m.status === 'pending').length > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center">
              <Star className="h-5 w-5 mr-2" />
              Matches haute qualité à valider
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {highScoreMatches.filter(m => m.status === 'pending').slice(0, 3).map((match) => (
                <div key={match.id} className="flex items-center justify-between p-2 bg-white rounded border-green-200 border">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl font-bold text-green-600">{match.score}%</div>
                    <div>
                      <p className="font-medium">{match.candidate.firstName} {match.candidate.lastName}</p>
                      <p className="text-sm text-gray-600">{match.job.title} - {match.job.establishment.name}</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleAction(match.id, 'approve')}
                  >
                    Approuver
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Matches Table */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">En attente ({pendingMatches.length})</TabsTrigger>
          <TabsTrigger value="approved">Approuvés ({approvedMatches.length})</TabsTrigger>
          <TabsTrigger value="all">Tous</TabsTrigger>
        </TabsList>
        
        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Matches en attente de validation</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Score</TableHead>
                    <TableHead>Candidat</TableHead>
                    <TableHead>Poste</TableHead>
                    <TableHead>Établissement</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingMatches.map((match) => (
                    <TableRow key={match.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className={`text-xl font-bold ${getScoreColor(match.score)}`}>
                            {match.score}%
                          </div>
                          <Progress value={match.score} className="w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{match.candidate.firstName} {match.candidate.lastName}</p>
                          <p className="text-sm text-gray-600">{match.candidate.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{match.job.title}</TableCell>
                      <TableCell className="text-sm text-gray-600">{match.job.establishment.name}</TableCell>
                      <TableCell>{getStatusBadge(match.status)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => alert(`Détails du match: ${match.candidate.firstName} ${match.candidate.lastName} - ${match.job.title}`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleAction(match.id, 'approve')}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleAction(match.id, 'reject')}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Matches approuvés</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Score</TableHead>
                    <TableHead>Candidat</TableHead>
                    <TableHead>Poste</TableHead>
                    <TableHead>Établissement</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {approvedMatches.map((match) => (
                    <TableRow key={match.id}>
                      <TableCell>
                        <div className={`text-xl font-bold ${getScoreColor(match.score)}`}>
                          {match.score}%
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{match.candidate.firstName} {match.candidate.lastName}</p>
                          <p className="text-sm text-gray-600">{match.candidate.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{match.job.title}</TableCell>
                      <TableCell className="text-sm text-gray-600">{match.job.establishment.name}</TableCell>
                      <TableCell>{getStatusBadge(match.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tous les matches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <GitMerge className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">Historique complet disponible prochainement</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}