'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  MessageCircle,
  Send,
  Users,
  Plus,
  Star,
  MapPin,
  Briefcase,
  Building,
  Search,
  CheckCircle,
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  email?: string;
  type: 'candidate' | 'establishment';
  avatar?: string | null;
  city?: string;
  experience?: string;
  rating?: number;
  isVerified?: boolean;
  companyType?: string;
  hasConversation: boolean;
  jobOfferId?: string | null;
}

interface ConversationSummary {
  id: string;
  subject?: string | null;
  lastMessageAt: string;
  candidate: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    name?: string | null;
  };
  recruiter: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    name?: string | null;
    recruiterProfile?: {
      companyName?: string | null;
      companyType?: string | null;
    } | null;
  };
  jobOffer?: {
    id: string;
    title?: string | null;
    position?: string | null;
    location?: string | null;
  } | null;
  messages?: MessageSummary[];
  unreadCount?: number;
}

interface MessageSummary {
  id: string;
  content: string;
  senderId: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string | null;
}

interface MessagingImprovedProps {
  userSession: {
    id: string;
    name: string;
    email: string;
    type: 'candidate' | 'recruiter';
  };
}

export default function MessagingImproved({ userSession }: MessagingImprovedProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ConversationSummary | null>(null);
  const [messages, setMessages] = useState<MessageSummary[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);
  const [activeTab, setActiveTab] = useState<'conversations' | 'contacts'>('conversations');

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userSession.id]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const baseQuery =
        userSession.type === 'candidate'
          ? `candidateId=${userSession.id}`
          : `recruiterId=${userSession.id}`;
      const include = 'candidate,recruiter,jobOffer,messages';
      const response = await fetch(`/api/conversations?${baseQuery}&include=${include}`);
      if (!response.ok) {
        throw new Error('fetch conversations failed');
      }
      const data = await response.json();
      const fetched: ConversationSummary[] = data.conversations || [];
      setConversations(fetched);
      setContacts(buildContactsFromConversations(fetched));

      if (selectedConversation) {
        const refreshed = fetched.find((conv) => conv.id === selectedConversation.id);
        if (refreshed) {
          setSelectedConversation(refreshed);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      toast.error('Erreur lors du chargement des conversations');
    } finally {
      setIsLoading(false);
    }
  };

  const buildContactsFromConversations = (conversationList: ConversationSummary[]): Contact[] => {
    const map = new Map<string, Contact>();

    conversationList.forEach((conversation) => {
      const other = userSession.type === 'candidate'
        ? {
            id: conversation.recruiter.id,
            name:
              conversation.recruiter.recruiterProfile?.companyName ||
              conversation.recruiter.name ||
              `${conversation.recruiter.firstName || ''} ${conversation.recruiter.lastName || ''}`.trim() ||
              'Établissement',
            type: 'establishment' as const,
            companyType: conversation.recruiter.recruiterProfile?.companyType || undefined,
          }
        : {
            id: conversation.candidate.id,
            name:
              conversation.candidate.name ||
              `${conversation.candidate.firstName || ''} ${conversation.candidate.lastName || ''}`.trim() ||
              'Candidat',
            type: 'candidate' as const,
          };

      if (!map.has(other.id)) {
        map.set(other.id, {
          id: other.id,
          name: other.name,
          type: other.type,
          companyType: other.companyType,
          hasConversation: true,
          jobOfferId: conversation.jobOffer?.id || null,
        });
      }
    });

    return Array.from(map.values());
  };

  const loadMessages = async (conversationId: string) => {
    try {
      setIsLoadingMessages(true);
      const response = await fetch(
        `/api/conversations/${conversationId}/messages?markReadBy=${userSession.id}`
      );
      if (!response.ok) {
        throw new Error('fetch messages failed');
      }
      const data = await response.json();
      setMessages(data.messages || []);
      setConversations((prev) =>
        prev.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation
        )
      );
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
      toast.error('Erreur lors du chargement des messages');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || isSending) return;

    try {
      setIsSending(true);
      const response = await fetch(`/api/conversations/${selectedConversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage.trim(),
          senderId: userSession.id,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Erreur lors de l'envoi du message");
      }

      setNewMessage('');
      setMessages((prev) => [...prev, data.message]);
      setConversations((prev) =>
        prev.map((conversation) =>
          conversation.id === selectedConversation.id
            ? {
                ...conversation,
                lastMessageAt: data.message.createdAt,
                unreadCount: 0,
              }
            : conversation
        )
      );
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'envoi du message");
    } finally {
      setIsSending(false);
      loadMessages(selectedConversation.id);
      loadData();
    }
  };

  const startConversation = async (contactId: string, jobOfferId?: string | null) => {
    try {
      setIsCreatingConversation(true);
      const payload = {
        candidateId: userSession.type === 'candidate' ? userSession.id : contactId,
        recruiterId: userSession.type === 'candidate' ? contactId : userSession.id,
        jobOfferId: jobOfferId || null,
        subject: 'Nouvelle conversation',
      };

      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data?.conversation) {
        throw new Error(data?.message || 'Erreur lors de la création de la conversation');
      }

      toast.success('Conversation créée avec succès !');
      setIsNewConversationOpen(false);
      await loadData();
      setSelectedConversation(data.conversation);
      setActiveTab('conversations');
      await loadMessages(data.conversation.id);
    } catch (error) {
      console.error(error);
      toast.error('Erreur lors de la création de la conversation');
    } finally {
      setIsCreatingConversation(false);
    }
  };

  const filteredContacts = useMemo(
    () =>
      contacts.filter((contact) => {
        const haystack = `${contact.name} ${contact.email ?? ''}`.toLowerCase();
        return haystack.includes(searchTerm.toLowerCase());
      }),
    [contacts, searchTerm]
  );

  const filteredConversations = useMemo(
    () =>
      conversations.filter((conv) => {
        const otherPartyName =
          userSession.type === 'candidate'
            ? conv.recruiter.recruiterProfile?.companyName ||
              conv.recruiter.name ||
              `${conv.recruiter.firstName || ''} ${conv.recruiter.lastName || ''}`.trim()
            : conv.candidate.name ||
              `${conv.candidate.firstName || ''} ${conv.candidate.lastName || ''}`.trim();
        return (otherPartyName || 'conversation').toLowerCase().includes(searchTerm.toLowerCase());
      }),
    [conversations, searchTerm, userSession.type]
  );

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
      {/* Liste des conversations/contacts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <Button
              variant={activeTab === 'conversations' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveTab('conversations')}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Conversations ({conversations.length})
            </Button>
            <Button
              variant={activeTab === 'contacts' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveTab('contacts')}
            >
              <Users className="w-4 h-4 mr-2" />
              Contacts ({contacts.length})
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder={
              activeTab === 'conversations'
                ? 'Rechercher une conversation...'
                : 'Rechercher un contact...'
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="space-y-2 h-[450px] overflow-y-auto">
          {activeTab === 'conversations' ? (
            filteredConversations.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune conversation</h3>
                <p className="text-gray-600 text-sm">Commencez une nouvelle conversation avec vos contacts</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const otherParty =
                  userSession.type === 'candidate'
                    ? {
                        name:
                          conversation.recruiter.recruiterProfile?.companyName ||
                          conversation.recruiter.name ||
                          `${conversation.recruiter.firstName || ''} ${conversation.recruiter.lastName || ''}`.trim(),
                        type: conversation.recruiter.recruiterProfile?.companyType,
                        id: conversation.recruiter.id,
                      }
                    : {
                        name:
                          conversation.candidate.name ||
                          `${conversation.candidate.firstName || ''} ${conversation.candidate.lastName || ''}`.trim(),
                        id: conversation.candidate.id,
                      };

                const unreadCount = conversation.unreadCount || 0;
                const lastMessage = conversation.messages?.[0];

                return (
                  <Card
                    key={conversation.id}
                    className={`cursor-pointer hover:shadow-md transition-shadow ${
                      selectedConversation?.id === conversation.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => {
                      setSelectedConversation(conversation);
                      loadMessages(conversation.id);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>{otherParty.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium truncate">{otherParty.name}</h4>
                            {unreadCount > 0 && (
                              <Badge className="bg-red-500 text-white text-xs">{unreadCount}</Badge>
                            )}
                          </div>
                          {otherParty.type && (
                            <p className="text-xs text-gray-500">{otherParty.type}</p>
                          )}
                          {conversation.jobOffer?.title && (
                            <p className="text-xs text-blue-600">
                              À propos de: {conversation.jobOffer.title}
                            </p>
                          )}
                          {lastMessage && (
                            <p className="text-sm text-gray-600 truncate mt-1">{lastMessage.content}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(conversation.lastMessageAt).toLocaleDateString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )
          ) : contacts.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun contact disponible</h3>
              <p className="text-gray-600 text-sm">
                Les établissements avec qui vous échangez apparaîtront ici.
              </p>
            </div>
          ) : (
            filteredContacts.map((contact) => (
              <Card key={contact.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium leading-tight">{contact.name}</h4>
                        {contact.isVerified && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            <CheckCircle className="w-3 h-3 mr-1" /> Vérifié
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        {contact.city && (
                          <span className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {contact.city}
                          </span>
                        )}
                        {contact.type === 'candidate' && contact.experience && (
                          <span className="flex items-center">
                            <Briefcase className="w-3 h-3 mr-1" />
                            {contact.experience}
                          </span>
                        )}
                        {contact.type === 'establishment' && contact.companyType && (
                          <span className="flex items-center">
                            <Building className="w-3 h-3 mr-1" />
                            {contact.companyType}
                          </span>
                        )}
                        {contact.rating !== undefined && (
                          <span className="flex items-center">
                            <Star className="w-3 h-3 mr-1" />
                            {contact.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      {contact.hasConversation && (
                        <Badge variant="secondary" className="text-xs mt-2">
                          Conversation existante
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => startConversation(contact.id, contact.jobOfferId)}
                    disabled={contact.hasConversation || isCreatingConversation}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {contact.hasConversation
                      ? 'Actif'
                      : isCreatingConversation
                      ? 'Création...'
                      : 'Contacter'}
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Zone de conversation */}
      <div className="lg:col-span-2">
        {selectedConversation ? (
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">
                    {userSession.type === 'candidate'
                      ? selectedConversation.recruiter.recruiterProfile?.companyName ||
                        selectedConversation.recruiter.name ||
                        `${selectedConversation.recruiter.firstName || ''} ${selectedConversation.recruiter.lastName || ''}`.trim()
                      : selectedConversation.candidate.name ||
                        `${selectedConversation.candidate.firstName || ''} ${selectedConversation.candidate.lastName || ''}`.trim()}
                  </h3>
                  {selectedConversation.jobOffer?.title && (
                    <p className="text-sm text-gray-600">
                      À propos de: {selectedConversation.jobOffer.title}
                    </p>
                  )}
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col">
              <div className="flex-1 space-y-4 overflow-y-auto mb-4 p-4 bg-gray-50 rounded">
                {isLoadingMessages && (
                  <div className="text-center text-sm text-gray-500">Chargement des messages...</div>
                )}
                {messages.length === 0 && !isLoadingMessages ? (
                  <div className="text-center py-8">
                    <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Aucun message encore</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === userSession.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] p-3 rounded-lg ${
                          message.senderId === userSession.id ? 'bg-blue-600 text-white' : 'bg-white border'
                        }`}
                      >
                        <p className="whitespace-pre-line break-words">{message.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            message.senderId === userSession.id ? 'text-blue-100' : 'text-gray-500'
                          }`}
                        >
                          {new Date(message.createdAt).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="flex space-x-2">
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Tapez votre message..."
                  rows={2}
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <Button onClick={sendMessage} disabled={!newMessage.trim() || isSending} className="self-end">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Sélectionnez une conversation pour commencer</p>
            </div>
          </div>
        )}
      </div>

      {/* Dialog nouvelle conversation (optionnel) */}
      <Dialog open={isNewConversationOpen} onOpenChange={setIsNewConversationOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="lg:hidden">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle conversation
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle conversation</DialogTitle>
            <DialogDescription>
              Sélectionnez un contact dans la liste pour démarrer un échange.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
