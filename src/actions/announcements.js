'use server'

import { prisma } from '@/lib/prisma'
import { safeRevalidatePath } from '@/lib/safeRevalidate'
import { slugify } from '@/lib/slugify'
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

export async function getAnnouncements({ page = 1, limit = 10 } = {}) {
  try {
    const venueId = await resolveVenueId()
    const skip = (page - 1) * limit
    
    const [data, total] = await Promise.all([
      prisma.announcement.findMany({
        where: { venueId, isDeleted: false },
        orderBy: [
          { isPinned: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      prisma.announcement.count({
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
    console.error('Failed to fetch announcements:', error)
    return { data: [], total: 0, page: 1, totalPages: 0 }
  }
}

export async function createAnnouncement(data) {
  try {
    const venueId = await resolveVenueId()
    const slug = slugify(data.title)
    const announcement = await prisma.announcement.create({
      data: {
        venueId,
        title: data.title,
        slug: slug,
        content: data.content || '',
        type: data.type || 'INFO',
        image: data.image || '',
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
        isPinned: data.isPinned !== undefined ? Boolean(data.isPinned) : false,
        titleEn: data.titleEn || null,
        contentEn: data.contentEn || null,
      }
    })
    safeRevalidatePath('/admin/announcements', '/')
    return { success: true, announcement }
  } catch (error) {
    console.error('Failed to create announcement:', error)
    return { success: false, error: 'Lỗi khi tạo thông báo (Có thể tiêu đề bị trùng): ' + (error?.message || '') }
  }
}

export async function updateAnnouncement(id, data) {
  try {
    const announcementId = parseInt(id, 10)
    const slug = slugify(data.title)
    const announcement = await prisma.announcement.update({
      where: { id: announcementId },
      data: {
        title: data.title,
        slug: slug,
        content: data.content,
        type: data.type,
        image: data.image,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
        isPinned: data.isPinned !== undefined ? Boolean(data.isPinned) : false,
        titleEn: data.titleEn || null,
        contentEn: data.contentEn || null,
      }
    })
    safeRevalidatePath('/admin/announcements', '/')
    return { success: true, announcement }
  } catch (error) {
    console.error('Failed to update announcement:', error)
    return { success: false, error: 'Lỗi khi cập nhật thông báo: ' + (error?.message || '') }
  }
}

export async function deleteAnnouncement(id) {
  try {
    const announcementId = parseInt(id, 10)
    await prisma.announcement.update({
      where: { id: announcementId },
      data: { isDeleted: true, deletedAt: new Date() }
    })
    safeRevalidatePath('/admin/announcements', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete announcement:', error)
    return { success: false, error: 'Lỗi khi xóa thông báo: ' + (error?.message || '') }
  }
}


