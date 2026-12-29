/**
 * Idempotently ensures newer optional Venue columns exist in SQL Server before `next build`
 * prerenders pages. Never fails the build if the DB is unreachable or lacks DDL permissions;
 * runtime/build queries in `src/lib/venue.js` also gracefully handle missing columns.
 */
const fs = require('fs')
const { PrismaClient } = require('@prisma/client')

function loadDatabaseUrlFromDotEnv() {
  if (process.env.DATABASE_URL) return
  try {
    const content = fs.readFileSync('.env', 'utf8')
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*DATABASE_URL\s*=\s*(.+?)\s*$/)
      if (match) {
        process.env.DATABASE_URL = match[1].replace(/^["']|["']$/g, '')
        break
      }
    }
  } catch {}
}

async function main() {
  loadDatabaseUrlFromDotEnv()

  const dbUrl = process.env.DATABASE_URL || ''
  if (!dbUrl.startsWith('sqlserver://')) {
    console.log('[ensure-venue-columns] Skipping (DATABASE_URL is not sqlserver://)')
    return
  }

  const prisma = new PrismaClient()
  try {
    await prisma.$executeRawUnsafe(`
      IF OBJECT_ID('Venues', 'U') IS NOT NULL AND COL_LENGTH('Venues', 'instagram') IS NULL
      BEGIN
        EXEC(N'ALTER TABLE [Venues] ADD [instagram] NVARCHAR(500) NULL');
      END
    `)
    console.log('[ensure-venue-columns] Verified Venues.instagram column')
  } catch (error) {
    console.warn(
      '[ensure-venue-columns] Could not verify/add Venues.instagram (build will continue with fallback):',
      error?.message || error
    )
  } finally {
    await prisma.$disconnect().catch(() => {})
  }
}

main().catch((error) => {
  console.warn('[ensure-venue-columns] Unexpected error (ignored):', error?.message || error)
})
