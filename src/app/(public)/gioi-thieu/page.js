import { findPublicVenue } from '@/lib/venue'
import AboutClient from '@/components/public/AboutClient'

import { getSeoMetadata, SchemaMarkup } from '@/lib/seo'

export const revalidate = 60

export async function generateMetadata() {
  return await getSeoMetadata('about', 'Giới thiệu HaloPadel')
}

async function getAboutData() {
  const venue = await findPublicVenue({ activeOnly: true })
  return { venue }
}

export default async function AboutPage() {
  const { venue } = await getAboutData()

  return (
    <>
      <SchemaMarkup pageKey="about" />
      <AboutClient venue={venue} />
    </>
  )
}
