'use client'

import { useState } from 'react'
import MobileDock from '@/components/MobileDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import { wedding } from '@/lib/wedding-details'

export default function GiftsPage() {
  const [claims, setClaims] = useState<Record<string,string>>({})
  return <div className="min-h-screen">
    <SiteHeader/>
    <main className="wrap subpage">
      <p className="back-link"><a href="/">← Back to invitation</a></p>
      <div className="sections">
        <section className="card panel" aria-labelledby="gifts-title">
          <div className="section-kicker">◇ Salam Kaut</div>
          <h2 id="gifts-title">Gifts</h2>
          <p>DuitNow QR and account details are pending. No payments can be made in the preview.</p>
          <ul className="items">{wedding.gifts.map(g=><li key={g}><strong>{g}</strong>{claims[g]?<p>Reserved in preview by {claims[g]}</p>:<form onSubmit={e=>{e.preventDefault();const name=String(new FormData(e.currentTarget).get('guest')).trim();if(name)setClaims(p=>({...p,[g]:name}))}}><label>Your name for {g}<input required name="guest" maxLength={80}/></label><button className="primary">Reserve in preview</button></form>}</li>)}</ul>
        </section>
      </div>
      <SiteFooter/>
    </main>
    <MobileDock/>
  </div>
}
