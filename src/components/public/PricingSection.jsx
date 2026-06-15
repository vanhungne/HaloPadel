'use client'

import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '@/components/providers/LanguageProvider'
import { localize } from '@/lib/i18n/localize'

/* ─── Price utilities ─── */
function formatPrice(value) {
  if (!value) return '—'
  const raw = String(value).replace(/,/g, '')
  if (/^\d+$/.test(raw)) return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const m = raw.match(/^(\d+)\s*(đ|VND|vnđ|vnd|\/.*)?$/i)
  if (m) return m[1].replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return value
}
function getRawNumber(value) {
  if (!value) return 0
  const n = parseInt(String(value).replace(/[^\d]/g, ''), 10)
  return isNaN(n) ? 0 : n
}
function isNumericPrice(v) {
  if (!v) return false
  return /^\d+$/.test(String(v).replace(/[,.\s]/g, '').replace(/(đ|VND|vnđ|vnd)$/i, ''))
}

/* ─── Count-up hook ─── */
function useCountUp(target, visible, dur = 1200, delay = 300) {
  const [val, setVal] = useState(0)
  const raw = getRawNumber(target)
  useEffect(() => {
    if (!visible || !raw) return
    const t = setTimeout(() => {
      const s = performance.now()
      const go = (now) => {
        const p = Math.min((now - s) / dur, 1)
        setVal(Math.round((1 - Math.pow(1 - p, 3)) * raw))
        if (p < 1) requestAnimationFrame(go)
      }
      requestAnimationFrame(go)
    }, delay)
    return () => clearTimeout(t)
  }, [visible, raw, dur, delay])
  if (!raw) return String(target || '')
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/* ─── Keyframes ─── */
const STYLES = `
@keyframes prFadeUp{0%{opacity:0;transform:translateY(40px) scale(.97)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes prScaleIn{0%{opacity:0;transform:scale(.85)}60%{transform:scale(1.02)}100%{opacity:1;transform:scale(1)}}
@keyframes prShimmer{0%{transform:translateX(-120%) skewX(-15deg)}100%{transform:translateX(250%) skewX(-15deg)}}
@keyframes prGlow{0%,100%{opacity:.3;transform:scale(1)}50%{opacity:.55;transform:scale(1.04)}}
@keyframes prFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes prBadgePulse{0%,100%{box-shadow:0 4px 12px rgba(196,149,90,.3)}50%{box-shadow:0 4px 24px rgba(196,149,90,.6)}}
`

/* ═══════════════════ CARD-BASED LAYOUT ═══════════════════ */
function PricingCards({ plans, isVisible, t, locale }) {
  const benefits = [t.pricing.benefit1, t.pricing.benefit2, t.pricing.benefit3]

  // Determine which card to highlight (last = biggest = recommended)
  const highlightIdx = plans.length > 1 ? plans.length - 1 : -1

  return (
    <>
      <div className={`grid gap-6 md:gap-8 mx-auto ${
        plans.length === 1 ? 'grid-cols-1 max-w-lg' :
        plans.length === 2 ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl' :
        plans.length === 3 ? 'grid-cols-1 sm:grid-cols-3 max-w-5xl' :
        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl'
      }`}>
        {plans.map((plan, index) => {
          const isHighlight = index === highlightIdx
          const priceNum = getRawNumber(plan.price)
          const perPerson = priceNum ? Math.round(priceNum / 4) : 0
          const animatedPrice = useCountUp(plan.price, isVisible, 1400, 400 + index * 200)
          const hasNum = isNumericPrice(plan.price)
          const desc = index === 0 ? t.pricing.quickMatch : t.pricing.fullMatch

          return (
            <div
              key={index}
              className="group relative"
              style={{ animation: isVisible ? `prFadeUp .8s cubic-bezier(.16,1,.3,1) ${.12 + index * .15}s both` : 'none' }}
            >
              {/* Glow */}
              {isHighlight && (
                <div className="absolute -inset-3 rounded-[32px]" style={{
                  background: 'radial-gradient(ellipse at center, rgba(212,90,42,.12) 0%, transparent 70%)',
                  filter: 'blur(18px)',
                  animation: 'prGlow 3s ease-in-out infinite',
                }} />
              )}

              <div
                className={`relative h-full rounded-[24px] overflow-hidden transition-all duration-500 group-hover:-translate-y-3 ${
                  isHighlight ? 'ring-2 ring-[#D45A2A]/30' : ''
                }`}
                style={{
                  background: isHighlight
                    ? 'linear-gradient(170deg, #1A1008 0%, #2A1A12 50%, #3A2518 100%)'
                    : '#FFFFFF',
                  border: isHighlight ? 'none' : '1px solid rgba(196,149,90,.15)',
                  boxShadow: isHighlight
                    ? '0 20px 60px rgba(26,16,8,.3), inset 0 1px 0 rgba(196,149,90,.15)'
                    : '0 2px 8px rgba(26,16,8,.04), 0 12px 40px rgba(26,16,8,.06)',
                }}
              >
                {/* Shimmer */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div style={{
                    position: 'absolute', top: 0, left: 0, width: '40%', height: '100%',
                    background: `linear-gradient(90deg, transparent, ${isHighlight ? 'rgba(196,149,90,.07)' : 'rgba(196,149,90,.04)'}, transparent)`,
                    animation: isVisible ? `prShimmer 3.5s ease-in-out infinite ${1 + index * .5}s` : 'none',
                  }} />
                </div>

                {/* Badge for highlight */}
                {isHighlight && (
                  <div className="absolute -top-px left-1/2 -translate-x-1/2 z-10">
                    <div className="px-5 py-1.5 text-[10px] font-bold uppercase tracking-[.2em] text-white whitespace-nowrap" style={{
                      background: 'linear-gradient(135deg, #C4955A, #D4A574, #C4955A)',
                      borderRadius: '0 0 14px 14px',
                      animation: 'prBadgePulse 2s ease-in-out infinite',
                    }}>
                      ★ {t.pricing.mostChosen} ★
                    </div>
                  </div>
                )}

                <div className={`relative p-7 md:p-9 ${isHighlight ? 'pt-10' : ''}`}>
                  {/* Icon */}
                  <div className={`w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-2 ${
                    isHighlight ? '' : ''
                  }`} style={{
                    background: isHighlight
                      ? 'linear-gradient(135deg, rgba(196,149,90,.15), rgba(212,90,42,.1))'
                      : 'linear-gradient(135deg, #FFF6EC, #FFF0E0)',
                    border: isHighlight
                      ? '1px solid rgba(196,149,90,.25)'
                      : '1px solid rgba(212,90,42,.08)',
                  }}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke={isHighlight ? '#C4955A' : '#D45A2A'} strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>

                  {/* Plan name */}
                  <h3 className={`font-heading text-xl md:text-2xl font-bold mb-1.5 text-center ${isHighlight ? 'text-white' : 'text-[#1A1008]'}`}>
                    {localize(plan, 'name', locale)}
                  </h3>

                  {/* Description */}
                  <p className={`text-[13px] text-center mb-5 ${isHighlight ? 'text-white/50' : 'text-[#999]'}`}>
                    {desc}
                  </p>

                  {/* Divider */}
                  <div className="w-10 h-px mx-auto mb-5" style={{
                    background: isHighlight
                      ? 'linear-gradient(90deg, transparent, rgba(196,149,90,.4), transparent)'
                      : 'linear-gradient(90deg, transparent, rgba(196,149,90,.25), transparent)'
                  }} />

                  {/* Price */}
                  <div className="text-center mb-1">
                    <span className="text-[36px] md:text-[42px] font-extrabold tabular-nums leading-none tracking-tight" style={
                      isHighlight
                        ? { background: 'linear-gradient(180deg, #F0D4A8, #C4955A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }
                        : { color: '#D45A2A' }
                    }>
                      {hasNum ? animatedPrice : formatPrice(plan.price)}
                    </span>
                    {hasNum && <span className={`text-[15px] font-bold ml-.5 ${isHighlight ? 'text-[#C4955A]' : 'text-[#D45A2A]/50'}`}>đ</span>}
                  </div>

                  {/* Per-person */}
                  {perPerson > 0 && (
                    <p className={`text-[12px] text-center mb-5 ${isHighlight ? 'text-white/40' : 'text-[#aaa]'}`}>
                      ≈ {formatPrice(String(perPerson))}đ/{t.pricing.perPerson}
                    </p>
                  )}

                  {/* Time slot chip */}
                  <div className="flex items-center justify-center gap-2 mb-5">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold ${
                      isHighlight ? 'bg-white/8 text-white/60 border border-white/10' : 'bg-[#F8F5EE] text-[#888] border border-[#E8E2D2]'
                    }`}>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {plan.timeSlot || t.pricing.tableHeaderTime}
                    </span>
                  </div>

                  {/* Benefits */}
                  <ul className="space-y-2.5 mb-6">
                    {benefits.map((b, i) => (
                      <li key={i} className={`flex items-center gap-2.5 text-[13px] font-medium ${isHighlight ? 'text-white/70' : 'text-[#555]'}`}>
                        <span className="w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0" style={{
                          background: isHighlight
                            ? 'linear-gradient(135deg, rgba(196,149,90,.2), rgba(212,90,42,.12))'
                            : 'linear-gradient(135deg, rgba(212,90,42,.08), rgba(196,149,90,.06))',
                          border: `1px solid ${isHighlight ? 'rgba(196,149,90,.3)' : 'rgba(212,90,42,.12)'}`,
                          width: '18px', height: '18px',
                        }}>
                          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke={isHighlight ? '#C4955A' : '#D45A2A'} strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <a
                    href="tel:0979720969"
                    className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-[14px] transition-all duration-300 hover:-translate-y-0.5 ${
                      isHighlight
                        ? 'text-[#1A1008] hover:shadow-[0_8px_24px_rgba(196,149,90,.35)]'
                        : 'text-white hover:shadow-[0_8px_20px_rgba(212,90,42,.25)]'
                    }`}
                    style={{
                      background: isHighlight
                        ? 'linear-gradient(135deg, #F0D4A8, #C4955A)'
                        : 'linear-gradient(135deg, #D45A2A, #C4955A)',
                    }}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    {t.pricing.bookCourt} {localize(plan, 'name', locale)}
                  </a>

                  {/* Notes */}
                  {localize(plan, 'notes', locale) && (
                    <p className={`text-[11px] text-center mt-3 ${isHighlight ? 'text-white/35' : 'text-[#bbb]'}`}>
                      {localize(plan, 'notes', locale)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Info bar under cards */}
      <div className="mt-8 text-center" style={{ animation: isVisible ? 'prFadeUp .6s ease .7s both' : 'none' }}>
        <div className="inline-flex items-center gap-5 px-6 py-3 rounded-2xl" style={{
          background: 'rgba(255,255,255,.7)',
          border: '1px solid rgba(196,149,90,.12)',
          backdropFilter: 'blur(8px)',
        }}>
          <span className="flex items-center gap-2 text-[12px] font-medium text-[#888]">
            <svg className="w-4 h-4 text-[#C4955A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t.pricing.allDayNote}
          </span>
          <span className="w-px h-4 bg-[#E8E2D2]" />
          <span className="flex items-center gap-2 text-[12px] font-medium text-[#888]">
            <svg className="w-4 h-4 text-[#C4955A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            {t.pricing.includesNote}
          </span>
        </div>
      </div>
    </>
  )
}

/* ═══════════════════ TABLE LAYOUT (5+ plans or has monthly) ═══════════════════ */
function PricingTable({ tablePlans, monthPlan, isVisible, t, locale }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <div className={monthPlan ? 'lg:col-span-7' : 'lg:col-span-12 max-w-4xl mx-auto w-full'}
        style={{ animation: isVisible ? 'prFadeUp .9s cubic-bezier(.16,1,.3,1) .15s both' : 'none' }}>
        <div className="rounded-3xl overflow-hidden" style={{
          background: '#FFF', border: '1px solid rgba(196,149,90,.15)',
          boxShadow: '0 1px 3px rgba(26,16,8,.04), 0 12px 40px rgba(26,16,8,.06)'
        }}>
          <div className="hidden md:grid grid-cols-[1.3fr_100px_160px_1.1fr] gap-0 px-8 py-4" style={{
            background: 'linear-gradient(135deg, #1A1008, #2A1A12)'
          }}>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[.15em]">{t.pricing.tableHeaderSlot}</span>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[.15em] text-center">{t.pricing.tableHeaderTime}</span>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[.15em] text-center">{t.pricing.tableHeaderPrice}</span>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[.15em]">{t.pricing.tableHeaderNotes}</span>
          </div>
          <div>
            {tablePlans.map((plan, i) => {
              const hl = plan.name.toLowerCase().includes('cao điểm')
              const ap = useCountUp(plan.price, isVisible, 1400, 500 + i * 150)
              const hp = isNumericPrice(plan.price)
              return (
                <div key={i} style={{
                  animation: isVisible ? `prFadeUp .6s ease ${.3 + i * .1}s both` : 'none',
                  borderBottom: i < tablePlans.length - 1 ? '1px solid rgba(196,149,90,.1)' : 'none',
                }}>
                  <div className="hidden md:grid grid-cols-[1.3fr_100px_160px_1.1fr] gap-0 items-center px-8 py-5 transition-colors duration-300 hover:bg-[rgba(196,149,90,.04)]"
                    style={{ background: hl ? 'linear-gradient(135deg,#FFFBF5,#FFF6EC)' : undefined }}>
                    <h3 className="font-bold text-[15px] text-[#1A1008]">{localize(plan, 'name', locale)}</h3>
                    <span className="text-center text-[13px] text-[#777] font-medium">{plan.timeSlot}</span>
                    <div className="text-center">
                      <span className="text-[22px] font-extrabold tabular-nums tracking-tight" style={{ color: '#D45A2A' }}>{hp ? ap : formatPrice(plan.price)}</span>
                      {hp && <span className="text-[12px] font-semibold ml-.5" style={{ color: '#C4955A' }}>đ</span>}
                    </div>
                    <span className="text-[13px] text-[#999]">{localize(plan, 'notes', locale)}</span>
                  </div>
                  <div className="md:hidden p-5" style={{ background: hl ? 'linear-gradient(135deg,#FFFBF5,#FFF6EC)' : undefined }}>
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold text-[15px] text-[#1A1008]">{localize(plan, 'name', locale)}</h3>
                      <div className="shrink-0 ml-3">
                        <span className="text-[20px] font-extrabold tabular-nums" style={{ color: '#D45A2A' }}>{hp ? ap : formatPrice(plan.price)}</span>
                        {hp && <span className="text-[12px] font-medium text-[#C4955A] ml-.5">đ</span>}
                      </div>
                    </div>
                    <div className="text-[12px] text-[#999]">{plan.timeSlot} • {localize(plan, 'notes', locale)}</div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="px-8 py-3 text-center" style={{
            background: 'linear-gradient(135deg, rgba(196,149,90,.05), rgba(212,90,42,.03))',
            borderTop: '1px solid rgba(196,149,90,.08)',
          }}>
            <span className="text-[11px] font-medium tracking-wide" style={{ color: '#C4955A' }}>
              ✦ {t.pricing.allDayNote} • {t.pricing.includesNote} ✦
            </span>
          </div>
        </div>
      </div>
      {monthPlan && <MonthlyCard monthPlan={monthPlan} isVisible={isVisible} t={t} locale={locale} />}
    </div>
  )
}

/* ─── Monthly card ─── */
function MonthlyCard({ monthPlan, isVisible, t, locale }) {
  const ap = useCountUp(monthPlan.price?.split('/')[0] || monthPlan.price, isVisible, 1600, 600)
  return (
    <div className="lg:col-span-5" style={{ animation: isVisible ? 'prScaleIn 1s cubic-bezier(.16,1,.3,1) .4s both' : 'none' }}>
      <div className="relative transition-transform hover:-translate-y-3 duration-500" style={{ animation: isVisible ? 'prFloat 6s ease-in-out 2s infinite' : 'none' }}>
        <div className="absolute -inset-4 rounded-[36px]" style={{
          background: 'radial-gradient(ellipse at center, rgba(212,90,42,.15) 0%, transparent 70%)',
          filter: 'blur(20px)', animation: 'prGlow 3s ease-in-out infinite',
        }} />
        <div className="relative p-8 md:p-10 text-center overflow-hidden" style={{
          background: 'linear-gradient(170deg, #1A1008 0%, #2A1A12 40%, #3A2518 100%)',
          borderRadius: '28px', border: '1px solid rgba(196,149,90,.25)',
          boxShadow: '0 24px 64px rgba(26,16,8,.35), inset 0 1px 0 rgba(196,149,90,.15)',
        }}>
          <div className="absolute -top-px left-1/2 -translate-x-1/2">
            <div className="px-6 py-2 text-[10px] font-bold uppercase tracking-[.25em] text-white whitespace-nowrap" style={{
              background: 'linear-gradient(135deg, #C4955A, #D4A574, #C4955A)',
              borderRadius: '0 0 16px 16px', animation: 'prBadgePulse 2s ease-in-out infinite',
            }}>★ {t.pricing.mostPopular} ★</div>
          </div>
          <div className="relative pt-6">
            <h3 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">{localize(monthPlan, 'name', locale)}</h3>
            <p className="text-white/50 text-[13px] leading-relaxed mb-8 max-w-[280px] mx-auto">
              {localize(monthPlan, 'description', locale) || t.pricing.defaultMonthDesc}
            </p>
            <div className="mb-8 flex justify-center items-baseline gap-1.5">
              <span className="text-[42px] md:text-[52px] font-extrabold tabular-nums leading-none" style={{
                background: 'linear-gradient(180deg, #F0D4A8, #C4955A)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>{isNumericPrice(monthPlan.price) ? ap : formatPrice(monthPlan.price?.split('/')[0] || monthPlan.price)}</span>
              <div className="flex flex-col items-start">
                <span className="text-[16px] font-bold" style={{ color: '#C4955A' }}>đ</span>
                <span className="text-[12px] font-medium text-white/40">{t.pricing.perMonth}</span>
              </div>
            </div>
            <div className="w-20 h-px mx-auto mb-8" style={{ background: 'linear-gradient(90deg, transparent, rgba(196,149,90,.4), transparent)' }} />
            <ul className="text-left space-y-4 mb-6 max-w-[260px] mx-auto">
              {[localize(monthPlan, 'notes', locale) || t.pricing.feature1Default, t.pricing.feature2, t.pricing.feature3].map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-white/80 text-[14px] font-medium"
                  style={{ animation: isVisible ? `prFadeUp .5s ease ${.8 + i * .12}s both` : 'none' }}>
                  <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{
                    background: 'linear-gradient(135deg, rgba(196,149,90,.2), rgba(212,90,42,.15))',
                    border: '1px solid rgba(196,149,90,.3)',
                  }}>
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="#C4955A" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <a href="tel:0979720969" className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-[14px] text-[#1A1008] transition-all duration-300 hover:-translate-y-.5 hover:shadow-[0_8px_24px_rgba(196,149,90,.35)]"
              style={{ background: 'linear-gradient(135deg, #F0D4A8, #C4955A)' }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {t.pricing.callToBook}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════ MAIN ═══════════════════════ */
export default function PricingSection({ plans = [], section }) {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef(null)
  const { t, locale } = useLanguage()

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIsVisible(true); obs.disconnect() } }, { threshold: 0.08 })
    if (sectionRef.current) obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  const tablePlans = plans.filter(p => !p.name.toLowerCase().includes('gói tháng')).sort((a, b) => a.displayOrder - b.displayOrder)
  const monthPlan = plans.find(p => p.name.toLowerCase().includes('gói tháng'))
  const useCards = !monthPlan && tablePlans.length <= 4

  return (
    <section id="pricing" className="relative py-20 md:py-28 overflow-hidden" ref={sectionRef}>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* BG */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #FFFDF8 0%, #FBF6EE 40%, #F5EFE3 100%)' }} />
      <div className="absolute top-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, #D4A574, transparent)', opacity: .3 }} />
      <div className="absolute bottom-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, #D4A574, transparent)', opacity: .3 }} />

      {/* Padel court pattern (subtle) */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{
        backgroundImage: `
          linear-gradient(90deg, #2A1A12 1px, transparent 1px),
          linear-gradient(180deg, #2A1A12 1px, transparent 1px)
        `,
        backgroundSize: '80px 80px',
        backgroundPosition: 'center',
      }} />

      {/* Swoosh decoration */}
      <div className="absolute top-1/2 left-0 w-full h-[400px] -translate-y-1/2 opacity-[0.03] pointer-events-none" style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% 50%, #D45A2A, transparent)',
      }} />

      <div className="relative w-full px-4 md:px-8 max-w-[1280px] mx-auto">

        {/* Header */}
        <div className="text-center mb-10 md:mb-14" style={{ animation: isVisible ? 'prFadeUp .9s cubic-bezier(.16,1,.3,1) both' : 'none' }}>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-[#C4955A]" />
            <p className="text-[11px] font-semibold uppercase tracking-[.35em]" style={{ color: '#C4955A' }}>
              {t.pricing.sectionLabel}
            </p>
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-[#C4955A]" />
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl md:text-[2.5rem] font-bold text-[#1A1008] leading-[1.2] mb-4 max-w-3xl mx-auto">
            {t.pricing.sectionTitle}
          </h2>
          {/* Subtitle */}
          <p className="text-[15px] text-[#777] max-w-2xl mx-auto leading-relaxed mb-5">
            {t.pricing.sectionSubtitle}
          </p>
          <div className="relative w-16 h-[2px] mx-auto rounded-full overflow-hidden" style={{ background: 'linear-gradient(90deg, #C4955A, #D45A2A)' }}>
            <div style={{
              position: 'absolute', top: 0, left: 0, width: '30%', height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.6), transparent)',
              animation: isVisible ? 'prShimmer 3s ease-in-out infinite' : 'none',
            }} />
          </div>
        </div>

        {/* Layout */}
        {useCards
          ? <PricingCards plans={tablePlans} isVisible={isVisible} t={t} locale={locale} />
          : <PricingTable tablePlans={tablePlans} monthPlan={monthPlan} isVisible={isVisible} t={t} locale={locale} />
        }

        {/* CTA */}
        <div className="text-center mt-12 md:mt-16 max-w-2xl mx-auto" style={{ animation: isVisible ? 'prFadeUp .8s ease .7s both' : 'none' }}>
          <p className="text-[15px] font-medium text-[#555] mb-7 leading-relaxed">
            {t.pricing.ctaText}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="https://zalo.me/0979720969" target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-[52px] px-8 bg-white border-2 border-[#0068FF] text-[#0068FF] rounded-2xl font-bold text-[15px] transition-all duration-300 hover:bg-[#0068FF]/5 hover:shadow-[0_8px_20px_rgba(0,104,255,.15)] hover:-translate-y-1">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.384 10.536C21.384 6.223 17.518 2.5 12.5 2.5S3.616 6.223 3.616 10.536c0 2.227 1.056 4.296 2.872 5.753-.16.924-.623 2.535-1.026 3.428-.15.334.204.608.528.455 1.765-.836 3.606-1.572 4.417-1.854.673.13 1.384.2 2.115.2 5.018 0 8.862-3.723 8.862-8.036z" />
              </svg>
              {t.common.chatZaloNow}
            </a>
            <a href="tel:0979720969"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-[52px] px-8 text-white rounded-2xl font-bold text-[15px] transition-all duration-300 hover:shadow-[0_8px_24px_rgba(196,149,90,.3)] hover:-translate-y-1"
              style={{ background: 'linear-gradient(135deg, #D45A2A, #C4955A)' }}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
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
