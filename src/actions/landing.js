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

export async function getLandingSections() {
  try {
    const venueId = await resolveVenueId()
    const sections = await prisma.landingSection.findMany({
      where: { venueId },
      orderBy: { displayOrder: 'asc' }
    })
    
    // Default sections if none exist
    if (sections.length === 0) {
      const defaultSections = [
        { sectionKey: 'hero', title: 'Hero Banner', subtitle: 'Khu vực ảnh bìa và lời chào đầu trang', isActive: true, displayOrder: 1, venueId },
        { sectionKey: 'quickinfo', title: 'Thông tin liên hệ', subtitle: 'Liên hệ ngay để trải nghiệm', isActive: true, displayOrder: 2, venueId },
        { sectionKey: 'about', title: 'Giới thiệu', subtitle: 'Nội dung giới thiệu chi tiết, hình ảnh cơ sở vật chất', isActive: true, displayOrder: 3, venueId },
        { sectionKey: 'gallery', title: 'Thư viện hình ảnh', subtitle: 'Lưới hình ảnh thực tế tại sân', isActive: true, displayOrder: 4, venueId },
        { sectionKey: 'amenities', title: 'Tiện ích sân', subtitle: 'Danh sách dịch vụ đi kèm (Wifi, Bãi xe, Cafe...)', isActive: true, displayOrder: 5, venueId },
        { sectionKey: 'pricing', title: 'Bảng giá', subtitle: 'Chi phí thuê sân theo giờ/theo tháng', isActive: true, displayOrder: 6, venueId },
        { sectionKey: 'promotions', title: 'Khuyến mãi nổi bật', subtitle: 'Các chiến dịch ưu đãi đang chạy', isActive: true, displayOrder: 7, venueId },
        { sectionKey: 'announcements', title: 'Thông báo', subtitle: 'Bảng tin cập nhật nhanh từ BQL', isActive: true, displayOrder: 8, venueId },
        { sectionKey: 'blog', title: 'Tạp chí Padel', subtitle: 'Các bài viết kiến thức nổi bật', isActive: true, displayOrder: 9, venueId },
        { sectionKey: 'map', title: 'Bản đồ', subtitle: 'Tìm đường đến với chúng tôi', isActive: true, displayOrder: 10, venueId },
        { sectionKey: 'contact', title: 'Liên hệ', subtitle: 'Gửi yêu cầu cho chúng tôi', isActive: true, displayOrder: 11, venueId },
      ]

      await prisma.landingSection.createMany({
        data: defaultSections
      })

      return await prisma.landingSection.findMany({
        where: { venueId },
        orderBy: { displayOrder: 'asc' }
      })
    }
    
    return sections
  } catch (error) {
    console.error('Failed to fetch landing sections:', error)
    return []
  }
}

export async function updateLandingSectionStatus(id, isActive) {
  try {
    const sectionId = parseInt(id, 10)
    await prisma.landingSection.update({
      where: { id: sectionId },
      data: { isActive: Boolean(isActive) }
    })
    safeRevalidatePath('/admin/landing', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to update landing section status:', error)
    return { success: false, error: 'Lỗi khi cập nhật trạng thái: ' + (error?.message || '') }
  }
}

export async function updateLandingSection(id, data) {
  try {
    const sectionId = parseInt(id, 10)
    const updateData = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.subtitle !== undefined) updateData.subtitle = data.subtitle
    if (data.titleEn !== undefined) updateData.titleEn = data.titleEn
    if (data.subtitleEn !== undefined) updateData.subtitleEn = data.subtitleEn

    await prisma.landingSection.update({
      where: { id: sectionId },
      data: updateData
    })
    safeRevalidatePath('/admin/landing', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to update landing section:', error)
    return { success: false, error: 'Lỗi khi cập nhật section: ' + (error?.message || '') }
  }
}

export async function updateLandingSectionOrder(sections) {
  try {
    // Array of { id, displayOrder }
    const updatePromises = sections.map((section) => 
      prisma.landingSection.update({
        where: { id: parseInt(section.id, 10) },
        data: { displayOrder: parseInt(section.displayOrder, 10) }
      })
    )
    await Promise.all(updatePromises)

    safeRevalidatePath('/admin/landing', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to update landing section order:', error)
    return { success: false, error: 'Lỗi khi sắp xếp thứ tự: ' + (error?.message || '') }
  }
}


