
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { 
  User, 
  Briefcase, 
  MapPin,
  Calendar,
  Star,
  FileText,
  Plus
} from 'lucide-react';

interface UserSession {
  id: string;
  name: string;
  email: string;
  type: string;
  companyName?: string;
}

interface ContractPreFill {
  candidateId: string;
  candidateName: string;
  jobOfferId: string;
  title: string;
  position: string;
  description?: string;
  contractType: string;
  salary?: string;
  location: string;
}

interface AcceptedApplication {
  id: string;
  appliedAt: string;
  candidate: {
    id: string;
    name: string;
    email: string;
    candidateProfile?: {
      phone?: string;
      city?: string;
      experience?: string;
      skills?: string[];
      rating?: number;
      isVerified?: boolean;
    };
  };
  jobOffer: {
    id: string;
    title: string;
    position: string;
    contractType: string;
    salary?: string;
    location: string;
    description: string;
  };
  contractPreFill: ContractPreFill;
}

interface AcceptedApplicationsWithoutContractProps {
  userSession: UserSession | null;
  onCreateContract: (contractData: ContractPreFill) => void;
}

export default function AcceptedApplicationsWithoutContract({ 
  userSession, 
  onCreateContract 
}: AcceptedApplicationsWithoutContractProps) {
  const [applications, setApplications] = useState<AcceptedApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (userSession) {
      loadAcceptedApplications();
    }
  }, [userSession]);

  const loadAcceptedApplications = async () => {
    if (!userSession) return;
    
    try {
      const response = await fetch(`/api/contracts/accepted-applications?recruiterId=${userSession.id}`);
      
      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des candidatures acceptées:', error);
      toast.error('Erreur lors du chargement des candidatures');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-8">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Aucune candidature acceptée sans contrat
        </h3>
        <p className="text-gray-600">
          Les candidatures acceptées sans contrat apparaîtront ici pour que vous puissiez créer facilement des contrats
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 mb-4">
        {applications.length} candidature{applications.length > 1 ? 's' : ''} acceptée{applications.length > 1 ? 's' : ''} en attente de contrat
      </div>
      
      {applications.map((application) => (
        <Card key={application.id} className="border-l-4 border-l-emerald-500 hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="flex items-start space-x-4 flex-1">
                <Avatar className="w-10 h-10">
                  <AvatarFallback>
                    {application.candidate.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold">{application.candidate.name}</h3>
                    {application.candidate.candidateProfile?.isVerified && (
                      <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                        ✓ Vérifié
                      </Badge>
                    )}
                    <Badge className="bg-emerald-100 text-emerald-800 text-xs">
                      Candidature acceptée
                    </Badge>
                  </div>
                  
                  <p className="text-gray-600 font-medium mb-2">{application.jobOffer.title}</p>
                  <p className="text-sm text-gray-500 mb-3">{application.candidate.email}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500 mb-3">
                    <span className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {application.candidate.candidateProfile?.city || 'Non spécifié'}
                    </span>
                    <span className="flex items-center">
                      <Briefcase className="w-4 h-4 mr-1" />
                      {application.jobOffer.position}
                    </span>
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(application.appliedAt).toLocaleDateString('fr-FR')}
                    </span>
                    <span className="flex items-center">
                      <Star className="w-4 h-4 mr-1" />
                      {application.candidate.candidateProfile?.rating || 0}/5
                    </span>
                  </div>

                  {/* Informations sur l'offre */}
                  <div className="bg-gray-50 p-3 rounded-lg text-sm">
                    <h4 className="font-medium text-gray-700 mb-1">Détails de l'offre :</h4>
                    <div className="grid grid-cols-2 gap-2 text-gray-600">
                      <span><strong>Type :</strong> {application.jobOffer.contractType}</span>
                      {application.jobOffer.salary && (
                        <span><strong>Salaire :</strong> {application.jobOffer.salary}</span>
                      )}
                      <span><strong>Lieu :</strong> {application.jobOffer.location}</span>
                    </div>
                  </div>

                  {/* Compétences du candidat */}
                  {application.candidate.candidateProfile?.skills && application.candidate.candidateProfile.skills.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-1">Compétences :</h4>
                      <div className="flex flex-wrap gap-1">
                        {application.candidate.candidateProfile.skills.slice(0, 4).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {application.candidate.candidateProfile.skills.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{application.candidate.candidateProfile.skills.length - 4}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <Button 
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => onCreateContract(application.contractPreFill)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Créer le contrat
                </Button>
                
                <p className="text-xs text-gray-400 mt-2">
                  Accepté le {new Date(application.appliedAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
