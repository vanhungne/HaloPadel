'use client'

import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { localize } from '@/lib/i18n/localize'

// Format price: 600000 -> "600,000"
function formatPrice(value) {
  if (!value) return '—'
  const raw = String(value).replace(/,/g, '')
  if (/^\d+$/.test(raw)) {
    return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  const match = raw.match(/^(\d+)\s*(đ|VND|vnđ|vnd|\/.*)?$/i)
  if (match) {
    return match[1].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  return value
}

function isNumericPrice(value) {
  if (!value) return false
  const raw = String(value).replace(/[,.\s]/g, '').replace(/(đ|VND|vnđ|vnd)$/i, '')
  return /^\d+$/.test(raw)
}

export default function PricingSection({ plans = [], section }) {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef(null)
  const { t, locale } = useLanguage()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  const tablePlans = plans.filter(p => !p.name.toLowerCase().includes('gói tháng')).sort((a, b) => a.displayOrder - b.displayOrder)
  const monthPlan = plans.find(p => p.name.toLowerCase().includes('gói tháng'))

  return (
    <section id="pricing" className="relative py-20 md:py-32 overflow-hidden" ref={sectionRef}>
      {/* Luxury background */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(180deg, #FFFDF8 0%, #FBF6EE 40%, #F5EFE3 100%)'
      }} />
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, #D4A574 50%, transparent 100%)', opacity: 0.3 }} />
      <div className="absolute bottom-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, #D4A574 50%, transparent 100%)', opacity: 0.3 }} />
      
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-[0.015]" style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, #2A1A12 1px, transparent 0)`,
        backgroundSize: '40px 40px'
      }} />

      <div className="relative w-full px-4 md:px-8 max-w-[1280px] mx-auto">
        
        {/* Section Header */}
        <div
          className="text-center mb-14 md:mb-20"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(-30px)',
            transition: 'opacity 0.9s ease-out, transform 0.9s ease-out',
          }}
        >
          {/* Decorative line + label */}
          <div className="flex items-center justify-center gap-4 mb-5">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-[#C4955A]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em]" style={{ color: '#C4955A' }}>
              {t.pricing.sectionLabel}
            </p>
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-[#C4955A]" />
          </div>
          
          <h2 className="font-heading text-2xl sm:text-3xl md:text-[2.6rem] font-bold text-[#1A1008] leading-[1.2] mb-5 max-w-3xl mx-auto">
            {t.pricing.sectionTitle}
          </h2>
          
          <div className="w-16 h-[2px] mx-auto rounded-full" style={{ background: 'linear-gradient(90deg, #C4955A, #D45A2A)' }} />
        </div>

        {/* Pricing Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* Left: Pricing Cards (7/12) */}
          <div
            className="lg:col-span-7"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? 'translateX(0)' : 'translateX(-50px)',
              transition: 'opacity 1s cubic-bezier(0.16,1,0.3,1) 0.15s, transform 1s cubic-bezier(0.16,1,0.3,1) 0.15s',
            }}
          >
            <div className="rounded-3xl overflow-hidden" style={{
              background: '#FFFFFF',
              border: '1px solid rgba(196, 149, 90, 0.15)',
              boxShadow: '0 1px 3px rgba(26, 16, 8, 0.04), 0 12px 40px rgba(26, 16, 8, 0.06)'
            }}>
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-[1.3fr_100px_140px_1.1fr] gap-0 px-8 py-4" style={{
                background: 'linear-gradient(135deg, #1A1008 0%, #2A1A12 100%)'
              }}>
                <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em]">{t.pricing.tableHeaderSlot}</span>
                <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em] text-center">{t.pricing.tableHeaderTime}</span>
                <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em] text-center">{t.pricing.tableHeaderPrice}</span>
                <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em]">{t.pricing.tableHeaderNotes}</span>
              </div>

              {/* Table Rows */}
              <div>
                {tablePlans.map((plan, index) => {
                  const isHighlight = plan.name.toLowerCase().includes('cao điểm')
                  const priceFormatted = formatPrice(plan.price)
                  const hasNumericPrice = isNumericPrice(plan.price)
                  const isLast = index === tablePlans.length - 1

                  return (
                    <div 
                      key={index}
                      className="group"
                      style={{
                        opacity: isVisible ? 1 : 0,
                        transform: isVisible ? 'translateY(0)' : 'translateY(15px)',
                        transition: `opacity 0.6s ease ${0.25 + index * 0.08}s, transform 0.6s ease ${0.25 + index * 0.08}s`,
                        borderBottom: !isLast ? '1px solid rgba(196, 149, 90, 0.1)' : 'none',
                      }}
                    >
                      {/* Mobile View */}
                      <div className="md:hidden p-5" style={{
                        background: isHighlight ? 'linear-gradient(135deg, #FFFBF5 0%, #FFF6EC 100%)' : undefined,
                      }}>
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2.5">
                            {isHighlight && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{
                                background: 'linear-gradient(135deg, #D45A2A, #C4955A)',
                                color: '#FFF',
                              }}>
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
                                Hot
                              </span>
                            )}
                            <h3 className="font-bold text-[15px] text-[#1A1008]">{localize(plan, 'name', locale)}</h3>
                          </div>
                          <div className="text-right shrink-0 ml-3">
                            <span className="text-[22px] font-extrabold tabular-nums" style={{ color: '#D45A2A' }}>
                              {priceFormatted}
                            </span>
                            {hasNumericPrice && <span className="text-[12px] font-medium text-[#C4955A] ml-0.5">đ</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-[12px]">
                          <span className="inline-flex items-center gap-1.5 text-[#777] font-medium">
                            <svg className="w-3.5 h-3.5 text-[#C4955A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {plan.timeSlot}
                          </span>
                          <span className="text-[#999]">•</span>
                          <span className="text-[#999]">{localize(plan, 'notes', locale)}</span>
                        </div>
                      </div>

                      {/* Desktop View */}
                      <div 
                        className="hidden md:grid grid-cols-[1.3fr_100px_140px_1.1fr] gap-0 items-center px-8 py-5 transition-all duration-300"
                        style={{
                          background: isHighlight 
                            ? 'linear-gradient(135deg, #FFFBF5 0%, #FFF6EC 100%)'
                            : undefined,
                        }}
                        onMouseEnter={(e) => { if (!isHighlight) e.currentTarget.style.background = 'rgba(196, 149, 90, 0.04)' }}
                        onMouseLeave={(e) => { if (!isHighlight) e.currentTarget.style.background = '' }}
                      >
                        {/* Name */}
                        <div className="flex items-center gap-3">
                          {isHighlight && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0" style={{
                              background: 'linear-gradient(135deg, #D45A2A, #C4955A)',
                              color: '#FFF',
                            }}>
                              <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
                              Hot
                            </span>
                          )}
                          <h3 className="font-bold text-[15px] text-[#1A1008] tracking-tight">{localize(plan, 'name', locale)}</h3>
                        </div>

                        {/* Time */}
                        <span className="text-center text-[13px] text-[#777] font-medium">{plan.timeSlot}</span>

                        {/* Price */}
                        <div className="text-center">
                          <span className="text-[22px] font-extrabold tabular-nums tracking-tight" style={{ color: '#D45A2A' }}>
                            {priceFormatted}
                          </span>
                          {hasNumericPrice && <span className="text-[12px] font-semibold ml-0.5" style={{ color: '#C4955A' }}>đ</span>}
                        </div>

                        {/* Notes */}
                        <span className="text-[13px] text-[#999] leading-relaxed">{localize(plan, 'notes', locale)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Table Footer - subtle branding */}
              <div className="px-8 py-3 text-center" style={{
                background: 'linear-gradient(135deg, rgba(196, 149, 90, 0.05) 0%, rgba(212, 90, 42, 0.03) 100%)',
                borderTop: '1px solid rgba(196, 149, 90, 0.08)',
              }}>
                <span className="text-[11px] font-medium tracking-wide" style={{ color: '#C4955A' }}>
                  ✦ {locale === 'en' ? 'All prices are per court session' : 'Giá áp dụng cho mỗi lượt thuê sân'} ✦
                </span>
              </div>
            </div>
          </div>

          {/* Right: Premium Membership Card (5/12) */}
          <div
            className="lg:col-span-5"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? 'translateX(0) scale(1)' : 'translateX(50px) scale(0.96)',
              transition: 'opacity 1s cubic-bezier(0.16,1,0.3,1) 0.35s, transform 1s cubic-bezier(0.16,1,0.3,1) 0.35s',
            }}
          >
            {monthPlan && (
              <div className="relative transition-transform hover:-translate-y-2 duration-500">
                {/* Glow effect behind */}
                <div className="absolute -inset-3 rounded-[36px] opacity-40" style={{
                  background: 'radial-gradient(ellipse at center, rgba(212, 90, 42, 0.15) 0%, transparent 70%)',
                  filter: 'blur(20px)',
                }} />
                
                <div 
                  className="relative p-8 md:p-10 text-center overflow-hidden"
                  style={{
                    background: 'linear-gradient(170deg, #1A1008 0%, #2A1A12 40%, #3A2518 100%)',
                    borderRadius: '28px',
                    border: '1px solid rgba(196, 149, 90, 0.25)',
                    boxShadow: '0 24px 64px rgba(26, 16, 8, 0.35), inset 0 1px 0 rgba(196, 149, 90, 0.15)',
                  }}
                >
                  {/* Subtle shimmer overlay */}
                  <div className="absolute inset-0 rounded-[28px] opacity-[0.03]" style={{
                    backgroundImage: `linear-gradient(135deg, transparent 25%, #C4955A 25%, #C4955A 50%, transparent 50%, transparent 75%, #C4955A 75%)`,
                    backgroundSize: '20px 20px',
                  }} />

                  {/* Badge */}
                  <div className="absolute -top-px left-1/2 -translate-x-1/2">
                    <div className="px-6 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-white whitespace-nowrap" style={{
                      background: 'linear-gradient(135deg, #C4955A 0%, #D4A574 50%, #C4955A 100%)',
                      borderRadius: '0 0 16px 16px',
                      boxShadow: '0 4px 16px rgba(196, 149, 90, 0.4)',
                    }}>
                      ★ {t.pricing.mostPopular} ★
                    </div>
                  </div>

                  <div className="relative pt-6">
                    {/* Plan name */}
                    <h3 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
                      {localize(monthPlan, 'name', locale)}
                    </h3>
                    
                    <p className="text-white/50 text-[13px] leading-relaxed mb-8 max-w-[280px] mx-auto">
                      {localize(monthPlan, 'description', locale) || t.pricing.defaultMonthDesc}
                    </p>
                    
                    {/* Price */}
                    <div className="mb-8 flex justify-center items-baseline gap-1.5">
                      <span className="text-[42px] md:text-[52px] font-extrabold tabular-nums leading-none" style={{
                        background: 'linear-gradient(180deg, #F0D4A8 0%, #C4955A 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}>
                        {formatPrice(monthPlan.price?.split('/')[0] || monthPlan.price)}
                      </span>
                      <div className="flex flex-col items-start">
                        <span className="text-[16px] font-bold" style={{ color: '#C4955A' }}>đ</span>
                        <span className="text-[12px] font-medium text-white/40">/{t.pricing.perMonth}</span>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="w-20 h-px mx-auto mb-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(196, 149, 90, 0.4), transparent)' }} />

                    {/* Features */}
                    <ul className="text-left space-y-4 mb-8 max-w-[260px] mx-auto">
                      {[
                        localize(monthPlan, 'notes', locale) || t.pricing.feature1Default,
                        t.pricing.feature2,
                        t.pricing.feature3,
                      ].map((feature, i) => (
                        <li key={i} className="flex items-center gap-3 text-white/80 text-[14px] font-medium">
                          <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{
                            background: 'linear-gradient(135deg, rgba(196, 149, 90, 0.2), rgba(212, 90, 42, 0.15))',
                            border: '1px solid rgba(196, 149, 90, 0.3)',
                          }}>
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="#C4955A" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CTA Section */}
        <div
          className="text-center mt-14 md:mt-20 max-w-2xl mx-auto"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
            transition: 'opacity 0.8s ease-out 0.5s, transform 0.8s ease-out 0.5s',
          }}
        >
          <p className="text-[15px] font-medium text-[#555] mb-7 leading-relaxed">
            {t.pricing.ctaText}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {/* Zalo Button */}
            <a
              href="https://zalo.me/0909123456"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-[52px] px-8 bg-white border-2 border-[#0068FF] text-[#0068FF] rounded-2xl font-bold text-[15px] transition-all duration-300 hover:bg-[#0068FF]/5 hover:shadow-[0_8px_20px_rgba(0,104,255,0.15)] hover:-translate-y-1"
            >
              <svg className="w-[20px] h-[20px]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.384 10.536C21.384 6.223 17.518 2.5 12.5 2.5S3.616 6.223 3.616 10.536c0 2.227 1.056 4.296 2.872 5.753-.16.924-.623 2.535-1.026 3.428-.15.334.204.608.528.455 1.765-.836 3.606-1.572 4.417-1.854.673.13 1.384.2 2.115.2 5.018 0 8.862-3.723 8.862-8.036zM11.666 12.392h-1.928v-.54h1.365v-.444h-1.365v-.54h1.928v-.517H9.2v2.558h2.466v-.517zm2.935 0h-.551v-2.558h.551v2.558zm-1.127 0h-.518L12.33 11.23v1.162h-.517v-2.558h.518L12.956 11V9.834h.517v2.558zm3.626-2.023c0 .243-.166.452-.416.518.25.066.416.275.416.518v.47H16.55v-.47c0-.184-.131-.323-.323-.323h-.517v.793h-.517v-2.558h1.034c.192 0 .323.14.323.323v.47c0 .213-.153.376-.356.415.203.04.356.203.356.415v-.06h.55z" />
              </svg>
              {t.common.chatZaloNow}
            </a>
            
            {/* Phone Button */}
            <a
              href="tel:0909123456"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-[52px] px-8 text-white rounded-2xl font-bold text-[15px] transition-all duration-300 hover:shadow-[0_8px_24px_rgba(196,149,90,0.3)] hover:-translate-y-1"
              style={{
                background: 'linear-gradient(135deg, #D45A2A 0%, #C4955A 100%)',
              }}
            >
              <svg className="w-[20px] h-[20px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {t.common.callConsultShort}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
