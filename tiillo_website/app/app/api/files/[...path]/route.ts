

import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { stat } from 'fs/promises';

export const dynamic = "force-dynamic";

// GET - Servir les fichiers uploadés (API temporaire pour la démo)
export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const filePath = params.path.join('/');
    const extension = filePath.split('.').pop()?.toLowerCase();
    let contentType = 'application/octet-stream';

    switch (extension) {
      case 'jpg':
      case 'jpeg':
        contentType = 'image/jpeg';
        break;
      case 'png':
        contentType = 'image/png';
        break;
      case 'gif':
        contentType = 'image/gif';
        break;
      case 'webp':
        contentType = 'image/webp';
        break;
      case 'mp4':
        contentType = 'video/mp4';
        break;
      case 'pdf':
        contentType = 'application/pdf';
        break;
    }

    // Essayer de servir un fichier local (fallback développement)
    const localPath = join(process.cwd(), '.next', 'cache', 'uploads', filePath);
    try {
      const fileStat = await stat(localPath);
      if (fileStat.isFile()) {
        const fileBuffer = await readFile(localPath);
        return new NextResponse(fileBuffer, {
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    } catch (err) {
      // ignore, we will fallback to placeholder below
    }

    // Placeholder pour la démo quand S3 n'est pas configuré
    
    // Pour la démo, on génère une image placeholder colorée
    if (contentType.startsWith('image/')) {
      // Créer une image SVG placeholder dynamique
      const width = 400;
      const height = 300;
      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const fileName = filePath.split('/').pop() || 'image';
      
      const svg = `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
          <rect width="100%" height="100%" fill="${color}"/>
          <rect x="10" y="10" width="${width-20}" height="${height-20}" fill="none" stroke="white" stroke-width="2" stroke-dasharray="10,5"/>
          <text x="${width/2}" y="${height/2 - 20}" font-family="Arial, sans-serif" font-size="16" fill="white" text-anchor="middle" font-weight="bold">
            📷 Photo
          </text>
          <text x="${width/2}" y="${height/2 + 10}" font-family="Arial, sans-serif" font-size="12" fill="white" text-anchor="middle">
            ${fileName}
          </text>
          <text x="${width/2}" y="${height/2 + 30}" font-family="Arial, sans-serif" font-size="10" fill="rgba(255,255,255,0.8)" text-anchor="middle">
            Démo Tiillo
          </text>
        </svg>
      `;

      return new NextResponse(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // Pour les autres types de fichiers, retourner un placeholder approprié
    if (contentType === 'application/pdf') {
      const pdfPlaceholder = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
72 720 Td
(Document Tiillo - Démo) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000206 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
300
%%EOF`;

      return new NextResponse(pdfPlaceholder, {
        headers: {
          'Content-Type': 'application/pdf',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // Pour les vidéos ou autres, retourner une réponse vide appropriée
    return new NextResponse('Fichier de démo non disponible', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain',
      },
    });

  } catch (error) {
    console.error('Erreur serveur fichier:', error);
    return new NextResponse('Fichier non trouvé', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }
}
