import { test, expect } from '@playwright/test';

const randomSuffix = () => Math.random().toString(36).slice(2, 8);

test.describe('Full establishment to candidate flow', () => {
  test('should create establishment, offer, candidate and application', async ({ request }) => {
    const suffix = randomSuffix();

    const establishmentPayload = {
      firstName: 'Mario',
      lastName: 'Bianchi',
      email: `ristorante.balagna+${suffix}@example.com`,
      password: 'SecurePass123',
      phone: '0611223344',
      companyName: 'Ristorante Balagna',
      companyType: 'Restaurant gastronomique',
      siret: '12345678900011',
      website: 'https://balagna.test',
      description: 'Cuisine corse moderne avec produits locaux.',
      address: '12 Rue des Saveurs',
      city: 'Calvi',
      postalCode: '20260',
      acceptTerms: 'true',
      acceptNotifications: 'true'
    };

    const establishmentResponse = await request.post('/api/etablissement/inscription', {
      multipart: establishmentPayload,
    });

    expect(establishmentResponse.status(), 'establishment creation').toBe(201);
    const establishmentData = await establishmentResponse.json();
    const recruiterId: string = establishmentData.user.id;

    expect.soft(establishmentData.user.companyName).toBe('Ristorante Balagna');

    // Create accommodations T1 and T2
    const accommodations = [
      {
        name: 'T1 Balagna',
        type: 'appartement',
        capacity: 2,
        description: 'Appartement T1 confortable au cœur de Calvi.',
        surface: 45,
        monthlyRent: 780,
      },
      {
        name: 'T2 Balagna',
        type: 'appartement',
        capacity: 4,
        description: 'Appartement T2 lumineux avec vue mer.',
        surface: 65,
        monthlyRent: 980,
      },
    ];

    for (const accommodation of accommodations) {
      const response = await request.post('/api/accommodations', {
        data: {
          recruiterId,
          name: accommodation.name,
          type: accommodation.type,
          capacity: accommodation.capacity,
          description: accommodation.description,
          surface: accommodation.surface,
          monthlyRent: accommodation.monthlyRent,
          hasKitchen: true,
          hasPrivateBathroom: true,
          hasWifi: true,
          hasHeating: true,
          utilitiesIncluded: true,
          cleaningIncluded: true,
          linensProvided: true,
        },
      });
      expect(response.status(), `accommodation ${accommodation.name}`).toBe(200);
      const data = await response.json();
      expect.soft(data.success).toBeTruthy();
    }

    // Fetch positions and choose "Chef de rang" if available
    const positionsResponse = await request.get('/api/positions?isActive=true');
    expect(positionsResponse.status(), 'positions fetch').toBe(200);
    const positionsData = await positionsResponse.json();
    const chefDeRang = positionsData.positions.find((pos: any) => pos.name.toLowerCase().includes('chef de rang')) ?? positionsData.positions[0];
    expect(chefDeRang, 'Chef de rang position exists').toBeTruthy();

    // Create job offer
    const jobOfferResponse = await request.post('/api/etablissement/offres', {
      data: {
        recruiterId,
        title: 'Chef de rang',
        positionId: chefDeRang.id,
        description: 'Gestion de la salle et coordination du service.',
        requirements: '3 ans d\'expérience en restauration haut de gamme.',
        contractType: 'CDI',
        salary: '2800 EUR',
        location: 'Calvi, Corse',
        startDate: new Date().toISOString(),
        endDate: null,
        category: 'Service en salle',
        languages: ['Français', 'Anglais'],
        benefits: ['Logement fourni', 'Repas inclus'],
        includesAccommodation: true,
        workSchedule: '39h hebdomadaires',
        workEnvironmentDescription: 'Équipe passionnée, salle panoramique.',
        accommodationDescription: 'Logements T1 et T2 dédiés au personnel.'
      }
    });

    expect(jobOfferResponse.status(), 'job offer creation').toBe(200);
    const jobOfferData = await jobOfferResponse.json();
    const jobOfferId: string = jobOfferData.offer.id;

    // Create candidate via registration endpoint
    const candidateEmail = `jean.testeur+${suffix}@ex.com`;
    const candidateMultipart = {
      firstName: 'Jean',
      lastName: 'Testeur',
      email: candidateEmail,
      password: 'Candidate123!',
      confirmPassword: 'Candidate123!',
      phone: '0699887766',
      dateOfBirth: '1995-05-15',
      gender: 'M',
      address: '8 Rue des Toqués',
      city: 'Calvi',
      postalCode: '20260',
      availability: 'Immédiate',
      workType: JSON.stringify(['CDI', 'Saisonnier']),
      experience: '5 ans en restauration',
      desiredPositions: JSON.stringify(['Chef de rang']),
      skills: JSON.stringify(['Service client', 'Organisation']),
      languages: JSON.stringify({ francais: 'courant', anglais: 'intermédiaire' }),
      desiredSalary: '2600',
      acceptTerms: 'true',
      acceptNotifications: 'true'
    };

    const candidateResponse = await request.post('/api/candidat/inscription', {
      multipart: candidateMultipart,
    });

    expect(candidateResponse.status(), 'candidate creation').toBe(201);
    const candidateData = await candidateResponse.json();
    const candidateId: string = candidateData.user.id;

    // Candidate applies to offer
    const applicationResponse = await request.post('/api/candidat/postuler', {
      data: {
        candidateId,
        jobOfferId,
        message: 'Disponible rapidement pour rejoindre votre équipe.',
      },
    });

    expect(applicationResponse.status(), 'application creation').toBe(201);
    const applicationData = await applicationResponse.json();
    expect(applicationData.application.jobOffer.id).toBe(jobOfferId);
    expect(applicationData.application.status).toBe('pending');

    // Recruiter should see application via API
    const recruiterApplications = await request.get(`/api/job-applications?recruiterId=${recruiterId}&include=candidate,jobOffer`);
    expect(recruiterApplications.status(), 'recruiter applications fetch').toBe(200);
    const recruiterApplicationsData = await recruiterApplications.json();
    const found = recruiterApplicationsData.applications?.some((app: any) => app.candidateId === candidateId && app.jobOfferId === jobOfferId);
    expect(found, 'application visible to recruiter').toBeTruthy();
  });
});
