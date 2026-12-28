'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { safeRevalidatePath } from '@/lib/safeRevalidate'
import { VENUE_ID } from '@/lib/constants'

export async function getVenue() {
  try {
    let venue = await prisma.venue.findUnique({
      where: { id: VENUE_ID }
    })
    
    if (!venue) {
      venue = await prisma.venue.findFirst()
    }

    if (!venue) {
      // Create default if not exists (do not pass explicit id so MSSQL identity works)
      venue = await prisma.venue.create({
        data: {
          name: 'HaloPadel',
          slug: 'halopadel',
          isActive: true
        }
      })
    }
    return venue
  } catch (error) {
    console.error('Failed to get venue:', error)
    throw new Error('Không thể tải thông tin sân')
  }
}

export async function updateVenue(data) {
  try {
    let venue = await prisma.venue.findUnique({
      where: { id: VENUE_ID }
    })

    if (!venue) {
      venue = await prisma.venue.findFirst()
    }

    const payload = {
      name: data.name || 'HaloPadel',
      shortDesc: data.shortDesc || '',
      hotline: data.hotline || '',
      zalo: data.zalo || '',
      email: data.email || '',
      address: data.address || '',
      googleMapsUrl: data.googleMapsUrl || '',
      openingHours: data.openingHours || '',
      facebook: data.facebook || '',
      instagram: data.instagram || '',
      tiktok: data.tiktok || '',
    }

    if (venue) {
      venue = await prisma.venue.update({
        where: { id: venue.id },
        data: payload
      })
    } else {
      venue = await prisma.venue.create({
        data: {
          slug: 'halopadel',
          isActive: true,
          ...payload
        }
      })
    }

    safeRevalidatePath('/admin/venue', '/', '/lien-he', '/gioi-thieu')
    try {
      revalidatePath('/', 'layout')
    } catch {}
    return { success: true, venue }
  } catch (error) {
    console.error('Failed to update venue:', error)
    return { success: false, error: 'Không thể cập nhật thông tin sân: ' + (error?.message || '') }
  }
}


