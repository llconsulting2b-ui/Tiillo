
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugRecommendations() {
    try {
        console.log("=== DEBUG DES RECOMMANDATIONS ===");
        
        // 1. Chercher Marie Martin
        const marieUser = await prisma.user.findFirst({
            where: { 
                OR: [
                    { email: { contains: 'marie' } },
                    { firstName: { contains: 'Marie' } },
                    { lastName: { contains: 'Martin' } }
                ]
            },
            include: {
                candidateProfile: true
            }
        });
        
        if (!marieUser) {
            console.log("❌ Marie Martin non trouvée");
            return;
        }
        
        console.log("✅ Marie Martin trouvée:");
        console.log("- ID:", marieUser.id);
        console.log("- Email:", marieUser.email);
        console.log("- Nom:", marieUser.firstName, marieUser.lastName);
        
        if (marieUser.candidateProfile) {
            console.log("- Profil candidat trouvé:");
            console.log("  - Postes souhaités:", marieUser.candidateProfile.desiredPositions);
            console.log("  - Compétences:", marieUser.candidateProfile.skills);
            console.log("  - Ville:", marieUser.candidateProfile.city);
            console.log("  - Vérifié:", marieUser.candidateProfile.isVerified);
        } else {
            console.log("❌ Pas de profil candidat pour Marie");
        }
        
        console.log("\n=== OFFRES DE SERVEUSE ===");
        
        // 2. Chercher les offres de serveuse
        const serveuseOffers = await prisma.jobOffer.findMany({
            where: {
                OR: [
                    { position: { contains: 'Serveuse' } },
                    { position: { contains: 'serveuse' } },
                    { title: { contains: 'Serveuse' } },
                    { title: { contains: 'serveuse' } }
                ]
            },
            include: {
                recruiter: {
                    include: {
                        recruiterProfile: {
                            select: { companyName: true }
                        }
                    }
                }
            }
        });
        
        console.log(`📋 ${serveuseOffers.length} offre(s) de serveuse trouvée(s):`);
        
        serveuseOffers.forEach((offer, index) => {
            console.log(`\n--- Offre ${index + 1} ---`);
            console.log("- ID:", offer.id);
            console.log("- Titre:", offer.title);
            console.log("- Position:", offer.position);
            console.log("- Statut modération:", offer.moderationStatus);
            console.log("- Active:", offer.isActive);
            console.log("- Date de début:", offer.startDate);
            console.log("- Entreprise:", offer.recruiter?.recruiterProfile?.companyName || 'Non définie');
            console.log("- Créée le:", offer.createdAt);
        });
        
        console.log("\n=== ANALYSE DE CORRESPONDANCE ===");
        
        if (marieUser.candidateProfile && serveuseOffers.length > 0) {
            // 3. Vérifier les critères de correspondance pour chaque offre
            for (let offer of serveuseOffers) {
                console.log(`\n🔍 Analyse de l'offre "${offer.title}":"`);
                
                // Critère 1: Status et activité
                const isApprovedAndActive = offer.moderationStatus === 'approved' && offer.isActive;
                console.log("✓ Approuvée et active:", isApprovedAndActive);
                
                // Critère 2: Date de début
                const startDateValid = offer.startDate >= new Date();
                console.log("✓ Date de début valide:", startDateValid, "(", offer.startDate, ")");
                
                // Critère 3: Correspondance de poste
                const desiredPositions = marieUser.candidateProfile.desiredPositions || [];
                const positionMatch = desiredPositions.length === 0 || desiredPositions.includes(offer.position);
                console.log("✓ Correspondance de poste:", positionMatch);
                console.log("  - Postes souhaités par Marie:", desiredPositions);
                console.log("  - Position de l'offre:", offer.position);
                
                // Critère 4: Candidatures existantes
                const existingApplication = await prisma.jobApplication.findFirst({
                    where: {
                        candidateId: marieUser.id,
                        jobOfferId: offer.id
                    }
                });
                const alreadyApplied = !!existingApplication;
                console.log("✓ Déjà postulé:", alreadyApplied);
                
                const shouldShow = isApprovedAndActive && startDateValid && positionMatch && !alreadyApplied;
                console.log("🎯 RÉSULTAT: Cette offre devrait apparaître:", shouldShow ? "✅ OUI" : "❌ NON");
                
                if (!shouldShow) {
                    console.log("💡 RAISONS DE L'EXCLUSION:");
                    if (!isApprovedAndActive) console.log("   - Offre non approuvée ou inactive");
                    if (!startDateValid) console.log("   - Date de début dans le passé");
                    if (!positionMatch) console.log("   - Position ne correspond pas aux souhaits du candidat");
                    if (alreadyApplied) console.log("   - Candidat a déjà postulé");
                }
            }
        }
        
    } catch (error) {
        console.error("Erreur:", error);
    } finally {
        await prisma.$disconnect();
    }
}

debugRecommendations();
