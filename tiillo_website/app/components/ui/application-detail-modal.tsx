
'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  MapPin, 
  Briefcase, 
  Calendar, 
  Star, 
  Phone, 
  Mail, 
  FileText, 
  MessageCircle,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface JobApplication {
  id: string;
  message?: string;
  status: string;
  appliedAt: string;
  interviewDate?: string | null;
  interviewLocation?: string | null;
  interviewNotes?: string | null;
  candidate: {
    id: string;
    name?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    email: string;
    candidateProfile?: {
      phone?: string;
      city?: string;
      experience?: string;
      skills?: string[];
      rating?: number;
      totalReviews?: number;
      isVerified?: boolean;
      desiredPositions?: string[];
      cv?: string;
      isActive?: boolean;
    } | null;
  };
  jobOffer: {
    id: string;
    title: string;
    position: string;
  };
}

interface ApplicationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: JobApplication | null;
  onStatusUpdate: () => void;
  userSession: {
    id: string;
    name: string;
  };
}

export default function ApplicationDetailModal({ 
  isOpen, 
  onClose, 
  application,
  onStatusUpdate,
  userSession 
}: ApplicationDetailModalProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [notes, setNotes] = useState(application?.interviewNotes || '');
  const [interviewDate, setInterviewDate] = useState(
    application?.interviewDate ? new Date(application.interviewDate).toISOString().slice(0, 16) : ''
  );
  const [interviewLocation, setInterviewLocation] = useState(application?.interviewLocation || '');

  useEffect(() => {
    setNotes(application?.interviewNotes || '');
    setInterviewLocation(application?.interviewLocation || '');
    setInterviewDate(
      application?.interviewDate ? new Date(application.interviewDate).toISOString().slice(0, 16) : ''
    );
  }, [application?.id]);

  if (!application) return null;

  const candidateName =
    application.candidate.name ||
    [application.candidate.firstName, application.candidate.lastName].filter(Boolean).join(' ') ||
    'Candidat';

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/etablissement/candidatures/${application.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          notes,
          interviewDate: interviewDate || null,
          interviewLocation: interviewLocation || null
        })
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.message || 'Statut mis à jour avec succès');
        
        // Si candidature acceptée et données de contrat disponibles, proposer la création
        if (newStatus === 'accepted' && data.contractPreFill) {
          toast.info('Vous pouvez maintenant créer un contrat pour ce candidat dans l\'onglet Contrats');
        }

        if (newStatus === 'interview' && data.application) {
          setNotes(data.application.interviewNotes || '');
          setInterviewLocation(data.application.interviewLocation || '');
          setInterviewDate(
            data.application.interviewDate
              ? new Date(data.application.interviewDate).toISOString().slice(0, 16)
              : ''
          );
        }

        onStatusUpdate();
        onClose();
      } else {
        const error = await response.json();
        toast.error(error.message || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du statut');
    } finally {
      setIsUpdating(false);
    }
  };

  const startConversation = async () => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: application.candidate.id,
          recruiterId: userSession.id,
          jobOfferId: application.jobOffer.id,
          subject: `Candidature - ${application.jobOffer.title}`,
          initialMessage: `Bonjour ${candidateName}, nous avons bien reçu votre candidature pour le poste de ${application.jobOffer.title}.`
        })
      });

      if (response.ok) {
        toast.success('Conversation créée avec succès !');
      } else {
        toast.error('Erreur lors de la création de la conversation');
      }
    } catch (error) {
      toast.error('Erreur lors de la création de la conversation');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'accepted': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      case 'interview': return 'bg-blue-500';
      case 'cancelled': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'accepted': return 'Acceptée';
      case 'rejected': return 'Refusée';
      case 'interview': return 'Entretien programmé';
      case 'cancelled': return 'Annulée';
      default: return status;
    }
  };

  const profile = application.candidate.candidateProfile;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarFallback>
                {candidateName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-xl font-semibold">{candidateName}</h3>
              <p className="text-sm text-gray-600">{application.jobOffer.title}</p>
            </div>
          </DialogTitle>
          <DialogDescription>
            Candidature reçue le {new Date(application.appliedAt).toLocaleDateString('fr-FR')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Statut actuel */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Badge className={`${getStatusColor(application.status)} text-white`}>
                {getStatusText(application.status)}
              </Badge>
              <span className="text-sm text-gray-600">
                Statut actuel de la candidature
              </span>
            </div>
          </div>

          {/* Informations du candidat */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-lg">Informations personnelles</h4>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span className="text-sm">{application.candidate.email}</span>
                </div>
                
                {profile?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">{profile.phone}</span>
                  </div>
                )}
                
                {profile?.city && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">{profile.city}</span>
                  </div>
                )}
                
                {profile?.experience && (
                  <div className="flex items-start gap-2">
                    <Briefcase className="w-4 h-4 text-gray-500 mt-0.5" />
                    <span className="text-sm">{profile.experience}</span>
                  </div>
                )}

                {profile?.rating && (
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm">
                      {profile.rating.toFixed(1)}/5 ({profile.totalReviews || 0} avis)
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {profile?.isVerified ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  <span className="text-sm">
                    {profile?.isVerified ? 'Profil vérifié' : 'Profil non vérifié'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {profile?.isActive ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-gray-500" />
                  )}
                  <span className="text-sm">
                    {profile?.isActive ? 'Candidat actif' : 'Candidat inactif'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-lg">Compétences et préférences</h4>
              
              {profile?.desiredPositions && profile.desiredPositions.length > 0 && (
                <div>
                  <h5 className="font-medium mb-2 text-sm">Postes recherchés</h5>
                  <div className="flex flex-wrap gap-2">
                    {profile.desiredPositions.map((position, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {position}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {profile?.skills && profile.skills.length > 0 && (
                <div>
                  <h5 className="font-medium mb-2 text-sm">Compétences</h5>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Message du candidat */}
          {application.message && (
            <div className="space-y-2">
              <h4 className="font-medium">Message de motivation</h4>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">{application.message}</p>
              </div>
            </div>
          )}

          {/* Actions rapides */}
          <div className="flex gap-3 flex-wrap">
            {profile?.cv && (
              <Button 
                variant="outline"
                onClick={() => window.open(`/api/files/cv/${application.candidate.id}`, '_blank')}
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                <FileText className="w-4 h-4 mr-2" />
                Télécharger CV
              </Button>
            )}
            
            <Button 
              variant="outline"
              onClick={startConversation}
              className="text-purple-600 border-purple-600 hover:bg-purple-50"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Démarrer une conversation
            </Button>
          </div>

          {/* Changer le statut - uniquement si ce n'est pas déjà traité */}
          {application.status === 'pending' && (
            <div className="space-y-4 p-4 border rounded-lg">
              <h4 className="font-medium">Actions sur la candidature</h4>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="notes">Notes internes (optionnel)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ajoutez vos commentaires sur cette candidature..."
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="interviewDate">Date d'entretien (si applicable)</Label>
                    <Input
                      id="interviewDate"
                      type="datetime-local"
                      value={interviewDate}
                      onChange={(e) => setInterviewDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="interviewLocation">Lieu d'entretien</Label>
                    <Input
                      id="interviewLocation"
                      value={interviewLocation}
                      onChange={(e) => setInterviewLocation(e.target.value)}
                      placeholder="Ex: Bureau, Visio, Restaurant..."
                    />
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <Button 
                    onClick={() => handleStatusChange('interview')}
                    disabled={isUpdating}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Programmer un entretien
                  </Button>
                  
                  <Button 
                    onClick={() => handleStatusChange('accepted')}
                    disabled={isUpdating}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Accepter la candidature
                  </Button>
                  
                  <Button 
                    onClick={() => handleStatusChange('rejected')}
                    disabled={isUpdating}
                    variant="outline"
                    className="text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Refuser
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Si entretien programmé */}
          {application.status === 'interview' && (
            <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
              <h4 className="font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                Entretien programmé
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Date programmée</Label>
                  <p className="text-sm text-gray-700">
                    {application.interviewDate
                      ? new Date(application.interviewDate).toLocaleString('fr-FR')
                      : 'À planifier'}
                  </p>
                </div>
                <div>
                  <Label>Lieu / Modalité</Label>
                  <p className="text-sm text-gray-700">
                    {application.interviewLocation || 'À définir'}
                  </p>
                </div>
                {application.interviewNotes && (
                  <div className="md:col-span-2">
                    <Label>Notes</Label>
                    <p className="text-sm text-gray-700 whitespace-pre-line">
                      {application.interviewNotes}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={() => handleStatusChange('accepted')}
                  disabled={isUpdating}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Accepter après entretien
                </Button>
                
                <Button 
                  onClick={() => handleStatusChange('rejected')}
                  disabled={isUpdating}
                  variant="outline"
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Refuser après entretien
                </Button>

                <Button 
                  onClick={() => handleStatusChange('pending')}
                  disabled={isUpdating}
                  variant="outline"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Remettre en attente
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
