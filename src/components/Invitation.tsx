'use client'

import { useEffect, useState } from 'react'
import { AvatarCreator } from './Hall'
import MobileDock from './MobileDock'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import { wedding } from '@/lib/wedding-details'
import { useWeddingRsvp } from '@/lib/use-wedding-rsvp'

function Scene() {
  return <svg viewBox="0 0 480 198" className="scene" role="img" aria-label="Pixel-art couple in green and rose songket beneath a wooden wedding pavilion" shapeRendering="crispEdges">
    <path fill="#f2dfdb" d="M0 0h480v198H0z"/><path fill="#f8e9de" d="M0 90h480v108H0z"/>
    <path fill="#fff4e8" d="M30 44h17V33h28v8h20v12H30zm348 17h20V49h32v8h22v12h-74zM104 72h20v6h-20z"/>
    <path fill="#d7ddbf" d="M0 134h45v-12h38v12h39v-10h55v15h120v-12h45v6h37v-17h51v14h50v68H0z"/>
    <path fill="#b6c397" d="M0 160h57v-8h44v13h47v-10h186v8h48v-13h55v10h43v38H0z"/>
    <path fill="#ead3aa" d="M202 153h76v13h20v13h26v19H154v-19h27v-13h21z"/>
    <path fill="#8c5b50" d="M147 76h186v9H147zm17 7h10v78h-10zm142 0h10v78h-10z"/><path fill="#b7776a" d="M133 77h214v-7h-17v-8h-16v-8h-17v-8h-17v-8h-17v-8h-16V20h-14v10h-16v8h-17v8h-17v8h-17v8h-16v8h-17z"/><path fill="#d39b88" d="M154 69h172v5H154zm27-15h118v4H181zm28-15h62v4h-62z"/>
    <path fill="#eed9ad" d="M176 87h128v5H176zm3 5h9v35h-9zm113 0h9v35h-9z"/>
    <path fill="#423b36" d="M203 91h24v6h5v17h-31V98h2zm48 5h22v6h7v29h-33v-26h4z"/>
    <path fill="#c48969" d="M206 103h21v17h-21zm47 4h20v15h-20z"/>
    <path fill="#49664f" d="M201 121h30v5h6v22h-7v18h-10v-16h-7v16h-11v-19h-8v-21h7z"/>
    <path fill="#ad6676" d="M252 120h23v5h7v17h-5v14h5v10h-37v-11h5v-13h-6v-17h8z"/><path fill="#d58b9a" d="M247 101h5v19h-5zm27 2h5v31h-5zm-22 19h5v16h-5z"/>
    <path fill="#e5bd79" d="M201 139h30v9h-30zm49 8h27v5h-27zm-2 11h31v4h-31z"/><path fill="#785b41" d="M204 142h4v3h-4zm8 0h4v3h-4zm8 0h4v3h-4zm8 0h3v3h-3z"/>
    <path fill="#423b36" d="M210 108h2v3h-2zm11 0h2v3h-2zm36 4h2v3h-2zm10 0h2v3h-2z"/>
    {[[24,160],[62,173],[102,151],[119,180],[359,169],[387,150],[432,178],[454,151],[146,114],[329,116]].map(([x,y], i)=><g key={x} transform={`translate(${x} ${y})`}><path fill="#79926d" d="M0 1h3v11H0zm-5 4h5v4h-5zm8 2h5v4H3z"/><path fill={i%2?'#d898a1':'#fff0cd'} d="M-4-4h4v-4h4v4h4v4H4v4H0V0h-4z"/><path fill="#bd855f" d="M0-4h4v4H0z"/></g>)}
    <path fill="#dca1aa" d="M94 62h4v4h-4zm38 42h4v4h-4zm215-71h4v4h-4zm33 61h4v4h-4zm-64-68h4v4h-4z"/>
  </svg>
}

const navItems = [
  { id: 'invite', label: 'Invite', icon: '✉', href: '#invite' },
  { id: 'schedule', label: 'Schedule', icon: '◷', href: '#schedule' },
  { id: 'venue', label: 'Venue', icon: '⌖', href: '#venue' },
  { id: 'rsvp', label: 'RSVP', icon: '♡', href: '#rsvp' },
  { id: 'hall', label: 'Hall', icon: '✿', href: '/hall' },
  { id: 'photos', label: 'Photos', icon: '▣', href: '/photos' },
  { id: 'gifts', label: 'Gifts', icon: '◇', href: '/gifts' },
] as const

const anchorSections = ['invite', 'schedule', 'venue', 'rsvp'] as const

const dateLabel = wedding.event.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})

