
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Types de documents de conformité selon le cahier des charges
const DOCUMENT_TYPES = {
  'haccp': { name: 'HACCP', required: true, category: 'cuisine' },
  'licence_iv': { name: 'Licence IV', required: false, category: 'bar' },
  'assurance_rc': { name: 'Assurance RC', required: true, category: 'general' },
  'duerp': { name: 'Document Unique (DUERP)', required: true, category: 'general' },
  'reglement_interieur': { name: 'Règlement intérieur', required: true, category: 'general' },
  'kbis': { name: 'Extrait Kbis', required: true, category: 'legal' },
  'other': { name: 'Autre document', required: false, category: 'other' }
};

// GET - Récupérer les documents de conformité
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');
    const type = searchParams.get('type');
    const status = searchParams.get('status');

    if (!recruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    let whereClause: any = { recruiterId };
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;

    const documents = await prisma.complianceDocument.findMany({
      where: whereClause,
      include: {
        mediaAsset: {
          select: {
            id: true,
            fileName: true,
            url: true,
            mimeType: true,
            fileSize: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Calcul du taux de conformité
    const requiredDocs = Object.entries(DOCUMENT_TYPES).filter(([_, config]) => config.required);
    const validDocs = documents.filter(doc => 
      doc.status === 'valid' && 
      DOCUMENT_TYPES[doc.type as keyof typeof DOCUMENT_TYPES]?.required
    );
    
    const complianceRate = requiredDocs.length > 0 
      ? Math.round((validDocs.length / requiredDocs.length) * 100)
      : 100;

    // Documents expirant bientôt
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    const expiringDocs = documents.filter(doc => 
      doc.expiryDate && 
      doc.expiryDate <= thirtyDaysFromNow &&
      doc.status === 'valid'
    );

    return NextResponse.json({
      success: true,
      documents,
      compliance: {
        rate: complianceRate,
        requiredDocsTotal: requiredDocs.length,
        validDocsCount: validDocs.length,
        expiringDocsCount: expiringDocs.length,
        expiringDocs: expiringDocs.map(doc => ({
          id: doc.id,
          type: doc.type,
          name: doc.name,
          expiryDate: doc.expiryDate
        }))
      },
      documentTypes: DOCUMENT_TYPES
    });

  } catch (error) {
    console.error('Erreur récupération documents conformité:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Créer un nouveau document de conformité
export async function POST(request: NextRequest) {
  try {
    const {
      recruiterId,
      type,
      name,
      description,
      mediaAssetId,
      issueDate,
      expiryDate
    } = await request.json();

    if (!recruiterId || !type || !name) {
      return NextResponse.json(
        { success: false, error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    // Validation du type
    if (!DOCUMENT_TYPES[type as keyof typeof DOCUMENT_TYPES]) {
      return NextResponse.json(
        { success: false, error: 'Type de document invalide' },
        { status: 400 }
      );
    }

    // Vérification que l'asset existe si spécifié
    if (mediaAssetId) {
      const asset = await prisma.mediaAsset.findUnique({
        where: { id: mediaAssetId }
      });
      if (!asset || asset.recruiterId !== recruiterId) {
        return NextResponse.json(
          { success: false, error: 'Asset média invalide' },
          { status: 400 }
        );
      }
    }

    // Création du document
    const document = await prisma.complianceDocument.create({
      data: {
        recruiterId,
        type,
        name,
        description,
        mediaAssetId,
        issueDate: issueDate ? new Date(issueDate) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        status: mediaAssetId ? 'pending' : 'missing'
      },
      include: {
        mediaAsset: {
          select: {
            id: true,
            fileName: true,
            url: true,
            mimeType: true
          }
        }
      }
    });

    // Planification des rappels automatiques si date d'expiration
    if (expiryDate) {
      await scheduleExpiryReminders(document.id, new Date(expiryDate));
    }

    // Log de l'action
    await prisma.actionLog.create({
      data: {
        userId: recruiterId,
        action: 'document_uploaded',
        entityType: 'compliance_document',
        entityId: document.id,
        description: `Ajout document conformité: ${name} (${type})`,
        newData: {
          type,
          hasFile: !!mediaAssetId,
          expiryDate
        }
      }
    });

    // Notification si document requis complété
    const docConfig = DOCUMENT_TYPES[type as keyof typeof DOCUMENT_TYPES];
    if (docConfig.required && mediaAssetId) {
      await prisma.notification.create({
        data: {
          userId: recruiterId,
          type: 'success',
          category: 'compliance',
          title: 'Document de conformité ajouté',
          message: `Le document ${docConfig.name} a été ajouté avec succès.`,
          relatedEntity: { type: 'compliance_document', id: document.id },
          priority: 'normal'
        }
      });
    }

    return NextResponse.json({
      success: true,
      document
    });

  } catch (error) {
    console.error('Erreur création document conformité:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Fonction pour planifier les rappels d'expiration
async function scheduleExpiryReminders(documentId: string, expiryDate: Date) {
  const now = new Date();
  const thirtyDaysBefore = new Date(expiryDate);
  thirtyDaysBefore.setDate(thirtyDaysBefore.getDate() - 30);
  
  const sevenDaysBefore = new Date(expiryDate);
  sevenDaysBefore.setDate(sevenDaysBefore.getDate() - 7);

  // Note: En production, ces rappels seraient gérés par un job scheduler
  // Ici on simule juste la logique
  console.log(`Rappels programmés pour le document ${documentId}:`);
  console.log(`- J-30: ${thirtyDaysBefore.toISOString()}`);
  console.log(`- J-7: ${sevenDaysBefore.toISOString()}`);
}
