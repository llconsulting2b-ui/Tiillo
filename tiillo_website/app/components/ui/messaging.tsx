
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  MessageCircle, 
  Send, 
  Clock,
  Building,
  User,
  Plus,
  ArrowLeft,
  MoreVertical
} from 'lucide-react';

interface UserSession {
  id: string;
  name: string;
  email: string;
  type: string;
  companyName?: string;
}

interface Conversation {
  id: string;
  candidateId: string;
  recruiterId: string;
  subject?: string;
  status: string;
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
      companyName: string;
      companyType: string;
    };
  };
  jobOffer?: {
    id: string;
    title: string;
    position: string;
  };
  messages: Array<{
    id: string;
    content: string;
    senderId: string;
    isRead: boolean;
    createdAt: string;
  }>;
  _count: {
    messages: number;
  };
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  messageType: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    email: string;
    candidateProfile?: { id: string };
    recruiterProfile?: { id: string; companyName: string };
  };
}

interface MessagingProps {
  userSession: UserSession;
}

export default function Messaging({ userSession }: MessagingProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isNewConversationOpen, setIsNewConversationOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Pour créer une nouvelle conversation
  const [newConversation, setNewConversation] = useState({
    recipientId: '',
    subject: '',
    initialMessage: ''
  });

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      const userType = userSession.type === 'establishment' ? 'recruiter' : 'candidate';
      const response = await fetch(`/api/conversations?userId=${userSession.id}&userType=${userType}`);
      
      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des conversations:', error);
      toast.error('Erreur lors du chargement des conversations');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages?userId=${userSession.id}`);
      
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
      toast.error('Erreur lors du chargement des messages');
    }
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    loadMessages(conversation.id);
  };

  const handleSendMessage = async () => {
    if (!selectedConversation || !newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      const response = await fetch(`/api/conversations/${selectedConversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: userSession.id,
          content: newMessage.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, data.message]);
        setNewMessage('');
        
        // Recharger les conversations pour mettre à jour les compteurs
        loadConversations();
      } else {
        toast.error('Erreur lors de l\'envoi du message');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message');
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateConversation = async () => {
    if (!newConversation.recipientId || !newConversation.initialMessage.trim()) {
      toast.error('Veuillez remplir tous les champs requis');
      return;
    }

    try {
      const isCandidate = userSession.type === 'candidate';
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: isCandidate ? userSession.id : newConversation.recipientId,
          recruiterId: isCandidate ? newConversation.recipientId : userSession.id,
          subject: newConversation.subject || 'Nouvelle conversation',
          initialMessage: newConversation.initialMessage
        })
      });

      if (response.ok) {
        const data = await response.json();
        setIsNewConversationOpen(false);
        setNewConversation({ recipientId: '', subject: '', initialMessage: '' });
        loadConversations();
        handleSelectConversation(data.conversation);
        toast.success('Conversation créée avec succès !');
      } else {
        toast.error('Erreur lors de la création de la conversation');
      }
    } catch (error) {
      toast.error('Erreur lors de la création de la conversation');
    }
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOtherParticipant = (conversation: Conversation) => {
    return userSession.type === 'candidate' ? conversation.recruiter : conversation.candidate;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[600px] border rounded-lg overflow-hidden bg-white">
      <div className="flex h-full">
        {/* Liste des conversations */}
        <div className={`${selectedConversation ? 'hidden md:block' : 'block'} w-full md:w-1/3 border-r border-gray-200`}>
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Messages</h3>
              <Dialog open={isNewConversationOpen} onOpenChange={setIsNewConversationOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nouvelle conversation</DialogTitle>
                    <DialogDescription>
                      Démarrer une conversation avec un {userSession.type === 'candidate' ? 'établissement' : 'candidat'}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="recipientId">
                        ID du {userSession.type === 'candidate' ? 'recruteur' : 'candidat'} *
                      </Label>
                      <Input
                        id="recipientId"
                        value={newConversation.recipientId}
                        onChange={(e) => setNewConversation(prev => ({ ...prev, recipientId: e.target.value }))}
                        placeholder={`ID de ${userSession.type === 'candidate' ? 'l\'établissement' : 'du candidat'}`}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="subject">Sujet (optionnel)</Label>
                      <Input
                        id="subject"
                        value={newConversation.subject}
                        onChange={(e) => setNewConversation(prev => ({ ...prev, subject: e.target.value }))}
                        placeholder="Sujet de la conversation"
                      />
                    </div>
                    <div>
                      <Label htmlFor="initialMessage">Message initial *</Label>
                      <Textarea
                        id="initialMessage"
                        value={newConversation.initialMessage}
                        onChange={(e) => setNewConversation(prev => ({ ...prev, initialMessage: e.target.value }))}
                        placeholder="Votre message..."
                        rows={3}
                        required
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleCreateConversation}>
                        Créer la conversation
                      </Button>
                      <Button variant="outline" onClick={() => setIsNewConversationOpen(false)}>
                        Annuler
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="overflow-y-auto h-full">
            {conversations.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Aucune conversation</p>
              </div>
            ) : (
              conversations.map((conversation) => {
                const otherParticipant = getOtherParticipant(conversation);
                const unreadCount = conversation._count.messages;
                const lastMessage = conversation.messages[0];

                return (
                  <div
                    key={conversation.id}
                    className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                      selectedConversation?.id === conversation.id ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => handleSelectConversation(conversation)}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback>
                          {otherParticipant.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate">
                            {userSession.type === 'candidate' 
                              ? conversation.recruiter.recruiterProfile?.companyName || otherParticipant.name
                              : otherParticipant.name
                            }
                          </p>
                          {unreadCount > 0 && (
                            <Badge className="bg-blue-600 text-white text-xs">
                              {unreadCount}
                            </Badge>
                          )}
                        </div>
                        
                        {conversation.jobOffer && (
                          <p className="text-xs text-gray-500 truncate mb-1">
                            📄 {conversation.jobOffer.title}
                          </p>
                        )}
                        
                        {lastMessage && (
                          <p className="text-xs text-gray-600 truncate">
                            {lastMessage.content}
                          </p>
                        )}
                        
                        <p className="text-xs text-gray-400 mt-1">
                          {formatTime(conversation.lastMessageAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Zone de conversation */}
        <div className={`${selectedConversation ? 'block' : 'hidden md:block'} flex-1 flex flex-col`}>
          {selectedConversation ? (
            <>
              {/* En-tête de conversation */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center space-x-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="md:hidden"
                    onClick={() => setSelectedConversation(null)}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  
                  <Avatar>
                    <AvatarFallback>
                      {getOtherParticipant(selectedConversation).name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <h4 className="font-medium">
                      {userSession.type === 'candidate' 
                        ? selectedConversation.recruiter.recruiterProfile?.companyName || getOtherParticipant(selectedConversation).name
                        : getOtherParticipant(selectedConversation).name
                      }
                    </h4>
                    
                    {selectedConversation.jobOffer && (
                      <p className="text-sm text-gray-600">
                        {selectedConversation.jobOffer.title}
                      </p>
                    )}
                    
                    {selectedConversation.subject && (
                      <p className="text-sm text-gray-500">
                        {selectedConversation.subject}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => {
                  const isOwnMessage = message.senderId === userSession.id;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                        {!isOwnMessage && (
                          <p className="text-xs text-gray-500 mb-1 ml-2">
                            {message.sender.recruiterProfile?.companyName || message.sender.name}
                          </p>
                        )}
                        
                        <div
                          className={`px-4 py-2 rounded-lg ${
                            isOwnMessage
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-200 text-gray-900'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                        
                        <p className={`text-xs text-gray-400 mt-1 ${isOwnMessage ? 'text-right mr-2' : 'ml-2'}`}>
                          {formatTime(message.createdAt)}
                          {isOwnMessage && message.isRead && (
                            <span className="ml-2 text-blue-500">✓✓</span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Zone de saisie */}
              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex space-x-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Tapez votre message..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={isSending}
                  />
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={!newMessage.trim() || isSending}
                  >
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
    </div>
  );
}
