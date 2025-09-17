

'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminJobModeration from '@/components/ui/admin-job-moderation';

export default function AdminJobsPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminId, setAdminId] = useState<string>('');

  useEffect(() => {
    const adminSession = localStorage.getItem('adminSession');
    const storedAdminId = localStorage.getItem('adminId');
    
    if (!adminSession || adminSession !== 'true' || !storedAdminId) {
      router.push('/admin/login');
    } else {
      setIsAuthenticated(true);
      setAdminId(storedAdminId);
    }
  }, [router]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Modération des offres d'emploi</h1>
          <p className="text-gray-600 mt-2">Validez ou rejetez les offres d'emploi soumises par les établissements</p>
        </div>
      </div>

      <AdminJobModeration adminId={adminId} />
    </div>
  );
}

