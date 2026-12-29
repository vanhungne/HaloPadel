'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { safeRevalidatePath } from '@/lib/safeRevalidate'
import { VENUE_ID } from '@/lib/constants'
import { VENUE_BASE_SELECT, isMissingColumnError } from '@/lib/venue'

async function queryAdminVenue(select) {
  let venue = await prisma.venue.findFirst({
    where: { id: VENUE_ID },
    ...(select ? { select } : {}),
  })

  if (!venue) {
    venue = await prisma.venue.findFirst({
      ...(select ? { select } : {}),
    })
  }

  if (!venue) {
    // Create default if not exists (do not pass explicit id so MSSQL identity works)
    venue = await prisma.venue.create({
      data: {
        name: 'HaloPadel',
        slug: 'halopadel',
        isActive: true,
      },
      ...(select ? { select } : {}),
    })
  }
  return venue
}

export async function getVenue() {
  try {
    try {
      return await queryAdminVenue(undefined)
    } catch (error) {
      if (!isMissingColumnError(error, 'instagram')) throw error
      console.warn('[getVenue] Column "instagram" missing in DB; falling back to VENUE_BASE_SELECT')
      const fallback = await queryAdminVenue(VENUE_BASE_SELECT)
      return fallback ? { ...fallback, instagram: null } : null
    }
  } catch (error) {
    console.error('Failed to get venue:', error)
    throw new Error('Không thể tải thông tin sân')
  }
}

export async function updateVenue(data) {
  try {
    let venue = await prisma.venue.findFirst({
      where: { id: VENUE_ID },
      select: { id: true },
    })

    if (!venue) {
      venue = await prisma.venue.findFirst({
        select: { id: true },
      })
    }

    const basePayload = {
      name: data.name || 'HaloPadel',
      shortDesc: data.shortDesc || '',
      hotline: data.hotline || '',
      zalo: data.zalo || '',
      email: data.email || '',
      address: data.address || '',
      googleMapsUrl: data.googleMapsUrl || '',
      openingHours: data.openingHours || '',
      facebook: data.facebook || '',
      tiktok: data.tiktok || '',
    }

    const fullPayload = {
      ...basePayload,
      instagram: data.instagram || '',
    }

    const persistVenue = async (payload, select) => {
      if (venue) {
        return prisma.venue.update({
          where: { id: venue.id },
          data: payload,
          ...(select ? { select } : {}),
        })
      }
      return prisma.venue.create({
        data: {
          slug: 'halopadel',
          isActive: true,
          ...payload,
        },
        ...(select ? { select } : {}),
      })
    }

    let savedVenue
    try {
      savedVenue = await persistVenue(fullPayload, undefined)
    } catch (error) {
      if (!isMissingColumnError(error, 'instagram')) throw error
      console.warn('[updateVenue] Column "instagram" missing in DB; saving without instagram')
      const fallbackVenue = await persistVenue(basePayload, VENUE_BASE_SELECT)
      savedVenue = { ...fallbackVenue, instagram: null }
    }

    safeRevalidatePath('/admin/venue', '/', '/lien-he', '/gioi-thieu')
    try {
      revalidatePath('/', 'layout')
    } catch {}
    return { success: true, venue: savedVenue }
  } catch (error) {
    console.error('Failed to update venue:', error)
    return { success: false, error: 'Không thể cập nhật thông tin sân: ' + (error?.message || '') }
  }
}


