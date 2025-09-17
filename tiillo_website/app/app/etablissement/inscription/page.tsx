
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
import { ChevronLeft, ChevronRight, Building, MapPin, FileText, Settings } from 'lucide-react';

interface FormData {
  // Étape 1: Informations du compte
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  
  // Étape 2: Informations de l'établissement
  companyName: string;
  companyType: string;
  siret: string;
  website: string;
  description: string;
  
  // Étape 3: Localisation
  address: string;
  city: string;
  postalCode: string;
  
  // Étape 4: Documents et préférences
  logo?: File | null;
  acceptTerms: boolean;
  acceptNotifications: boolean;
}

export default function EstablishmentOnboarding() {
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
    companyName: '',
    companyType: '',
    siret: '',
    website: '',
    description: '',
    address: '',
    city: '',
    postalCode: '',
    logo: null,
    acceptTerms: false,
    acceptNotifications: false
  });

  const steps = [
    { number: 1, title: 'Compte responsable', icon: Building },
    { number: 2, title: 'Informations établissement', icon: FileText },
    { number: 3, title: 'Localisation', icon: MapPin },
    { number:4, title: 'Finalisation', icon: Settings }
  ];

  const companyTypes = [
    'Restaurant traditionnel',
    'Restaurant gastronomique', 
    'Brasserie',
    'Bistrot',
    'Restaurant rapide',
    'Hôtel',
    'Hôtel-Restaurant',
    'Café',
    'Bar',
    'Discothèque',
    'Traiteur',
    'Boulangerie-Pâtisserie',
    'Autre'
  ];

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
        if (!formData.companyName || !formData.companyType) {
          toast.error('Veuillez remplir le nom et le type d\'établissement');
          return false;
        }
        break;
      case 3:
        if (!formData.address || !formData.city || !formData.postalCode) {
          toast.error('Veuillez remplir tous les champs d\'adresse');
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
        if (key === 'logo' && value instanceof File) {
          formDataToSend.append('logo', value);
        } else if (typeof value === 'object' && value !== null) {
          formDataToSend.append(key, JSON.stringify(value));
        } else {
          formDataToSend.append(key, String(value));
        }
      });

      const response = await fetch('/api/etablissement/inscription', {
        method: 'POST',
        body: formDataToSend
      });

      if (response.ok) {
        toast.success('Inscription réussie ! Vous allez être redirigé vers votre tableau de bord.');
        setTimeout(() => {
          router.push('/etablissement/dashboard');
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
              <Label htmlFor="email">Email professionnel *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="votre.email@etablissement.com"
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
            
            <div>
              <Label htmlFor="phone">Téléphone professionnel</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="+33 1 23 45 67 89"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="companyName">Nom de l'établissement *</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="Le nom de votre établissement"
              />
            </div>
            
            <div>
              <Label htmlFor="companyType">Type d'établissement *</Label>
              <Select value={formData.companyType} onValueChange={(value) => handleInputChange('companyType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez le type d'établissement" />
                </SelectTrigger>
                <SelectContent>
                  {companyTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="siret">Numéro SIRET</Label>
              <Input
                id="siret"
                value={formData.siret}
                onChange={(e) => handleInputChange('siret', e.target.value)}
                placeholder="14 chiffres"
                maxLength={14}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Le SIRET permet de vérifier l'authenticité de votre établissement
              </p>
            </div>
            
            <div>
              <Label htmlFor="website">Site web</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://votre-site.com"
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description de l'établissement</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Décrivez votre établissement, son ambiance, sa spécialité..."
                rows={4}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="address">Adresse complète *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Numéro et nom de rue"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">Ville *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="Nom de la ville"
                />
              </div>
              <div>
                <Label htmlFor="postalCode">Code postal *</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => handleInputChange('postalCode', e.target.value)}
                  placeholder="75001"
                  maxLength={5}
                />
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Pourquoi ces informations ?</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Les candidats pourront trouver des offres près de chez eux</li>
                <li>• Amélioration du matching géographique</li>
                <li>• Informations affichées sur votre profil public</li>
              </ul>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="logo">Logo de l'établissement (optionnel)</Label>
              <Input
                id="logo"
                type="file"
                accept="image/*"
                onChange={(e) => handleInputChange('logo', e.target.files?.[0] || null)}
                className="mt-1"
              />
              <p className="text-sm text-muted-foreground mt-1">
                Formats acceptés: JPG, PNG, SVG (max 2MB)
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
                  J'accepte de recevoir des notifications par email concernant de nouveaux candidats et des conseils de recrutement
                </Label>
              </div>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Prochaines étapes</h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Votre compte sera créé et vous recevrez un email de confirmation</li>
                <li>• Votre établissement sera vérifié par notre équipe</li>
                <li>• Une fois validé, vous pourrez publier vos premières offres</li>
                <li>• Commencez à recevoir des candidatures qualifiées</li>
              </ul>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg">
              <h3 className="font-medium text-orange-900 mb-2">Processus de vérification</h3>
              <p className="text-sm text-orange-800">
                Pour garantir la qualité de notre plateforme, tous les établissements sont vérifiés avant activation. 
                Ce processus prend généralement 24-48h ouvrées.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Recrutez avec Tiillo</h1>
          <p className="text-gray-600">Créez votre compte établissement et trouvez les meilleurs candidats</p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step) => (
              <div key={step.number} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  currentStep >= step.number 
                    ? 'bg-green-600 text-white' 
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
              className="h-2 bg-green-600 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
            <div className="h-2 bg-gray-200 rounded-full flex-1" />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Étape {currentStep}: {steps[currentStep - 1].title}</CardTitle>
            <CardDescription>
              {currentStep === 1 && "Créons votre compte responsable"}
              {currentStep === 2 && "Parlez-nous de votre établissement"}
              {currentStep === 3 && "Où se trouve votre établissement ?"}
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
                <Button onClick={nextStep} className="bg-green-600 hover:bg-green-700">
                  Suivant
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  disabled={isLoading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isLoading ? 'Création en cours...' : 'Créer mon compte établissement'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Vous avez déjà un compte ?{' '}
            <a href="/etablissement/connexion" className="text-green-600 hover:underline">
              Connectez-vous ici
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
