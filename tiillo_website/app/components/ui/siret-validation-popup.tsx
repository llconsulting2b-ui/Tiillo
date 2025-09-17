
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface SiretValidationPopupProps {
  userSession: {
    id: string;
    email: string;
    companyName?: string;
  };
  onValidationComplete?: () => void;
}

interface SiretValidationStatus {
  needsValidation: boolean;
  hasRejectedSiret: boolean;
  rejectionReason?: string;
  currentSiret?: string;
}

export default function SiretValidationPopup({ 
  userSession, 
  onValidationComplete 
}: SiretValidationPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [siret, setSiret] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationStatus, setValidationStatus] = useState<SiretValidationStatus | null>(null);

  useEffect(() => {
    checkSiretValidationStatus();
  }, [userSession.id]);

  const checkSiretValidationStatus = async () => {
    try {
      const response = await fetch(`/api/etablissement/siret/validation-status?userId=${userSession.id}`);
      if (response.ok) {
        const data = await response.json();
        setValidationStatus(data.status);
        
        // Afficher le popup si validation nécessaire ou SIRET rejeté
        if (data.status.needsValidation || data.status.hasRejectedSiret) {
          setIsOpen(true);
          if (data.status.currentSiret) {
            setSiret(data.status.currentSiret);
          }
        }
      }
    } catch (error) {
      console.error('Erreur vérification statut SIRET:', error);
    }
  };

  const handleSiretSubmission = async () => {
    if (!siret.trim()) {
      toast.error('Veuillez saisir un numéro SIRET');
      return;
    }

    // Validation basique du SIRET (14 chiffres)
    if (!/^\d{14}$/.test(siret.replace(/\s/g, ''))) {
      toast.error('Le SIRET doit contenir exactement 14 chiffres');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/etablissement/siret/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userSession.id,
          siret: siret.replace(/\s/g, '') // Supprimer les espaces
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('SIRET soumis pour validation. Vous recevrez une confirmation sous 24h.');
        setIsOpen(false);
        onValidationComplete?.();
      } else {
        toast.error(data.error || 'Erreur lors de la soumission du SIRET');
      }
    } catch (error) {
      console.error('Erreur soumission SIRET:', error);
      toast.error('Erreur lors de la soumission du SIRET');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatSiret = (value: string) => {
    // Supprimer tous les caractères non numériques
    const cleaned = value.replace(/\D/g, '');
    // Ajouter des espaces tous les 3 chiffres
    const formatted = cleaned.replace(/(\d{3})(?=\d)/g, '$1 ');
    return formatted;
  };

  const handleSiretChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatSiret(e.target.value);
    if (formatted.replace(/\s/g, '').length <= 14) {
      setSiret(formatted);
    }
  };

  if (!validationStatus || (!validationStatus.needsValidation && !validationStatus.hasRejectedSiret)) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      // Empêcher la fermeture si c'est obligatoire
      if (!open && validationStatus.needsValidation && !validationStatus.hasRejectedSiret) {
        return;
      }
      setIsOpen(open);
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-orange-600" />
            <span>
              {validationStatus.hasRejectedSiret ? 'Corriger votre SIRET' : 'Validation SIRET requise'}
            </span>
          </DialogTitle>
          <DialogDescription>
            {validationStatus.hasRejectedSiret ? (
              'Votre SIRET a été rejeté et doit être corrigé pour continuer à utiliser la plateforme.'
            ) : (
              'Pour publier des offres d\'emploi, vous devez fournir un SIRET valide qui sera vérifié par notre équipe.'
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Alerte en cas de rejet */}
          {validationStatus.hasRejectedSiret && validationStatus.rejectionReason && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>Raison du rejet :</strong> {validationStatus.rejectionReason}
              </AlertDescription>
            </Alert>
          )}

          {/* Champ SIRET */}
          <div className="space-y-2">
            <Label htmlFor="siret">Numéro SIRET (14 chiffres)</Label>
            <Input
              id="siret"
              type="text"
              placeholder="000 000 000 00000"
              value={siret}
              onChange={handleSiretChange}
              className="font-mono"
              maxLength={17} // 14 chiffres + 3 espaces
            />
            <p className="text-xs text-gray-600">
              Le SIRET identifie votre établissement. Il sera vérifié dans les bases officielles.
            </p>
          </div>

          {/* Informations sur le processus */}
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Processus de validation :</strong>
              <ul className="mt-2 space-y-1 text-sm">
                <li>• Vérification automatique dans la base SIRENE</li>
                <li>• Validation manuelle par notre équipe</li>
                <li>• Confirmation par email sous 24h</li>
              </ul>
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="flex-col space-y-2">
          <Button 
            onClick={handleSiretSubmission} 
            disabled={isSubmitting || !siret.trim()}
            className="w-full bg-orange-600 hover:bg-orange-700"
          >
            {isSubmitting ? 'Soumission en cours...' : 'Soumettre pour validation'}
          </Button>
          
          {/* Permettre la fermeture seulement si ce n'est pas obligatoire */}
          {validationStatus.hasRejectedSiret && (
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="w-full"
            >
              Fermer (correction plus tard)
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
