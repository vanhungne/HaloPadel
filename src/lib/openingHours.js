export const DEFAULT_OPENING_HOURS_TEXT = '06:00 - 22:00 hằng ngày'

/**
 * Chuẩn hóa dữ liệu openingHours từ DB về chuỗi đơn giản (VD: "06:00 - 22:00 hằng ngày").
 * Tương thích ngược nếu DB cũ đang lưu mảng JSON 7 ngày.
 */
export function normalizeOpeningHoursText(raw, fallback = '') {
  if (!raw) return fallback

  const str = String(raw).trim()
  if (!str) return fallback

  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const firstOpen = parsed.find((item) => !item?.isClosed) || parsed[0]
        if (firstOpen?.open && firstOpen?.close) {
          return `${firstOpen.open} - ${firstOpen.close} hằng ngày`
        }
      }
    } catch {
      // Không phải JSON hợp lệ -> dùng như chuỗi thường
    }
  }

  return str
}

/**
 * Trả về chuỗi giờ mở cửa hiển thị ngoài giao diện (hỗ trợ dịch hậu tố cơ bản sang tiếng Anh).
 */
export function getOpeningHoursSummary(raw, locale = 'vi', fallback = '') {
  const text = normalizeOpeningHoursText(raw, '')
  if (!text) return fallback

  if (locale === 'en') {
    return text
      .replace(/\b(hằng ngày|hàng ngày|mỗi ngày)\b/gi, 'daily')
      .replace(/\btất cả các ngày( trong tuần)?\b/gi, 'every day')
      .replace(/\bchủ nhật\b/gi, 'Sun')
      .replace(/\bthứ\s*2\b/gi, 'Mon')
      .replace(/\bthứ\s*3\b/gi, 'Tue')
      .replace(/\bthứ\s*4\b/gi, 'Wed')
      .replace(/\bthứ\s*5\b/gi, 'Thu')
      .replace(/\bthứ\s*6\b/gi, 'Fri')
      .replace(/\bthứ\s*7\b/gi, 'Sat')
  }

  return text
}

/**
 * Tách nhãn và khung giờ cho cột Footer (VD: "06:00 - 22:00 hằng ngày" -> { label: "Hằng ngày", time: "06:00 - 22:00" }).
 */
export function parseFooterOpeningHours(raw, locale = 'vi') {
  const defaultFallback = locale === 'en' ? '06:00 - 22:00 daily' : DEFAULT_OPENING_HOURS_TEXT
  const summary = getOpeningHoursSummary(raw, locale, defaultFallback)

  const match = summary.match(/^(\d{1,2}[:h]\d{0,2}\s*[-–]\s*\d{1,2}[:h]\d{0,2})\s*(.*)$/i)
  if (match) {
    const time = match[1].trim()
    const suffix = match[2].trim()
    let label = suffix
      ? suffix.charAt(0).toUpperCase() + suffix.slice(1)
      : locale === 'en'
        ? 'Daily'
        : 'Hằng ngày'

    if (/^daily$/i.test(suffix)) {
      label = 'Daily'
    } else if (/^(hằng ngày|hàng ngày)$/i.test(suffix)) {
      label = 'Hằng ngày'
    }

    return { label, time }
  }

  return { label: null, time: summary }
}
