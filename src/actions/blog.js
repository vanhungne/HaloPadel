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

export async function getBlogPosts({ page = 1, limit = 10 } = {}) {
  try {
    const venueId = await resolveVenueId()
    const skip = (page - 1) * limit
    
    const [data, total] = await Promise.all([
      prisma.blogPost.findMany({
        where: { venueId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.blogPost.count({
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
    console.error('Failed to fetch blog posts:', error)
    return { data: [], total: 0, page: 1, totalPages: 0 }
  }
}

export async function createBlogPost(data) {
  try {
    const venueId = await resolveVenueId()
    const slug = slugify(data.title)
    const post = await prisma.blogPost.create({
      data: {
        venueId,
        title: data.title,
        slug: slug,
        excerpt: data.excerpt || '',
        content: data.content || '',
        coverImage: data.coverImage || '',
        status: data.status || 'DRAFT', // PUBLISHED, DRAFT
        seoTitle: data.seoTitle || data.title,
        seoDescription: data.seoDescription || data.excerpt || '',
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
        titleEn: data.titleEn || null,
        excerptEn: data.excerptEn || null,
        contentEn: data.contentEn || null,
      }
    })
    safeRevalidatePath('/admin/blog', '/')
    return { success: true, post }
  } catch (error) {
    console.error('Failed to create blog post:', error)
    return { success: false, error: 'Lỗi khi tạo bài viết (Có thể tiêu đề bị trùng): ' + (error?.message || '') }
  }
}

export async function updateBlogPost(id, data) {
  try {
    const postId = parseInt(id, 10)
    const slug = slugify(data.title)
    const post = await prisma.blogPost.update({
      where: { id: postId },
      data: {
        title: data.title,
        slug: slug,
        excerpt: data.excerpt,
        content: data.content,
        coverImage: data.coverImage,
        status: data.status,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        showOnHomepage: data.showOnHomepage !== undefined ? Boolean(data.showOnHomepage) : false,
        titleEn: data.titleEn || null,
        excerptEn: data.excerptEn || null,
        contentEn: data.contentEn || null,
      }
    })
    safeRevalidatePath('/admin/blog', '/')
    return { success: true, post }
  } catch (error) {
    console.error('Failed to update blog post:', error)
    return { success: false, error: 'Lỗi khi cập nhật bài viết: ' + (error?.message || '') }
  }
}

export async function deleteBlogPost(id) {
  try {
    const postId = parseInt(id, 10)
    await prisma.blogPost.update({
      where: { id: postId },
      data: { isDeleted: true, deletedAt: new Date() }
    })
    safeRevalidatePath('/admin/blog', '/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete blog post:', error)
    return { success: false, error: 'Lỗi khi xóa bài viết: ' + (error?.message || '') }
  }
}


