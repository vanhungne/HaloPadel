'use client'

import { useState, useEffect } from 'react'
import { getVenue, updateVenue } from '@/actions/venue'
import {
  DEFAULT_OPENING_HOURS,
  parseOpeningHoursSchedule,
  groupOpeningHours,
} from '@/lib/openingHours'

export default function AdminVenuePage() {
  const [isSaving, setIsSaving] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [schedule, setSchedule] = useState(DEFAULT_OPENING_HOURS)

  const [formData, setFormData] = useState({
    name: '',
    hotline: '',
    zalo: '',
    email: '',
    address: '',
    googleMapsUrl: '',
    openingHours: '',
    shortDesc: '',
    facebook: '',
    instagram: '',
    tiktok: '',
  })

  useEffect(() => {
    async function loadData() {
      try {
        const venue = await getVenue()
        if (venue) {
          setSchedule(parseOpeningHoursSchedule(venue.openingHours))
          setFormData({
            name: venue.name || '',
            hotline: venue.hotline || '',
            zalo: venue.zalo || '',
            email: venue.email || '',
            address: venue.address || '',
            googleMapsUrl: venue.googleMapsUrl || '',
            openingHours: venue.openingHours || '',
            shortDesc: venue.shortDesc || '',
            facebook: venue.facebook || '',
            instagram: venue.instagram || '',
            tiktok: venue.tiktok || '',
          })
        }
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const updateDaySchedule = (index, field, value) => {
    setSchedule((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    )
  }

  const copyScheduleRange = (sourceIdx, startIdx, endIdx) => {
    setSchedule((prev) => {
      const source = prev[sourceIdx]
      if (!source) return prev
      return prev.map((item, idx) =>
        idx >= startIdx && idx <= endIdx
          ? { ...item, open: source.open, close: source.close, isClosed: source.isClosed }
          : item
      )
    })
  }

  const previewGroups = groupOpeningHours(schedule, 'vi')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    
    const result = await updateVenue({
      ...formData,
      openingHours: JSON.stringify(schedule),
    })
    
    setIsSaving(false)
    if (result?.success) {
      setIsSuccess(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => setIsSuccess(false), 3000)
    } else {
      alert(result?.error || 'Có lỗi xảy ra')
    }
  }

  if (isLoading) {
    return <div className="p-8 text-center text-[#888888]">Đang tải dữ liệu...</div>
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-[#111111]">
            Thông tin sân
          </h1>
          <p className="text-[#555555] mt-2 text-[15px]">
            Cập nhật thông tin liên hệ, địa chỉ và mô tả chung hiển thị trên website.
          </p>
        </div>
        <button 
          onClick={handleSubmit}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 bg-[#D45A2A] hover:bg-[#B8431D] text-white px-8 py-2.5 rounded-xl font-bold transition-all disabled:opacity-70 shadow-md hover:shadow-lg hover:-translate-y-0.5 shrink-0"
        >
          {isSaving ? (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
          )}
          Lưu thay đổi
        </button>
      </div>

      {/* Success Notification */}
      {isSuccess && (
        <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-green-800 font-medium">Lưu thông tin thành công! Giao diện web đã được cập nhật.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        
        {/* Basic Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <h2 className="font-heading font-bold text-lg text-[#111111] flex items-center gap-2">
              <svg className="w-5 h-5 text-[#D45A2A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Thông tin cơ bản
            </h2>
            <p className="text-[#555555] text-[13.5px] mt-2 leading-relaxed">
              Tên thương hiệu và câu Slogan sẽ xuất hiện ở tiêu đề trang web, Footer và các khu vực giới thiệu chung.
            </p>
          </div>
          
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E2D2] shadow-sm p-6 md:p-8 space-y-6">
            <div>
              <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Tên sân / Tên thương hiệu <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all font-medium"
                placeholder="Vd: HaloPadel"
              />
            </div>
            <div>
              <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Mô tả ngắn (Slogan)</label>
              <textarea 
                rows={2}
                name="shortDesc"
                value={formData.shortDesc}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all resize-none text-[14px]"
                placeholder="Vd: Sân Padel chuyên nghiệp hàng đầu TP.HCM..."
              />
            </div>
          </div>
        </div>

        <hr className="border-[#E8E2D2]" />

        {/* Contact Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <h2 className="font-heading font-bold text-lg text-[#111111] flex items-center gap-2">
              <svg className="w-5 h-5 text-[#D45A2A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Liên hệ & Địa chỉ
            </h2>
            <p className="text-[#555555] text-[13.5px] mt-2 leading-relaxed">
              Các thông tin này sẽ được dùng cho nút Gọi điện, nhắn tin Zalo, gửi Email và bản đồ chỉ đường trên toàn bộ website.
            </p>
          </div>
          
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E2D2] shadow-sm p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Hotline</label>
                <input 
                  type="text" 
                  name="hotline"
                  value={formData.hotline}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all font-medium"
                  placeholder="0909 123 456"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Số Zalo</label>
                <input 
                  type="text" 
                  name="zalo"
                  value={formData.zalo}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all font-medium"
                  placeholder="0909123456"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Email liên hệ</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all"
                  placeholder="info@halopadel.vn"
                />
              </div>
              <div className="md:col-span-2 pt-4 border-t border-[#E8E2D2]">
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Địa chỉ hiển thị</label>
                <input 
                  type="text" 
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all"
                  placeholder="Số nhà, Tên đường, Phường, Quận, Thành phố..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5">Link Google Maps (Nút Chỉ đường)</label>
                <input 
                  type="url" 
                  name="googleMapsUrl"
                  value={formData.googleMapsUrl}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all text-sm font-mono"
                  placeholder="https://maps.app.goo.gl/..."
                />
                <p className="text-[11.5px] text-[#888888] mt-2">Dùng để mở ứng dụng Bản đồ khi khách hàng nhấn vào nút &quot;Chỉ đường&quot;.</p>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-[#E8E2D2]" />

        {/* Opening Hours (7 Days) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <div>
              <h2 className="font-heading font-bold text-lg text-[#111111] flex items-center gap-2">
                <svg className="w-5 h-5 text-[#D45A2A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Giờ mở cửa trong tuần
              </h2>
              <p className="text-[#555555] text-[13.5px] mt-2 leading-relaxed">
                Thiết lập giờ mở – đóng cho từng ngày từ Thứ 2 đến Chủ nhật. Hệ thống sẽ tự động gom nhóm các ngày có cùng khung giờ để hiển thị gọn đẹp trên Trang chủ.
              </p>
            </div>

            {/* Quick Copy Presets */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyScheduleRange(0, 1, 6)}
                className="px-3 py-1.5 rounded-lg bg-[#FFF9EE] hover:bg-[#FBEAD8] border border-[#D45A2A]/25 text-[#D45A2A] text-[12px] font-bold transition-colors cursor-pointer"
              >
                Áp dụng Thứ 2 cho cả tuần
              </button>
              <button
                type="button"
                onClick={() => copyScheduleRange(0, 1, 4)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F8F5E4] border border-[#E8E2D2] text-[#555555] text-[12px] font-bold transition-colors cursor-pointer"
              >
                Sao chép Thứ 2 cho T2 – T6
              </button>
              <button
                type="button"
                onClick={() => copyScheduleRange(5, 6, 6)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F8F5E4] border border-[#E8E2D2] text-[#555555] text-[12px] font-bold transition-colors cursor-pointer"
              >
                Sao chép Thứ 7 cho CN
              </button>
            </div>

            {/* Live Preview Box */}
            <div className="bg-[#FFF9EE] border border-[#E8E2D2] rounded-2xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#D45A2A] mb-2.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D45A2A]" />
                Xem trước hiển thị trên Web
              </p>
              <div className="space-y-1.5 text-[13px]">
                {previewGroups.map((g, i) => (
                  <div key={i} className="flex items-center justify-between gap-3">
                    <span className="text-[#555555] font-medium">{g.dayRange}</span>
                    <span className={`font-bold tabular-nums ${g.isClosed ? 'text-red-500 italic' : 'text-[#111111]'}`}>
                      {g.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E2D2] shadow-sm p-5 md:p-7">
            <div className="divide-y divide-[#E8E2D2]/80">
              {schedule.map((item, idx) => {
                const isWeekend = idx >= 5
                return (
                  <div
                    key={item.day}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center justify-between sm:justify-start gap-4 min-w-[180px]">
                      <span
                        className={`font-bold text-[14px] w-[90px] flex items-center gap-2 ${
                          isWeekend ? 'text-[#D45A2A]' : 'text-[#111111]'
                        }`}
                      >
                        {item.day}
                      </span>

                      {/* Toggle Switch */}
                      <button
                        type="button"
                        onClick={() => updateDaySchedule(idx, 'isClosed', !item.isClosed)}
                        className="inline-flex items-center gap-2 cursor-pointer select-none group"
                      >
                        <span
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            !item.isClosed ? 'bg-[#D45A2A]' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform shadow-sm ${
                              !item.isClosed ? 'translate-x-4.5' : 'translate-x-1'
                            }`}
                          />
                        </span>
                        <span
                          className={`text-[12px] font-bold ${
                            !item.isClosed ? 'text-emerald-700' : 'text-gray-400'
                          }`}
                        >
                          {!item.isClosed ? 'Mở cửa' : 'Nghỉ'}
                        </span>
                      </button>
                    </div>

                    {!item.isClosed ? (
                      <div className="flex items-center gap-2.5">
                        <input
                          type="time"
                          value={item.open}
                          onChange={(e) => updateDaySchedule(idx, 'open', e.target.value)}
                          className="px-3.5 py-2 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] text-[14px] font-mono font-semibold outline-none transition-all"
                        />
                        <span className="text-[#888888] font-bold">–</span>
                        <input
                          type="time"
                          value={item.close}
                          onChange={(e) => updateDaySchedule(idx, 'close', e.target.value)}
                          className="px-3.5 py-2 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] text-[14px] font-mono font-semibold outline-none transition-all"
                        />
                      </div>
                    ) : (
                      <div className="py-1.5 px-3.5 rounded-xl bg-gray-50 border border-dashed border-gray-200 text-[13px] font-medium text-[#888888] italic text-center sm:text-right">
                        Đóng cửa nghỉ cả ngày
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <hr className="border-[#E8E2D2]" />

        {/* Social Media */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <h2 className="font-heading font-bold text-lg text-[#111111] flex items-center gap-2">
              <svg className="w-5 h-5 text-[#D45A2A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Mạng xã hội
            </h2>
            <p className="text-[#555555] text-[13.5px] mt-2 leading-relaxed">
              Các liên kết đến trang mạng xã hội chính thức của sân (Facebook, Instagram, TikTok).
            </p>
          </div>
          
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E2D2] shadow-sm p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5 flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  Facebook Page URL
                </label>
                <input 
                  type="url" 
                  name="facebook"
                  value={formData.facebook}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all text-sm font-mono"
                  placeholder="https://facebook.com/halopadel"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5 flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-[#E4405F]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  Instagram Profile URL
                </label>
                <input 
                  type="url" 
                  name="instagram"
                  value={formData.instagram}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all text-sm font-mono"
                  placeholder="https://instagram.com/halopadel"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[13px] font-bold text-[#111111] mb-1.5 flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-[#111111]" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
                  TikTok Profile URL
                </label>
                <input 
                  type="url" 
                  name="tiktok"
                  value={formData.tiktok}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#FAFAFA] border border-[#E8E2D2] focus:bg-white focus:border-[#D45A2A] rounded-xl text-[#111111] outline-none transition-all text-sm font-mono"
                  placeholder="https://tiktok.com/@halopadel"
                />
              </div>
            </div>
          </div>
        </div>

      </form>
    </div>
  )
}
