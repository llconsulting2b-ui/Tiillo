
'use client';

import Link from 'next/link';

export default function AdminDashboard() {

  const dashboardCards = [
    {
      title: 'Gestion des Utilisateurs',
      description: 'Gérer les candidats et employeurs',
      href: '/admin/users',
      color: 'bg-blue-500',
    },
    {
      title: 'Offres d\'Emploi',
      description: 'Modérer et approuver les offres',
      href: '/admin/jobs',
      color: 'bg-green-500',
    },
    {
      title: 'Abonnements',
      description: 'Gérer les abonnements et facturations',
      href: '/admin/subscriptions',
      color: 'bg-purple-500',
    },
    {
      title: 'Analytics',
      description: 'Statistiques et analyses',
      href: '/admin/analytics',
      color: 'bg-orange-500',
    },
    {
      title: 'Modération',
      description: 'Modérer le contenu de la plateforme',
      href: '/admin/moderation',
      color: 'bg-red-500',
    },
    {
      title: 'Matching',
      description: 'Gérer les correspondances IA',
      href: '/admin/matching',
      color: 'bg-indigo-500',
    },
  ];

  return (
    <div>
      <div className="max-w-7xl mx-auto">
        {/* Vue d'ensemble */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Tableau de bord
          </h2>
          <p className="text-gray-600">
            Gérez votre plateforme Tiillo depuis ce tableau de bord administrateur
          </p>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Utilisateurs Total</p>
                <p className="text-3xl font-bold text-gray-900">1,234</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2">
              <span className="text-sm text-green-500">+12%</span>
              <span className="text-sm text-gray-500 ml-2">vs mois dernier</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Offres Actives</p>
                <p className="text-3xl font-bold text-gray-900">567</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2">
              <span className="text-sm text-green-500">+8%</span>
              <span className="text-sm text-gray-500 ml-2">cette semaine</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Abonnés Premium</p>
                <p className="text-3xl font-bold text-gray-900">89</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2">
              <span className="text-sm text-green-500">+15%</span>
              <span className="text-sm text-gray-500 ml-2">ce mois</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Modération</p>
                <p className="text-3xl font-bold text-gray-900">12</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.734-.833-2.464 0L4.348 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center mt-2">
              <span className="text-sm text-gray-500">En attente</span>
            </div>
          </div>
        </div>

        {/* Navigation principale */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboardCards.map((card) => (
            <Link key={card.href} href={card.href}>
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow cursor-pointer overflow-hidden">
                <div className={`h-2 ${card.color}`}></div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{card.title}</h3>
                  <p className="text-gray-600 mb-4">{card.description}</p>
                  <div className="flex items-center text-orange-600 font-medium">
                    Accéder
                    <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
