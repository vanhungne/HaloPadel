const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

// Load env vars
require('dotenv').config({ path: '.env' })


async function main() {
  const email = 'halosportsid@gmail.com'
  const password = 'Halosportsid@2511'
  
  const passwordHash = await bcrypt.hash(password, 10)

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      fullName: 'Halo Sports Admin',
      isActive: true,
    },
    create: {
      email,
      passwordHash,
      fullName: 'Halo Sports Admin',
      isActive: true,
    },
  })

  console.log(`User created/updated: ${user.email}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
