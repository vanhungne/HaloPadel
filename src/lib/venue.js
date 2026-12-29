import { prisma } from '@/lib/prisma'
import { VENUE_ID } from '@/lib/constants'

/**
 * Explicit Venue field selection excluding newer optional columns (e.g. `instagram`)
 * so builds and pages remain resilient when the database lags behind `schema.prisma`.
 */
export const VENUE_BASE_SELECT = {
  id: true,
  name: true,
  slug: true,
  logo: true,
  shortDesc: true,
  longDesc: true,
  hotline: true,
  zalo: true,
  email: true,
  facebook: true,
  tiktok: true,
  address: true,
  googleMapsUrl: true,
  googleMapsEmbed: true,
  openingHours: true,
  seoTitle: true,
  seoDescription: true,
  ogImage: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
}

/**
 * Detects Prisma/DB missing-column errors (P2022 / SQL Server 207) for a given column.
 */
export function isMissingColumnError(error, columnName = 'instagram') {
  if (!error) return false
  const target = columnName.toLowerCase()
  const metaColumn = String(error.meta?.column || '').toLowerCase()
  const message = String(error.message || '').toLowerCase()

  return (
    (error.code === 'P2022' && (!metaColumn || metaColumn.includes(target))) ||
    message.includes(`invalid column name '${target}'`) ||
    message.includes(`column \`${target}\` does not exist`) ||
    message.includes(`column "${target}" does not exist`)
  )
}

async function queryPublicVenue(select, activeOnly) {
  const primaryWhere = activeOnly ? { id: VENUE_ID, isActive: true } : { id: VENUE_ID }
  const primary = await prisma.venue.findFirst({
    where: primaryWhere,
    ...(select ? { select } : {}),
  })
  if (primary) return primary

  return prisma.venue.findFirst({
    where: { isActive: true },
    ...(select ? { select } : {}),
  })
}

/**
 * Fetches the public venue record, falling back to `VENUE_BASE_SELECT` if `instagram`
 * does not exist in the current database yet.
 */
export async function findPublicVenue({ activeOnly = true } = {}) {
  try {
    return await queryPublicVenue(undefined, activeOnly)
  } catch (error) {
    if (!isMissingColumnError(error, 'instagram')) throw error
    console.warn('[venue] Column "instagram" missing in DB; falling back to VENUE_BASE_SELECT')
    const fallback = await queryPublicVenue(VENUE_BASE_SELECT, activeOnly)
    return fallback ? { ...fallback, instagram: null } : null
  }
}

/**
 * Resolves the primary venue ID (creating a default venue if none exists) without
 * selecting optional columns like `instagram`.
 */
export async function resolveVenueId() {
  const existing =
    (await prisma.venue.findFirst({
      where: { id: VENUE_ID },
      select: { id: true },
    })) ||
    (await prisma.venue.findFirst({
      select: { id: true },
    }))

  if (existing) return existing.id

  const created = await prisma.venue.create({
    data: {
      name: 'HaloPadel',
      slug: 'halopadel',
      isActive: true,
    },
    select: { id: true },
  })
  return created.id
}
