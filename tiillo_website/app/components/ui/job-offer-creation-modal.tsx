

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Trash2, Calendar, MapPin, Euro, Clock, Users } from 'lucide-react';

interface JobOfferCreationModalProps {
  recruiterId: string;
  onJobOfferCreated: () => void;
}

const contractTypes = [
  'CDI', 'CDD', 'Intérim', 'Stage', 'Apprentissage', 'Freelance', 'Saisonnier'
];

const categories = [
  'Service en salle', 'Cuisine', 'Réception', 'Housekeeping', 'Bar', 'Management', 'Administration', 'Autre'
];

const languages = [
  'Français', 'Anglais', 'Espagnol', 'Italien', 'Allemand', 'Portugais', 'Arabe', 'Autre'
];

const benefits = [
  'Logement fourni', 'Repas inclus', 'Transport', 'Formation', 'Uniforme', 'Primes', 'Assurance santé', 'Tickets restaurant'
];

export default function JobOfferCreationModal({ recruiterId, onJobOfferCreated }: JobOfferCreationModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [positions, setPositions] = useState<Array<{id: string, name: string}>>([]);
  const [positionsLoading, setPositionsLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    position: '',
    category: '',
    description: '',
    requirements: '',
    contractType: '',
    salary: '',
    location: '',
    startDate: '',
    endDate: '',
    workSchedule: '',
    dresscode: '',
    physicalRequirements: '',
    workEnvironmentDescription: '',
    accommodationDescription: '',
    selectedLanguages: [] as string[],
    selectedBenefits: [] as string[],
    includesAccommodation: false,
    isUrgent: false
  });

  // Charger les positions au montage du composant
  useEffect(() => {
    const loadPositions = async () => {
      try {
        const response = await fetch('/api/positions');
        const data = await response.json();
        if (data.success && data.positions) {
          setPositions(data.positions);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des positions:', error);
      } finally {
        setPositionsLoading(false);
      }
    };

    loadPositions();
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLanguageToggle = (language: string) => {
    setFormData(prev => ({
      ...prev,
      selectedLanguages: prev.selectedLanguages.includes(language)
        ? prev.selectedLanguages.filter(l => l !== language)
        : [...prev.selectedLanguages, language]
    }));
  };

  const handleBenefitToggle = (benefit: string) => {
    setFormData(prev => ({
      ...prev,
      selectedBenefits: prev.selectedBenefits.includes(benefit)
        ? prev.selectedBenefits.filter(b => b !== benefit)
        : [...prev.selectedBenefits, benefit]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Trouver l'ID de la position sélectionnée
      const selectedPosition = positions.find(pos => pos.name === formData.position);
      
      const response = await fetch('/api/etablissement/offres', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          positionId: selectedPosition?.id,
          recruiterId,
          languages: formData.selectedLanguages,
          benefits: formData.selectedBenefits,
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
        }),
      });

      if (response.ok) {
        toast.success('Offre d\'emploi créée avec succès !', {
          description: 'Elle sera soumise à validation avant publication.'
        });
        setIsOpen(false);
        setFormData({
          title: '',
          position: '',
          category: '',
          description: '',
          requirements: '',
          contractType: '',
          salary: '',
          location: '',
          startDate: '',
          endDate: '',
          workSchedule: '',
          dresscode: '',
          physicalRequirements: '',
          workEnvironmentDescription: '',
          accommodationDescription: '',
          selectedLanguages: [],
          selectedBenefits: [],
          includesAccommodation: false,
          isUrgent: false
        });
        onJobOfferCreated();
      } else {
        const errorData = await response.json();
        toast.error('Erreur lors de la création', {
          description: errorData.error || 'Une erreur est survenue'
        });
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion', {
        description: 'Impossible de créer l\'offre d\'emploi'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gradient-orange text-white">
          <Plus className="w-4 h-4 mr-2" />
          Créer une offre d'emploi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer une nouvelle offre d'emploi</DialogTitle>
          <DialogDescription>
            Complétez les informations pour créer votre offre d'emploi. Elle sera soumise à validation avant publication.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informations de base */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informations générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Titre de l'offre *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Ex: Serveur/Serveuse expérimenté(e)"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="position">Poste *</Label>
                  <Select value={formData.position} onValueChange={(value) => handleInputChange('position', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={positionsLoading ? "Chargement..." : "Sélectionnez un poste"} />
                    </SelectTrigger>
                    <SelectContent>
                      {positions.map((position) => (
                        <SelectItem key={position.id} value={position.name}>
                          {position.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Catégorie *</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="contractType">Type de contrat *</Label>
                  <Select value={formData.contractType} onValueChange={(value) => handleInputChange('contractType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {contractTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description du poste *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Décrivez les responsabilités et missions du poste..."
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label htmlFor="requirements">Exigences et qualifications</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => handleInputChange('requirements', e.target.value)}
                  placeholder="Expérience requise, compétences, diplômes..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Conditions de travail */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conditions de travail</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="salary">
                    <Euro className="w-4 h-4 inline mr-1" />
                    Salaire
                  </Label>
                  <Input
                    id="salary"
                    value={formData.salary}
                    onChange={(e) => handleInputChange('salary', e.target.value)}
                    placeholder="Ex: 1800€/mois, À négocier"
                  />
                </div>
                <div>
                  <Label htmlFor="location">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Lieu de travail *
                  </Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Ville, région"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Date de début
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Date de fin (si CDD)
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="workSchedule">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Horaires de travail
                </Label>
                <Input
                  id="workSchedule"
                  value={formData.workSchedule}
                  onChange={(e) => handleInputChange('workSchedule', e.target.value)}
                  placeholder="Ex: 35h/semaine, Service matin/soir"
                />
              </div>
            </CardContent>
          </Card>

          {/* Langues requises */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Langues requises</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {languages.map((language) => (
                  <Badge
                    key={language}
                    variant={formData.selectedLanguages.includes(language) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleLanguageToggle(language)}
                  >
                    {language}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Avantages */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Avantages proposés</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {benefits.map((benefit) => (
                  <Badge
                    key={benefit}
                    variant={formData.selectedBenefits.includes(benefit) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleBenefitToggle(benefit)}
                  >
                    {benefit}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Logement */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Logement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includesAccommodation"
                  checked={formData.includesAccommodation}
                  onCheckedChange={(checked) => handleInputChange('includesAccommodation', checked)}
                />
                <Label htmlFor="includesAccommodation">
                  Logement fourni
                </Label>
              </div>
              
              {formData.includesAccommodation && (
                <div>
                  <Label htmlFor="accommodationDescription">Description du logement</Label>
                  <Textarea
                    id="accommodationDescription"
                    value={formData.accommodationDescription}
                    onChange={(e) => handleInputChange('accommodationDescription', e.target.value)}
                    placeholder="Décrivez le logement proposé..."
                    rows={3}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Détails supplémentaires */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Détails supplémentaires</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="dresscode">Code vestimentaire</Label>
                <Input
                  id="dresscode"
                  value={formData.dresscode}
                  onChange={(e) => handleInputChange('dresscode', e.target.value)}
                  placeholder="Ex: Uniforme fourni, Tenue noire"
                />
              </div>

              <div>
                <Label htmlFor="physicalRequirements">Exigences physiques</Label>
                <Input
                  id="physicalRequirements"
                  value={formData.physicalRequirements}
                  onChange={(e) => handleInputChange('physicalRequirements', e.target.value)}
                  placeholder="Ex: Station debout prolongée, Port de charges"
                />
              </div>

              <div>
                <Label htmlFor="workEnvironmentDescription">Description de l'environnement de travail</Label>
                <Textarea
                  id="workEnvironmentDescription"
                  value={formData.workEnvironmentDescription}
                  onChange={(e) => handleInputChange('workEnvironmentDescription', e.target.value)}
                  placeholder="Ambiance, équipe, clientèle..."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isUrgent"
                  checked={formData.isUrgent}
                  onCheckedChange={(checked) => handleInputChange('isUrgent', checked)}
                />
                <Label htmlFor="isUrgent">
                  Offre urgente
                </Label>
              </div>
            </CardContent>
          </Card>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={isLoading} className="gradient-orange text-white">
              {isLoading ? 'Création...' : 'Créer l\'offre'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

