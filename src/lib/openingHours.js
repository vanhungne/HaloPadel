export const DAYS_OF_WEEK = [
  { key: 'mon', jsDay: 1, vi: 'Thứ 2', viShort: 'T2', en: 'Monday', enShort: 'Mon' },
  { key: 'tue', jsDay: 2, vi: 'Thứ 3', viShort: 'T3', en: 'Tuesday', enShort: 'Tue' },
  { key: 'wed', jsDay: 3, vi: 'Thứ 4', viShort: 'T4', en: 'Wednesday', enShort: 'Wed' },
  { key: 'thu', jsDay: 4, vi: 'Thứ 5', viShort: 'T5', en: 'Thursday', enShort: 'Thu' },
  { key: 'fri', jsDay: 5, vi: 'Thứ 6', viShort: 'T6', en: 'Friday', enShort: 'Fri' },
  { key: 'sat', jsDay: 6, vi: 'Thứ 7', viShort: 'T7', en: 'Saturday', enShort: 'Sat' },
  { key: 'sun', jsDay: 0, vi: 'Chủ nhật', viShort: 'CN', en: 'Sunday', enShort: 'Sun' },
]

export const DEFAULT_OPENING_HOURS = DAYS_OF_WEEK.map((d) => ({
  day: d.vi,
  open: '06:00',
  close: '22:00',
  isClosed: false,
}))

function findDayMeta(dayStr, fallbackIndex = 0) {
  if (dayStr) {
    const normalized = String(dayStr).trim().toLowerCase()
    const matched = DAYS_OF_WEEK.find(
      (d) =>
        d.vi.toLowerCase() === normalized ||
        d.viShort.toLowerCase() === normalized ||
        d.en.toLowerCase() === normalized ||
        d.enShort.toLowerCase() === normalized ||
        d.key === normalized
    )
    if (matched) return matched
  }
  return DAYS_OF_WEEK[fallbackIndex] || DAYS_OF_WEEK[0]
}

function padTime(t, fallback) {
  if (!t || typeof t !== 'string') return fallback
  const m = t.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return fallback
  return `${m[1].padStart(2, '0')}:${m[2]}`
}

/**
 * Chuẩn hóa dữ liệu openingHours từ DB (JSON 7 ngày hoặc chuỗi cũ) thành mảng đủ 7 ngày Thứ 2 -> Chủ nhật.
 */
export function parseOpeningHoursSchedule(raw) {
  if (!raw) {
    return DEFAULT_OPENING_HOURS.map((item) => ({ ...item }))
  }

  const str = typeof raw === 'string' ? raw.trim() : ''

  if (typeof raw !== 'string' || str.startsWith('[')) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(str) : raw
      if (Array.isArray(parsed) && parsed.length > 0) {
        return DAYS_OF_WEEK.map((dayMeta, idx) => {
          const found =
            parsed.find((p) => p?.day && findDayMeta(p.day, -1)?.key === dayMeta.key) ||
            parsed[idx]
          return {
            day: dayMeta.vi,
            open: padTime(found?.open, '06:00'),
            close: padTime(found?.close, '22:00'),
            isClosed: Boolean(found?.isClosed),
          }
        })
      }
    } catch {
      // Fallback xử lý chuỗi bên dưới
    }
  }

  // Hỗ trợ dữ liệu chuỗi cũ như "06:00 - 22:00 hằng ngày"
  const match = String(raw).match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/)
  if (match) {
    const open = padTime(match[1], '06:00')
    const close = padTime(match[2], '22:00')
    return DAYS_OF_WEEK.map((d) => ({
      day: d.vi,
      open,
      close,
      isClosed: false,
    }))
  }

  return DEFAULT_OPENING_HOURS.map((item) => ({ ...item }))
}

/**
 * Trả về danh sách 7 ngày đã gắn nhãn ngôn ngữ (vi/en) và thông tin ngày.
 */
export function getLocalizedSchedule(raw, locale = 'vi') {
  const schedule = parseOpeningHoursSchedule(raw)
  return schedule.map((item, idx) => {
    const meta = DAYS_OF_WEEK[idx]
    const isClosed = Boolean(item.isClosed)
    const timeDisplay = isClosed
      ? locale === 'en'
        ? 'Closed'
        : 'Đóng cửa'
      : `${item.open} – ${item.close}`

    return {
      index: idx,
      key: meta.key,
      jsDay: meta.jsDay,
      label: locale === 'en' ? meta.en : meta.vi,
      shortLabel: locale === 'en' ? meta.enShort : meta.viShort,
      // Nhãn vừa gọn cho bảng hẹp: Tiếng Việt dùng "Thứ 2", "CN"; Tiếng Anh dùng "Mon", "Sun"
      compactLabel:
        locale === 'en' ? meta.enShort : meta.key === 'sun' ? 'CN' : meta.vi,
      open: item.open,
      close: item.close,
      isClosed,
      time: timeDisplay,
      timeKey: isClosed ? 'CLOSED' : `${item.open}-${item.close}`,
    }
  })
}

/**
 * Gom nhóm các ngày liên tiếp có cùng khung giờ mở cửa để hiển thị gọn đẹp trên Card & Footer.
 */
