'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { toast } from 'react-hot-toast'
import { uploadImage, isImageFile, formatBytes } from '@/lib/uploadImage'

function UploadProgress({ status, progress }) {
  const isOptimizing = status === 'optimizing'
  return (
    <div className="flex flex-col items-center gap-2 w-2/3 max-w-[260px]">
      <span className="text-[#D45A2A] font-bold text-sm">
        {isOptimizing ? 'Đang tối ưu ảnh...' : `Đang tải lên ${progress}%`}
      </span>
      <div className="w-full h-1.5 bg-[#E8E2D2] rounded-full overflow-hidden">
        <div
          className={`h-full bg-[#D45A2A] rounded-full transition-[width] duration-200 ${isOptimizing ? 'w-1/3 animate-pulse' : ''}`}
          style={isOptimizing ? undefined : { width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

export default function ImageUpload({ value, onChange, folder = 'halopadel', label = 'Upload hình ảnh', className = '' }) {
  const [status, setStatus] = useState(null) // null | 'optimizing' | 'uploading'
  const [progress, setProgress] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)
  const isBusy = status !== null

  const openPicker = () => {
    if (!isBusy) fileInputRef.current?.click()
  }

  const handleFile = async (file) => {
    if (!file || isBusy) return
    if (!isImageFile(file)) {
      toast.error('Vui lòng chọn file hình ảnh')
      return
    }

    setProgress(0)
    setStatus('optimizing')
    const result = await uploadImage(file, folder, { onStage: setStatus, onProgress: setProgress })
    setStatus(null)
    if (fileInputRef.current) fileInputRef.current.value = ''

    if (result.success) {
      onChange(result.url)
      const saved = result.originalBytes && result.bytes && result.bytes < result.originalBytes * 0.9
      toast.success(
        saved
          ? `Tải ảnh thành công (đã tối ưu ${formatBytes(result.originalBytes)} → ${formatBytes(result.bytes)})`
          : 'Tải ảnh thành công'
      )
    } else {
      toast.error(result.error || 'Lỗi tải ảnh')
    }
  }

  const dragProps = {
    onDragOver: (e) => {
      e.preventDefault()
      if (!isBusy) setIsDragging(true)
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false)
    },
    onDrop: (e) => {
      e.preventDefault()
      setIsDragging(false)
      handleFile(e.dataTransfer.files?.[0])
    },
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <label className="block text-[13px] font-bold text-[#111111]">{label}</label>

      <div className="flex flex-col gap-4">
        {value ? (
          <div
            {...dragProps}
            className={`relative aspect-video rounded-xl overflow-hidden border bg-gray-50 group transition-colors ${isDragging ? 'border-[#D45A2A] ring-2 ring-[#D45A2A]/30' : 'border-[#E8E2D2]'}`}
          >
            <Image src={value} alt="Preview" fill className="object-contain" unoptimized />
            {!isBusy && (
              <div className={`absolute inset-0 bg-black/40 transition-opacity flex items-center justify-center gap-2 ${isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                {isDragging ? (
                  <span className="px-4 py-2 bg-white text-[#D45A2A] rounded-lg font-bold text-sm">Thả để thay ảnh</span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={openPicker}
                      className="px-4 py-2 bg-white text-[#111111] rounded-lg font-bold text-sm hover:bg-[#F8F5E4] transition-colors"
                    >
                      Đổi ảnh khác
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange('')}
                      className="px-4 py-2 bg-white text-[#C0392B] rounded-lg font-bold text-sm hover:bg-red-50 transition-colors"
                    >
                      Xoá ảnh
                    </button>
                  </>
                )}
              </div>
            )}
            {isBusy && (
              <div className="absolute inset-0 bg-white/85 flex items-center justify-center z-10">
                <UploadProgress status={status} progress={progress} />
              </div>
            )}
          </div>
        ) : (
          <div
            {...dragProps}
            role="button"
            tabIndex={0}
            onClick={openPicker}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openPicker()
              }
            }}
            className={`w-full aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#D45A2A]/40 ${
              isBusy ? 'cursor-wait border-[#E8E2D2] bg-[#F8F5E4]/30' : 'cursor-pointer'
            } ${
              isDragging
                ? 'border-[#D45A2A] bg-[#FFF9EE]'
                : 'border-[#E8E2D2] hover:border-[#D45A2A] hover:bg-[#FFF9EE] bg-[#F8F5E4]/30'
            }`}
          >
            {isBusy ? (
              <UploadProgress status={status} progress={progress} />
            ) : (
              <>
                <svg className="w-8 h-8 text-[#888888]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-[#555555] font-medium text-sm">
                  {isDragging ? 'Thả ảnh vào đây' : 'Kéo thả hoặc nhấn để chọn ảnh'}
                </span>
                <span className="text-[#888888] text-[11px]">JPG, PNG, WEBP, HEIC, GIF · Tự động tối ưu dung lượng</span>
              </>
            )}
          </div>
        )}

        {/* Fallback to direct URL input just in case */}
        <div className="flex gap-2 items-center text-[12px] text-[#888888]">
          <span>Hoặc dán link:</span>
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 px-3 py-1.5 bg-white border border-[#E8E2D2] focus:border-[#D45A2A] rounded outline-none transition-all"
            placeholder="/images/... hoặc https://..."
          />
        </div>
      </div>

      <input
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        ref={fileInputRef}
        onChange={(e) => handleFile(e.target.files?.[0])}
        disabled={isBusy}
      />
    </div>
  )
}
