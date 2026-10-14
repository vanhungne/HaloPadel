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

export async function getPricingPlans({ page = 1, limit = 10 } = {}) {
  try {
    const venueId = await resolveVenueId()
    const skip = (page - 1) * limit
    
    const [plans, total] = await Promise.all([
      prisma.pricingPlan.findMany({
        where: { venueId },
        orderBy: { displayOrder: 'asc' },
        skip,
        take: limit,
      }),
      prisma.pricingPlan.count({
        where: { venueId }
      })
    ])
    
    return {
      data: plans,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    }
  } catch (error) {
    console.error('Failed to fetch pricing plans:', error)
    return { data: [], total: 0, page: 1, totalPages: 1 }
  }
}

export async function createPricingPlan(data) {
  try {
    const venueId = await resolveVenueId()
    const plan = await prisma.pricingPlan.create({
      data: {
        venueId,
        name: data.name,
        price: data.price || '',
        timeSlot: data.timeSlot || '',
        description: data.description || '',
        notes: data.notes || '',
        nameEn: data.nameEn || null,
        descriptionEn: data.descriptionEn || null,
        notesEn: data.notesEn || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      }
    })
    
    safeRevalidatePath('/admin/pricing', '/')
    return { success: true, plan: JSON.parse(JSON.stringify(plan)) }
  } catch (error) {
    console.error('Failed to create pricing plan:', error)
    return { success: false, error: 'Lỗi khi thêm bảng giá: ' + (error?.message || 'Unknown error') }
  }
}

export async function updatePricingPlan(id, data) {
  try {
    const planId = parseInt(id, 10)
    const plan = await prisma.pricingPlan.update({
      where: { id: planId },
      data: {
        name: data.name,
        price: data.price || '',
        timeSlot: data.timeSlot || '',
        description: data.description || '',
        notes: data.notes || '',
        nameEn: data.nameEn || null,
        descriptionEn: data.descriptionEn || null,
        notesEn: data.notesEn || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      }
    })
    
    safeRevalidatePath('/admin/pricing', '/')
    return { success: true, plan: JSON.parse(JSON.stringify(plan)) }
  } catch (error) {
    console.error('Failed to update pricing plan:', error)
    return { success: false, error: 'Lỗi khi cập nhật bảng giá: ' + (error?.message || 'Unknown error') }
  }
}

export async function deletePricingPlan(id) {
  try {
    const planId = parseInt(id, 10)
    await prisma.pricingPlan.delete({
      where: { id: planId }
    })
    
    safeRevalidatePath('/admin/pricing', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete pricing plan:', error)
    return { success: false, error: 'Lỗi khi xóa bảng giá: ' + (error?.message || 'Unknown error') }
  }
}


