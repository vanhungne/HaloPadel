'use client'

import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { localize } from '@/lib/i18n/localize'

// Format price: 600000 -> "600.000"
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

/* ────────── Animated counter hook ────────── */
function useCountUp(target, isVisible, duration = 1200, delay = 300) {
  const [value, setValue] = useState(0)
  const raw = parseInt(String(target).replace(/[^\d]/g, ''), 10)

  useEffect(() => {
    if (!isVisible || isNaN(raw) || raw === 0) return
    const timeout = setTimeout(() => {
      const startTime = performance.now()
      const animate = (now) => {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3)
        setValue(Math.round(eased * raw))
        if (progress < 1) requestAnimationFrame(animate)
      }
      requestAnimationFrame(animate)
    }, delay)
    return () => clearTimeout(timeout)
  }, [isVisible, raw, duration, delay])

  if (isNaN(raw) || raw === 0) return target
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/* ────────── Keyframe Styles (injected once) ────────── */
const ANIMATION_STYLES = `
@keyframes pricingShimmer {
  0% { transform: translateX(-100%) skewX(-15deg); }
  100% { transform: translateX(200%) skewX(-15deg); }
}
@keyframes pricingFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}
@keyframes pricingGlow {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.05); }
}
@keyframes pricingPulseRing {
  0% { transform: scale(0.95); opacity: 0.7; }
  50% { transform: scale(1.02); opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.7; }
}
@keyframes pricingFadeSlideUp {
  0% { opacity: 0; transform: translateY(40px) scale(0.95); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes pricingScaleIn {
  0% { opacity: 0; transform: scale(0.8); }
  60% { transform: scale(1.03); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes pricingSlideRight {
  0% { opacity: 0; transform: translateX(-50px); }
  100% { opacity: 1; transform: translateX(0); }
}
@keyframes pricingBadgeGlow {
  0%, 100% { box-shadow: 0 4px 12px rgba(196, 149, 90, 0.3); }
  50% { box-shadow: 0 4px 20px rgba(196, 149, 90, 0.6); }
}
@keyframes pricingDotPulse {
  0%, 100% { opacity: 0.015; }
  50% { opacity: 0.03; }
}
`

