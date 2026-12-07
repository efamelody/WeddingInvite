import MobileDock from '@/components/MobileDock'
import PolaroidWall from '@/components/PolaroidWall'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'

export default function PhotosPage() {
  return <div className="min-h-screen">
    <SiteHeader/>
    <main className="wrap subpage">
      <p className="back-link"><a href="/">← Back to invitation</a></p>
      <div className="sections">
        <PolaroidWall/>
      </div>
      <SiteFooter/>
    </main>
    <MobileDock/>
  </div>
}
