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

const DEFAULT_PAGES = [
  { key: 'home', name: 'Trang chủ' },
  { key: 'about', name: 'Giới thiệu' },
  { key: 'gallery', name: 'Hình ảnh' },
  { key: 'promotions', name: 'Khuyến mãi' },
  { key: 'announcements', name: 'Thông báo' },
  { key: 'blog', name: 'Blog' },
  { key: 'contact', name: 'Liên hệ' },
]

export async function getSeoSettings() {
  try {
    const venueId = await resolveVenueId()
    // Fetch existing settings
    const existingSettings = await prisma.seoSetting.findMany({
      where: { venueId }
    })

    const existingKeys = existingSettings.map(s => s.pageKey)
    const missingPages = DEFAULT_PAGES.filter(p => !existingKeys.includes(p.key))

    // Seed missing pages automatically
    if (missingPages.length > 0) {
      await Promise.all(
        missingPages.map(page => 
          prisma.seoSetting.create({
            data: {
              venueId,
              pageKey: page.key,
              metaTitle: `HaloPadel - ${page.name}`,
              metaDescription: `Khám phá ${page.name.toLowerCase()} tại HaloPadel. Sân thể thao đẳng cấp.`,
            }
          })
        )
      )
    }

    // Return the updated list sorted
    const finalSettings = await prisma.seoSetting.findMany({
      where: { venueId }
    })
    
    // Map names to the settings for frontend display
    return finalSettings.map(setting => {
      const pageInfo = DEFAULT_PAGES.find(p => p.key === setting.pageKey)
      return {
        ...setting,
        pageName: pageInfo ? pageInfo.name : setting.pageKey
      }
    })
  } catch (error) {
    console.error('Failed to fetch SEO settings:', error)
    return []
  }
}

export async function updateSeoSetting(id, data) {
  try {
    const settingId = parseInt(id, 10)
    const setting = await prisma.seoSetting.update({
      where: { id: settingId },
      data: {
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        ogImage: data.ogImage,
        canonicalUrl: data.canonicalUrl,
        schemaMarkup: data.schemaMarkup,
      }
    })
    safeRevalidatePath('/admin/seo', '/')
    return { success: true, setting }
  } catch (error) {
    console.error('Failed to update SEO setting:', error)
    return { success: false, error: 'Lỗi khi cập nhật cấu hình SEO: ' + (error?.message || '') }
  }
}


