

'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { X, Plus, FileText } from 'lucide-react';
import PositionMultiSelector from '@/components/ui/position-multi-selector';

interface CandidateExperienceForm {
  id?: string;
  title: string;
  companyName: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
}

const REQUIRED_EXPERIENCE_COUNT = 3;

const createEmptyExperience = (): CandidateExperienceForm => ({
  title: '',
  companyName: '',
  location: '',
  startDate: '',
  endDate: '',
  description: '',
  contactName: '',
  contactRole: '',
  contactEmail: '',
  contactPhone: '',
});

type ProfileExperience = ProfileEditModalProfile['experiences'] extends Array<infer T> ? T : never;

const mapExperienceToForm = (experience?: ProfileExperience): CandidateExperienceForm => {
  const start = experience?.startDate ?? '';
  const end = experience?.endDate ?? '';

  return {
    id: experience?.id,
    title: experience?.title ?? '',
    companyName: experience?.companyName ?? '',
    location: experience?.location ?? '',
    startDate: start ? start.slice(0, 10) : '',
    endDate: end ? end.slice(0, 10) : '',
    description: experience?.description ?? '',
    contactName: experience?.contactName ?? '',
    contactRole: experience?.contactRole ?? '',
    contactEmail: experience?.contactEmail ?? '',
    contactPhone: experience?.contactPhone ?? '',
  };
};

