import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    console.log('=== Checking existing data ===')
    
    const establishments = await prisma.establishment.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true
      }
    })
    console.log('Établissements:', establishments)
    
    const users = await prisma.user.findMany({
      where: { role: 'establishment' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true
      }
    })
    console.log('Users establishments:', users)
    
    const candidates = await prisma.candidate.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true
      }
    })
    console.log('Candidats:', candidates)
    
    const jobOffers = await prisma.jobOffer.findMany({
      select: {
        id: true,
        title: true,
        location: true,
        establishmentId: true
      }
    })
    console.log('Offres d\'emploi:', jobOffers)
    
  } catch (error) {
    console.error('Erreur:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
