
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import SiretValidationPopup from '@/components/ui/siret-validation-popup';
import JobOffersManagement from '@/components/ui/job-offers-management';
import AdvancedAccommodationManagement from '@/components/ui/advanced-accommodation-management';
import MediaLibrary from '@/components/ui/media-library';
import JobKitManager from '@/components/ui/job-kit-manager';
import ProfileBrandingManager from '@/components/ui/profile-branding-manager';
import ApplicationDetailModal from '@/components/ui/application-detail-modal';
import { 
  Building, 
  Users, 
  Briefcase, 
  MessageCircle, 
  Settings, 
  MapPin,
  Calendar,
  Star,
  Plus,
  Bell,
  LogOut,
  Edit,
  Eye,
  Check,
  X,
  TrendingUp,
  AlertCircle,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Home,
  Shield,
  Palette,
  FolderOpen,
  Bed,
  Wrench,
  ClipboardList,
  BarChart3,
  ShoppingCart,
  Filter,
  Search,
  Send,
  ThumbsUp,
  ThumbsDown,
  MoreHorizontal,
  Download,
  Archive,
  Mail
} from 'lucide-react';

interface EstablishmentDashboardProps {
  userSession: {
    id: string;
    name: string;
    email: string;
    type: string;
    companyName: string;
    isVerified: boolean;
  };
}

