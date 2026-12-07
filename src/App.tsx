import { useRef, useState } from 'react'
import Hall, { AvatarCreator, defaultAvatar, type HallGuest } from './Hall'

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

const tabs = [['✉','Invite'],['◷','Schedule'],['⌖','Venue'],['♡','RSVP'],['✿','Hall'],['▣','Photos'],['◇','Gifts']]
const event = new Date(new Date().getFullYear()+1, 5, 20, 11)
const dateLabel = event.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const gifts = ['Air fryer','Cotton bedsheets','Coffee machine']
export default function App() {
  const [tab, setTab] = useState('Invite')
  const [opened, setOpened] = useState(false)
  const [avatar, setAvatar] = useState(defaultAvatar)
  const [guest, setGuest] = useState<HallGuest>()
  const [wishes, setWishes] = useState<{name:string;wish:string}[]>([])
  const [notice, setNotice] = useState('')
  const [claims, setClaims] = useState<Record<string,string>>({})
  const [photos, setPhotos] = useState<string[]>([])
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  function go(next:string) {stream.current?.getTracks().forEach(t=>t.stop()); stream.current=null;setNotice('');setTab(next)}
  function save(name:string, url:string) {const a=document.createElement('a'); a.href=url;a.download=name;a.click()}
  async function camera() {
    try { stream.current?.getTracks().forEach(t=>t.stop());const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});if(!video.current){media.getTracks().forEach(t=>t.stop());return}stream.current=media;video.current.srcObject=media;await video.current.play();setNotice('Camera ready.') }
    catch {setNotice('Camera unavailable. You can choose a photo instead.')}
  }
  function frame(source:CanvasImageSource, w:number,h:number,caption:string) {
    if(!w||!h)return
    const c=document.createElement('canvas');c.width=480;c.height=510;const ctx=c.getContext('2d');if(!ctx)return
    ctx.fillStyle='#f8e4e7';ctx.fillRect(0,0,480,510);const s=Math.min(w,h);ctx.drawImage(source,(w-s)/2,(h-s)/2,s,s,20,20,440,420)
    ctx.fillStyle='#633f48';ctx.font='20px monospace';ctx.textAlign='center';ctx.fillText(caption||'A & H • Wedding memories',240,472,430)
    setPhotos(p=>[c.toDataURL('image/jpeg',.88),...p])
  }
  return <div className="min-h-screen">
    <header className="top"><div className="top-inner"><a href="#main" onClick={()=>go('Invite')} className="brand"><span>✿</span> A & H <span>✿</span></a><span className="preview">INVITATION PREVIEW</span></div></header>
    <main id="main" className="wrap">
      <div className="kicker"><span>✧</span> WALIMATUL URUS <span>✧</span></div>
      <h1>Aisyah <i>&</i> Hakim</h1>
      <p className="intro">Dengan penuh kesyukuran, kami menjemput anda<br className="hidden sm:block"/> ke majlis perkahwinan kami.</p>
      <div className="date"><span>✦</span> {dateLabel} <span>✦</span></div>
      <nav className="nav" aria-label="Invitation sections">{tabs.map(([icon,label])=><button key={label} aria-current={tab===label?'page':undefined} onClick={()=>go(label)}><span aria-hidden="true">{icon}</span>{label}</button>)}</nav>
      {tab==='Invite'? <section className="card">
        <Scene/>
        <div className="welcome">
          <div className="ornament" aria-hidden="true">✦ <span>❋</span> ✦</div>
          <h2>{opened?'Selamat Datang!':'You’re Invited!'}</h2>
          <p>{opened?'Thank you for being part of our special day. We can’t wait to celebrate with you!':'Join us for a day of love, laughter, and a little bit of magic.'}</p>
          <button className="primary" onClick={()=>opened?go('Schedule'):setOpened(true)}>{opened?'View the Schedule →':'✉  Open Invitation'}</button>
          {opened&&<div className="petals" aria-hidden="true">✿　✦　✿</div>}
        </div>
      </section>:tab==='Hall'?<Hall avatar={avatar} setAvatar={setAvatar} guest={guest} onRSVP={()=>go('RSVP')}/>:<section className="card panel">
        <h2>{{Schedule:'Atur Cara Majlis',Venue:'Lokasi Majlis',RSVP:'RSVP & Ucapan',Photos:'Polaroid Wall',Gifts:'Salam Kaut & Gifts'}[tab]}</h2>
        {tab==='Schedule'&&<><p>Sample programme · Malaysia time</p><ol className="items">{[['11:00 AM','Jamuan Makan'],['12:30 PM','Ketibaan Pengantin'],['1:00 PM','Sesi Bergambar']].map(([t,n])=><li key={t}><strong>{t}</strong> · {n}</li>)}</ol><button className="primary" onClick={()=>{const day=`${event.getFullYear()}0620`;save('wedding-preview.ics','data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding Preview//EN','BEGIN:VEVENT',`UID:preview-${day}@wedding.invalid`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'')}`,`DTSTART:${day}T030000Z`,`DTEND:${day}T070000Z`,'SUMMARY:Sample wedding invitation (placeholder)','END:VEVENT','END:VCALENDAR',''].join('\r\n')))}}>Download sample calendar event</button></>}
        {tab==='Venue'&&<><p>Sample venue: Kuala Lumpur, Malaysia. The exact address and map pin will be added once confirmed.</p><div className="map"><span aria-hidden="true">⌖</span> Venue map pending</div><div className="actions"><a href="https://www.google.com/maps/search/?api=1&query=Kuala+Lumpur" target="_blank" rel="noreferrer">Preview Google Maps</a><a href="https://www.waze.com/ul?q=Kuala%20Lumpur" target="_blank" rel="noreferrer">Preview Waze</a></div></>}
        {tab==='RSVP'&&<><p>Try the form and leave a wish. Attending guests can see their avatar and wish in the Hall. Entries reset on refresh.</p><AvatarCreator avatar={avatar} setAvatar={setAvatar}/><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const name=String(f.get('name')).trim(),wish=String(f.get('wish')).trim();if(!name)return;if(wish)setWishes(p=>[{name,wish},...p]);setGuest(f.get('status')==='Attending'?{name,wish,avatar}:undefined);setNotice(`${name}: ${f.get('status')} · ${f.get('status')==='Attending'?`${f.get('pax')} guest(s), ${f.get('slot')}`:'no guests'}. Preview only.`);e.currentTarget.reset()}}>
          <label>Your name<input name="name" required maxLength={80}/></label><label>Attendance<select name="status"><option>Attending</option><option>Unable to attend</option></select></label><div className="fields"><label>Guests<input name="pax" type="number" min={1} max={10} defaultValue={1} required/></label><label>Session<select name="slot"><option>11:00 AM</option><option>1:00 PM</option></select></label></div><label>Wedding wish<textarea name="wish" maxLength={350}/></label><button className="primary">Preview RSVP</button></form><ul className="items">{wishes.map(({name,wish},i)=><li key={i}><strong>{name}</strong><br/>{wish}</li>)}</ul></>}
        {tab==='Photos'&&<><p>Make a Polaroid and download it. Photos are not uploaded. The shared Google Photos link is pending.</p><video ref={video} muted playsInline aria-label="Camera preview"/><label>Caption<input id="caption" maxLength={50} placeholder="A little wedding memory"/></label><div className="actions"><button onClick={camera}>Start camera</button><button onClick={()=>{const v=video.current;if(v?.videoWidth&&stream.current)frame(v,v.videoWidth,v.videoHeight,(document.getElementById('caption') as HTMLInputElement).value);else setNotice('Start the camera first, or choose a photo.')}}>Take photo</button></div><label>Choose a photo<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(!file)return;const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{frame(img,img.width,img.height,(document.getElementById('caption') as HTMLInputElement).value);URL.revokeObjectURL(url)};img.onerror=()=>{URL.revokeObjectURL(url);setNotice('This image could not be opened.')};img.src=url;e.target.value=''}}/></label><div className="photo-grid">{photos.map((src,i)=><figure key={i}><img src={src} alt="Framed wedding photo"/><button onClick={()=>save(`polaroid-${photos.length-i}.jpg`,src)}>Download</button></figure>)}</div></>}
        {tab==='Gifts'&&<><p>DuitNow QR and account details are pending. No payments can be made in the preview.</p><ul className="items">{gifts.map(g=><li key={g}><strong>{g}</strong>{claims[g]?<p>Reserved in preview by {claims[g]}</p>:<form onSubmit={e=>{e.preventDefault();const name=String(new FormData(e.currentTarget).get('guest')).trim();if(name)setClaims(p=>({...p,[g]:name}))}}><label>Your name for {g}<input required name="guest" maxLength={80}/></label><button className="primary">Reserve in preview</button></form>}</li>)}</ul></>}
        <p role="status">{notice}</p>
      </section>}
      <footer><span>✧</span> MADE WITH LOVE FOR OUR BIG DAY <span>✧</span><small>Sample names, date & venue • Preview only</small></footer>
    </main>
  </div>
}
