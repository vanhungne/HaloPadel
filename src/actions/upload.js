'use server'

import { v2 as cloudinary } from 'cloudinary'
import { auth } from '@/lib/auth'

/**
 * Tạo chữ ký để browser upload TRỰC TIẾP lên Cloudinary.
 * Không gửi file qua server nữa vì Server Action giới hạn 1MB
 * và Vercel giới hạn cứng 4.5MB cho mỗi request.
 */
export async function getCloudinarySignature(folder = 'halopadel') {
  const session = await auth()
  if (!session) {
    return { success: false, error: 'Bạn cần đăng nhập để upload ảnh' }
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  const missing = []
  if (!cloudName) missing.push('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME')
  if (!apiKey) missing.push('CLOUDINARY_API_KEY')
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET')
  if (missing.length) {
    console.error('Cloudinary chưa được cấu hình, thiếu:', missing.join(', '))
    return { success: false, error: `Chưa cấu hình Cloudinary (thiếu ${missing.join(', ')})` }
  }

  const timestamp = Math.round(Date.now() / 1000)
  const paramsToSign = { folder, timestamp }
  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret)

  return { success: true, cloudName, apiKey, timestamp, folder, signature }
}
