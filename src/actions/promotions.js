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

export async function getPromotions({ page = 1, limit = 10 } = {}) {
  try {
    const venueId = await resolveVenueId()
    const skip = (page - 1) * limit
    
    const [data, total] = await Promise.all([
      prisma.promotion.findMany({
        where: { venueId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.promotion.count({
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
    console.error('Failed to fetch promotions:', error)
    return { data: [], total: 0, page: 1, totalPages: 0 }
  }
}

export async function createPromotion(data) {
  try {
    const venueId = await resolveVenueId()
    const slug = slugify(data.title)
    const promotion = await prisma.promotion.create({
      data: {
        venueId,
        title: data.title,
        slug: slug,
        banner: data.banner || '',
        shortDesc: data.shortDesc || '',
        content: data.content || '',
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        conditions: data.conditions || '',
        ctaText: data.ctaText || 'Nhận ưu đãi',
        ctaUrl: data.ctaUrl || '/lien-he',
        titleEn: data.titleEn || null,
        shortDescEn: data.shortDescEn || null,
        contentEn: data.contentEn || null,
        ctaTextEn: data.ctaTextEn || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
        displayOrder: data.displayOrder !== undefined ? parseInt(data.displayOrder, 10) || 0 : 0,
      }
    })
    safeRevalidatePath('/admin/promotions', '/')
    return { success: true, promotion }
  } catch (error) {
    console.error('Failed to create promotion:', error)
    return { success: false, error: 'Lỗi khi tạo khuyến mãi (Có thể tiêu đề bị trùng): ' + (error?.message || '') }
  }
}

export async function updatePromotion(id, data) {
  try {
    const promoId = parseInt(id, 10)
    const slug = slugify(data.title)
    const promotion = await prisma.promotion.update({
      where: { id: promoId },
      data: {
        title: data.title,
        slug: slug,
        banner: data.banner,
        shortDesc: data.shortDesc,
        content: data.content,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        conditions: data.conditions,
        ctaText: data.ctaText,
        ctaUrl: data.ctaUrl,
        titleEn: data.titleEn || null,
        shortDescEn: data.shortDescEn || null,
        contentEn: data.contentEn || null,
        ctaTextEn: data.ctaTextEn || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
        displayOrder: data.displayOrder !== undefined ? parseInt(data.displayOrder, 10) || 0 : 0,
      }
    })
    safeRevalidatePath('/admin/promotions', '/')
    return { success: true, promotion }
  } catch (error) {
    console.error('Failed to update promotion:', error)
    return { success: false, error: 'Lỗi khi cập nhật khuyến mãi: ' + (error?.message || '') }
  }
}

export async function deletePromotion(id) {
  try {
    const promoId = parseInt(id, 10)
    await prisma.promotion.update({
      where: { id: promoId },
      data: { isDeleted: true, deletedAt: new Date() }
    })
    safeRevalidatePath('/admin/promotions', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete promotion:', error)
    return { success: false, error: 'Lỗi khi xóa khuyến mãi: ' + (error?.message || '') }
  }
}


