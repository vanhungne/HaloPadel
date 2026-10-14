'use server'

import { prisma } from '@/lib/prisma'
import { safeRevalidatePath } from '@/lib/safeRevalidate'
import { VENUE_ID } from '@/lib/constants'

async function resolveVenueId() {
  const venue = await prisma.venue.findFirst()
  if (venue) return venue.id
  const created = await prisma.venue.create({
    data: {
      name: 'HaloPadel',
      slug: 'halopadel',
      isActive: true,
    }
  })
  return created.id
}

export async function getMediaFiles({ page = 1, limit = 10 } = {}) {
  try {
    const venueId = await resolveVenueId()
    const skip = (page - 1) * limit
    
    const [data, total] = await Promise.all([
      prisma.mediaFile.findMany({
        where: { venueId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.mediaFile.count({
        where: { venueId, isDeleted: false },
      })
    ])

    return {
      data,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    }
  } catch (error) {
    console.error('Failed to fetch media:', error)
    return { data: [], total: 0, page: 1, totalPages: 0 }
  }
}

export async function createMediaFile(data) {
  try {
    if (!data.url) {
      return { success: false, error: 'Vui lòng tải lên hoặc dán link hình ảnh' }
    }
    const venueId = await resolveVenueId()

    const media = await prisma.mediaFile.create({
      data: {
        venueId,
        url: data.url,
        category: data.category || 'GALLERY',
        altText: data.altText || '',
        caption: data.caption || '',
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
      }
    })
    safeRevalidatePath('/admin/media', '/')
    return { success: true, media }
  } catch (error) {
    console.error('Failed to create media:', error)
    return { success: false, error: 'Lỗi khi thêm hình ảnh: ' + (error?.message || '') }
  }
}

export async function updateMediaFile(id, data) {
  try {
    const mediaId = parseInt(id, 10)
    const media = await prisma.mediaFile.update({
      where: { id: mediaId },
      data: {
        url: data.url,
        category: data.category,
        altText: data.altText,
        caption: data.caption,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
      }
    })
    safeRevalidatePath('/admin/media', '/')
    return { success: true, media }
  } catch (error) {
    console.error('Failed to update media:', error)
    return { success: false, error: 'Lỗi khi cập nhật hình ảnh: ' + (error?.message || '') }
  }
}

export async function deleteMediaFile(id) {
  try {
    const mediaId = parseInt(id, 10)
    await prisma.mediaFile.update({
      where: { id: mediaId },
      data: { isDeleted: true, deletedAt: new Date() }
    })
    safeRevalidatePath('/admin/media', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete media:', error)
    return { success: false, error: 'Lỗi khi xóa hình ảnh: ' + (error?.message || '') }
  }
}


