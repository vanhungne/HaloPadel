/**
 * Nén & resize ảnh ngay trên trình duyệt trước khi upload.
 *
 * - Ảnh gốc dung lượng bao nhiêu cũng được (ảnh điện thoại 10–50MB, ảnh máy ảnh...).
 * - Resize về cạnh dài tối đa `maxDimension` (mặc định 2560px - đủ nét cho màn hình Retina).
 * - Xuất WebP (giữ được nền trong suốt) nếu trình duyệt hỗ trợ, nếu không thì JPEG/PNG.
 * - Tự giảm chất lượng / kích thước cho tới khi dưới `maxBytes`.
 * - Tự xoay đúng chiều theo EXIF.
 * - GIF (ảnh động) và SVG (vector) được giữ nguyên.
 * - Nếu trình duyệt không đọc được định dạng (vd: HEIC trên Chrome) thì trả lại file gốc
 *   để Cloudinary tự xử lý.
 */

const PASSTHROUGH_TYPES = new Set(['image/gif', 'image/svg+xml'])

const DEFAULTS = {
  maxDimension: 2560,
  quality: 0.85,
  minQuality: 0.6,
  maxBytes: 9 * 1024 * 1024, // dưới giới hạn 10MB/ảnh của Cloudinary gói Free
  skipBelowBytes: 1024 * 1024, // ảnh < 1MB và không quá lớn về kích thước thì giữ nguyên
}

const OUTPUT_EXT = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' }

async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // Fallback sang <img> bên dưới
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = document.createElement('img')
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Không đọc được ảnh'))
    }
    img.src = url
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

let webpEncodeSupported
async function supportsWebpEncoding() {
  if (webpEncodeSupported !== undefined) return webpEncodeSupported
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const blob = await canvasToBlob(canvas, 'image/webp', 0.8)
  webpEncodeSupported = blob?.type === 'image/webp'
  return webpEncodeSupported
}

function renderToCanvas(source, width, height, fillWhite) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (fillWhite) {
    // JPEG không có kênh alpha -> nền trong suốt sẽ thành đen nếu không tô trắng
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, width, height)
  return canvas
}

/**
 * @param {File} file
 * @param {Partial<typeof DEFAULTS>} [options]
 * @returns {Promise<File>} file đã tối ưu (hoặc file gốc nếu không cần / không thể tối ưu)
 */
export async function compressImage(file, options = {}) {
  const opts = { ...DEFAULTS, ...options }
  if (PASSTHROUGH_TYPES.has(file.type)) return file

  let source
  try {
    source = await decodeImage(file)
  } catch {
    return file
  }

  try {
    const srcWidth = source.naturalWidth || source.width
    const srcHeight = source.naturalHeight || source.height
    const longest = Math.max(srcWidth, srcHeight)
    if (!longest) return file

    if (file.size <= opts.skipBelowBytes && longest <= opts.maxDimension) return file

    const canWebp = await supportsWebpEncoding()
    const mayHaveAlpha = /png|webp|avif/i.test(file.type)
    const outType = canWebp ? 'image/webp' : mayHaveAlpha ? 'image/png' : 'image/jpeg'
    const isLossy = outType !== 'image/png'

    let scale = Math.min(1, opts.maxDimension / longest)
    let blob = null

    for (let attempt = 0; attempt < 5; attempt++) {
      const width = Math.max(1, Math.round(srcWidth * scale))
      const height = Math.max(1, Math.round(srcHeight * scale))
      const canvas = renderToCanvas(source, width, height, outType === 'image/jpeg')

      let quality = opts.quality
      blob = await canvasToBlob(canvas, outType, isLossy ? quality : undefined)
      while (blob && isLossy && blob.size > opts.maxBytes && quality > opts.minQuality) {
        quality = Math.max(opts.minQuality, quality - 0.1)
        blob = await canvasToBlob(canvas, outType, quality)
      }

      // Giải phóng bộ nhớ canvas ngay (quan trọng trên iOS)
      canvas.width = canvas.height = 0

      if (blob && blob.size <= opts.maxBytes) break
      scale *= 0.75
    }

    if (!blob) return file
    // Không resize mà file mới còn nặng hơn -> giữ file gốc
    if (blob.size >= file.size && longest <= opts.maxDimension) return file

    const baseName = (file.name || 'image').replace(/\.[^.]+$/, '')
    return new File([blob], `${baseName}.${OUTPUT_EXT[outType]}`, {
      type: outType,
      lastModified: Date.now(),
    })
  } finally {
    source.close?.()
  }
}
