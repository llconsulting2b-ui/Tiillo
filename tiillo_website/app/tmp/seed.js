"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var bcryptjs_1 = require("bcryptjs");
var prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var adminPassword, testAdmin, candidatePassword, candidate1, candidate2, recruiterPassword, recruiter1, recruiter2, jobOffer1, jobOffer2, today, i, date, allCandidates, allRecruiters, evaluations, i, randomCandidate, randomRecruiter, evaluation, i, randomCandidate, randomRecruiter, jobOffers, _i, jobOffers_1, jobOffer, _a, _b, candidate, existingApplication, acceptedApplications, _c, acceptedApplications_1, application, i, randomCandidate, randomRecruiter, conversation, messages, j, _d, allCandidates_1, candidate, candidateEvaluations, avgRating, _e, allRecruiters_1, recruiter, recruiterEvaluations, avgRating;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    console.log('🌱 Démarrage du seeding de la base de données...');
                    return [4 /*yield*/, bcryptjs_1.default.hash('johndoe123', 10)];
                case 1:
                    adminPassword = _f.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'john@doe.com' },
                            update: {},
                            create: {
                                email: 'john@doe.com',
                                password: adminPassword,
                                firstName: 'John',
                                lastName: 'Doe',
                                role: 'admin',
                                name: 'John Doe'
                            },
                        })];
                case 2:
                    testAdmin = _f.sent();
                    return [4 /*yield*/, bcryptjs_1.default.hash('password123', 10)];
                case 3:
                    candidatePassword = _f.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'marie.dupont@email.com' },
                            update: {},
                            create: {
                                email: 'marie.dupont@email.com',
                                password: candidatePassword,
                                firstName: 'Marie',
                                lastName: 'Dupont',
                                role: 'user',
                                name: 'Marie Dupont'
                            },
                        })];
                case 4:
                    candidate1 = _f.sent();
                    return [4 /*yield*/, prisma.candidateProfile.upsert({
                            where: { userId: candidate1.id },
                            update: {},
                            create: {
                                userId: candidate1.id,
                                phone: '06 12 34 56 78',
                                dateOfBirth: new Date('1995-03-15'),
                                gender: 'F',
                                city: 'Nice',
                                postalCode: '06000',
                                experience: '3 ans',
                                skills: ['Service', 'Accueil client', 'Caisse'],
                                languages: { francais: 5, anglais: 3, italien: 2 },
                                availability: 'Immédiate',
                                workType: ['seasonal', 'temporary'],
                                desiredPositions: ['Serveuse', 'Hôtesse d\'accueil'],
                                desiredSalary: 1800,
                                isActive: true,
                                isVerified: true,
                                rating: 4.5,
                                totalReviews: 12
                            },
                        })];
                case 5:
                    _f.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'julien.martin@email.com' },
                            update: {},
                            create: {
                                email: 'julien.martin@email.com',
                                password: candidatePassword,
                                firstName: 'Julien',
                                lastName: 'Martin',
                                role: 'user',
                                name: 'Julien Martin'
                            },
                        })];
                case 6:
                    candidate2 = _f.sent();
                    return [4 /*yield*/, prisma.candidateProfile.upsert({
                            where: { userId: candidate2.id },
                            update: {},
                            create: {
                                userId: candidate2.id,
                                phone: '06 98 76 54 32',
                                dateOfBirth: new Date('1988-07-22'),
                                gender: 'M',
                                city: 'Ajaccio',
                                postalCode: '20000',
                                experience: '8 ans',
                                skills: ['Cuisine', 'Pâtisserie', 'Gestion d\'équipe'],
                                languages: { francais: 5, anglais: 4, espagnol: 3 },
                                availability: 'Flexible',
                                workType: ['permanent', 'seasonal'],
                                desiredPositions: ['Chef de cuisine', 'Sous-chef'],
                                desiredSalary: 2500,
                                isActive: true,
                                isVerified: true,
                                rating: 4.8,
                                totalReviews: 25
                            },
                        })];
                case 7:
                    _f.sent();
                    return [4 /*yield*/, bcryptjs_1.default.hash('recruiter123', 10)];
                case 8:
                    recruiterPassword = _f.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'contact@restaurant-marina.fr' },
                            update: {},
                            create: {
                                email: 'contact@restaurant-marina.fr',
                                password: recruiterPassword,
                                firstName: 'Pierre',
                                lastName: 'Rossi',
                                role: 'recruiter',
                                name: 'Pierre Rossi'
                            },
                        })];
                case 9:
                    recruiter1 = _f.sent();
                    return [4 /*yield*/, prisma.recruiterProfile.upsert({
                            where: { userId: recruiter1.id },
                            update: {},
                            create: {
                                userId: recruiter1.id,
                                companyName: 'Restaurant Marina',
                                companyType: 'restaurant',
                                siret: '12345678901234',
                                phone: '04 95 12 34 56',
                                address: '15 Quai Napoléon',
                                city: 'Bastia',
                                postalCode: '20200',
                                website: 'www.restaurant-marina.fr',
                                description: 'Restaurant gastronomique face au port de Bastia. Spécialités corses et méditerranéennes.',
                                isVerified: true,
                                rating: 4.3,
                                totalReviews: 18
                            },
                        })];
                case 10:
                    _f.sent();
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'rh@hotel-imperial.com' },
                            update: {},
                            create: {
                                email: 'rh@hotel-imperial.com',
                                password: recruiterPassword,
                                firstName: 'Sophie',
                                lastName: 'Bernardi',
                                role: 'recruiter',
                                name: 'Sophie Bernardi'
                            },
                        })];
                case 11:
                    recruiter2 = _f.sent();
                    return [4 /*yield*/, prisma.recruiterProfile.upsert({
                            where: { userId: recruiter2.id },
                            update: {},
                            create: {
                                userId: recruiter2.id,
                                companyName: 'Hôtel Impérial Palace',
                                companyType: 'hotel',
                                siret: '98765432109876',
                                phone: '04 95 98 76 54',
                                address: '25 Boulevard Paoli',
                                city: 'Corte',
                                postalCode: '20250',
                                website: 'www.hotel-imperial.com',
                                description: 'Hôtel 4 étoiles au cœur de la Corse. 120 chambres, restaurant gastronomique, spa et piscine.',
                                isVerified: true,
                                rating: 4.6,
                                totalReviews: 32
                            },
                        })];
                case 12:
                    _f.sent();
                    return [4 /*yield*/, prisma.jobOffer.create({
                            data: {
                                title: 'Serveur/Serveuse expérimenté(e)',
                                position: 'Serveur',
                                category: 'Service',
                                description: 'Nous recherchons un(e) serveur/serveuse expérimenté(e) pour notre restaurant face au port. Excellente présentation et connaissance des vins requises.',
                                requirements: 'Expérience minimum 2 ans, bonne présentation, connaissance des vins',
                                contractType: 'seasonal',
                                salary: '1800-2200€ + pourboires',
                                location: 'Bastia, Corse',
                                startDate: new Date('2024-04-01'),
                                endDate: new Date('2024-10-31'),
                                isUrgent: true,
                                isActive: true,
                                viewCount: 45,
                                applicationCount: 12,
                                recruiterId: recruiter1.id
                            },
                        })];
                case 13:
                    jobOffer1 = _f.sent();
                    return [4 /*yield*/, prisma.jobOffer.create({
                            data: {
                                title: 'Réceptionniste H/F',
                                position: 'Réceptionniste',
                                category: 'Réception',
                                description: 'Poste de réceptionniste dans hôtel 4 étoiles. Accueil clientèle internationale, gestion des réservations, coordination avec les services.',
                                requirements: 'Anglais courant, expérience hôtellerie, maîtrise logiciels de réservation',
                                contractType: 'seasonal',
                                salary: '2000-2400€',
                                location: 'Corte, Corse',
                                startDate: new Date('2024-05-15'),
                                endDate: new Date('2024-09-30'),
                                isUrgent: false,
                                isActive: true,
                                viewCount: 78,
                                applicationCount: 23,
                                recruiterId: recruiter2.id
                            },
                        })];
                case 14:
                    jobOffer2 = _f.sent();
                    // Créer des candidatures
                    return [4 /*yield*/, prisma.jobApplication.create({
                            data: {
                                message: 'Bonjour, je suis très intéressée par votre offre. J\'ai 3 ans d\'expérience dans le service.',
                                status: 'pending',
                                candidateId: candidate1.id,
                                jobOfferId: jobOffer1.id,
                                appliedAt: new Date('2024-01-15')
                            },
                        })];
                case 15:
                    // Créer des candidatures
                    _f.sent();
                    // Créer des abonnements
                    return [4 /*yield*/, prisma.subscription.create({
                            data: {
                                type: 'basic',
                                userType: 'candidate',
                                price: 9.99,
                                currency: 'EUR',
                                interval: 'monthly',
                                status: 'active',
                                features: { applications: 5, priority: false, analytics: false },
                                userId: candidate1.id
                            },
                        })];
                case 16:
                    // Créer des abonnements
                    _f.sent();
                    return [4 /*yield*/, prisma.subscription.create({
                            data: {
                                type: 'premium',
                                userType: 'recruiter',
                                price: 49.99,
                                currency: 'EUR',
                                interval: 'monthly',
                                status: 'active',
                                features: { jobPosts: 10, priority: true, analytics: true, support: true },
                                userId: recruiter1.id
                            },
                        })];
                case 17:
                    _f.sent();
                    today = new Date();
                    i = 0;
                    _f.label = 18;
                case 18:
                    if (!(i < 30)) return [3 /*break*/, 22];
                    date = new Date(today);
                    date.setDate(date.getDate() - i);
                    return [4 /*yield*/, prisma.analytics.upsert({
                            where: {
                                date_metric: {
                                    date: date,
                                    metric: 'registrations'
                                }
                            },
                            update: {},
                            create: {
                                date: date,
                                metric: 'registrations',
                                value: Math.floor(Math.random() * 20) + 5,
                                metadata: { breakdown: { candidates: Math.floor(Math.random() * 15) + 3, recruiters: Math.floor(Math.random() * 5) + 1 } }
                            }
                        })];
                case 19:
                    _f.sent();
                    return [4 /*yield*/, prisma.analytics.upsert({
                            where: {
                                date_metric: {
                                    date: date,
                                    metric: 'applications'
                                }
                            },
                            update: {},
                            create: {
                                date: date,
                                metric: 'applications',
                                value: Math.floor(Math.random() * 50) + 10
                            }
                        })];
                case 20:
                    _f.sent();
                    _f.label = 21;
                case 21:
                    i++;
                    return [3 /*break*/, 18];
                case 22:
                    // Créer des évaluations
                    console.log('📝 Création des évaluations...');
                    return [4 /*yield*/, prisma.user.findMany({
                            where: { role: 'user' },
                            include: { candidateProfile: true }
                        })];
                case 23:
                    allCandidates = _f.sent();
                    return [4 /*yield*/, prisma.user.findMany({
                            where: { role: 'recruiter' },
                            include: { recruiterProfile: true }
                        })];
                case 24:
                    allRecruiters = _f.sent();
                    evaluations = [];
                    i = 0;
                    _f.label = 25;
                case 25:
                    if (!(i < 8)) return [3 /*break*/, 28];
                    randomCandidate = allCandidates[Math.floor(Math.random() * allCandidates.length)];
                    randomRecruiter = allRecruiters[Math.floor(Math.random() * allRecruiters.length)];
                    return [4 /*yield*/, prisma.evaluation.create({
                            data: {
                                evaluatorId: randomRecruiter.id,
                                evaluatedId: randomCandidate.id,
                                evaluatorType: 'RECRUITER',
                                rating: Math.floor(Math.random() * 2) + 4,
                                comment: [
                                    'Excellent candidat, très professionnel et compétent.',
                                    'Travail de qualité, recommandé pour d\'autres postes.',
                                    'Ponctuel et fiable, excellente attitude.',
                                    'Compétences techniques solides, bon esprit d\'équipe.',
                                    'Très satisfait de la collaboration.',
                                    'Candidat exemplaire, dépassé nos attentes.'
                                ][Math.floor(Math.random() * 6)],
                                jobTitle: [
                                    'Serveur',
                                    'Commis de cuisine',
                                    'Réceptionniste',
                                    'Barman',
                                    'Chef de rang'
                                ][Math.floor(Math.random() * 5)],
                                workPeriod: "".concat(Math.floor(Math.random() * 6) + 1, " mois"),
                                strengths: ['Professionnel', 'Ponctuel', 'Compétent'],
                                improvements: Math.random() > 0.7 ? ['Communication client'] : undefined,
                                wouldRecommend: true,
                                wouldRehire: Math.random() > 0.3,
                                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
                            }
                        })];
                case 26:
                    evaluation = _f.sent();
                    evaluations.push(evaluation);
                    _f.label = 27;
                case 27:
                    i++;
                    return [3 /*break*/, 25];
                case 28:
                    i = 0;
                    _f.label = 29;
                case 29:
                    if (!(i < 6)) return [3 /*break*/, 32];
                    randomCandidate = allCandidates[Math.floor(Math.random() * allCandidates.length)];
                    randomRecruiter = allRecruiters[Math.floor(Math.random() * allRecruiters.length)];
                    return [4 /*yield*/, prisma.evaluation.create({
                            data: {
                                evaluatorId: randomCandidate.id,
                                evaluatedId: randomRecruiter.id,
                                evaluatorType: 'CANDIDATE',
                                rating: Math.floor(Math.random() * 2) + 4,
                                comment: [
                                    'Très bonne expérience, management respectueux.',
                                    'Conditions de travail excellentes, équipe accueillante.',
                                    'Formation de qualité, environnement professionnel.',
                                    'Respect des horaires et des congés, recommandé.',
                                    'Établissement sérieux, bonne ambiance de travail.',
                                    'Expérience enrichissante, management à l\'écoute.'
                                ][Math.floor(Math.random() * 6)],
                                jobTitle: [
                                    'Serveur',
                                    'Commis de cuisine',
                                    'Réceptionniste',
                                    'Barman',
                                    'Chef de rang'
                                ][Math.floor(Math.random() * 5)],
                                workPeriod: "".concat(Math.floor(Math.random() * 8) + 2, " mois"),
                                strengths: ['Bon management', 'Équipe sympa', 'Conditions de travail'],
                                improvements: Math.random() > 0.8 ? ['Communication interne'] : undefined,
                                wouldRecommend: true,
                                wouldRehire: Math.random() > 0.2,
                                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
                            }
                        })];
                case 30:
                    _f.sent();
                    _f.label = 31;
                case 31:
                    i++;
                    return [3 /*break*/, 29];
                case 32:
                    // Créer des candidatures supplémentaires pour tester le matching
                    console.log('📄 Création de candidatures supplémentaires...');
                    return [4 /*yield*/, prisma.jobOffer.findMany({
                            take: 3
                        })];
                case 33:
                    jobOffers = _f.sent();
                    _i = 0, jobOffers_1 = jobOffers;
                    _f.label = 34;
                case 34:
                    if (!(_i < jobOffers_1.length)) return [3 /*break*/, 40];
                    jobOffer = jobOffers_1[_i];
                    _a = 0, _b = allCandidates.slice(0, 2);
                    _f.label = 35;
                case 35:
                    if (!(_a < _b.length)) return [3 /*break*/, 39];
                    candidate = _b[_a];
                    return [4 /*yield*/, prisma.jobApplication.findFirst({
                            where: {
                                candidateId: candidate.id,
                                jobOfferId: jobOffer.id
                            }
                        })];
                case 36:
                    existingApplication = _f.sent();
                    if (!!existingApplication) return [3 /*break*/, 38];
                    return [4 /*yield*/, prisma.jobApplication.create({
                            data: {
                                candidateId: candidate.id,
                                jobOfferId: jobOffer.id,
                                status: ['pending', 'accepted', 'rejected', 'interview'][Math.floor(Math.random() * 4)],
                                message: 'Candidature envoyée via le système de matching Tiillo.',
                                appliedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
                            }
                        })];
                case 37:
                    _f.sent();
                    _f.label = 38;
                case 38:
                    _a++;
                    return [3 /*break*/, 35];
                case 39:
                    _i++;
                    return [3 /*break*/, 34];
                case 40:
                    // Créer quelques contrats de test
                    console.log('📋 Création de contrats de test...');
                    return [4 /*yield*/, prisma.jobApplication.findMany({
                            where: { status: 'accepted' },
                            include: {
                                candidate: true,
                                jobOffer: {
                                    include: {
                                        recruiter: true
                                    }
                                }
                            },
                            take: 2
                        })];
                case 41:
                    acceptedApplications = _f.sent();
                    _c = 0, acceptedApplications_1 = acceptedApplications;
                    _f.label = 42;
                case 42:
                    if (!(_c < acceptedApplications_1.length)) return [3 /*break*/, 45];
                    application = acceptedApplications_1[_c];
                    return [4 /*yield*/, prisma.contract.create({
                            data: {
                                candidateId: application.candidateId,
                                recruiterId: application.jobOffer.recruiterId,
                                jobOfferId: application.jobOfferId,
                                title: application.jobOffer.title,
                                position: application.jobOffer.position,
                                description: application.jobOffer.description,
                                contractType: application.jobOffer.contractType || 'CDD',
                                salary: application.jobOffer.salary,
                                location: application.jobOffer.location,
                                startDate: new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000),
                                endDate: application.jobOffer.contractType === 'CDI' ? null : new Date(Date.now() + (Math.random() * 180 + 90) * 24 * 60 * 60 * 1000),
                                status: ['draft', 'sent', 'accepted', 'active'][Math.floor(Math.random() * 4)],
                                createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
                            }
                        })];
                case 43:
                    _f.sent();
                    _f.label = 44;
                case 44:
                    _c++;
                    return [3 /*break*/, 42];
                case 45:
                    // Créer des conversations de test
                    console.log('💬 Création de conversations de test...');
                    i = 0;
                    _f.label = 46;
                case 46:
                    if (!(i < 3)) return [3 /*break*/, 52];
                    randomCandidate = allCandidates[Math.floor(Math.random() * allCandidates.length)];
                    randomRecruiter = allRecruiters[Math.floor(Math.random() * allRecruiters.length)];
                    return [4 /*yield*/, prisma.conversation.create({
                            data: {
                                candidateId: randomCandidate.id,
                                recruiterId: randomRecruiter.id,
                                subject: [
                                    'Question sur l\'offre de serveur',
                                    'Disponibilité pour un entretien',
                                    'Détails sur les conditions de travail',
                                    'Suivi de candidature'
                                ][Math.floor(Math.random() * 4)],
                                createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
                            }
                        })];
                case 47:
                    conversation = _f.sent();
                    messages = [
                        { sender: randomCandidate.id, content: 'Bonjour, j\'aimerais avoir plus d\'informations sur ce poste.' },
                        { sender: randomRecruiter.id, content: 'Bonjour, je serais ravi de vous renseigner. Quelles sont vos questions ?' },
                        { sender: randomCandidate.id, content: 'Quels sont les horaires de travail exactement ?' },
                        { sender: randomRecruiter.id, content: 'Les horaires sont de 11h à 23h avec une coupure l\'après-midi.' }
                    ];
                    j = 0;
                    _f.label = 48;
                case 48:
                    if (!(j < Math.min(messages.length, 2 + Math.floor(Math.random() * 3)))) return [3 /*break*/, 51];
                    return [4 /*yield*/, prisma.message.create({
                            data: {
                                conversationId: conversation.id,
                                senderId: messages[j].sender,
                                content: messages[j].content,
                                sentAt: new Date(Date.now() - Math.random() * 6 * 24 * 60 * 60 * 1000 + j * 60 * 60 * 1000)
                            }
                        })];
                case 49:
                    _f.sent();
                    _f.label = 50;
                case 50:
                    j++;
                    return [3 /*break*/, 48];
                case 51:
                    i++;
                    return [3 /*break*/, 46];
                case 52:
                    // Mettre à jour les ratings des profils basés sur les évaluations
                    console.log('⭐ Mise à jour des ratings...');
                    _d = 0, allCandidates_1 = allCandidates;
                    _f.label = 53;
                case 53:
                    if (!(_d < allCandidates_1.length)) return [3 /*break*/, 57];
                    candidate = allCandidates_1[_d];
                    return [4 /*yield*/, prisma.evaluation.findMany({
                            where: { evaluatedId: candidate.id }
                        })];
                case 54:
                    candidateEvaluations = _f.sent();
                    if (!(candidateEvaluations.length > 0)) return [3 /*break*/, 56];
                    avgRating = candidateEvaluations.reduce(function (sum, eval) { return sum + eval.rating; }, 0) / candidateEvaluations.length;
                    return [4 /*yield*/, prisma.candidateProfile.update({
                            where: { userId: candidate.id },
                            data: {
                                rating: Math.round(avgRating * 10) / 10,
                                totalReviews: candidateEvaluations.length
                            }
                        })];
                case 55:
                    _f.sent();
                    _f.label = 56;
                case 56:
                    _d++;
                    return [3 /*break*/, 53];
                case 57:
                    _e = 0, allRecruiters_1 = allRecruiters;
                    _f.label = 58;
                case 58:
                    if (!(_e < allRecruiters_1.length)) return [3 /*break*/, 62];
                    recruiter = allRecruiters_1[_e];
                    return [4 /*yield*/, prisma.evaluation.findMany({
                            where: { evaluatedId: recruiter.id }
                        })];
                case 59:
                    recruiterEvaluations = _f.sent();
                    if (!(recruiterEvaluations.length > 0)) return [3 /*break*/, 61];
                    avgRating = recruiterEvaluations.reduce(function (sum, eval) { return sum + eval.rating; }, 0) / recruiterEvaluations.length;
                    return [4 /*yield*/, prisma.recruiterProfile.update({
                            where: { userId: recruiter.id },
                            data: {
                                rating: Math.round(avgRating * 10) / 10,
                                totalReviews: recruiterEvaluations.length
                            }
                        })];
                case 60:
                    _f.sent();
                    _f.label = 61;
                case 61:
                    _e++;
                    return [3 /*break*/, 58];
                case 62:
                    console.log('✅ Seeding terminé avec succès !');
                    console.log("\uD83D\uDC64 Admin cr\u00E9\u00E9: ".concat(testAdmin.email));
                    console.log("\uD83D\uDC65 Candidats cr\u00E9\u00E9s: ".concat(candidate1.email, ", ").concat(candidate2.email));
                    console.log("\uD83C\uDFE2 Recruteurs cr\u00E9\u00E9s: ".concat(recruiter1.email, ", ").concat(recruiter2.email));
                    console.log("\u2B50 \u00C9valuations cr\u00E9\u00E9es: ".concat(evaluations.length));
                    console.log("\uD83D\uDCC4 Candidatures et contrats cr\u00E9\u00E9s");
                    console.log("\uD83D\uDCAC Conversations cr\u00E9\u00E9es avec messages");
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .catch(function (e) {
    console.error('❌ Erreur lors du seeding:', e);
    process.exit(1);
})
    .finally(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); });