/* ─────────────── CARD LAYOUT (≤ 4 plans, no monthly) ─────────────── */
function PricingCards({ plans, isVisible, t, locale }) {
  return (
    <div className={`grid gap-6 md:gap-8 mx-auto ${
      plans.length === 1 ? 'grid-cols-1 max-w-md' :
      plans.length === 2 ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl' :
      plans.length === 3 ? 'grid-cols-1 sm:grid-cols-3 max-w-5xl' :
      'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl'
    }`}>
      {plans.map((plan, index) => {
        const hasNumericPrice = isNumericPrice(plan.price)
        const isHighlight = plan.name.toLowerCase().includes('cao điểm')
        const animatedPrice = useCountUp(plan.price, isVisible, 1400, 400 + index * 200)

        return (
          <div
            key={index}
            className="group relative"
            style={{
              animation: isVisible ? `pricingFadeSlideUp 0.8s cubic-bezier(0.16,1,0.3,1) ${0.15 + index * 0.15}s both` : 'none',
            }}
          >
            {/* Glow behind - animated */}
            <div className="absolute -inset-3 rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{
              background: isHighlight
                ? 'radial-gradient(ellipse at center, rgba(212, 90, 42, 0.12) 0%, transparent 70%)'
                : 'radial-gradient(ellipse at center, rgba(196, 149, 90, 0.1) 0%, transparent 70%)',
              filter: 'blur(18px)',
              animation: 'pricingGlow 3s ease-in-out infinite',
            }} />

            <div
              className="relative h-full rounded-[24px] p-8 md:p-10 text-center transition-all duration-500 group-hover:-translate-y-3 group-hover:shadow-2xl overflow-hidden cursor-default"
              style={{
                background: isHighlight
                  ? 'linear-gradient(170deg, #1A1008 0%, #2A1A12 50%, #3A2518 100%)'
                  : '#FFFFFF',
                border: isHighlight
                  ? '1px solid rgba(196, 149, 90, 0.3)'
                  : '1px solid rgba(196, 149, 90, 0.15)',
                boxShadow: isHighlight
                  ? '0 20px 60px rgba(26, 16, 8, 0.3), inset 0 1px 0 rgba(196, 149, 90, 0.15)'
                  : '0 2px 8px rgba(26, 16, 8, 0.04), 0 12px 40px rgba(26, 16, 8, 0.06)',
              }}
            >
              {/* Shimmer sweep effect */}
              <div className="absolute inset-0 rounded-[24px] overflow-hidden pointer-events-none">
                <div className="absolute inset-0" style={{
                  background: `linear-gradient(90deg, transparent 0%, ${isHighlight ? 'rgba(196,149,90,0.08)' : 'rgba(196,149,90,0.06)'} 50%, transparent 100%)`,
                  animation: isVisible ? 'pricingShimmer 3s ease-in-out infinite' : 'none',
                  animationDelay: `${1 + index * 0.5}s`,
                  width: '50%', height: '100%',
                }} />
              </div>

              {/* Dot pattern for highlight */}
              {isHighlight && (
                <div className="absolute inset-0 rounded-[24px]" style={{
                  backgroundImage: `radial-gradient(circle at 1px 1px, #C4955A 0.5px, transparent 0)`,
                  backgroundSize: '24px 24px',
                  animation: 'pricingDotPulse 4s ease-in-out infinite',
                }} />
              )}

              {/* Badge for highlight */}
              {isHighlight && (
                <div className="absolute -top-px left-1/2 -translate-x-1/2">
                  <div className="px-5 py-1.5 text-[9px] font-bold uppercase tracking-[0.25em] text-white whitespace-nowrap" style={{
                    background: 'linear-gradient(135deg, #C4955A 0%, #D4A574 50%, #C4955A 100%)',
                    borderRadius: '0 0 12px 12px',
                    animation: 'pricingBadgeGlow 2s ease-in-out infinite',
                  }}>
                    ★ Cao điểm ★
                  </div>
                </div>
              )}

              <div className="relative">
                {/* Animated icon */}
                <div className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3" style={{
                  background: isHighlight
                    ? 'linear-gradient(135deg, rgba(196, 149, 90, 0.15), rgba(212, 90, 42, 0.1))'
                    : 'linear-gradient(135deg, #FFF6EC, #FFF0E0)',
                  border: isHighlight
                    ? '1px solid rgba(196, 149, 90, 0.25)'
                    : '1px solid rgba(212, 90, 42, 0.1)',
                }}>
                  <svg className="w-6 h-6 transition-transform duration-500 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke={isHighlight ? '#C4955A' : '#D45A2A'} strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>

                {/* Plan name */}
                <h3 className={`font-heading text-xl md:text-2xl font-bold mb-2 transition-colors duration-300 ${isHighlight ? 'text-white' : 'text-[#1A1008]'}`}>
                  {localize(plan, 'name', locale)}
                </h3>

                {/* Time slot chip */}
                <div className="flex items-center justify-center gap-2 mb-6">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium transition-all duration-300 group-hover:scale-105 ${
                    isHighlight ? 'bg-white/10 text-white/60' : 'bg-[#F8F5EE] text-[#888]'
                  }`}>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {plan.timeSlot}
                  </span>
                </div>

                {/* Animated divider */}
                <div className="relative w-12 h-px mx-auto mb-6 overflow-hidden">
                  <div className="absolute inset-0" style={{
                    background: isHighlight
                      ? 'linear-gradient(90deg, transparent, rgba(196, 149, 90, 0.5), transparent)'
                      : 'linear-gradient(90deg, transparent, rgba(196, 149, 90, 0.3), transparent)'
                  }} />
                  <div className="absolute h-full w-4" style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                    animation: isVisible ? 'pricingShimmer 2.5s ease-in-out infinite' : 'none',
                    animationDelay: `${1.5 + index * 0.3}s`,
                  }} />
                </div>

                {/* Animated counter price */}
                <div className="mb-6">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-[36px] md:text-[44px] font-extrabold tabular-nums leading-none tracking-tight" style={
                      isHighlight
                        ? { background: 'linear-gradient(180deg, #F0D4A8 0%, #C4955A 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }
                        : { color: '#D45A2A' }
                    }>
                      {hasNumericPrice ? animatedPrice : formatPrice(plan.price)}
                    </span>
                    {hasNumericPrice && (
                      <span className={`text-[16px] font-bold ${isHighlight ? 'text-[#C4955A]' : 'text-[#D45A2A]/60'}`}>đ</span>
                    )}
                  </div>
                </div>

                {/* Notes with fade */}
                {localize(plan, 'notes', locale) && (
                  <p className={`text-[13px] leading-relaxed transition-opacity duration-300 ${isHighlight ? 'text-white/50 group-hover:text-white/70' : 'text-[#999] group-hover:text-[#666]'}`}>
                    {localize(plan, 'notes', locale)}
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ────────────────── TABLE LAYOUT (many plans or has monthly) ────────────────── */
function PricingTable({ tablePlans, monthPlan, isVisible, t, locale }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left: Table */}
      <div
        className={monthPlan ? 'lg:col-span-7' : 'lg:col-span-12 max-w-4xl mx-auto w-full'}
        style={{
          animation: isVisible ? 'pricingSlideRight 0.9s cubic-bezier(0.16,1,0.3,1) 0.15s both' : 'none',
        }}
      >
        <div className="rounded-3xl overflow-hidden" style={{
          background: '#FFFFFF',
          border: '1px solid rgba(196, 149, 90, 0.15)',
          boxShadow: '0 1px 3px rgba(26, 16, 8, 0.04), 0 12px 40px rgba(26, 16, 8, 0.06)'
        }}>
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-[1.3fr_100px_160px_1.1fr] gap-0 px-8 py-4" style={{
            background: 'linear-gradient(135deg, #1A1008 0%, #2A1A12 100%)'
          }}>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em]">{t.pricing.tableHeaderSlot}</span>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em] text-center">{t.pricing.tableHeaderTime}</span>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em] text-center">{t.pricing.tableHeaderPrice}</span>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.15em]">{t.pricing.tableHeaderNotes}</span>
          </div>

          <div>
            {tablePlans.map((plan, index) => {
              const isHighlight = plan.name.toLowerCase().includes('cao điểm')
              const hasNumericPrice = isNumericPrice(plan.price)
              const animatedPrice = useCountUp(plan.price, isVisible, 1400, 500 + index * 150)
              const isLast = index === tablePlans.length - 1

              return (
                <div
                  key={index}
                  className="group"
                  style={{
                    animation: isVisible ? `pricingFadeSlideUp 0.6s ease ${0.3 + index * 0.1}s both` : 'none',
                    borderBottom: !isLast ? '1px solid rgba(196, 149, 90, 0.1)' : 'none',
                  }}
                >
                  {/* Mobile */}
                  <div className="md:hidden p-5" style={{
                    background: isHighlight ? 'linear-gradient(135deg, #FFFBF5 0%, #FFF6EC 100%)' : undefined,
                  }}>
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2.5">
                        {isHighlight && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{
                            background: 'linear-gradient(135deg, #D45A2A, #C4955A)', color: '#FFF',
                          }}>
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
                            Hot
                          </span>
                        )}
                        <h3 className="font-bold text-[15px] text-[#1A1008]">{localize(plan, 'name', locale)}</h3>
                      </div>
                      <div className="text-right shrink-0 ml-3">
                        <span className="text-[22px] font-extrabold tabular-nums" style={{ color: '#D45A2A' }}>
                          {hasNumericPrice ? animatedPrice : formatPrice(plan.price)}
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
                      {localize(plan, 'notes', locale) && <>
                        <span className="text-[#999]">•</span>
                        <span className="text-[#999]">{localize(plan, 'notes', locale)}</span>
                      </>}
                    </div>
                  </div>

                  {/* Desktop */}
                  <div
                    className="hidden md:grid grid-cols-[1.3fr_100px_160px_1.1fr] gap-0 items-center px-8 py-5 transition-all duration-300"
                    style={{ background: isHighlight ? 'linear-gradient(135deg, #FFFBF5 0%, #FFF6EC 100%)' : undefined }}
                    onMouseEnter={(e) => { if (!isHighlight) e.currentTarget.style.background = 'rgba(196, 149, 90, 0.04)' }}
                    onMouseLeave={(e) => { if (!isHighlight) e.currentTarget.style.background = '' }}
                  >
                    <div className="flex items-center gap-3">
                      {isHighlight && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0" style={{
                          background: 'linear-gradient(135deg, #D45A2A, #C4955A)', color: '#FFF',
                          animation: 'pricingPulseRing 2s ease-in-out infinite',
                        }}>
                          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
                          Hot
                        </span>
                      )}
                      <h3 className="font-bold text-[15px] text-[#1A1008] tracking-tight">{localize(plan, 'name', locale)}</h3>
                    </div>
                    <span className="text-center text-[13px] text-[#777] font-medium">{plan.timeSlot}</span>
                    <div className="text-center relative">
                      <span className="text-[22px] font-extrabold tabular-nums tracking-tight" style={{ color: '#D45A2A' }}>
                        {hasNumericPrice ? animatedPrice : formatPrice(plan.price)}
                      </span>
                      {hasNumericPrice && <span className="text-[12px] font-semibold ml-0.5" style={{ color: '#C4955A' }}>đ</span>}
                    </div>
                    <span className="text-[13px] text-[#999] leading-relaxed">{localize(plan, 'notes', locale)}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Footer */}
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

      {/* Monthly card */}
      {monthPlan && <MonthlyCard monthPlan={monthPlan} isVisible={isVisible} t={t} locale={locale} />}
    </div>
  )
}

/* ─────────── MONTHLY CARD ─────────── */
function MonthlyCard({ monthPlan, isVisible, t, locale }) {
  const animatedPrice = useCountUp(monthPlan.price?.split('/')[0] || monthPlan.price, isVisible, 1600, 600)

  return (
    <div
      className="lg:col-span-5"
      style={{
        animation: isVisible ? 'pricingScaleIn 1s cubic-bezier(0.16,1,0.3,1) 0.4s both' : 'none',
      }}
    >
      <div className="relative transition-transform hover:-translate-y-3 duration-500" style={{
        animation: isVisible ? 'pricingFloat 6s ease-in-out infinite' : 'none',
        animationDelay: '2s',
      }}>
        {/* Animated glow */}
        <div className="absolute -inset-4 rounded-[36px]" style={{
          background: 'radial-gradient(ellipse at center, rgba(212, 90, 42, 0.15) 0%, transparent 70%)',
          filter: 'blur(20px)',
          animation: 'pricingGlow 3s ease-in-out infinite',
        }} />

        <div className="relative p-8 md:p-10 text-center overflow-hidden" style={{
          background: 'linear-gradient(170deg, #1A1008 0%, #2A1A12 40%, #3A2518 100%)',
          borderRadius: '28px',
          border: '1px solid rgba(196, 149, 90, 0.25)',
          boxShadow: '0 24px 64px rgba(26, 16, 8, 0.35), inset 0 1px 0 rgba(196, 149, 90, 0.15)',
        }}>
          {/* Shimmer sweep */}
          <div className="absolute inset-0 rounded-[28px] overflow-hidden pointer-events-none">
            <div style={{
              position: 'absolute', top: 0, left: 0,
              width: '40%', height: '100%',
              background: 'linear-gradient(90deg, transparent 0%, rgba(196,149,90,0.06) 50%, transparent 100%)',
              animation: isVisible ? 'pricingShimmer 4s ease-in-out infinite' : 'none',
              animationDelay: '1s',
            }} />
          </div>

          {/* Dot pattern */}
          <div className="absolute inset-0 rounded-[28px]" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #C4955A 0.5px, transparent 0)`,
            backgroundSize: '20px 20px',
            animation: 'pricingDotPulse 4s ease-in-out infinite',
          }} />

          {/* Badge */}
          <div className="absolute -top-px left-1/2 -translate-x-1/2">
            <div className="px-6 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-white whitespace-nowrap" style={{
              background: 'linear-gradient(135deg, #C4955A 0%, #D4A574 50%, #C4955A 100%)',
              borderRadius: '0 0 16px 16px',
              animation: 'pricingBadgeGlow 2s ease-in-out infinite',
            }}>
              ★ {t.pricing.mostPopular} ★
            </div>
          </div>

          <div className="relative pt-6">
            <h3 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">{localize(monthPlan, 'name', locale)}</h3>
            <p className="text-white/50 text-[13px] leading-relaxed mb-8 max-w-[280px] mx-auto">
              {localize(monthPlan, 'description', locale) || t.pricing.defaultMonthDesc}
            </p>

            {/* Animated price counter */}
            <div className="mb-8 flex justify-center items-baseline gap-1.5">
              <span className="text-[42px] md:text-[52px] font-extrabold tabular-nums leading-none" style={{
                background: 'linear-gradient(180deg, #F0D4A8 0%, #C4955A 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                {isNumericPrice(monthPlan.price) ? animatedPrice : formatPrice(monthPlan.price?.split('/')[0] || monthPlan.price)}
              </span>
              <div className="flex flex-col items-start">
                <span className="text-[16px] font-bold" style={{ color: '#C4955A' }}>đ</span>
                <span className="text-[12px] font-medium text-white/40">/{t.pricing.perMonth}</span>
              </div>
            </div>

            <div className="w-20 h-px mx-auto mb-8 relative overflow-hidden">
              <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent, rgba(196, 149, 90, 0.4), transparent)' }} />
              <div className="absolute h-full w-6" style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                animation: isVisible ? 'pricingShimmer 2.5s ease-in-out infinite' : 'none',
                animationDelay: '2s',
              }} />
            </div>

            <ul className="text-left space-y-4 mb-4 max-w-[260px] mx-auto">
              {[
                localize(monthPlan, 'notes', locale) || t.pricing.feature1Default,
                t.pricing.feature2,
                t.pricing.feature3,
              ].map((feature, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 text-white/80 text-[14px] font-medium"
                  style={{
                    animation: isVisible ? `pricingFadeSlideUp 0.5s ease ${0.8 + i * 0.12}s both` : 'none',
                  }}
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-125" style={{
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
    </div>
  )
}

/* ════════════════════════ MAIN COMPONENT ════════════════════════ */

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
  const useCards = !monthPlan && tablePlans.length <= 4

  return (
    <section id="pricing" className="relative py-20 md:py-32 overflow-hidden" ref={sectionRef}>
      {/* Inject animation keyframes */}
      <style dangerouslySetInnerHTML={{ __html: ANIMATION_STYLES }} />

      {/* Background */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(180deg, #FFFDF8 0%, #FBF6EE 40%, #F5EFE3 100%)'
      }} />
      <div className="absolute top-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, #D4A574 50%, transparent 100%)', opacity: 0.3 }} />
      <div className="absolute bottom-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, #D4A574 50%, transparent 100%)', opacity: 0.3 }} />
      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, #2A1A12 1px, transparent 0)`,
        backgroundSize: '40px 40px',
        animation: isVisible ? 'pricingDotPulse 5s ease-in-out infinite' : 'none',
      }} />

      <div className="relative w-full px-4 md:px-8 max-w-[1280px] mx-auto">

        {/* Header */}
        <div
          className="text-center mb-14 md:mb-20"
          style={{
            animation: isVisible ? 'pricingFadeSlideUp 0.9s cubic-bezier(0.16,1,0.3,1) both' : 'none',
          }}
        >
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
          <div className="relative w-16 h-[2px] mx-auto rounded-full overflow-hidden" style={{ background: 'linear-gradient(90deg, #C4955A, #D45A2A)' }}>
            <div style={{
              position: 'absolute', top: 0, left: 0,
              width: '30%', height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
              animation: isVisible ? 'pricingShimmer 3s ease-in-out infinite' : 'none',
            }} />
          </div>
        </div>

        {/* Adaptive Layout */}
        {useCards ? (
          <PricingCards plans={tablePlans} isVisible={isVisible} t={t} locale={locale} />
        ) : (
          <PricingTable tablePlans={tablePlans} monthPlan={monthPlan} isVisible={isVisible} t={t} locale={locale} />
        )}

        {/* CTA */}
        <div
          className="text-center mt-14 md:mt-20 max-w-2xl mx-auto"
          style={{
            animation: isVisible ? 'pricingFadeSlideUp 0.8s ease 0.6s both' : 'none',
          }}
        >
          <p className="text-[15px] font-medium text-[#555] mb-7 leading-relaxed">
            {t.pricing.ctaText}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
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
            <a
              href="tel:0909123456"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-[52px] px-8 text-white rounded-2xl font-bold text-[15px] transition-all duration-300 hover:shadow-[0_8px_24px_rgba(196,149,90,0.3)] hover:-translate-y-1"
              style={{ background: 'linear-gradient(135deg, #D45A2A 0%, #C4955A 100%)' }}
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
