'use client'

import { useSyncExternalStore } from 'react'

let currentMinuteTick = Math.floor(Date.now() / 60000)
const listeners = new Set()
let timerId = null

function subscribe(callback) {
  listeners.add(callback)
  if (listeners.size === 1 && typeof window !== 'undefined') {
    timerId = window.setInterval(() => {
      const nextTick = Math.floor(Date.now() / 60000)
      if (nextTick !== currentMinuteTick) {
        currentMinuteTick = nextTick
        listeners.forEach((fn) => fn())
      }
    }, 15000)
  }
  return () => {
    listeners.delete(callback)
    if (listeners.size === 0 && timerId !== null) {
      window.clearInterval(timerId)
      timerId = null
    }
  }
}

function getSnapshot() {
  return Math.floor(Date.now() / 60000)
}

function getServerSnapshot() {
  return null
}

/**
 * Trả về thời điểm hiện tại trên Client (null khi SSR để tránh lỗi hydration mismatch), tự cập nhật mỗi phút.
 */
export function useClientNow() {
  const minuteTick = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  if (minuteTick === null) return null
  return new Date(minuteTick * 60000)
}