interface ProfileEditModalProfile {
  id?: string;
  phone?: string;
  city?: string;
  experience?: string;
  desiredPositions?: string[];
  skills?: string[];
  availability?: string;
  user?: {
    firstName?: string;
    lastName?: string;
  };
  experiences?: Array<{
    id?: string;
    title?: string;
    companyName?: string;
    location?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    description?: string | null;
    contactName?: string | null;
    contactRole?: string | null;
    contactEmail?: string | null;
    contactPhone?: string | null;
  }>;
}

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  userSession: {
    id: string;
    name: string;
    email: string;
  };
  profile: ProfileEditModalProfile;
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
  const [experiences, setExperiences] = useState<CandidateExperienceForm[]>(
    Array.from({ length: REQUIRED_EXPERIENCE_COUNT }, () => createEmptyExperience())
  );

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

      const existingExperiences = (profile.experiences || [])
        .slice(0, REQUIRED_EXPERIENCE_COUNT)
        .map(mapExperienceToForm);

      const paddedExperiences = existingExperiences.slice();
      while (paddedExperiences.length < REQUIRED_EXPERIENCE_COUNT) {
        paddedExperiences.push(createEmptyExperience());
      }

      setExperiences(paddedExperiences);
    }
  }, [profile, userSession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const payloadExperiences: Array<{
        id?: string;
        title: string;
        companyName: string;
        location: string | null;
        startDate: string;
        endDate: string | null;
        description: string | null;
        contactName: string;
        contactRole: string | null;
        contactEmail: string;
        contactPhone: string;
      }> = [];

      for (let i = 0; i < experiences.length; i += 1) {
        const exp = experiences[i];
        const indexLabel = `Expérience ${i + 1}`;
        const title = exp.title.trim();
        const companyName = exp.companyName.trim();
        const contactName = exp.contactName.trim();
        const contactEmail = exp.contactEmail.trim().toLowerCase();
        const contactPhone = exp.contactPhone.trim();
        const startDate = exp.startDate.trim();

        if (!title || !companyName || !contactName) {
          toast.error(`${indexLabel} : renseignez le poste, l'entreprise et le contact.`);
          setIsUpdating(false);
          return;
        }

        if (!startDate) {
          toast.error(`${indexLabel} : la date de début est obligatoire.`);
          setIsUpdating(false);
          return;
        }

        if (!contactEmail || !contactEmail.includes('@')) {
          toast.error(`${indexLabel} : l'email du contact doit être valide.`);
          setIsUpdating(false);
          return;
        }

        if (!contactPhone) {
          toast.error(`${indexLabel} : le téléphone du contact est obligatoire.`);
          setIsUpdating(false);
          return;
        }

        const endDate = exp.endDate.trim() || null;
        if (endDate && new Date(endDate) < new Date(startDate)) {
          toast.error(`${indexLabel} : la date de fin doit être postérieure à la date de début.`);
          setIsUpdating(false);
          return;
        }

        payloadExperiences.push({
          id: exp.id || undefined,
          title,
          companyName,
          location: exp.location.trim() || null,
          startDate,
          endDate,
          description: exp.description.trim() || null,
          contactName,
          contactRole: exp.contactRole.trim() || null,
          contactEmail,
          contactPhone,
        });
      }

      // Mise à jour du profil
      const response = await fetch(`/api/candidat/profil/${userSession.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          experiences: payloadExperiences,
        })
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

  const handleExperienceChange = (index: number, field: keyof CandidateExperienceForm, value: string) => {
    setExperiences(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const resetExperience = (index: number) => {
    setExperiences(prev => {
      const next = [...prev];
      next[index] = createEmptyExperience();
      return next;
    });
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

          {/* Expériences professionnelles détaillées */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Mes trois derniers emplois *</h3>
              <p className="text-xs text-gray-500">Tous les champs sont requis pour permettre la vérification.</p>
            </div>
            <div className="space-y-4">
              {experiences.map((experience, index) => {
                const hasData = Boolean(
                  (experience.title && experience.title.trim()) ||
                  (experience.companyName && experience.companyName.trim()) ||
                  (experience.location && experience.location.trim()) ||
                  (experience.startDate && experience.startDate.trim()) ||
                  (experience.endDate && experience.endDate.trim()) ||
                  (experience.description && experience.description.trim()) ||
                  (experience.contactName && experience.contactName.trim()) ||
                  (experience.contactRole && experience.contactRole.trim()) ||
                  (experience.contactEmail && experience.contactEmail.trim()) ||
                  (experience.contactPhone && experience.contactPhone.trim())
                );

                return (
                  <div key={experience.id ?? `experience-${index}`} className="rounded-lg border border-gray-200 p-4 space-y-4">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h4 className="text-base font-semibold">Expérience {index + 1}</h4>
                        <p className="text-xs text-gray-500">Indiquez le poste occupé et les coordonnées d'un référent.</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => resetExperience(index)}
                        disabled={!hasData}
                      >
                        Réinitialiser
                      </Button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <Label>Poste occupé *</Label>
                        <Input
                          value={experience.title}
                          onChange={(event) => handleExperienceChange(index, 'title', event.target.value)}
                          placeholder="Chef de rang, Manager, ..."
                        />
                      </div>
                      <div>
                        <Label>Entreprise *</Label>
                        <Input
                          value={experience.companyName}
                          onChange={(event) => handleExperienceChange(index, 'companyName', event.target.value)}
                          placeholder="Nom de l'établissement"
                        />
                      </div>
                      <div>
                        <Label>Ville / Lieu</Label>
                        <Input
                          value={experience.location}
                          onChange={(event) => handleExperienceChange(index, 'location', event.target.value)}
                          placeholder="Ajaccio, Corse"
                        />
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <Label>Date de début *</Label>
                          <Input
                            type="date"
                            value={experience.startDate}
                            onChange={(event) => handleExperienceChange(index, 'startDate', event.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Date de fin</Label>
                          <Input
                            type="date"
                            value={experience.endDate}
                            onChange={(event) => handleExperienceChange(index, 'endDate', event.target.value)}
                          />
                          <p className="text-xs text-gray-500 mt-1">Laissez vide si vous occupez toujours ce poste.</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label>Missions principales</Label>
                        <Textarea
                          value={experience.description}
                          onChange={(event) => handleExperienceChange(index, 'description', event.target.value)}
                          placeholder="Décrivez brièvement vos responsabilités..."
                          rows={3}
                        />
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <Label>Nom du référent *</Label>
                          <Input
                            value={experience.contactName}
                            onChange={(event) => handleExperienceChange(index, 'contactName', event.target.value)}
                            placeholder="Nom et prénom"
                          />
                        </div>
                        <div>
                          <Label>Fonction du référent</Label>
                          <Input
                            value={experience.contactRole}
                            onChange={(event) => handleExperienceChange(index, 'contactRole', event.target.value)}
                            placeholder="Directeur, Responsable RH..."
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <Label>Email du référent *</Label>
                          <Input
                            type="email"
                            value={experience.contactEmail}
                            onChange={(event) => handleExperienceChange(index, 'contactEmail', event.target.value)}
                            placeholder="contact@exemple.com"
                          />
                        </div>
                        <div>
                          <Label>Téléphone du référent *</Label>
                          <Input
                            value={experience.contactPhone}
                            onChange={(event) => handleExperienceChange(index, 'contactPhone', event.target.value)}
                            placeholder="06 01 02 03 04"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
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