export default function App() {
  const [opened, setOpened] = useState(false)
  const [active, setActive] = useState<string>('invite')
  const { avatar, setAvatar, guest, identity, notice, rsvpError, saving, wishes, submitRSVP } = useWeddingRsvp()
  useEffect(()=>{
    const targets = anchorSections.map(id=>document.getElementById(id)).filter((node):node is HTMLElement=>Boolean(node))
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting)setActive(entry.target.id)})
    },{rootMargin:'-40% 0px -52% 0px'})
    targets.forEach(target=>observer.observe(target))
    return ()=>observer.disconnect()
  },[])
  function jumpTo(id:string) {
    document.getElementById(id)?.scrollIntoView({block:'start'})
  }
  function save(name:string, url:string) {const a=document.createElement('a'); a.href=url;a.download=name;a.click()}
  function downloadCalendar() {
    const day=`${wedding.event.getFullYear()}${String(wedding.event.getMonth()+1).padStart(2,'0')}${String(wedding.event.getDate()).padStart(2,'0')}`
    save('wedding-invitation.ics','data:text/calendar;charset=utf-8,'+encodeURIComponent([
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding Invitation//EN','BEGIN:VEVENT',
      `UID:wedding-${day}@wedding.invalid`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'')}`,
      `DTSTART:${day}T030000Z`,`DTEND:${day}T070000Z`,
      `SUMMARY:${wedding.bride} & ${wedding.groom} wedding`,
      `LOCATION:${wedding.venue.name}, ${wedding.venue.address}`,
      'END:VEVENT','END:VCALENDAR','',
    ].join('\r\n')))
  }
  return <div className="min-h-screen">
    <SiteHeader/>
    <main id="main" className="wrap">
      <div id="invite" className="hero">
        <div className="kicker"><span>✧</span> WALIMATUL URUS <span>✧</span></div>
        <h1>{wedding.bride} <i>&</i> {wedding.groom}</h1>
        <p className="intro">Dengan penuh kesyukuran, kami menjemput anda<br className="hidden sm:block"/> ke majlis perkahwinan kami.</p>
        <div className="date"><span>✦</span> {dateLabel} · {wedding.timeLabel} <span>✦</span></div>
      </div>
      <nav className="nav" aria-label="Invitation sections">{navItems.map(({id,icon,label,href})=><a key={id} href={href} aria-current={active===id?'location':undefined}><span aria-hidden="true">{icon}</span>{label}</a>)}</nav>
      <div className="sections">
        <section className="card" aria-labelledby="welcome-title">
          <Scene/>
          <div className="welcome">
            <div className="ornament" aria-hidden="true">✦ <span>❋</span> ✦</div>
            <h2 id="welcome-title">{opened?'Selamat Datang!':'You’re Invited!'}</h2>
            <p>{opened?'Thank you for being part of our special day. We can’t wait to celebrate with you!':'Join us for a day of love, laughter, and a little bit of magic.'}</p>
            <button className="primary" onClick={()=>opened?jumpTo('schedule'):setOpened(true)}>{opened?'View the Schedule →':'✉  Open Invitation'}</button>
            {opened&&<div className="petals" aria-hidden="true">✿　✦　✿</div>}
          </div>
        </section>

        <section id="schedule" className="card panel" aria-labelledby="schedule-title">
          <div className="section-kicker">◷ Atur Cara</div>
          <h2 id="schedule-title">Majlis Schedule</h2>
          <p>{dateLabel} · {wedding.timeLabel} · {wedding.timezoneLabel}</p>
          <ol className="items">{wedding.schedule.map(({time,name})=><li key={time}><strong>{time}</strong> · {name}</li>)}</ol>
          <button className="primary" onClick={downloadCalendar}>Add to calendar</button>
        </section>

        <section id="venue" className="card panel" aria-labelledby="venue-title">
          <div className="section-kicker">⌖ Lokasi</div>
          <h2 id="venue-title">Venue & Map</h2>
          <p><strong>{wedding.venue.name}</strong><br/>{wedding.venue.address}<br/>{dateLabel} · {wedding.timeLabel}</p>
          <p className="note">{wedding.venue.note}</p>
          <div className="map-embed">
            <iframe src={wedding.venue.mapEmbedUrl} title={`Google Map to ${wedding.venue.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>
          </div>
          <div className="actions"><a href={wedding.venue.googleMapsUrl} target="_blank" rel="noreferrer">Open in Google Maps</a><a href={wedding.venue.wazeUrl} target="_blank" rel="noreferrer">Open in Waze</a></div>
        </section>

        <section id="rsvp" className="card panel" aria-labelledby="rsvp-title">
          <div className="section-kicker">♡ Ucapan</div>
          <h2 id="rsvp-title">RSVP & Wishes</h2>
          <p>Your RSVP, wish, and character are saved and appear in the hall when you’re attending.</p>
          <AvatarCreator avatar={avatar} setAvatar={setAvatar}/>
          <form key={identity?.id??'new'} onSubmit={submitRSVP}>
            <input name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
            <label>Your name<input name="name" required maxLength={80} defaultValue={identity?.name??guest?.name??''}/></label>
            <label>Attendance<select name="status" defaultValue={identity?.status==='unable'?'Unable to attend':'Attending'}><option>Attending</option><option>Unable to attend</option></select></label>
            <div className="fields">
              <label>Guests<input name="pax" type="number" min={1} max={10} defaultValue={identity?.pax??1} required/></label>
              <label>Session<select name="slot" defaultValue={identity?.session??'11:00 AM'}><option>11:00 AM</option><option>1:00 PM</option></select></label>
            </div>
            <label>Wedding wish<textarea name="wish" maxLength={350} defaultValue={identity?.wish??''}/></label>
            <button className="primary" disabled={saving}>{saving?'Saving…':'Send RSVP'}</button>
          </form>
          {rsvpError&&<p role="alert" className="mt-2 font-bold">{rsvpError}</p>}
          <ul className="items">{wishes.map(entry=><li key={entry.id}><strong>{entry.name}</strong><br/>{entry.wish}</li>)}</ul>
          <p role="status">{notice}</p>
        </section>
      </div>
      <SiteFooter/>
    </main>
    <MobileDock/>
  </div>
}
