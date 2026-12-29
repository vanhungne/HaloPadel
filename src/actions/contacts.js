'use server'

import { prisma } from '@/lib/prisma'
import { safeRevalidatePath } from '@/lib/safeRevalidate'
import { resolveVenueId } from '@/lib/venue'

export async function createContact(data) {
  try {
    const venueId = await resolveVenueId()
    const contact = await prisma.contact.create({
      data: {
        venueId,
        fullName: data.fullName,
        phone: data.phone,
        message: data.message,
        sourcePage: 'Landing Page',
        status: 'NEW'
      }
    })
    safeRevalidatePath('/admin/contacts', '/admin')
    return { success: true }
  } catch (error) {
    console.error('Failed to create contact:', error)
    return { success: false, error: 'Lỗi gửi yêu cầu: ' + (error?.message || '') }
  }
}

export async function getContacts() {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: 'desc' }
    })
    
    return contacts.map(c => ({
      id: c.id,
      name: c.fullName,
      phone: c.phone || 'N/A',
      email: c.email || 'N/A',
      note: c.message || '',
      time: c.createdAt.toISOString(),
      status: c.status
    }))
  } catch (error) {
    console.error('Failed to fetch contacts:', error)
    return []
  }
}

export async function updateContactStatus(id, status) {
  try {
    const contactId = parseInt(id, 10)
    await prisma.contact.update({
      where: { id: contactId },
      data: { status }
    })
    safeRevalidatePath('/admin/contacts', '/admin')
    return { success: true }
  } catch (error) {
    console.error('Failed to update contact status:', error)
    return { success: false, error: 'Lỗi khi cập nhật trạng thái: ' + (error?.message || '') }
  }
}


