import { revalidatePath } from 'next/cache'

export function safeRevalidatePath(...paths) {
  for (const p of paths) {
    try {
      revalidatePath(p)
    } catch (err) {
      // Non-critical error when called outside Next.js request context or during static generation
      if (process.env.NODE_ENV === 'development') {
        console.warn(`[safeRevalidatePath] Notice for ${p}:`, err.message)
      }
    }
  }
}
