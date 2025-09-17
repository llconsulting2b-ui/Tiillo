'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import EstablishmentDashboardNew from '@/components/ui/establishment-dashboard-new';

interface UserSession {
  id: string;
  name: string;
  email: string;
  type: string;
  companyName: string;
  isVerified: boolean;
}

export default function EstablishmentDashboard() {
  const router = useRouter();
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem('userSession');
    if (!session) {
      router.push('/etablissement/connexion');
      return;
    }

    const userSessionData = JSON.parse(session);
    if (userSessionData.type !== 'establishment') {
      router.push('/etablissement/connexion');
      return;
    }

    setUserSession(userSessionData);
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!userSession) {
    return null;
  }

  return <EstablishmentDashboardNew userSession={userSession} />;
}