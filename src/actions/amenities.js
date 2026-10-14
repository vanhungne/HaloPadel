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

export async function getAmenities({ page = 1, limit = 10 } = {}) {
  try {
    const venueId = await resolveVenueId()
    const skip = (page - 1) * limit
    
    const [amenities, total] = await Promise.all([
      prisma.amenity.findMany({
        where: { venueId },
        orderBy: { displayOrder: 'asc' },
        skip,
        take: limit,
      }),
      prisma.amenity.count({
        where: { venueId }
      })
    ])
    
    return {
      data: amenities,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    }
  } catch (error) {
    console.error('Failed to fetch amenities:', error)
    return { data: [], total: 0, page: 1, totalPages: 1 }
  }
}

export async function createAmenity(data) {
  try {
    const venueId = await resolveVenueId()
    const amenity = await prisma.amenity.create({
      data: {
        venueId,
        name: data.name,
        description: data.description || '',
        icon: data.icon || 'star', // default icon
        image: data.image || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        nameEn: data.nameEn || null,
        descriptionEn: data.descriptionEn || null,
      }
    })
    safeRevalidatePath('/admin/amenities', '/')
    return { success: true, amenity }
  } catch (error) {
    console.error('Failed to create amenity:', error)
    return { success: false, error: 'Lỗi khi thêm tiện ích: ' + (error?.message || '') }
  }
}

export async function updateAmenity(id, data) {
  try {
    const amenityId = parseInt(id, 10)
    const amenity = await prisma.amenity.update({
      where: { id: amenityId },
      data: {
        name: data.name,
        description: data.description,
        icon: data.icon,
        image: data.image,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        nameEn: data.nameEn || null,
        descriptionEn: data.descriptionEn || null,
      }
    })
    safeRevalidatePath('/admin/amenities', '/')
    return { success: true, amenity }
  } catch (error) {
    console.error('Failed to update amenity:', error)
    return { success: false, error: 'Lỗi khi cập nhật tiện ích: ' + (error?.message || '') }
  }
}

export async function deleteAmenity(id) {
  try {
    const amenityId = parseInt(id, 10)
    await prisma.amenity.delete({
      where: { id: amenityId }
    })
    safeRevalidatePath('/admin/amenities', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete amenity:', error)
    return { success: false, error: 'Lỗi khi xóa tiện ích: ' + (error?.message || '') }
  }
}


