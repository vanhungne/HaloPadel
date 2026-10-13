import { getCloudinarySignature } from '@/actions/upload'
import { compressImage } from '@/lib/imageCompression'

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|avif|heic|heif|bmp|tiff?|svg)$/i

/** Một số trình duyệt (Windows) trả về file.type rỗng cho HEIC -> kiểm tra thêm đuôi file */
export function isImageFile(file) {
  return !!file && (file.type?.startsWith('image/') || IMAGE_EXT.test(file.name || ''))
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

function xhrUpload(url, body, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url)
    xhr.responseType = 'json'
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      const data = xhr.response
      if (xhr.status >= 200 && xhr.status < 300 && data?.secure_url) {
        resolve(data)
      } else {
        console.error('Cloudinary upload error:', data)
        reject(new Error(`Cloudinary: ${data?.error?.message || `HTTP ${xhr.status}`}`))
      }
    }
    xhr.onerror = () => reject(new Error('Mất kết nối tới Cloudinary, vui lòng thử lại'))
    xhr.onabort = () => reject(new Error('Đã huỷ upload'))
    xhr.send(body)
  })
}

/**
 * Upload ảnh trực tiếp từ browser lên Cloudinary (signed upload).
 * Ảnh được tự động nén/resize trước khi gửi nên không giới hạn dung lượng ảnh gốc.
 *
 * @param {File} file
 * @param {string} [folder]
 * @param {{ onStage?: (stage: 'optimizing'|'uploading') => void, onProgress?: (percent: number) => void }} [callbacks]
 * @returns {Promise<{success: boolean, url?: string, publicId?: string, bytes?: number, originalBytes?: number, error?: string}>}
 */
export async function uploadImage(file, folder = 'halopadel', { onStage, onProgress } = {}) {
  if (!isImageFile(file)) return { success: false, error: 'File không phải hình ảnh' }

  try {
    onStage?.('optimizing')
    const optimized = await compressImage(file)

    const sig = await getCloudinarySignature(folder)
    if (!sig.success) return sig

    const formData = new FormData()
    formData.append('file', optimized)
    formData.append('api_key', sig.apiKey)
    formData.append('timestamp', String(sig.timestamp))
    formData.append('signature', sig.signature)
    formData.append('folder', sig.folder)

    onStage?.('uploading')
    onProgress?.(0)
    const data = await xhrUpload(
      `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
      formData,
      onProgress
    )

    return {
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
      bytes: data.bytes,
      originalBytes: file.size,
    }
  } catch (error) {
    console.error('Upload error:', error)
    return { success: false, error: error?.message || 'Lỗi tải ảnh' }
  }
}
