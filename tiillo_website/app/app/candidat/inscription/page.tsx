
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, User, FileText, Settings } from 'lucide-react';
import PositionMultiSelector from '@/components/ui/position-multi-selector';

interface FormData {
  // Étape 1: Informations personnelles
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  
  // Étape 2: Localisation et disponibilité
  address: string;
  city: string;
  postalCode: string;
  availability: string;
  workType: string[];
  
  // Étape 3: Expérience et compétences
  experience: string;
  desiredPositions: string[];
  skills: string[];
  languages: { [key: string]: string };
  desiredSalary: string;
  
  // Étape 4: Documents et préférences
  cv?: File | null;
  acceptTerms: boolean;
  acceptNotifications: boolean;
}

export default function CandidateOnboarding() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    postalCode: '',
    availability: '',
    workType: [],
    experience: '',
    desiredPositions: [],
    skills: [],
    languages: {},
    desiredSalary: '',
    cv: null,
    acceptTerms: false,
    acceptNotifications: false
  });

  const steps = [
    { number: 1, title: 'Informations personnelles', icon: User },
    { number: 2, title: 'Localisation & Disponibilité', icon: Settings },
    { number: 3, title: 'Expérience & Compétences', icon: FileText },
    { number: 4, title: 'Documents & Préférences', icon: FileText }
  ];



  const skillsList = [
    'Service client', 'Gestion du stress', 'Travail en équipe', 'Ponctualité',
    'Propreté et hygiène', 'Techniques culinaires', 'Connaissance des vins',
    'Gestion de caisse', 'Langues étrangères', 'Organisation', 'Leadership',
    'Flexibilité', 'Communication', 'Rapidité', 'Créativité'
  ];

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayChange = (field: 'workType' | 'desiredPositions' | 'skills', value: string, checked: boolean) => {
    setFormData(prev => {
      const currentArray = prev[field] as string[];
      if (checked) {
        return { ...prev, [field]: [...currentArray, value] };
      } else {
        return { ...prev, [field]: currentArray.filter(item => item !== value) };
      }
    });
  };

  const handleLanguageChange = (language: string, level: string) => {
    setFormData(prev => ({
      ...prev,
      languages: { ...prev.languages, [language]: level }
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
          toast.error('Veuillez remplir tous les champs obligatoires');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          toast.error('Les mots de passe ne correspondent pas');
          return false;
        }
        if (formData.password.length < 8) {
          toast.error('Le mot de passe doit contenir au moins 8 caractères');
          return false;
        }
        break;
      case 2:
        if (!formData.city || !formData.availability || formData.workType.length === 0) {
          toast.error('Veuillez remplir tous les champs obligatoires');
          return false;
        }
        break;
      case 3:
        if (!formData.experience || formData.desiredPositions.length === 0) {
          toast.error('Veuillez sélectionner votre niveau d\'expérience et au moins un poste souhaité');
          return false;
        }
        break;
      case 4:
        if (!formData.acceptTerms) {
          toast.error('Vous devez accepter les conditions d\'utilisation');
          return false;
        }
        break;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;
    
    setIsLoading(true);
    
    try {
      const formDataToSend = new FormData();
      
      // Ajouter toutes les données du formulaire
      Object.keys(formData).forEach(key => {
        const value = formData[key as keyof FormData];
        if (key === 'cv' && value instanceof File) {
          formDataToSend.append('cv', value);
        } else if (Array.isArray(value)) {
          formDataToSend.append(key, JSON.stringify(value));
        } else if (typeof value === 'object' && value !== null) {
          formDataToSend.append(key, JSON.stringify(value));
        } else {
          formDataToSend.append(key, String(value));
        }
      });

      const response = await fetch('/api/candidat/inscription', {
        method: 'POST',
        body: formDataToSend
      });

      if (response.ok) {
        toast.success('Inscription réussie ! Vous allez être redirigé vers votre tableau de bord.');
        setTimeout(() => {
          router.push('/candidat/dashboard');
        }, 2000);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Erreur lors de l\'inscription');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'inscription. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  placeholder="Votre prénom"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  placeholder="Votre nom"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="votre.email@example.com"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Mot de passe *</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder="Minimum 8 caractères"
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirmer le mot de passe *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  placeholder="Répétez votre mot de passe"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
              <div>
                <Label htmlFor="dateOfBirth">Date de naissance</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="gender">Genre</Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez votre genre" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="homme">Homme</SelectItem>
                  <SelectItem value="femme">Femme</SelectItem>
                  <SelectItem value="autre">Autre</SelectItem>
                  <SelectItem value="non-specifie">Préfère ne pas répondre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Votre adresse complète"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">Ville *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="Votre ville"
                />
              </div>
              <div>
                <Label htmlFor="postalCode">Code postal</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => handleInputChange('postalCode', e.target.value)}
                  placeholder="75001"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="availability">Disponibilité *</Label>
              <Select value={formData.availability} onValueChange={(value) => handleInputChange('availability', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Quand êtes-vous disponible ?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediatement">Immédiatement</SelectItem>
                  <SelectItem value="1-semaine">Dans 1 semaine</SelectItem>
                  <SelectItem value="2-semaines">Dans 2 semaines</SelectItem>
                  <SelectItem value="1-mois">Dans 1 mois</SelectItem>
                  <SelectItem value="flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Type de travail recherché *</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {['Saisonnier', 'Permanent', 'Temporaire', 'Stage'].map((type) => (
                  <div key={type} className="flex items-center space-x-2">
                    <Checkbox
                      id={type}
                      checked={formData.workType.includes(type)}
                      onCheckedChange={(checked) => handleArrayChange('workType', type, !!checked)}
                    />
                    <Label htmlFor={type}>{type}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="experience">Niveau d'expérience *</Label>
              <Select value={formData.experience} onValueChange={(value) => handleInputChange('experience', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez votre niveau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="debutant">Débutant (0-1 an)</SelectItem>
                  <SelectItem value="intermediaire">Intermédiaire (1-3 ans)</SelectItem>
                  <SelectItem value="experimente">Expérimenté (3-5 ans)</SelectItem>
                  <SelectItem value="expert">Expert (5+ ans)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <PositionMultiSelector
              label="Postes recherchés"
              selectedPositions={formData.desiredPositions}
              onPositionsChange={(positions) => handleInputChange('desiredPositions', positions)}
              maxSelections={5}
              required={true}
              placeholder="Recherchez et sélectionnez vos postes souhaités..."
            />
            
            <div>
              <Label>Compétences</Label>
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto">
                {skillsList.map((skill) => (
                  <div key={skill} className="flex items-center space-x-2">
                    <Checkbox
                      id={skill}
                      checked={formData.skills.includes(skill)}
                      onCheckedChange={(checked) => handleArrayChange('skills', skill, !!checked)}
                    />
                    <Label htmlFor={skill} className="text-sm">{skill}</Label>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Langues</Label>
              <div className="space-y-2 mt-2">
                {['Français', 'Anglais', 'Espagnol', 'Italien', 'Allemand'].map((language) => (
                  <div key={language} className="flex items-center space-x-2">
                    <span className="w-20 text-sm">{language}:</span>
                    <Select
                      value={formData.languages[language] || 'none'}
                      onValueChange={(value) => handleLanguageChange(language, value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">-</SelectItem>
                        <SelectItem value="debutant">Débutant</SelectItem>
                        <SelectItem value="intermediaire">Intermédiaire</SelectItem>
                        <SelectItem value="avance">Avancé</SelectItem>
                        <SelectItem value="natif">Natif</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <Label htmlFor="desiredSalary">Salaire souhaité (optionnel)</Label>
              <Input
                id="desiredSalary"
                value={formData.desiredSalary}
                onChange={(e) => handleInputChange('desiredSalary', e.target.value)}
                placeholder="Ex: 2000€/mois ou 12€/heure"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="cv">CV (optionnel)</Label>
              <Input
                id="cv"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleInputChange('cv', e.target.files?.[0] || null)}
                className="mt-1"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Formats acceptés: PDF, DOC, DOCX (max 5MB)
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-2">
                <Checkbox
                  id="acceptTerms"
                  checked={formData.acceptTerms}
                  onCheckedChange={(checked) => handleInputChange('acceptTerms', !!checked)}
                />
                <Label htmlFor="acceptTerms" className="text-sm leading-5">
                  J'accepte les <a href="/conditions" className="text-blue-600 hover:underline">conditions d'utilisation</a> et la <a href="/privacy" className="text-blue-600 hover:underline">politique de confidentialité</a> *
                </Label>
              </div>
              
              <div className="flex items-start space-x-2">
                <Checkbox
                  id="acceptNotifications"
                  checked={formData.acceptNotifications}
                  onCheckedChange={(checked) => handleInputChange('acceptNotifications', !!checked)}
                />
                <Label htmlFor="acceptNotifications" className="text-sm leading-5">
                  J'accepte de recevoir des notifications par email concernant des opportunités d'emploi correspondant à mon profil
                </Label>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Prochaines étapes</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Votre compte sera créé et vous recevrez un email de confirmation</li>
                <li>• Vous pourrez ensuite accéder à votre tableau de bord</li>
                <li>• Commencez à postuler aux offres qui vous intéressent</li>
                <li>• Recevez des recommandations personnalisées</li>
              </ul>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Rejoignez Tiillo</h1>
          <p className="text-gray-600">Créez votre profil candidat en quelques étapes</p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step) => (
              <div key={step.number} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  currentStep >= step.number 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  <step.icon className="w-5 h-5" />
                </div>
                <span className="text-xs mt-2 text-center max-w-20">{step.title}</span>
              </div>
            ))}
          </div>
          <div className="flex mt-4">
            <div 
              className="h-2 bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
            <div className="h-2 bg-gray-200 rounded-full flex-1" />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Étape {currentStep}: {steps[currentStep - 1].title}</CardTitle>
            <CardDescription>
              {currentStep === 1 && "Commençons par vos informations de base"}
              {currentStep === 2 && "Où souhaitez-vous travailler et quand ?"}
              {currentStep === 3 && "Parlez-nous de votre expérience"}
              {currentStep === 4 && "Finalisez votre inscription"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderStep()}
            
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Précédent
              </Button>
              
              {currentStep < 4 ? (
                <Button onClick={nextStep}>
                  Suivant
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? 'Création en cours...' : 'Créer mon compte'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Vous avez déjà un compte ?{' '}
            <a href="/candidat/connexion" className="text-blue-600 hover:underline">
              Connectez-vous ici
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
