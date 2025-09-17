

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
  CheckCircle
} from 'lucide-react';

interface Contact {
  id: string;
  name: string;
  email: string;
  type: 'candidate' | 'establishment';
  avatar?: string | null;
  city?: string;
  experience?: string;
  rating?: number;
  isVerified?: boolean;
  companyType?: string;
  hasConversation: boolean;
}

interface Conversation {
  id: string;
  subject?: string;
  lastMessageAt: string;
  candidate: {
    id: string;
    name: string;
    email: string;
  };
  recruiter: {
    id: string;
    name: string;
    email: string;
    recruiterProfile?: {
      companyName?: string;
      companyType?: string;
    };
  };
  jobOffer?: {
    id: string;
    title: string;
  };
  messages: Message[];
  _count: {
    messages: number;
  };
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  isRead: boolean;
  createdAt: string;
}

interface MessagingImprovedProps {
  userSession: {
    id: string;
    name: string;
    email: string;
    type: string;
  };
}

export default function MessagingImproved({ userSession }: MessagingImprovedProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'conversations' | 'contacts'>('conversations');

  useEffect(() => {
    loadData();
  }, [userSession.id]);

  const loadData = async () => {
    try {
      // Charger les contacts
      const contactsResponse = await fetch(`/api/messages/contacts?userId=${userSession.id}&userType=${userSession.type}`);
      if (contactsResponse.ok) {
        const contactsData = await contactsResponse.json();
        setContacts(contactsData.contacts || []);
      }

      // Charger les conversations
      const conversationsResponse = await fetch(`/api/conversations?userId=${userSession.id}&userType=${userSession.type}`);
      if (conversationsResponse.ok) {
        const conversationsData = await conversationsResponse.json();
        setConversations(conversationsData.conversations || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/messages?conversationId=${conversationId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
      toast.error('Erreur lors du chargement des messages');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: selectedConversation.id,
          senderId: userSession.id,
          content: newMessage.trim()
        })
      });

      if (response.ok) {
        setNewMessage('');
        loadMessages(selectedConversation.id);
        loadData(); // Recharger pour mettre à jour les timestamps
      } else {
        toast.error('Erreur lors de l\'envoi du message');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message');
    }
  };

  const startConversation = async (contactId: string) => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: userSession.type === 'candidate' ? userSession.id : contactId,
          recruiterId: userSession.type === 'candidate' ? contactId : userSession.id,
          subject: 'Nouvelle conversation',
          initialMessage: `Bonjour, je souhaiterais échanger avec vous.`
        })
      });

      if (response.ok) {
        const data = await response.json();
        setIsNewConversationOpen(false);
        toast.success('Conversation créée avec succès !');
        loadData();
        
        // Sélectionner automatiquement la nouvelle conversation
        setSelectedConversation(data.conversation);
        setActiveTab('conversations');
        loadMessages(data.conversation.id);
      } else {
        toast.error('Erreur lors de la création de la conversation');
      }
    } catch (error) {
      toast.error('Erreur lors de la création de la conversation');
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredConversations = conversations.filter(conv => {
    const otherParty = userSession.type === 'candidate' 
      ? conv.recruiter.recruiterProfile?.companyName || conv.recruiter.name
      : conv.candidate.name;
    return otherParty.toLowerCase().includes(searchTerm.toLowerCase());
  });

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
            placeholder={activeTab === 'conversations' ? "Rechercher une conversation..." : "Rechercher un contact..."}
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
                const otherParty = userSession.type === 'candidate' 
                  ? {
                      name: conversation.recruiter.recruiterProfile?.companyName || conversation.recruiter.name,
                      type: conversation.recruiter.recruiterProfile?.companyType,
                      id: conversation.recruiter.id
                    }
                  : {
                      name: conversation.candidate.name,
                      id: conversation.candidate.id
                    };

                const unreadCount = conversation._count.messages;
                const lastMessage = conversation.messages[0];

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
                          <AvatarFallback>
                            {otherParty.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium truncate">{otherParty.name}</h4>
                            {unreadCount > 0 && (
                              <Badge className="bg-red-500 text-white text-xs">
                                {unreadCount}
                              </Badge>
                            )}
                          </div>
                          {otherParty.type && (
                            <p className="text-xs text-gray-500">{otherParty.type}</p>
                          )}
                          {conversation.jobOffer && (
                            <p className="text-xs text-blue-600">
                              À propos de: {conversation.jobOffer.title}
                            </p>
                          )}
                          {lastMessage && (
                            <p className="text-sm text-gray-600 truncate mt-1">
                              {lastMessage.content}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(conversation.lastMessageAt).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )
          ) : (
            filteredContacts.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun contact</h3>
                <p className="text-gray-600 text-sm">
                  {userSession.type === 'candidate' 
                    ? "Postulez à des offres d'emploi pour commencer à échanger avec des établissements"
                    : "Recevez des candidatures pour pouvoir contacter des candidats"
                  }
                </p>
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <Card key={contact.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1">
                        <Avatar>
                          <AvatarFallback>
                            {contact.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium truncate">{contact.name}</h4>
                            {contact.isVerified && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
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
                            {contact.rating && (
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
                        onClick={() => startConversation(contact.id)}
                        disabled={contact.hasConversation}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        {contact.hasConversation ? 'Actif' : 'Contacter'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )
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
                      ? selectedConversation.recruiter.recruiterProfile?.companyName || selectedConversation.recruiter.name
                      : selectedConversation.candidate.name
                    }
                  </h3>
                  {selectedConversation.jobOffer && (
                    <p className="text-sm text-gray-600">
                      À propos de: {selectedConversation.jobOffer.title}
                    </p>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col">
              {/* Messages */}
              <div className="flex-1 space-y-4 overflow-y-auto mb-4 p-4 bg-gray-50 rounded">
                {messages.length === 0 ? (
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
                      <div className={`max-w-[70%] p-3 rounded-lg ${
                        message.senderId === userSession.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border'
                      }`}>
                        <p>{message.content}</p>
                        <p className={`text-xs mt-1 ${
                          message.senderId === userSession.id ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {new Date(message.createdAt).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Zone de saisie */}
              <div className="flex space-x-2">
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Tapez votre message..."
                  rows={2}
                  className="flex-1"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <Button 
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="self-end"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="h-full flex items-center justify-center">
            <CardContent>
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Sélectionnez une conversation</h3>
                <p className="text-gray-600">Choisissez une conversation existante ou créez-en une nouvelle</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

