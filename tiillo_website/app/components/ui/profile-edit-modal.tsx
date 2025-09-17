

'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { X, Plus, Upload, FileText } from 'lucide-react';
import PositionMultiSelector from '@/components/ui/position-multi-selector';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  userSession: {
    id: string;
    name: string;
    email: string;
  };
  profile: any;
  onUpdate: () => void;
}

export default function ProfileEditModal({ 
  isOpen, 
  onClose, 
  userSession, 
  profile,
  onUpdate 
}: ProfileEditModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    experience: '',
    desiredPositions: [] as string[],
    skills: [] as string[],
    availability: ''
  });

  const [newSkill, setNewSkill] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (profile && userSession) {
      setFormData({
        name: userSession.name || '',
        firstName: profile.user?.firstName || '',
        lastName: profile.user?.lastName || '',
        email: userSession.email || '',
        phone: profile.phone || '',
        city: profile.city || '',
        experience: profile.experience || '',
        desiredPositions: profile.desiredPositions || [],
        skills: profile.skills || [],
        availability: profile.availability || ''
      });
    }
  }, [profile, userSession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      // Mise à jour du profil
      const response = await fetch(`/api/candidat/profil/${userSession.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour');
      }

      // Upload du CV si un fichier est sélectionné
      if (cvFile) {
        await handleCvUpload();
      }

      toast.success('Profil mis à jour avec succès !');
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la mise à jour du profil');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCvUpload = async () => {
    if (!cvFile) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('cv', cvFile);
      formData.append('candidateId', userSession.id);

      const response = await fetch('/api/candidat/upload-cv', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload du CV');
      }

      toast.success('CV uploadé avec succès !');
    } catch (error) {
      console.error('Erreur upload CV:', error);
      toast.error('Erreur lors de l\'upload du CV');
    } finally {
      setIsUploading(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier mon profil</DialogTitle>
          <DialogDescription>
            Mettez à jour vos informations personnelles et professionnelles
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations personnelles */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informations personnelles</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">Prénom</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="Votre prénom"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Nom</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Votre nom"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="name">Nom complet affiché</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nom affiché sur votre profil"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="votre@email.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="06 12 34 56 78"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="city">Ville</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                placeholder="Votre ville"
              />
            </div>
          </div>

          {/* Informations professionnelles */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informations professionnelles</h3>
            
            <div>
              <Label htmlFor="experience">Expérience</Label>
              <Textarea
                id="experience"
                value={formData.experience}
                onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                placeholder="Décrivez votre expérience professionnelle..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="availability">Disponibilité</Label>
              <Input
                id="availability"
                value={formData.availability}
                onChange={(e) => setFormData(prev => ({ ...prev, availability: e.target.value }))}
                placeholder="Ex: Immédiat, À partir du 15 mars, etc."
              />
            </div>

            {/* Postes recherchés */}
            <PositionMultiSelector
              label="Postes recherchés"
              selectedPositions={formData.desiredPositions}
              onPositionsChange={(positions) => setFormData(prev => ({ ...prev, desiredPositions: positions }))}
              maxSelections={5}
              placeholder="Recherchez et sélectionnez vos postes souhaités..."
            />

            {/* Compétences */}
            <div>
              <Label>Compétences</Label>
              <div className="flex gap-2 mt-2 mb-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Ex: Service client, Cuisine française..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                />
                <Button type="button" onClick={addSkill} size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="ml-1 text-gray-500 hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Upload CV */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">CV</h3>
            <div>
              <Label htmlFor="cv">Télécharger un nouveau CV (PDF, DOC, DOCX - Max 5MB)</Label>
              <div className="mt-2 flex items-center gap-4">
                <Input
                  id="cv"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                  className="flex-1"
                />
                {profile?.cv && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FileText className="w-4 h-4" />
                    <span>CV actuel disponible</span>
                  </div>
                )}
              </div>
              {cvFile && (
                <p className="text-sm text-gray-600 mt-1">
                  Fichier sélectionné: {cvFile.name}
                </p>
              )}
            </div>
          </div>

          {/* Boutons */}
          <div className="flex space-x-3 pt-4 border-t">
            <Button 
              type="submit" 
              disabled={isUpdating || isUploading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isUpdating ? 'Mise à jour...' : 'Sauvegarder les modifications'}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              disabled={isUpdating || isUploading}
            >
              Annuler
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

