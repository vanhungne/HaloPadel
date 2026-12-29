'use client'

import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '@/components/providers/LanguageProvider'
import {
  groupOpeningHours,
  getLocalizedSchedule,
  getTodayOpeningStatus,
} from '@/lib/openingHours'
import { useClientNow } from '@/lib/useLiveClock'

export default function QuickInfo({ venue }) {
  const { t, locale } = useLanguage()
  const [isVisible, setIsVisible] = useState(false)
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const sectionRef = useRef(null)
  const popoverRef = useRef(null)
  const clientNow = useClientNow()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isPopoverOpen) return
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsPopoverOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isPopoverOpen])

  if (!venue) return null

  const groups = groupOpeningHours(venue.openingHours, locale)
  const allDays = getLocalizedSchedule(venue.openingHours, locale)
  const isUniformWeek = groups.length === 1 && groups[0].isAll7Days
  const liveStatus = clientNow
    ? getTodayOpeningStatus(venue.openingHours, locale, clientNow)
    : null

  const items = [
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
      label: t.quickInfo.address,
      value: venue.address,
      description: t.quickInfo.addressDesc,
      href: venue.googleMapsUrl,
      target: '_blank',
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      ),
      label: 'Hotline',
      value: venue.hotline,
      description: t.quickInfo.hotlineDesc,
      href: venue.hotline ? `tel:${venue.hotline}` : null,
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      ),
      label: 'Zalo',
      value: venue.zalo ? `Zalo: ${venue.zalo}` : null,
      description: t.quickInfo.zaloDesc,
      href: venue.zalo ? `https://zalo.me/${venue.zalo}` : null,
      target: '_blank',
    },
    {
      isHoursCard: true,
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
      label: t.quickInfo.openingHours,
      value: 'hours',
    },
  ].filter((item) => item.value)

  return (
    <section id="quickinfo" className="relative z-20 -mt-[4rem] sm:-mt-[6rem] md:-mt-[12rem]" ref={sectionRef}>
      <div className="section-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {items.map((item, index) => (
            <div
              key={index}
              ref={item.isHoursCard ? popoverRef : undefined}
              className="relative bg-[#FFF9EE] rounded-[18px] sm:rounded-[22px] p-4 sm:p-6 group hover:-translate-y-1 transition-[transform,box-shadow] duration-300"
              style={{
                border: '1px solid rgba(58, 36, 24, 0.08)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.02)',
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(50px) scale(0.95)',
                transition: `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${index * 100}ms, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${index * 100}ms`,
              }}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#D45A2A]/10 group-hover:bg-[#D45A2A]/15 flex items-center justify-center shrink-0 text-[#D45A2A] transition-colors duration-300">
                  {item.icon}
                </div>

                {item.isHoursCard ? (
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                      <p className="text-[11px] text-[#888888] font-bold uppercase tracking-[0.12em]">
                        {item.label}
                      </p>
                      {liveStatus && (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                            liveStatus.isOpenNow ? 'text-emerald-600' : 'text-amber-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              liveStatus.isOpenNow ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                            }`}
                          />
                          {liveStatus.isOpenNow
                            ? locale === 'en'
                              ? 'Open'
                              : 'Đang mở'
                            : locale === 'en'
                              ? 'Closed'
                              : 'Ngoài giờ'}
                        </span>
                      )}
                    </div>

                    {isUniformWeek ? (
                      <>
                        <p className="text-[14px] font-bold text-[#111111] leading-snug block mb-1 tabular-nums">
                          {groups[0].isClosed
                            ? locale === 'en'
                              ? 'Temporarily closed'
                              : 'Tạm đóng cửa'
                            : `${groups[0].time} ${t.common.everyDay}`}
                        </p>
                        <p className="text-[12.5px] text-[#555555] leading-snug">
                          {t.quickInfo.openingHoursDesc}
                        </p>
                      </>
                    ) : groups.length === 2 ? (
                      <div className="space-y-1">
                        {groups.map((g, gIdx) => {
                          const isTodayGroup = liveStatus && g.jsDays.includes(liveStatus.jsDay)
                          return (
                            <div
                              key={gIdx}
                              className="flex items-center justify-between gap-2 text-[12.5px] leading-snug"
                            >
                              <span
                                className={`font-medium truncate ${
                                  isTodayGroup ? 'text-[#D45A2A] font-bold' : 'text-[#555555]'
                                }`}
                              >
                                {g.shortRange}
                              </span>
                              <span
                                className={`tabular-nums whitespace-nowrap ${
                                  g.isClosed
                                    ? 'text-[#888888] italic'
                                    : isTodayGroup
                                      ? 'font-bold text-[#D45A2A]'
                                      : 'font-bold text-[#111111]'
                                }`}
                              >
                                {g.time}
                              </span>
                            </div>
                          )
                        })}
                        <button
                          type="button"
                          onClick={() => setIsPopoverOpen((v) => !v)}
                          className="text-[11.5px] font-bold text-[#D45A2A] hover:underline pt-0.5 cursor-pointer"
                        >
                          {locale === 'en' ? 'View 7 days ▾' : 'Xem 7 ngày ▾'}
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-[13.5px] font-bold text-[#111111] leading-snug block mb-1 tabular-nums">
                          {liveStatus
                            ? liveStatus.shortBadgeText
                            : `${groups[0]?.shortRange}: ${groups[0]?.time}`}
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsPopoverOpen((v) => !v)}
                          className="text-[12px] font-bold text-[#D45A2A] hover:underline cursor-pointer"
                        >
                          {isPopoverOpen
                            ? locale === 'en'
                              ? 'Hide weekly hours ▴'
                              : 'Ẩn lịch tuần ▴'
                            : locale === 'en'
                              ? 'View full week ▾'
                              : 'Xem lịch cả tuần ▾'}
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="min-w-0 pt-1">
                    <p className="text-[11px] text-[#888888] font-bold uppercase tracking-[0.12em] mb-1.5">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.target}
                        rel={item.target === '_blank' ? 'noopener noreferrer' : undefined}
                        className="text-[14px] font-bold text-[#111111] hover:text-[#D45A2A] transition-colors break-words leading-snug block mb-1"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-[14px] font-bold text-[#111111] break-words leading-snug block mb-1">
                        {item.value}
                      </p>
                    )}
                    {item.description && (
                      <p className="text-[12.5px] text-[#555555] leading-snug">
                        {item.description}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Floating 7-day Schedule Popover for QuickInfo */}
              {item.isHoursCard && isPopoverOpen && (
                <div className="absolute left-0 right-0 top-full mt-2 z-40 bg-white rounded-2xl border border-[#E8E2D2] shadow-[0_18px_45px_rgba(0,0,0,0.12)] p-4">
                  <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-[#E8E2D2]">
                    <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#111111]">
                      {locale === 'en' ? 'Weekly Opening Hours' : 'Giờ mở cửa cả tuần'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPopoverOpen(false)}
                      className="text-[#888888] hover:text-[#111111] text-sm font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="space-y-1.5 text-[12.5px]">
                    {allDays.map((d) => {
                      const isToday = liveStatus && d.jsDay === liveStatus.jsDay
                      return (
                        <div
                          key={d.key}
                          className={`flex items-center justify-between gap-2 ${
                            isToday ? 'text-[#D45A2A] font-bold' : 'text-[#444444]'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            {isToday && <span className="w-1.5 h-1.5 rounded-full bg-[#D45A2A]" />}
                            {d.label}
                          </span>
                          <span
                            className={`tabular-nums ${
                              d.isClosed ? 'text-[#888888] italic font-normal' : 'font-semibold'
                            }`}
                          >
                            {d.time}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
