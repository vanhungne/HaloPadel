import Header from '@/components/public/Header'
import Footer from '@/components/public/Footer'
import FloatingCTA from '@/components/public/FloatingCTA'
import { LanguageProvider } from '@/components/providers/LanguageProvider'
import { findPublicVenue } from '@/lib/venue'

export default async function PublicLayout({ children }) {
  const venue = await findPublicVenue({ activeOnly: true })

  return (
    <LanguageProvider>
      <Header venue={venue} />
      <main className="flex-1" style={{ paddingTop: '72px' }}>
        <div className="md:pb-0 pb-[72px]">
          {children}
        </div>
      </main>
      <Footer venue={venue} />
      <FloatingCTA venue={venue} />
    </LanguageProvider>
  )
}

