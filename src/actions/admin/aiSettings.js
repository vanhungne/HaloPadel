'use server'

import { prisma } from '@/lib/prisma'
import { resetDailyQuotas } from '@/lib/ai/keyRotation'
import { VENUE_ID } from '@/lib/constants'
import { encryptApiKey, maskApiKey } from '@/lib/ai/encryption'
import { safeRevalidatePath } from '@/lib/safeRevalidate'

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

// AI SETTINGS (GENERAL)

export async function getAiSettings() {
  const venueId = await resolveVenueId()
  let settings = await prisma.aiSetting.findUnique({ where: { venueId } })
  if (!settings) {
    settings = await prisma.aiSetting.create({ data: { venueId } })
  }
  return settings
}

export async function updateAiSettings(data) {
  try {
    const venueId = await resolveVenueId()
    await prisma.aiSetting.upsert({
      where: { venueId },
      update: data,
      create: { venueId, ...data }
    })
    safeRevalidatePath('/admin/ai-settings')
    return { success: true }
  } catch (error) {
    console.error('Update AI settings error:', error)
    return { success: false, error: 'Không thể cập nhật cấu hình AI: ' + (error?.message || '') }
  }
}

// API KEYS

export async function getApiKeys() {
  const venueId = await resolveVenueId()
  await resetDailyQuotas(venueId)
  return prisma.aiApiKey.findMany({
    where: { venueId, isDeleted: false },
    orderBy: { priority: 'desc' }
  })
}

export async function addApiKey({ name, apiKey, priority, isActive }) {
  try {
    const venueId = await resolveVenueId()
    const encryptedApiKey = encryptApiKey(apiKey)
    const masked = maskApiKey(apiKey)

    await prisma.aiApiKey.create({
      data: {
        venueId,
        name,
        encryptedApiKey,
        maskedApiKey: masked,
        priority: priority || 0,
        isActive: isActive !== undefined ? Boolean(isActive) : true
      }
    })
    safeRevalidatePath('/admin/ai-settings')
    return { success: true }
  } catch (error) {
    console.error('Add API Key error:', error)
    return { success: false, error: 'Không thể thêm API Key: ' + (error?.message || '') }
  }
}

export async function updateApiKey(id, data) {
  try {
    const keyId = parseInt(id, 10)
    // Không cho phép update trực tiếp raw apiKey nếu data không truyền lên (vì client chỉ nhận masked key)
    const updateData = { ...data }
    if (updateData.apiKey) {
      updateData.encryptedApiKey = encryptApiKey(updateData.apiKey)
      updateData.maskedApiKey = maskApiKey(updateData.apiKey)
      delete updateData.apiKey
    }

    await prisma.aiApiKey.update({
      where: { id: keyId },
      data: updateData
    })
    safeRevalidatePath('/admin/ai-settings')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Không thể cập nhật API Key: ' + (error?.message || '') }
  }
}

export async function deleteApiKey(id) {
  try {
    const keyId = parseInt(id, 10)
    await prisma.aiApiKey.update({
      where: { id: keyId },
      data: { isDeleted: true, deletedAt: new Date() }
    })
    safeRevalidatePath('/admin/ai-settings')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Không thể xóa API Key: ' + (error?.message || '') }
  }
}


/**
 * Kiểm tra xem API Key có hoạt động với Groq hay không.
 * Thực hiện bằng cách gửi request list models nhẹ nhất.
 */
export async function testGroqApiKey(apiKey) {
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}))
      return { success: false, error: errorData.error?.message || 'Lỗi xác thực (Status ' + res.status + ')' }
    }
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// LOGS

export async function getAiUsageLogs(limit = 100) {
  const venueId = await resolveVenueId()
  return prisma.aiUsageLog.findMany({
    where: { venueId },
    include: {
      apiKey: { select: { name: true, maskedApiKey: true } },
      user: { select: { fullName: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: limit
  })
}