export function groupOpeningHours(raw, locale = 'vi') {
  const days = getLocalizedSchedule(raw, locale)
  if (days.length === 0) return []

  const groups = []
  let current = {
    items: [days[0]],
    isClosed: days[0].isClosed,
    timeKey: days[0].timeKey,
    time: days[0].time,
    open: days[0].open,
    close: days[0].close,
  }

  for (let i = 1; i < days.length; i++) {
    const d = days[i]
    if (d.timeKey === current.timeKey) {
      current.items.push(d)
    } else {
      groups.push(current)
      current = {
        items: [d],
        isClosed: d.isClosed,
        timeKey: d.timeKey,
        time: d.time,
        open: d.open,
        close: d.close,
      }
    }
  }
  groups.push(current)

  return groups.map((g) => {
    const first = g.items[0]
    const last = g.items[g.items.length - 1]
    const isAll7Days = g.items.length === 7

    let dayRange
    let compactRange
    let shortRange

    if (isAll7Days) {
      dayRange = locale === 'en' ? 'Every day' : 'Tất cả các ngày'
      compactRange = locale === 'en' ? 'Every day' : 'Hằng ngày'
      shortRange = locale === 'en' ? 'Daily' : 'Hằng ngày'
    } else if (g.items.length === 1) {
      dayRange = first.label
      compactRange = first.compactLabel
      shortRange = first.shortLabel
    } else {
      dayRange = `${first.label} – ${last.label}`
      compactRange = `${first.compactLabel} – ${last.compactLabel}`
      shortRange = `${first.shortLabel} – ${last.shortLabel}`
    }

    return {
      dayRange,
      compactRange,
      shortRange,
      time: g.time,
      open: g.open,
      close: g.close,
      isClosed: g.isClosed,
      isAll7Days,
      jsDays: g.items.map((i) => i.jsDay),
      count: g.items.length,
    }
  })
}

function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number)
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m)
}

function getVietnamClockParts(date = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    const parts = formatter.formatToParts(date)
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value || 'Mon'
    const hourStr = parts.find((p) => p.type === 'hour')?.value || '0'
    const minuteStr = parts.find((p) => p.type === 'minute')?.value || '0'

    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
    const jsDay = weekdayMap[weekdayStr] ?? date.getDay()
    const hours = parseInt(hourStr, 10) % 24
    const minutes = parseInt(minuteStr, 10)
    return { jsDay, nowMinutes: hours * 60 + minutes }
  } catch {
    return {
      jsDay: date.getDay(),
      nowMinutes: date.getHours() * 60 + date.getMinutes(),
    }
  }
}

/**
 * Kiểm tra trạng thái Đang mở cửa / Đã đóng cửa và lấy lịch của ngày hôm nay theo múi giờ Việt Nam (Asia/Ho_Chi_Minh).
 */
export function getTodayOpeningStatus(raw, locale = 'vi', now = new Date()) {
  const days = getLocalizedSchedule(raw, locale)
  const { jsDay, nowMinutes } = getVietnamClockParts(now)
  const todayItem = days.find((d) => d.jsDay === jsDay) || days[0]

  if (!todayItem || todayItem.isClosed) {
    return {
      jsDay,
      todayItem,
      isOpenNow: false,
      statusText: locale === 'en' ? 'Closed today' : 'Hôm nay nghỉ',
      shortBadgeText:
        locale === 'en'
          ? `Today (${todayItem?.shortLabel || ''}): Closed`
          : `Hôm nay (${todayItem?.shortLabel || ''}): Nghỉ`,
    }
  }

  const openMinutes = timeToMinutes(todayItem.open)
  let closeMinutes = timeToMinutes(todayItem.close)
  if (closeMinutes === 0) closeMinutes = 24 * 60 // 00:00 cuối ngày

  const isOpenNow =
    closeMinutes >= openMinutes
      ? nowMinutes >= openMinutes && nowMinutes < closeMinutes
      : nowMinutes >= openMinutes || nowMinutes < closeMinutes

  return {
    jsDay,
    todayItem,
    isOpenNow,
    statusText: isOpenNow
      ? locale === 'en'
        ? 'Open now'
        : 'Đang mở cửa'
      : locale === 'en'
        ? 'Closed now'
        : 'Ngoài giờ mở cửa',
    shortBadgeText:
      locale === 'en'
        ? `Today (${todayItem.shortLabel}): ${todayItem.time}`
        : `Hôm nay (${todayItem.shortLabel}): ${todayItem.time}`,
  }
}

/**
 * Chuỗi tóm tắt 1 dòng ngắn gọn (dùng cho badge nhỏ hoặc thống kê).
 */
export function getOpeningHoursSummary(raw, locale = 'vi', fallback = '') {
  if (!raw) return fallback
  const groups = groupOpeningHours(raw, locale)
  if (groups.length === 0) return fallback

  if (groups.length === 1 && groups[0].isAll7Days) {
    if (groups[0].isClosed) {
      return locale === 'en' ? 'Temporarily closed' : 'Tạm đóng cửa'
    }
    return locale === 'en'
      ? `${groups[0].time} daily`
      : `${groups[0].time} hằng ngày`
  }

  const openGroups = groups.filter((g) => !g.isClosed)
  if (openGroups.length === 0) {
    return locale === 'en' ? 'Temporarily closed' : 'Tạm đóng cửa'
  }

  if (openGroups.length <= 2) {
    return openGroups.map((g) => `${g.shortRange}: ${g.time}`).join(' • ')
  }

  return locale === 'en'
    ? `Open ${openGroups.reduce((sum, g) => sum + g.count, 0)} days/week`
    : `Mở cửa ${openGroups.reduce((sum, g) => sum + g.count, 0)} ngày/tuần`
}
