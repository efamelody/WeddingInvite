'use client'

import Hall from '@/components/Hall'
import MobileDock from '@/components/MobileDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import { useWeddingRsvp } from '@/lib/use-wedding-rsvp'

export default function HallPage() {
  const { avatar, setAvatar, guest, guests, identity, saveCharacter } = useWeddingRsvp()
  return <div className="min-h-screen">
    <SiteHeader/>
    <main className="wrap subpage">
      <p className="back-link"><a href="/">← Back to invitation</a></p>
      <div className="sections">
        <Hall avatar={avatar} setAvatar={setAvatar} guest={guest} guests={guests} ownId={identity?.id} savedName={identity?.name} onSaveAvatar={saveCharacter} onRSVP={()=>window.location.assign('/#rsvp')}/>
      </div>
      <SiteFooter/>
    </main>
    <MobileDock/>
  </div>
}
