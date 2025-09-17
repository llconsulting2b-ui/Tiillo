
# TIILLO - Guide Complet du Projet
## Plateforme de Recrutement pour l'Hôtellerie-Restauration (HCR)

---

# Table des Matières

1. [Présentation du Projet](#1-présentation-du-projet)
2. [Architecture Technique](#2-architecture-technique)
3. [Interface Publique](#3-interface-publique)
4. [Espace Candidats](#4-espace-candidats)
5. [Espace Établissements](#5-espace-établissements)
6. [Back Office Administrateur](#6-back-office-administrateur)
7. [Système de Messagerie](#7-système-de-messagerie)
8. [Gestion des Contrats](#8-gestion-des-contrats)
9. [Fonctionnalités Avancées](#9-fonctionnalités-avancées)
10. [Guide d'Utilisation](#10-guide-dutilisation)

---

## 1. Présentation du Projet

### 1.1 Vision et Objectifs

**Tiillo** est une plateforme révolutionnaire de recrutement spécialement conçue pour le secteur de l'hôtellerie-restauration (HCR). L'objectif principal est de faciliter et d'optimiser le processus de recrutement en créant un écosystème complet qui connecte intelligemment les candidats et les employeurs du secteur HCR.

### 1.2 Problématiques Résolues

- **Spécialisation sectorielle** : Contrairement aux plateformes généralistes, Tiillo comprend parfaitement les spécificités du secteur HCR
- **Matching intelligent** : Algorithme de correspondance basé sur les compétences, l'expérience et les préférences
- **Visibilité complète** : Les candidats peuvent découvrir l'environnement de travail, les avantages et même l'hébergement proposé
- **Communication directe** : Système de messagerie intégré pour faciliter les échanges
- **Gestion complète** : Du premier contact jusqu'à la signature du contrat

### 1.3 Public Cible

- **Candidats** : Professionnels cherchant des opportunités dans l'HCR (chefs, serveurs, réceptionnistes, personnel d'étage, etc.)
- **Établissements** : Restaurants, hôtels, cafés, bars, traiteurs cherchant à recruter
- **Administrateurs** : Équipe Tiillo gérant la plateforme

### 1.4 Valeurs Ajoutées

- **Transparence** : Information complète sur les postes et établissements
- **Efficacité** : Processus de recrutement accéléré
- **Qualité** : Matching basé sur la compatibilité réelle
- **Support** : Accompagnement tout au long du processus

---

## 2. Architecture Technique

### 2.1 Stack Technologique

#### Frontend
- **Framework** : Next.js 14 avec App Router
- **UI Components** : Shadcn/UI + Radix UI
- **Styling** : Tailwind CSS
- **Animations** : Framer Motion
- **State Management** : React Hooks + Zustand
- **Forms** : React Hook Form + Zod

#### Backend
- **API** : Next.js API Routes
- **Base de données** : PostgreSQL
- **ORM** : Prisma
- **Authentification** : NextAuth.js
- **Stockage fichiers** : AWS S3

#### Outils de développement
- **TypeScript** : Typage statique
- **ESLint** : Linting du code
- **Prisma Studio** : Interface BDD
- **Git** : Versioning

### 2.2 Base de Données - Modèle de Données

#### Utilisateurs et Authentification
```prisma
model User {
  // Informations de base
  id, name, email, password
  firstName, lastName
  role // user, recruiter, admin
  
  // Relations
  candidateProfile, recruiterProfile
  applications, jobOffers
  messages, conversations
  contracts
}
```

#### Profils Candidats
```prisma
model CandidateProfile {
  // Informations personnelles
  phone, dateOfBirth, gender
  address, city, postalCode
  
  // Profil professionnel
  experience, skills, languages
  availability, workType
  desiredPositions, desiredSalary
  
  // Documents
  cv // URL vers le CV stocké
  
  // Système de notation
  rating, totalReviews
  isActive, isVerified
}
```

#### Profils Établissements
```prisma
model RecruiterProfile {
  // Informations entreprise
  companyName, companyType, siret
  address, city, website
  description, logo
  
  // Nouvelles fonctionnalités détaillées
  establishmentPhotos // Photos de l'établissement
  
  // Services proposés
  hasAccommodation, accommodationDetails
  accommodationPhotos // Photos obligatoires si hébergement
  hasTransport, hasMeals, hasUniform, hasTraining
  
  // Avantages et environnement
  benefits, workEnvironment, teamSize
  
  // Informations ville et loisirs
  cityInfo, nearbyAttractions, publicTransport
  
  // Système de notation
  rating, totalReviews, isVerified
}
```

#### Offres d'Emploi Détaillées
```prisma
model JobOffer {
  // Informations de base
  title, position, category
  description, requirements
  contractType, salary, location
  startDate, endDate
  
  // Nouvelles fonctionnalités visuelles
  positionPhotos // Photos du poste de travail
  workToolsPhotos // Photos des outils/équipements
  workEnvironmentDescription
  
  // Détails du poste
  benefits, workSchedule, dresscode
  physicalRequirements, languages
  
  // Hébergement pour ce poste
  includesAccommodation, accommodationDescription
  
  // Métadonnées
  isUrgent, isActive, viewCount, applicationCount
}
```

### 2.3 Sécurité

- **Authentification** : Sessions sécurisées avec NextAuth.js
- **Autorisation** : Contrôle d'accès basé sur les rôles
- **Protection CSRF** : Tokens anti-CSRF
- **Validation** : Validation côté serveur avec Zod
- **Chiffrement** : Mots de passe hashés avec bcrypt

---

## 3. Interface Publique

### 3.1 Page d'Accueil

#### Section Hero
- **Titre accrocheur** : "Le recrutement HCR réinventé"
- **Sous-titre** : "Application Mobile Disponible"
- **Description** : Explication du matching intelligent
- **Image de fond** : Cuisine professionnelle en action
- **Boutons d'action** :
  - Télécharger l'app (iOS/Android)
  - Accès Candidat
  - Accès Établissement

#### Section Statistiques
Présentation des chiffres clés :
- Nombre de candidats inscrits
- Nombre d'établissements partenaires
- Nombre de recrutements réussis
- Taux de satisfaction

#### Section Fonctionnalités
Grille des principales fonctionnalités :
- Matching intelligent
- Profils détaillés
- Communication directe
- Gestion des contrats

### 3.2 Navigation

#### Menu Principal
- **Accueil** : Retour à la page principale
- **Fonctionnalités** : Détail des services
- **Candidats** : Information pour les candidats
- **Employeurs** : Information pour les établissements
- **Contact** : Formulaire de contact

#### Actions Rapides
- **Télécharger l'app** : Redirection App Store/Play Store
- **Connexion Candidat** : Accès espace candidat
- **Connexion Établissement** : Accès espace établissement
- **Admin** : Accès back office (discret)

### 3.3 Pages d'Information

#### Page Candidats
- Avantages pour les candidats
- Processus d'inscription
- Types de postes disponibles
- Témoignages

#### Page Employeurs
- Avantages pour les établissements
- Processus de recrutement
- Options d'abonnement
- Cas d'usage

#### Page Fonctionnalités
- Détail des fonctionnalités
- Comparatif avec la concurrence
- Captures d'écran de l'interface

### 3.4 Footer

- Liens institutionnels
- Réseaux sociaux
- Mentions légales
- Logo Tiillo optimisé (750x250px)

---

## 4. Espace Candidats

### 4.1 Authentification

#### Inscription
**Formulaire en plusieurs étapes** :

**Étape 1 - Informations de base** :
- Prénom et nom
- Email et mot de passe
- Confirmation mot de passe

**Étape 2 - Informations personnelles** :
- Téléphone
- Date de naissance
- Genre (optionnel)
- Adresse complète

**Étape 3 - Profil professionnel** :
- Expérience (débutant, 1-3 ans, 3-5 ans, 5+ ans)
- Compétences (liste prédéfinie + personnalisées)
- Langues parlées avec niveau
- Disponibilité
- Types de contrats souhaités
- Postes recherchés
- Salaire souhaité

**Étape 4 - Documents** :
- Upload du CV (PDF obligatoire)
- Photo de profil (optionnelle)

#### Connexion
- Email/mot de passe
- Lien "mot de passe oublié"
- Option "se souvenir de moi"

### 4.2 Tableau de Bord Candidat

#### Vue d'Ensemble
**Métriques personnelles** :
- Profil complété à X%
- Nombre de candidatures envoyées
- Nombre de réponses reçues
- Taux de succès

**Actions rapides** :
- Modifier le profil
- Rechercher des offres
- Voir les messages
- Consulter les candidatures

#### Onglet "Profil"
**Informations affichées** :
- Photo et informations de base
- Expérience et compétences
- Langues et disponibilité
- CV téléchargé
- Évaluations reçues

**Actions possibles** :
- Modifier toutes les informations
- Changer la photo
- Mettre à jour le CV
- Gérer la visibilité du profil

#### Onglet "Recherche d'Offres"
**Fonctionnalités de recherche** :
- Filtres par localisation
- Filtres par type de poste
- Filtres par type de contrat
- Filtres par salaire
- Tri par pertinence/date

**Affichage des offres** :
- **Cartes détaillées** avec :
  - Logo de l'établissement
  - Titre du poste et description
  - Localisation et salaire
  - Photos du poste de travail
  - Photos des outils/équipements
  - Détails de l'hébergement si proposé
  - Avantages spécifiques
  - Badge "urgent" si applicable

**Actions sur les offres** :
- Voir le détail complet
- Postuler directement
- Sauvegarder en favoris
- Partager l'offre

#### Onglet "Mes Candidatures"
**Statuts des candidatures** :
- **En attente** : Candidature envoyée, pas de réponse
- **Vue** : L'employeur a consulté la candidature
- **Entretien** : Entretien programmé
- **Acceptée** : Candidature retenue
- **Refusée** : Candidature déclinée

**Pour chaque candidature** :
- Détails de l'offre
- Date de candidature
- Statut actuel
- Messages échangés
- Actions possibles (retirer, relancer)

#### Onglet "Messages"
**Système de messagerie intégré** :
- Conversations avec les établissements
- Historique complet des échanges
- Notifications en temps réel
- Possibilité d'envoyer des pièces jointes
- Organisation par offre d'emploi

#### Onglet "Contrats"
**Gestion des contrats** :
- Contrats en cours de négociation
- Contrats signés
- Historique des contrats
- Évaluations post-mission

### 4.3 Processus de Candidature

#### 1. Recherche et Découverte
Le candidat navigue parmi les offres grâce aux filtres et trouve des opportunités correspondant à son profil.

#### 2. Consultation Détaillée
**L'offre détaillée affiche** :
- **Description complète du poste**
- **Photos du lieu de travail** et des équipements
- **Informations sur l'établissement** :
  - Photos de l'établissement
  - Services proposés (hébergement, transport, repas)
  - Avantages (mutuelle, tickets restaurant)
  - Informations sur la ville et attractions locales
- **Hébergement** (si proposé) :
  - Photos des logements
  - Description détaillée
  - Conditions d'accès

#### 3. Candidature
- Candidature en un clic si le profil est complet
- Possibilité d'ajouter une lettre de motivation personnalisée
- Envoi automatique du CV et des informations de profil

#### 4. Suivi
- Notifications à chaque évolution de statut
- Possibilité d'échanger directement avec l'employeur
- Planification d'entretiens via la plateforme

---

## 5. Espace Établissements

### 5.1 Authentification

#### Inscription Établissement
**Processus en étapes** :

**Étape 1 - Informations légales** :
- Nom de l'établissement
- Type d'établissement (restaurant, hôtel, café, bar, etc.)
- SIRET
- Adresse complète

**Étape 2 - Contact** :
- Prénom et nom du responsable
- Email et mot de passe
- Téléphone
- Site web (optionnel)

**Étape 3 - Présentation** :
- Description de l'établissement
- Upload du logo
- Photos de l'établissement (3 minimum)

**Étape 4 - Services et Avantages** :
- Services proposés aux employés
- Avantages sociaux
- Informations sur l'hébergement si applicable

#### Connexion
Similaire aux candidats avec email/mot de passe.

### 5.2 Tableau de Bord Établissement

#### Vue d'Ensemble
**Métriques de recrutement** :
- Nombre d'offres actives
- Nombre de candidatures reçues
- Taux de réponse aux offres
- Évaluations reçues

**Actions rapides** :
- Créer une nouvelle offre
- Voir les candidatures
- Gérer les messages
- Modifier le profil

#### Onglet "Profil Établissement"
**Informations de base** :
- Logo et nom
- Description
- Coordonnées et localisation
- Site web et réseaux sociaux

**Nouvelles informations détaillées** :
- **Photos de l'établissement** : Galerie complète
- **Services aux employés** :
  - Hébergement proposé (avec photos obligatoires)
  - Transport fourni
  - Repas inclus
  - Uniforme fourni
  - Formation proposée
- **Avantages sociaux** :
  - Mutuelle
  - Tickets restaurant
  - Prime de performance
  - Congés supplémentaires
- **Environnement de travail** :
  - Taille de l'équipe
  - Ambiance de travail
  - Outils et équipements
- **Informations ville** :
  - Attractions locales
  - Transports en commun
  - Vie culturelle

#### Onglet "Mes Offres d'Emploi"
**Gestion des offres** :
- Liste de toutes les offres (actives/inactives)
- Statistiques par offre (vues, candidatures)
- Actions : modifier, dupliquer, activer/désactiver

**Création d'offre détaillée** :
- **Informations de base** :
  - Titre du poste
  - Catégorie (cuisine, service, réception, ménage)
  - Description des missions
  - Exigences et compétences requises
  - Type de contrat et durée
  - Salaire proposé

- **Visuels du poste** :
  - **Photos du poste de travail** (obligatoires)
  - **Photos des outils/équipements** utilisés
  - Description de l'environnement de travail

- **Conditions de travail** :
  - Horaires de travail
  - Code vestimentaire
  - Exigences physiques
  - Langues requises

- **Avantages spécifiques** :
  - Hébergement inclus pour ce poste
  - Avantages particuliers
  - Opportunités d'évolution

#### Onglet "Candidatures Reçues"
**Organisation par offre** :
- Filtrage par statut
- Tri par pertinence/date
- Actions groupées

**Pour chaque candidature** :
- **Profil candidat complet** :
  - Photo et informations de base
  - Expérience et compétences
  - CV téléchargeable
  - Évaluations précédentes
- **Correspondance avec l'offre** :
  - Score de matching
  - Points forts/faibles
  - Recommandations
- **Actions possibles** :
  - Accepter/refuser
  - Programmer un entretien
  - Envoyer un message
  - Créer un contrat

#### Onglet "Messages"
**Communication centralisée** :
- Conversations par candidat
- Historique des échanges
- Notifications temps réel
- Templates de réponse

#### Onglet "Contrats"
**Gestion des contrats** :
- Création de contrats pour candidatures acceptées
- Suivi des signatures
- Gestion des contrats actifs
- Évaluations des employés

#### Onglet "Informations Détaillées"
**Nouveau formulaire complet** permettant de saisir :
- **Photos de l'établissement** (galerie complète)
- **Services proposés** avec détails
- **Hébergement** (description + photos obligatoires)
- **Avantages sociaux** détaillés
- **Informations sur la ville** et attractions
- **Transport** et accessibilité

### 5.3 Processus de Recrutement

#### 1. Création d'Offre Attractive
L'établissement crée une offre complète avec toutes les informations visuelles et détaillées qui permettront aux candidats de se projeter.

#### 2. Réception et Tri des Candidatures
- Réception automatique des candidatures
- Système de scoring basé sur la compatibilité
- Filtrage et tri intelligent

#### 3. Échanges avec les Candidats
- Communication directe via la messagerie
- Planification d'entretiens
- Demande d'informations complémentaires

#### 4. Sélection et Contrat
- Acceptation de la candidature
- Création automatique d'un contrat
- Suivi jusqu'à la signature

---

## 6. Back Office Administrateur

### 6.1 Accès Administrateur

#### Authentification
- Interface dédiée `/admin/login`
- Accès sécurisé par identifiants administrateur
- Session administrative séparée

### 6.2 Tableau de Bord Admin

#### Vue d'Ensemble
**Métriques globales** :
- Nombre total d'utilisateurs
- Croissance mensuelle
- Offres d'emploi actives
- Taux de matching

**Alertes et Notifications** :
- Contenus à modérer
- Signalements utilisateurs
- Problèmes techniques

#### Gestion des Utilisateurs
**Candidats** :
- Liste complète avec filtres
- Profils détaillés
- Actions : activer/désactiver, vérifier, supprimer
- Historique des actions

**Établissements** :
- Même interface que pour les candidats
- Validation des informations légales
- Vérification des établissements

#### Modération des Offres
**Approbation des offres** :
- Queue de modération
- Critères de validation
- Actions : approuver/rejeter avec motif

**Surveillance continue** :
- Signalements d'utilisateurs
- Détection automatique de contenu inapproprié

#### Gestion des Abonnements
**Suivi des abonnements** :
- Types d'abonnements actifs
- Revenus et statistiques
- Gestion des facturations

#### Système de Support
**Tickets de support** :
- Gestion des demandes utilisateurs
- Système de ticket avec priorités
- Historique des interactions

#### Analytics et Rapports
**Statistiques détaillées** :
- Utilisation de la plateforme
- Performance du matching
- Conversion et rétention
- Rapports personnalisables

### 6.3 Outils d'Administration

#### Modération de Contenu
- Validation des photos uploadées
- Contrôle des descriptions d'offres
- Vérification des informations d'entreprise

#### Gestion des Signalements
- Interface pour traiter les signalements
- Actions disciplinaires
- Communication avec les utilisateurs concernés

---

## 7. Système de Messagerie

### 7.1 Architecture de la Messagerie

#### Modèle de Données
```prisma
model Conversation {
  // Participants
  candidateId, recruiterId
  
  // Contexte
  jobOfferId // Offre liée
  contractId // Contrat lié (optionnel)
  
  // Métadonnées
  subject, status, lastMessageAt
}

model Message {
  // Contenu
  content, messageType
  attachmentUrl, attachmentName
  
  // Statut de lecture
  isRead, readAt
  
  // Relations
  conversationId, senderId
}
```

### 7.2 Fonctionnalités de Messagerie

#### Interface Unifiée
- **Vue liste des conversations** : Prévisualisation des derniers messages
- **Vue conversation** : Historique complet des échanges
- **Notifications temps réel** : Signalement des nouveaux messages
- **Statuts de lecture** : Indicateurs "lu/non lu"

#### Types de Messages
- **Messages texte** : Communication standard
- **Fichiers joints** : Documents, photos, CV
- **Messages système** : Notifications automatiques (candidature acceptée, contrat créé)

#### Fonctionnalités Avancées
- **Recherche dans l'historique** : Retrouver des messages spécifiques
- **Templates de réponse** : Réponses rapides prédéfinies
- **Organisation par contexte** : Groupement par offre d'emploi

### 7.3 Flux de Communication

#### Initiation de la Conversation
1. **Candidature à une offre** → Création automatique d'une conversation
2. **Premier message** du candidat avec sa candidature
3. **Réponse de l'établissement** pour donner suite

#### Évolution de la Conversation
- Questions/réponses sur le poste
- Planification d'entretien
- Négociation des conditions
- Finalisation du recrutement

---

## 8. Gestion des Contrats

### 8.1 Modèle de Contrat

#### Structure du Contrat
```prisma
model Contract {
  // Parties
  candidateId, recruiterId
  jobOfferId // Offre d'origine
  
  // Détails contractuels
  title, position, description
  contractType, salary, location
  startDate, endDate, workHours
  
  // Statuts et cycle de vie
  status // draft, sent, accepted, active, completed, terminated
  signedAt, activatedAt, completedAt
  
  // Évaluations finales
  candidateRating, recruiterRating
  candidateComment, recruiterComment
}
```

### 8.2 Cycle de Vie du Contrat

#### 1. Création (Draft)
- **Déclenchement** : Candidature acceptée par l'établissement
- **Informations** : Reprise automatique des données de l'offre
- **Personnalisation** : Ajustement des conditions spécifiques

#### 2. Envoi au Candidat (Sent)
- **Notification** : Email et notification in-app
- **Révision** : Le candidat peut consulter les termes
- **Actions** : Accepter, négocier, ou refuser

#### 3. Négociation (si nécessaire)
- **Échanges** : Via la messagerie intégrée
- **Modifications** : Ajustements des termes
- **Validation** : Accord des deux parties

#### 4. Signature (Accepted)
- **Signature électronique** : Validation par les deux parties
- **Archivage** : Stockage sécurisé du contrat
- **Notification** : Confirmation aux parties

#### 5. Contrat Actif (Active)
- **Suivi** : Monitoring de l'exécution
- **Support** : Assistance en cas de problème
- **Modifications** : Avenants si nécessaire

#### 6. Fin de Contrat (Completed/Terminated)
- **Évaluation mutuelle** : Notes et commentaires
- **Feedback** : Amélioration continue du service
- **Archivage** : Conservation de l'historique

### 8.3 Interface de Gestion

#### Côté Établissement
- **Créer un contrat** : Depuis une candidature acceptée
- **Modèles de contrats** : Templates personnalisables
- **Suivi des signatures** : Statut des contrats envoyés
- **Gestion active** : Contrats en cours d'exécution

#### Côté Candidat
- **Réception** : Notification de nouveau contrat
- **Révision** : Consultation des termes
- **Signature** : Validation électronique
- **Suivi** : Contrats actifs et historique

---

## 9. Fonctionnalités Avancées

### 9.1 Système de Matching Intelligent

#### Algorithme de Correspondance
**Critères de matching** :
- **Compétences** : Correspondance skills candidat/offre
- **Expérience** : Niveau requis vs niveau candidat
- **Localisation** : Distance candidat/offre
- **Disponibilité** : Concordance des périodes
- **Préférences** : Type de contrat, salaire, etc.

**Score de compatibilité** :
- Calcul automatique 0-100%
- Présentation visuelle du matching
- Recommandations d'amélioration du profil

#### Notifications Intelligentes
- **Nouvelles offres** : Alertes pour offres correspondantes
- **Candidats potentiels** : Suggestions pour établissements
- **Amélioration du profil** : Conseils personnalisés

### 9.2 Système d'Évaluation et Notations

#### Évaluations Croisées
**Candidats évaluent les établissements** :
- Qualité de l'environnement de travail
- Respect des conditions annoncées
- Management et ambiance
- Recommandation à d'autres candidats

**Établissements évaluent les candidats** :
- Compétences techniques
- Ponctualité et assiduité
- Intégration dans l'équipe
- Recommandation pour autres postes

#### Système de Réputation
- **Notes moyennes** : Affichage public des évaluations
- **Badges de qualité** : Reconnaissance des meilleurs profils
- **Historique** : Transparence des évaluations passées

### 9.3 Recherche et Filtres Avancés

#### Candidats - Recherche d'Offres
**Filtres disponibles** :
- **Géographiques** : Ville, département, région, distance
- **Temporels** : Date de début, durée, saisonnier
- **Contractuels** : Type de contrat, temps de travail
- **Financiers** : Fourchette de salaire
- **Services** : Hébergement, transport, formation
- **Spécifiques HCR** : Type de cuisine, standing établissement

#### Établissements - Recherche de Candidats
**Filtres de recherche** :
- **Compétences** : Skills techniques spécifiques
- **Expérience** : Niveau minimum requis
- **Langues** : Langues parlées et niveau
- **Mobilité** : Distance acceptée, possession véhicule
- **Disponibilité** : Périodes disponibles

### 9.4 Statistiques et Analytics

#### Tableaux de Bord Personnalisés
**Pour les candidats** :
- Taux de succès des candidatures
- Temps moyen de réponse des employeurs
- Évolution du profil et compétences
- Recommandations d'amélioration

**Pour les établissements** :
- Performance des offres d'emploi
- Temps de recrutement moyen
- Satisfaction des candidats recrutés
- Benchmark avec la concurrence

#### Rapports Détaillés
- **Activité mensuelle** : Candidatures, recrutements
- **Performance** : Taux de conversion, satisfaction
- **Tendances marché** : Évolution des salaires, compétences demandées

---

## 10. Guide d'Utilisation

### 10.1 Pour les Candidats

#### Première Connexion
1. **Inscription complète** : Remplir toutes les sections du profil
2. **Upload CV** : Document PDF de qualité professionnelle
3. **Photo professionnelle** : Optionnelle mais recommandée
4. **Vérification email** : Confirmer l'adresse email

#### Optimiser son Profil
1. **Compétences détaillées** : Lister toutes les compétences HCR
2. **Expérience précise** : Détailler les postes occupés
3. **Langues** : Indiquer le niveau réel
4. **Disponibilités** : Tenir à jour ses disponibilités
5. **Préférences** : Définir ses critères de recherche

#### Recherche d'Emploi Efficace
1. **Utiliser les filtres** : Affiner selon ses critères
2. **Consulter les détails** : Bien lire les offres complètes
3. **Photos et visuels** : Examiner l'environnement de travail
4. **Candidatures qualitatives** : Personnaliser chaque candidature
5. **Suivi régulier** : Vérifier les réponses et messages

#### Communication Professionnelle
1. **Messages soignés** : Orthographe et politesse
2. **Réactivité** : Répondre rapidement aux employeurs
3. **Questions pertinentes** : Poser des questions précises
4. **Entretiens** : Se préparer sérieusement

### 10.2 Pour les Établissements

#### Configuration du Profil
1. **Profil complet** : Remplir toutes les informations
2. **Photos qualitatives** : Images professionnelles de l'établissement
3. **Services détaillés** : Bien détailler les avantages proposés
4. **Hébergement** : Si proposé, photos obligatoires et description précise

#### Création d'Offres Attractives
1. **Titre accrocheur** : Clair et spécifique
2. **Description détaillée** : Missions précises et environnement
3. **Photos du poste** : Montrer le lieu de travail réel
4. **Avantages mis en avant** : Hébergement, formation, évolution
5. **Exigences réalistes** : Ni trop, ni trop peu d'exigences

#### Gestion des Candidatures
1. **Réponse rapide** : Traiter les candidatures sous 48h
2. **Communication claire** : Expliquer le processus de sélection
3. **Feedback constructif** : Même en cas de refus
4. **Processus transparent** : Tenir informé le candidat

#### Fidélisation des Talents
1. **Onboarding qualité** : Bien accueillir les nouveaux employés
2. **Suivi régulier** : Prendre des nouvelles
3. **Évaluations justes** : Noter objectivement
4. **Recommandations** : Recommander les bons éléments

### 10.3 Bonnes Pratiques

#### Communication
- **Ton professionnel** : Rester courtois et respectueux
- **Clarté** : Messages courts et précis
- **Réactivité** : Répondre dans les 24h
- **Transparence** : Être honnête sur ses attentes

#### Sécurité
- **Mots de passe forts** : Utiliser des mots de passe sécurisés
- **Informations privées** : Ne pas partager d'infos sensibles
- **Signalement** : Signaler les comportements inappropriés
- **Vérifications** : Vérifier les informations des interlocuteurs

#### Optimisation
- **Profil à jour** : Maintenir les informations actualisées
- **Photos récentes** : Renouveler régulièrement les visuels
- **Feedback** : Donner des retours constructifs
- **Évolution** : Adapter sa stratégie selon les résultats

---

## Conclusion

**Tiillo** représente une évolution majeure dans le recrutement HCR en France. La plateforme combine :

- **Spécialisation sectorielle** : Expertise du monde HCR
- **Technologie avancée** : Matching intelligent et interface moderne  
- **Transparence complète** : Visibilité totale sur les postes et établissements
- **Accompagnement** : Support tout au long du processus

### Avantages Clés

**Pour les Candidats** :
- Découverte d'opportunités qualifiées
- Visibilité complète sur les postes
- Communication directe avec employeurs
- Gestion simplifiée des candidatures

**Pour les Établissements** :
- Accès à un vivier de candidats spécialisés
- Présentation attractive de l'offre employeur
- Processus de recrutement accéléré
- Outils de gestion intégrés

**Pour l'Écosystème HCR** :
- Amélioration de la qualité du recrutement
- Réduction du turnover
- Valorisation des métiers HCR
- Innovation technologique au service de l'humain

La plateforme continue d'évoluer avec les retours utilisateurs et les besoins du marché, positionnant Tiillo comme le leader du recrutement HCR en France.

---

*Ce document constitue une référence complète du projet Tiillo. Il sera mis à jour régulièrement selon les évolutions de la plateforme.*

