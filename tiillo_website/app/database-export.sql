-- Tiillo local dataset export
-- Pre-requisites: run `npx prisma db push` (or `yarn db:push`) to create the schema

BEGIN;

-- Base positions
INSERT INTO "Position" (id, name, category, description, "isActive", "createdAt", "updatedAt") VALUES
  ('pos_local_serveur', 'Serveur', 'Service', 'Service en salle pour restaurant et bar.', true, NOW(), NOW()),
  ('pos_local_chef', 'Chef de cuisine', 'Cuisine', 'Gestion de brigade et menus.', true, NOW(), NOW()),
  ('pos_local_barman', 'Barman', 'Bar', 'Preparation des boissons et accueil bar.', true, NOW(), NOW()),
  ('pos_local_reception', 'Receptionniste', 'Accueil', 'Accueil des clients et gestion des arrivees.', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Users (passwords hashed with bcrypt, see INSTALLATION_LOCALE.md for clear text)
INSERT INTO "User" (id, email, password, role, "firstName", "lastName", name, "createdAt", "updatedAt") VALUES
  ('usr_local_admin', 'admin@tiillo.com', '$2a$10$uDU6TapU6NYahxD53tve5O17oCRcdpx0f1FZjEeF9nKQLj/oB1hse', 'admin', 'Admin', 'Local', 'Admin Tiillo', NOW(), NOW()),
  ('usr_local_recruiter', 'test@restaurant.com', '$2a$10$K8aq5Dg4aVhHYO2T6FHVb.aRgKYxfPCat7VbXdaM/jbT.kBWZIi02', 'recruiter', 'Claire', 'Martin', 'Restaurant Demo', NOW(), NOW()),
  ('usr_local_candidate', 'marie.dupont@email.com', '$2a$10$Ts8Yra2ZaY8ShJgid3ZCPOm7TlMJwEKUlyiawi1SaFD6nfm1M4BCy', 'user', 'Marie', 'Dupont', 'Marie Dupont', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Recruiter profile
INSERT INTO "RecruiterProfile" (
  id, "userId", "companyName", "companyType", siret, phone, address, city, "postalCode", website,
  description, "establishmentPhotos", "hasAccommodation", "accommodationDetails", "accommodationPhotos",
  "hasTransport", "hasMeals", "hasUniform", "hasTraining", benefits, "workEnvironment", "teamSize",
  "cityInfo", "nearbyAttractions", "publicTransport", "isVerified", rating, "totalReviews",
  "createdAt", "updatedAt"
) VALUES (
  'rec_prof_local',
  'usr_local_recruiter',
  'Restaurant Demo',
  'restaurant',
  '12345678900011',
  '0611223344',
  '10 Rue du Port',
  'Ajaccio',
  '20000',
  'https://restaurant-demo.local',
  'Restaurant saisonnier face a la mer.',
  ARRAY[]::text[],
  true,
  'Studios partages pour le personnel.',
  ARRAY[]::text[],
  false,
  true,
  true,
  true,
  ARRAY['Repas inclus', 'Equipe familiale'],
  'Service dynamique face a la mer.',
  15,
  'Station balneaire en Corse.',
  ARRAY['Plage', 'Port'],
  'Bus urbain a proximite.',
  true,
  4.2,
  12,
  NOW(),
  NOW()
) ON CONFLICT ("userId") DO NOTHING;

-- Candidate profile
INSERT INTO "CandidateProfile" (
  id, "userId", phone, "dateOfBirth", gender, address, city, "postalCode", experience,
  skills, languages, availability, "workType", "desiredPositions", "desiredSalary",
  "isActive", "isVerified", rating, "totalReviews", "createdAt", "updatedAt"
) VALUES (
  'cand_prof_local',
  'usr_local_candidate',
  '0601020304',
  '1995-03-15',
  'F',
  '5 Avenue du Soleil',
  'Bastia',
  '20200',
  '3 ans en restauration',
  ARRAY['Service en salle', 'Gestion des clients', 'Encaissement'],
  '{"francais":5,"anglais":3,"italien":2}'::jsonb,
  'Immediate',
  ARRAY['seasonal','temporary'],
  ARRAY['Serveur'],
  1800,
  true,
  true,
  4.5,
  10,
  NOW(),
  NOW()
) ON CONFLICT ("userId") DO NOTHING;

-- Candidate desired positions
INSERT INTO "CandidateDesiredPosition" (id, "candidateProfileId", "positionId") VALUES
  ('cand_des_pos_local', 'cand_prof_local', 'pos_local_serveur')
ON CONFLICT ("candidateProfileId", "positionId") DO NOTHING;

-- Job offer
INSERT INTO "JobOffer" (
  id, title, position, "positionId", category, description, requirements, "contractType",
  salary, location, "startDate", "endDate", "positionPhotos", "workToolsPhotos",
  "workEnvironmentDescription", benefits, "workSchedule", dresscode, "physicalRequirements",
  languages, "includesAccommodation", "accommodationDescription", "isUrgent", "isActive",
  "moderationStatus", "recruiterId", "viewCount", "applicationCount", "createdAt", "updatedAt"
) VALUES (
  'job_offer_local_serveur',
  'Serveur(se) saisonnier(e)',
  'Serveur',
  'pos_local_serveur',
  'Service',
  'Service en salle pour restaurant saisonnier avec vue mer.',
  'Experience 1 an, anglais intermediaire.',
  'seasonal',
  '1800 EUR nets + pourboires',
  'Ajaccio, Corse',
  '2024-06-01',
  '2024-09-30',
  ARRAY[]::text[],
  ARRAY[]::text[],
  'Terrasse panoramique de 80 couverts.',
  ARRAY['Logement sur place', 'Repas inclus'],
  '39h par semaine, 2 jours off',
  'Tenue fournie',
  'Station debout prolongee',
  ARRAY['Francais', 'Anglais'],
  true,
  'Studios partages avec cuisine equipee.',
  true,
  true,
  'approved',
  'usr_local_recruiter',
  0,
  0,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Job application
INSERT INTO "JobApplication" (id, message, status, "appliedAt", "candidateId", "jobOfferId") VALUES
  (
    'job_app_local_marie',
    'Bonjour, je suis disponible des maintenant pour la saison estivale.',
    'pending',
    NOW(),
    'usr_local_candidate',
    'job_offer_local_serveur'
  )
ON CONFLICT ("candidateId", "jobOfferId") DO NOTHING;

-- Subscriptions
INSERT INTO "Subscription" (id, type, "userType", price, currency, interval, status, features, "userId", "createdAt", "updatedAt") VALUES
  ('sub_local_candidate', 'premium', 'candidate', 9.99, 'EUR', 'monthly', 'active', '{"applications":10,"matching":true}'::jsonb, 'usr_local_candidate', NOW(), NOW()),
  ('sub_local_recruiter', 'business', 'recruiter', 59.9, 'EUR', 'monthly', 'active', '{"jobPosts":10,"analytics":true,"support":"priority"}'::jsonb, 'usr_local_recruiter', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

COMMIT;
