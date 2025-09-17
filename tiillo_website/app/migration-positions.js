
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function migrateAndCleanup() {
    try {
        console.log("🧹 NETTOYAGE ET MIGRATION DES POSITIONS");
        console.log("=====================================");
        
        // 1. Supprimer toutes les offres existantes (comme demandé)
        console.log("\n📋 Suppression des offres existantes...");
        const deletedApplications = await prisma.jobApplication.deleteMany({});
        console.log(`   - ${deletedApplications.count} candidatures supprimées`);
        
        const deletedMatches = await prisma.match.deleteMany({});
        console.log(`   - ${deletedMatches.count} matchs supprimés`);
        
        const deletedConversations = await prisma.conversation.deleteMany({
            where: { jobOfferId: { not: null } }
        });
        console.log(`   - ${deletedConversations.count} conversations liées aux offres supprimées`);
        
        const deletedOffers = await prisma.jobOffer.deleteMany({});
        console.log(`   - ${deletedOffers.count} offres d'emploi supprimées`);
        
        // 2. Supprimer les JobKits existants aussi
        const deletedJobKits = await prisma.jobKit.deleteMany({});
        console.log(`   - ${deletedJobKits.count} job kits supprimés`);
        
        // 3. Supprimer les contrats existants
        const deletedContracts = await prisma.contract.deleteMany({});
        console.log(`   - ${deletedContracts.count} contrats supprimés`);
        
        // 4. Nettoyer les positions souhaitées des candidats
        console.log("\n👤 Nettoyage des profils candidats...");
        const updatedProfiles = await prisma.candidateProfile.updateMany({
            data: { desiredPositions: [] }
        });
        console.log(`   - ${updatedProfiles.count} profils candidats réinitialisés`);
        
        // 5. Créer les positions standardisées
        console.log("\n📝 Création des positions standardisées...");
        
        const positions = [
            // Restauration
            { name: "Serveur/Serveuse", category: "Restauration", description: "Service en salle, prise de commande, service à table" },
            { name: "Chef de cuisine", category: "Restauration", description: "Direction de la cuisine, création des menus, gestion de l'équipe" },
            { name: "Commis de cuisine", category: "Restauration", description: "Préparation des plats, aide en cuisine" },
            { name: "Chef de partie", category: "Restauration", description: "Responsable d'un secteur de la cuisine" },
            { name: "Cuisinier", category: "Restauration", description: "Préparation des plats selon les recettes" },
            { name: "Barman/Barmaid", category: "Restauration", description: "Préparation et service des boissons" },
            { name: "Plongeur", category: "Restauration", description: "Nettoyage de la vaisselle et des ustensiles" },
            { name: "Chef de rang", category: "Restauration", description: "Service de table haut de gamme" },
            { name: "Sommelier", category: "Restauration", description: "Conseil et service des vins" },
            
            // Hôtellerie
            { name: "Réceptionniste", category: "Hôtellerie", description: "Accueil des clients, check-in/check-out" },
            { name: "Hôtesse d'accueil", category: "Hôtellerie", description: "Accueil et orientation des visiteurs" },
            { name: "Femme/Valet de chambre", category: "Hôtellerie", description: "Entretien et nettoyage des chambres" },
            { name: "Bagagiste", category: "Hôtellerie", description: "Transport des bagages des clients" },
            { name: "Concierge", category: "Hôtellerie", description: "Services personnalisés aux clients" },
            { name: "Night auditor", category: "Hôtellerie", description: "Réception de nuit et audit" },
            { name: "Gouvernante", category: "Hôtellerie", description: "Supervision de l'entretien des étages" },
            
            // Management
            { name: "Directeur d'établissement", category: "Management", description: "Direction générale de l'établissement" },
            { name: "Sous-directeur", category: "Management", description: "Assistance à la direction" },
            { name: "Chef d'équipe", category: "Management", description: "Encadrement d'une équipe" },
            { name: "Responsable de salle", category: "Management", description: "Gestion du service en salle" },
            
            // Autres
            { name: "Agent de sécurité", category: "Sécurité", description: "Surveillance et sécurité de l'établissement" },
            { name: "Agent d'entretien", category: "Entretien", description: "Nettoyage et maintenance des locaux" },
            { name: "Caissier", category: "Commerce", description: "Encaissement des paiements" },
            { name: "Animateur", category: "Animation", description: "Animation et divertissement des clients" }
        ];
        
        let createdCount = 0;
        for (const position of positions) {
            const created = await prisma.position.upsert({
                where: { name: position.name },
                update: position,
                create: position
            });
            console.log(`   ✅ ${created.name} (${created.category})`);
            createdCount++;
        }
        
        console.log(`\n🎉 Migration terminée avec succès !`);
        console.log(`   - ${createdCount} positions standardisées créées`);
        console.log("   - Base de données nettoyée");
        console.log("   - Prêt pour les nouvelles offres avec positions standardisées");
        
        // 6. Afficher un résumé des positions par catégorie
        console.log("\n📊 Résumé des positions par catégorie:");
        const positionsByCategory = await prisma.position.groupBy({
            by: ['category'],
            _count: { id: true }
        });
        
        positionsByCategory.forEach(cat => {
            console.log(`   - ${cat.category}: ${cat._count.id} position(s)`);
        });
        
    } catch (error) {
        console.error("❌ Erreur lors de la migration:", error);
    } finally {
        await prisma.$disconnect();
    }
}

migrateAndCleanup();