// Composant pour la section Candidatures & Messagerie
function CandidaturesMessagerieTab({ userSession }: EstablishmentDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState('candidatures');
  const [applications, setApplications] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [applicationForModal, setApplicationForModal] = useState<any | null>(null);

  useEffect(() => {
    loadApplicationsAndConversations();
  }, []);

  const loadApplicationsAndConversations = async (options: { preserveSelection?: boolean } = {}) => {
    setIsLoading(true);
    try {
      const currentConversationId = options.preserveSelection ? selectedConversation?.id : null;
      // Charger les candidatures
      const applicationsResponse = await fetch(`/api/job-applications?recruiterId=${userSession.id}&include=candidate,jobOffer`);
      if (applicationsResponse.ok) {
        const data = await applicationsResponse.json();
        setApplications(data.applications || []);
      }

      // Charger les conversations
      const conversationsResponse = await fetch(`/api/conversations?recruiterId=${userSession.id}&include=candidate,messages,jobOffer`);
      if (conversationsResponse.ok) {
        const data = await conversationsResponse.json();
        setConversations(data.conversations || []);
        if (currentConversationId) {
          const refreshed = (data.conversations || []).find((conv: any) => conv.id === currentConversationId);
          if (refreshed) {
            setSelectedConversation(refreshed);
          }
        }
      }
    } catch (error) {
      console.error('Erreur chargement:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplicationAction = async (
    applicationId: string,
    action: string,
    options: { feedback?: string; interviewDate?: string; interviewLocation?: string; interviewNotes?: string } = {}
  ) => {
    try {
      const response = await fetch(`/api/job-applications/${applicationId}/response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: action, // 'accepted', 'rejected', 'interview'
          feedback: options.feedback,
          recruiterId: userSession.id,
          interviewDate: options.interviewDate,
          interviewLocation: options.interviewLocation,
          interviewNotes: options.interviewNotes,
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        loadApplicationsAndConversations({ preserveSelection: true });
        
        // Si accepté, proposer de créer un contrat
        if (action === 'accepted') {
          const createContract = confirm('Voulez-vous créer un contrat pour ce candidat ?');
          if (createContract) {
            await createContractFromApplication(applicationId);
          }
        }
      } else {
        toast.error(data.error || 'Erreur lors de l\'action');
      }
    } catch (error) {
      console.error('Erreur action candidature:', error);
      toast.error('Erreur lors de l\'action');
    }
  };

  const createContractFromApplication = async (applicationId: string) => {
    try {
      const response = await fetch('/api/contracts/accepted-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          recruiterId: userSession.id
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Contrat créé avec succès !');
        // Optionnel : rediriger vers la gestion des contrats
      } else {
        toast.error(data.error || 'Erreur lors de la création du contrat');
      }
    } catch (error) {
      console.error('Erreur création contrat:', error);
      toast.error('Erreur lors de la création du contrat');
    }
  };

  const loadMessages = async (conversationId: string) => {
    setIsLoadingMessages(true);
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages?markReadBy=${userSession.id}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        setConversations((prev) =>
          prev.map((conversation) =>
            conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation
          )
        );
      }
    } catch (error) {
      console.error('Erreur chargement messages:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const ensureConversationForApplication = async (application: any) => {
    if (!application?.candidate?.id) {
      toast.error("Impossible d'ouvrir la messagerie : informations candidat manquantes");
      return null;
    }

    const existing = conversations.find(
      (conversation) =>
        conversation.candidateId === application.candidate.id &&
        conversation.jobOfferId === application.jobOffer?.id
    );

    if (existing) {
      return existing;
    }

    try {
      setIsCreatingConversation(true);
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: application.candidate.id,
          recruiterId: userSession.id,
          jobOfferId: application.jobOffer?.id,
          subject: `Candidature - ${application.jobOffer?.title || 'Poste'}`,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.conversation) {
        throw new Error(data?.message || "Impossible de créer la conversation");
      }

      setConversations((prev) => [data.conversation, ...prev]);
      return data.conversation;
    } catch (error) {
      console.error('Erreur création conversation:', error);
      toast.error("Création de la conversation impossible");
      return null;
    } finally {
      setIsCreatingConversation(false);
    }
  };

  const openConversationFromApplication = async (application: any) => {
    const conversation = await ensureConversationForApplication(application);
    if (!conversation) return;

    setSelectedConversation(conversation);
    setActiveSubTab('messagerie');
    loadMessages(conversation.id);
  };

  const openConversation = async (conversation: any) => {
    setSelectedConversation(conversation);
    setActiveSubTab('messagerie');
    await loadMessages(conversation.id);
  };

  const openApplicationModal = (application: any) => {
    setApplicationForModal(application);
    setIsApplicationModalOpen(true);
  };

  const closeApplicationModal = () => {
    setIsApplicationModalOpen(false);
    setApplicationForModal(null);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const response = await fetch(`/api/conversations/${selectedConversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage,
          senderId: userSession.id
        })
      });

      const data = await response.json();
      if (data.success) {
        setNewMessage('');
        setMessages((prev) => [...prev, data.message]);
        setConversations((prev) =>
          prev.map((conversation) =>
            conversation.id === selectedConversation.id
              ? { ...conversation, lastMessageAt: data.message.createdAt, unreadCount: 0 }
              : conversation
          )
        );
        loadMessages(selectedConversation.id);
        loadApplicationsAndConversations({ preserveSelection: true });
      } else {
        toast.error('Erreur lors de l\'envoi du message');
      }
    } catch (error) {
      console.error('Erreur envoi message:', error);
      toast.error('Erreur lors de l\'envoi du message');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-orange-500">En attente</Badge>;
      case 'accepted':
        return <Badge className="bg-green-500">Acceptée</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Refusée</Badge>;
      case 'interview':
        return <Badge className="bg-blue-500">Entretien</Badge>;
      default:
        return <Badge variant="outline">Inconnue</Badge>;
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    const matchesSearch = searchQuery === '' || 
      app.candidate?.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.candidate?.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.jobOffer?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p>Chargement des candidatures et messages...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Candidatures & Messagerie</span>
          </CardTitle>
          <CardDescription>
            Gérez les candidatures reçues et communiquez avec les candidats
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeSubTab} onValueChange={setActiveSubTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="candidatures" className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Candidatures ({applications.length})</span>
              </TabsTrigger>
              <TabsTrigger value="messagerie" className="flex items-center space-x-2">
                <MessageCircle className="w-4 h-4" />
                <span>Messagerie ({conversations.length})</span>
              </TabsTrigger>
            </TabsList>

            {/* Onglet Candidatures */}
            <TabsContent value="candidatures" className="mt-6">
              <div className="space-y-4">
                {/* Filtres et recherche */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Rechercher par nom ou poste..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                    <option value="interview">Entretien</option>
                    <option value="accepted">Acceptées</option>
                    <option value="rejected">Refusées</option>
                  </select>
                </div>

                {/* Liste des candidatures */}
                <div className="space-y-3">
                  {filteredApplications.map((application) => (
                    <Card key={application.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center space-x-3">
                              <Avatar>
                                <AvatarFallback>
                                  {application.candidate?.firstName?.charAt(0) || 'C'}
                                  {application.candidate?.lastName?.charAt(0) || ''}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-semibold">
                                  {application.candidate?.firstName} {application.candidate?.lastName}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  Candidature pour : <span className="font-medium">{application.jobOffer?.title}</span>
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(application.appliedAt).toLocaleDateString('fr-FR')} à {new Date(application.appliedAt).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}
                                </p>
                              </div>
                            </div>

                            {application.message && (
                              <div className="bg-gray-50 p-3 rounded-md">
                                <p className="text-sm italic">"{application.message}"</p>
                              </div>
                            )}

                            <div className="flex items-center space-x-4 text-sm">
                              <span className="text-gray-600">
                                📧 {application.candidate?.email}
                              </span>
                              {application.candidate?.phone && (
                                <span className="text-gray-600">
                                  📞 {application.candidate?.phone}
                                </span>
                              )}
                              <span className="text-gray-600">
                                ⭐ {application.candidate?.rating || 0}/5 ({application.candidate?.totalReviews || 0} avis)
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end space-y-2">
                            {getStatusBadge(application.status)}
                            
                            {application.status === 'pending' && (
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  onClick={() => openApplicationModal(application)}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Calendar className="w-4 h-4 mr-1" />
                                  Programmer entretien
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleApplicationAction(application.id, 'accepted')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <ThumbsUp className="w-4 h-4 mr-1" />
                                  Accepter
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    const feedback = prompt('Raison du refus (optionnel):');
                                    handleApplicationAction(application.id, 'rejected', { feedback: feedback || undefined });
                                  }}
                                >
                                  <ThumbsDown className="w-4 h-4 mr-1" />
                                  Refuser
                                </Button>
                              </div>
                            )}

                            {application.status === 'interview' && (
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openApplicationModal(application)}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  Détails entretien
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleApplicationAction(application.id, 'accepted')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <ThumbsUp className="w-4 h-4 mr-1" />
                                  Accepter
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    const feedback = prompt('Raison du refus (optionnel):');
                                    handleApplicationAction(application.id, 'rejected', { feedback: feedback || undefined });
                                  }}
                                >
                                  <ThumbsDown className="w-4 h-4 mr-1" />
                                  Refuser
                                </Button>
                              </div>
                            )}

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openConversationFromApplication(application)}
                              disabled={isCreatingConversation}
                            >
                              <MessageCircle className="w-4 h-4 mr-1" />
                              Message
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {filteredApplications.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Aucune candidature ne correspond à vos critères</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Onglet Messagerie */}
            <TabsContent value="messagerie" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-96">
                {/* Liste des conversations */}
                <div className="lg:col-span-1 border rounded-lg overflow-hidden">
                  <div className="p-4 bg-gray-50 border-b">
                    <h4 className="font-medium">Conversations actives</h4>
                  </div>
                  <div className="overflow-y-auto h-full">
                    {conversations.map((conversation) => (
                      <div
                        key={conversation.id}
                        className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                          selectedConversation?.id === conversation.id ? 'bg-green-50 border-green-200' : ''
                        }`}
                        onClick={() => openConversation(conversation)}
                      >
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>
                              {conversation.candidate?.firstName?.charAt(0) || 'C'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-sm truncate">
                              {conversation.candidate?.firstName} {conversation.candidate?.lastName}
                            </h5>
                            <p className="text-xs text-gray-600 truncate">
                              {conversation.jobOffer?.title || conversation.subject || 'Conversation générale'}
                            </p>
                            {conversation.messages?.[0] && (
                              <p className="text-xs text-gray-500 truncate">
                                {conversation.messages[0].sender?.firstName
                                  ? `${conversation.messages[0].sender.firstName}: `
                                  : ''}
                                {conversation.messages[0].content}
                              </p>
                            )}
                            <p className="text-xs text-gray-400">
                              {new Date(conversation.lastMessageAt || conversation.updatedAt).toLocaleDateString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          {conversation.unreadCount > 0 && (
                            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}

                    {conversations.length === 0 && (
                      <div className="p-8 text-center text-gray-500">
                        <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Aucune conversation</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Zone de messages */}
                <div className="lg:col-span-2 border rounded-lg flex flex-col">
                  {selectedConversation ? (
                    <>
                      {/* En-tête conversation */}
                      <div className="p-4 border-b bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarFallback>
                                {selectedConversation.candidate?.firstName?.charAt(0) || 'C'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-medium">
                                {selectedConversation.candidate?.firstName} {selectedConversation.candidate?.lastName}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {selectedConversation.jobOffer?.title || 'Conversation générale'}
                              </p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Messages */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {isLoadingMessages && (
                          <div className="text-center text-sm text-gray-500">Chargement des messages...</div>
                        )}
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.senderId === userSession.id ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.senderId === userSession.id
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-100 text-gray-900'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-line break-words">{message.content}</p>
                              <p className={`text-xs mt-1 ${
                                message.senderId === userSession.id ? 'text-green-100' : 'text-gray-500'
                              }`}>
                                {new Date(message.createdAt).toLocaleTimeString('fr-FR', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                        ))}

                        {messages.length === 0 && (
                          <div className="text-center py-8 text-gray-500">
                            <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>Aucun message dans cette conversation</p>
                          </div>
                        )}
                      </div>

                      {/* Zone saisie message */}
                      <div className="p-4 border-t">
                        <div className="flex space-x-3">
                          <input
                            type="text"
                            placeholder="Tapez votre message..."
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                sendMessage();
                              }
                            }}
                          />
                          <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                      <div className="text-center">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Sélectionnez une conversation pour commencer</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <ApplicationDetailModal
            isOpen={isApplicationModalOpen}
            onClose={closeApplicationModal}
            application={applicationForModal}
            onStatusUpdate={() => loadApplicationsAndConversations({ preserveSelection: true })}
            userSession={userSession}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function EstablishmentDashboardNew({ userSession }: EstablishmentDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('accueil');
  const [completenessData, setCompletenessData] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Chargement parallèle de toutes les données
      const [
        completenessResponse,
        notificationsResponse,
        analyticsResponse
      ] = await Promise.all([
        fetch(`/api/etablissement/completeness?recruiterId=${userSession.id}&entityType=profile`),
        fetch(`/api/etablissement/notifications?userId=${userSession.id}&unreadOnly=true&limit=5`),
        fetch(`/api/etablissement/analytics?recruiterId=${userSession.id}&period=monthly`)
      ]);

      if (completenessResponse.ok) {
        const completenessData = await completenessResponse.json();
        setCompletenessData(completenessData.scores?.[0] || null);
      }

      if (notificationsResponse.ok) {
        const notifData = await notificationsResponse.json();
        setNotifications(notifData.notifications || []);
      }

      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json();
        setAnalytics(analyticsData);
      }

    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };



  const calculateGlobalCompleteness = () => {
    if (!completenessData) return 0;
    return completenessData.overallScore || 0;
  };

  const getToDoList = () => {
    const todos: Array<{
      id: string;
      title: string;
      description: string;
      priority: string;
      action: () => void;
    }> = [];

    if (completenessData && completenessData.missingElements) {
      completenessData.missingElements.slice(0, 5).forEach((element: string, index: number) => {
        todos.push({
          id: `missing-${index}`,
          title: 'Compléter profil',
          description: element,
          priority: 'medium',
          action: () => setActiveTab('profil')
        });
      });
    }

    return todos;
  };



  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Popup de validation SIRET */}
      <SiretValidationPopup 
        userSession={userSession} 
        onValidationComplete={loadDashboardData}
      />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="relative w-20 h-6">
                <Image
                  src="/logo-tiillo.png"
                  alt="Tiillo"
                  fill
                  style={{ objectFit: 'contain' }}
                  className="cursor-pointer"
                />
              </div>
              <span className="text-sm text-gray-500">Espace Établissement</span>
            </div>
            
            {/* Score de complétude */}
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-sm text-gray-500">Complétude</div>
                <div className="text-lg font-semibold text-green-600">
                  {calculateGlobalCompleteness()}%
                </div>
                <Progress value={calculateGlobalCompleteness()} className="w-16 h-2" />
              </div>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setActiveTab('raccourcis')}
                className="relative"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </Button>
              
              <div className="flex items-center space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    {userSession?.companyName?.charAt(0) || 'E'}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <div className="text-sm font-medium">{userSession?.companyName}</div>
                  <div className="text-xs text-gray-500">{userSession?.name}</div>
                </div>
              </div>
              
              <Button variant="ghost" size="sm" onClick={() => {
                localStorage.removeItem('userSession');
                router.push('/');
              }}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Barre latérale de navigation */}
          <aside className="w-64 bg-white rounded-lg shadow-sm p-4 h-fit sticky top-24">
            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab('accueil')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'accueil' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Accueil</span>
              </button>

              <button
                onClick={() => setActiveTab('siret')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'siret' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="flex-1">Fiche légale & SIRET</span>
                <Badge variant="outline" className="text-xs">Admin</Badge>
              </button>

              <button
                onClick={() => setActiveTab('profil')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'profil' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Palette className="w-4 h-4" />
                <span>Profil & Branding</span>
              </button>

              <button
                onClick={() => setActiveTab('mediatheque')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'mediatheque' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                <span>Médiathèque</span>
              </button>

              <button
                onClick={() => setActiveTab('hebergements')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'hebergements' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Bed className="w-4 h-4" />
                <span>Hébergements</span>
              </button>

              <button
                onClick={() => setActiveTab('kits')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'kits' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Wrench className="w-4 h-4" />
                <span>Kits de poste</span>
              </button>

              <button
                onClick={() => setActiveTab('candidatures')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'candidatures' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Candidatures & Messagerie</span>
              </button>

              <button
                onClick={() => setActiveTab('offres')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'offres' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Offres d'emploi</span>
              </button>

              <button
                onClick={() => setActiveTab('conformite')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'conformite' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                <span>Conformité</span>
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'analytics' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </button>

              <button
                onClick={() => setActiveTab('parametres')}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left hover:bg-gray-100 ${
                  activeTab === 'parametres' ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Paramètres & Équipe</span>
              </button>
            </nav>

            {/* Raccourcis rapides */}
            <div className="mt-8 p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Raccourcis</h4>
              <div className="space-y-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('offres')}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Créer une offre
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('siret')}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Statut SIRET
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('mediatheque')}
                >
                  <FolderOpen className="w-4 h-4 mr-2" />
                  Importer médias
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('hebergements')}
                >
                  <Bed className="w-4 h-4 mr-2" />
                  Ajouter hébergement
                </Button>
              </div>
            </div>
          </aside>

          {/* Contenu principal */}
          <main className="flex-1">
            {/* Onglet Accueil */}
            {activeTab === 'accueil' && (
              <div className="space-y-6">
                {/* En-tête avec score */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                          Bienvenue {userSession?.companyName} 🏢
                        </h2>
                        <p className="text-gray-600">
                          Tableau de bord de votre établissement
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500 mb-1">Score de complétude</div>
                        <div className="flex items-center space-x-3">
                          <Progress value={calculateGlobalCompleteness()} className="w-20" />
                          <span className="text-2xl font-bold text-green-600">
                            {calculateGlobalCompleteness()}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CTAs principales */}
                    <div className="grid grid-cols-3 gap-4">
                      <Button 
                        className="h-16 text-left flex flex-col items-start justify-center bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                        onClick={() => setActiveTab('offres')}
                      >
                        <Plus className="w-5 h-5 mb-1" />
                        <div>
                          <div className="font-medium">Créer une offre</div>
                          <div className="text-xs opacity-75">Publier un nouveau poste</div>
                        </div>
                      </Button>

                      <Button 
                        className="h-16 text-left flex flex-col items-start justify-center bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                        onClick={() => setActiveTab('hebergements')}
                      >
                        <Bed className="w-5 h-5 mb-1" />
                        <div>
                          <div className="font-medium">Ajouter hébergement</div>
                          <div className="text-xs opacity-75">Configurer un logement</div>
                        </div>
                      </Button>

                      <Button 
                        className="h-16 text-left flex flex-col items-start justify-center bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
                        onClick={() => setActiveTab('kits')}
                      >
                        <Wrench className="w-5 h-5 mb-1" />
                        <div>
                          <div className="font-medium">Configurer kit poste</div>
                          <div className="text-xs opacity-75">Préparer un kit métier</div>
                        </div>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* KPIs cliquables */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('offres')}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Offres actives</p>
                          <p className="text-2xl font-bold text-green-600">
                            {analytics?.current?.rawData?.activeOffers || 0}
                          </p>
                        </div>
                        <Briefcase className="w-8 h-8 text-green-600 opacity-75" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('candidatures')}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Candidatures en attente</p>
                          <p className="text-2xl font-bold text-orange-600">
                            {/* Calculé dynamiquement */}
                            —
                          </p>
                        </div>
                        <Users className="w-8 h-8 text-orange-600 opacity-75" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('analytics')}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Taux de réponse</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {analytics?.current?.responseTime ? 
                              `${Math.round(analytics.current.responseTime)}h` : '—'
                            }
                          </p>
                        </div>
                        <Clock className="w-8 h-8 text-blue-600 opacity-75" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('mediatheque')}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Photos requises</p>
                          <p className="text-2xl font-bold text-red-600">
                            {/* Calculé à partir des éléments manquants */}
                            {completenessData?.missingElements?.filter((item: string) => 
                              item.includes('photo')).length || 0}
                          </p>
                        </div>
                        <AlertCircle className="w-8 h-8 text-red-600 opacity-75" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('conformite')}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Conformité</p>
                          <p className="text-2xl font-bold text-green-600">
                            {analytics?.current?.complianceRate ? 
                              `${Math.round(analytics.current.complianceRate)}%` : '—'
                            }
                          </p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-600 opacity-75" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* To-do list priorisée */}
                <Card>
                  <CardHeader>
                    <CardTitle>À faire (priorisé)</CardTitle>
                    <CardDescription>Tâches importantes pour optimiser votre profil</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {getToDoList().map((todo) => (
                        <div key={todo.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className={`w-2 h-2 rounded-full ${
                              todo.priority === 'high' ? 'bg-red-500' :
                              todo.priority === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                            }`}></div>
                            <div>
                              <h4 className="font-medium">{todo.title}</h4>
                              <p className="text-sm text-gray-600">{todo.description}</p>
                            </div>
                          </div>
                          <Button size="sm" onClick={todo.action}>
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      
                      {getToDoList().length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                          <p>Parfait ! Tous les éléments essentiels sont complétés.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Section Candidatures & Messagerie */}
            {activeTab === 'candidatures' && <CandidaturesMessagerieTab userSession={userSession} />}

            {/* Section Offres d'emploi */}
            {activeTab === 'offres' && (
              <Card>
                <CardHeader>
                  <CardTitle>Gestion des offres d'emploi</CardTitle>
                  <CardDescription>
                    Créez et gérez vos offres d'emploi. Elles seront soumises à validation avant publication.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <JobOffersManagement recruiterId={userSession.id} />
                </CardContent>
              </Card>
            )}

            {/* Onglet SIRET - Géré par l'administration */}
            {activeTab === 'siret' && (
              <Card>
                <CardHeader>
                  <CardTitle>Fiche légale & SIRET</CardTitle>
                  <CardDescription>Validation administrative de votre établissement</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    
                    {/* Information principale */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                      <Shield className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                      <h3 className="text-lg font-medium text-blue-900 mb-2">
                        Validation SIRET par notre équipe
                      </h3>
                      <p className="text-blue-800 mb-4">
                        La vérification et validation de votre SIRET est gérée par notre équipe administrative.
                        Si vous n'avez pas encore fourni votre SIRET ou si une correction est nécessaire,
                        vous recevrez une notification.
                      </p>
                    </div>

                    {/* Processus de validation */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">
                        <Clock className="w-4 h-4 inline mr-2" />
                        Processus de validation
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">1</div>
                          <div>
                            <p className="font-medium">Soumission de votre SIRET</p>
                            <p className="text-sm text-gray-600">Via notification popup ou formulaire d'inscription</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">2</div>
                          <div>
                            <p className="font-medium">Vérification administrative</p>
                            <p className="text-sm text-gray-600">Notre équipe vérifie votre SIRET dans les bases officielles</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">3</div>
                          <div>
                            <p className="font-medium">Validation et activation</p>
                            <p className="text-sm text-gray-600">Accès complet aux fonctionnalités de la plateforme</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Avantages de la validation */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h4 className="font-medium text-green-900 mb-2">
                        <CheckCircle className="w-4 h-4 inline mr-2" />
                        Avantages de la validation SIRET
                      </h4>
                      <ul className="text-sm text-green-800 space-y-1">
                        <li>• <strong>Publier des offres d'emploi</strong> sur la plateforme</li>
                        <li>• <strong>Renforcer la confiance</strong> des candidats</li>
                        <li>• <strong>Accès aux fonctionnalités avancées</strong> (messagerie, analytics...)</li>
                        <li>• <strong>Conformité légale</strong> et transparence</li>
                      </ul>
                    </div>

                    {/* Contact support */}
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">
                        <MessageCircle className="w-4 h-4 inline mr-2" />
                        Besoin d'aide ?
                      </h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Si vous rencontrez des difficultés avec la validation de votre SIRET,
                        notre équipe support est à votre disposition.
                      </p>
                      <Button variant="outline" size="sm">
                        <Mail className="w-4 h-4 mr-2" />
                        Contacter le support
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Section Hébergements */}
            {activeTab === 'hebergements' && (
              <AdvancedAccommodationManagement recruiterId={userSession.id} />
            )}

            {/* Section Médiathèque */}
            {activeTab === 'mediatheque' && (
              <MediaLibrary recruiterId={userSession.id} />
            )}

            {/* Section Profil & Branding */}
            {activeTab === 'profil' && (
              <ProfileBrandingManager recruiterId={userSession.id} />
            )}

            {/* Section Kits de poste */}
            {activeTab === 'kits' && (
              <JobKitManager recruiterId={userSession.id} />
            )}

            {/* Placeholders pour les autres onglets */}
            {activeTab !== 'accueil' && 
             activeTab !== 'siret' && 
             activeTab !== 'candidatures' && 
             activeTab !== 'offres' &&
             activeTab !== 'hebergements' &&
             activeTab !== 'profil' &&
             activeTab !== 'mediatheque' &&
             activeTab !== 'kits' && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {activeTab === 'kits' && 'Kits de poste'}
                    {activeTab === 'conformite' && 'Documents de conformité'}
                    {activeTab === 'analytics' && 'Analytics & Statistiques'}
                    {activeTab === 'parametres' && 'Paramètres & Équipe'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-6xl mb-4">🚧</div>
                    <h3 className="text-lg font-medium mb-2">Section en construction</h3>
                    <p>Cette fonctionnalité sera bientôt disponible selon le cahier des charges détaillé.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// Icône Arrow Right pour les boutons
const ArrowRight = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);
