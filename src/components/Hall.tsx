import { memo, useEffect, useRef, useState } from 'react'

const commonChoices = {
  body: ['Porcelain','Warm beige','Golden','Bronze','Deep'],
  face: ['Smile','Bright eyes','Blush'],
  accessory: ['None','Glasses','Sunglasses','Bunga telang pin'],
}
const wardrobes = {
  women: {
    outfit: ['Kebaya','Floral Baju Kurung','Cheongsam','Sari','Dress','Jubah','Kebaya Nyonya'],
    hair: ['Bob','Bun','Wavy hair','Bawal hijab','Draped shawl hijab','Long khimar'],
  },
  men: {
    outfit: ['Baju Melayu','Kurta','Suit','Baju Batik'],
    hair: ['Short hair','Side part','Serban','Mohawk','Songkok','Tanjak'],
  },
}
type Wardrobe = keyof typeof wardrobes
const outfitColors = [
  ['Sage','#69846b'],['Dusty rose','#ad627b'],['Lilac','#8873a5'],
  ['Peach','#c47963'],['Teal','#347d79'],['Midnight','#46576b'],
] as const
type OutfitColor = 'original' | typeof outfitColors[number][0]
export type Avatar = Record<keyof typeof commonChoices|'outfit'|'hair',number> & {wardrobe:Wardrobe; outfitColor:OutfitColor}
export const defaultAvatar:Avatar = {wardrobe:'men',body:2,outfit:0,face:0,hair:0,accessory:0,outfitColor:'original'}
export type HallGuest = {name:string;wish:string;avatar:Avatar}
type AvatarProps = {avatar:Avatar;setAvatar:(avatar:Avatar)=>void}

const longSleeves='M6 17h12v2h3v6h-3v4H6v-4H3v-6h3z'
const flared='M6 17h12v2h3v4h-4v2h2v4H5v-4h2v-2H3v-4h3z'
const florals='M8 20h1v-1h1v1h1v1h-1v1H9v-1H8zm5 4h1v-1h1v1h1v1h-1v1h-1v-1h-1zm-4 3h1v1H9zm6-8h1v1h-1z'
const garments:Record<Wardrobe,[string,string,string,string][]> = {
  women:[
    ['#ad627b',flared,'#f5ca9e','M8 17h2v2h1v2h2v-2h1v-2h2v2h-1v3h-2v6h-2v-6H9v-3H8z'],
    ['#8873a5',longSleeves,'#ffd4df',florals],
    ['#a64351','M7 17h10v2h3v3h-4v3h1v4H7v-7H4v-3h3z','#ffcf84','M11 17h5v1h-3v2h3v1h-4v-3h-1zm4 8h1v4h-1z'],
    ['#8163a0',flared,'#f5c774','M15 17h3v2h-2v2h-2v2h-2v2h-2v4H7v-5h2v-2h2v-2h2v-2h2zM13 27h5v1h-5z'],
    ['#d18770','M7 17h10v2h2v4h-3v2h3v2h2v2H3v-2h2v-2h3v-2H5v-4h2z','#ffe0b9','M8 22h8v1H8zm-3 5h14v1H5z'],
    ['#516f69','M6 17h12v2h3v6h-3v2h2v2H4v-2h2v-2H3v-6h3z','#c4ddd1','M11 18h2v8h-2zm-6 9h14v1H5z'],
    ['#347d79',flared,'#ffd7a0',`${florals} M11 18h2v10h-2zM5 27h3v1H5zm11 0h3v1h-3z`],
  ],
  men:[
    ['#69846b',longSleeves,'#efd099','M6 23h12v3H6zm5-6h2v4h-2z'],
    ['#a87853',longSleeves,'#f2d9ac','M11 17h2v8h-2zm-4 9h10v1H7z'],
    ['#46576b',longSleeves,'#fff0db','M8 17h8v2h-2v2h-1v2h-2v-2h-1v-2H8z'],
    ['#884c65','M6 17h12v2h3v4h-3v5h-5v-3h-2v3H6v-5H3v-4h3z','#f5cf89',`${florals} M4 20h2v1H4zm14 1h2v1h-2z`],
  ],
}
const headwear:Record<Wardrobe,[string,string][]> = {
  women:[
    ['#423238','M7 3h10v2h3v11h-3V8H8v8H4V6h3z'],
    ['#423238','M9 1h6v3h3v5h-3V7H9v2H5V5h4z'],
    ['#5c3c35','M7 3h10v2h3v15h-4v-3h2V8h-6V6H9v3H6v8h2v3H4V6h3z'],
    ['#d9a6b0','M7 3h10v2h3v13h-3V8H7v8h10v3H7v-2H4V6h3z'],
    ['#9d86ba','M8 3h9v2h3v16h-4v-5h2V8H9v3H7v6h6v3H5V6h3z'],
    ['#789e91','M7 3h10v2h3v11h2v6h-4v2H6v-2H2v-6h2V6h3zm0 5v8h2v2h6v-2h2V8z'],
  ],
  men:[
    ['#423238','M7 3h10v2h2v4h-3V7h-5v2H5V5h2z'],
    ['#634137','M7 3h10v2h2v5h-2V7h-5v1H9v2H5V5h2z'],
    ['#e8d6b2','M7 2h10v2h3v5H4V5h3z'],
    ['#bd526f','M9 1h3v1h3v2h2v3H7V5h2z'],
    ['#39353b','M6 3h12v2h2v3H4V5h2z'],
    ['#987143','M5 5h4V3h4V1h4v3h2v4H5z'],
  ],
}
const garmentFor = (a:Avatar) => garments[a.wardrobe]?.[a.outfit] ?? garments[a.wardrobe]?.[0] ?? garments.women[0]
const headwearFor = (a:Avatar) => headwear[a.wardrobe]?.[a.hair] ?? headwear[a.wardrobe]?.[0] ?? headwear.women[0]
const skinFor = (a:Avatar) => ['#facfb9','#e5ac88','#c98b60','#a96847','#754736'][a.body] ?? '#facfb9'
const fabricColor = (a:Avatar) => outfitColors.find(([name])=>name===a.outfitColor)?.[1] ?? garmentFor(a)[0]

function Sprite({a, ceremonial, portrait}:{a:Avatar;ceremonial?:'bride'|'groom';portrait?:boolean}) {
  const skin=skinFor(a)
  const [,cut,accent,detail]=garmentFor(a)
  const [headColor,headShape]=headwearFor(a)
  return <svg viewBox="0 0 24 32" width={portrait?24:undefined} height={portrait?32:undefined} aria-hidden="true" shapeRendering="crispEdges">
    <path fill="#8c625047" d="M3 29h18v2H3z"/><path fill="#403538" d="M6 26h5v4H5v-2h1zm7 0h5v2h1v2h-6z"/>
    <path fill={skin} d="M7 5h10v2h2v9h-3v3H8v-3H5V7h2zM2 20h4v5H2zm16 0h4v5h-4z"/>
    <path fill={ceremonial?'#743751':fabricColor(a)} d={cut}/>
    <path fill={accent} d={detail}/>
    {ceremonial&&<path fill="#f1c579" d="M6 23h12v5H6zm2-4h1v1H8zm7 0h1v1h-1z"/>}
    {ceremonial&&<path fill="#9c5267" d="M7 25h1v-1h1v1h1v1H9v1H8v-1H7zm4 0h1v-1h1v1h1v1h-1v1h-1v-1h-1zm4 0h1v-1h1v1h1v1h-1v1h-1v-1h-1z"/>}
    <path fill="#413338" d={a.face===1?'M8 10h2v3H8zm6 0h2v3h-2zm-3 5h2v1h-2z':'M8 10h1v2H8zm7 0h1v2h-1zm-5 4h4v1h-4z'}/>
    {a.face===2&&<path fill="#d87f81" d="M6 13h3v1H6zm9 0h3v1h-3z"/>}
    <path fill={headColor} d={headShape}/>
    {ceremonial==='bride'&&<><path fill="#f1ca77" d="M5 5h3V3h3V1h2v2h3v2h3v3H5z"/><path fill="#fff1c4" d="M11 3h2v2h-2zm-4 2h2v2H7zm8 0h2v2h-2z"/><path fill="#58815f" d="M16 19h2v7h-2z"/><path fill="#f1a5ad" d="M14 18h2v-2h3v2h2v4h-7z"/><path fill="#fff0cf" d="M16 17h2v2h-2zm3 2h2v2h-2z"/></>}
    {a.wardrobe==='men'&&a.hair===2&&<path fill="#ad916f" d="M6 6h4V5h5V4h3v1h-3v1h-5v1H6z"/>}
    {a.wardrobe==='men'&&a.hair===5&&<path fill="#f0cc8a" d="M7 6h4V5h4V4h2v2h-4v1H7z"/>}
    {a.accessory===1&&<path fill="#413338" d="M6 10h12v1H6zm0 1h1v3H6zm5 0h1v3h-1zm2 0h1v3h-1zm4 0h1v3h-1zM7 13h4v1H7zm7 0h3v1h-3z"/>}
    {a.accessory===2&&<path fill="#413338" d="M6 10h12v1h-1v3h-4v-3h-2v3H7v-3H6z"/>}
    {a.accessory===3&&<path fill="#6268ae" d="M16 6h2v1h1v2h-1v1h-2V9h-1V7h1z"/>}
  </svg>
}

export function AvatarCreator({avatar,setAvatar}:AvatarProps) {
  const choices={...wardrobes[avatar.wardrobe],...commonChoices}
  return <details className="mt-4 border border-[#dccaaf] bg-[#f7ecdf] p-3">
    <summary className="cursor-pointer py-3 font-bold">Customize your avatar</summary>
    <fieldset className="mb-3">
      <legend className="mb-1 font-bold">Wardrobe</legend>
      <div className="flex flex-wrap gap-2">{(['women','men'] as const).map(wardrobe=><button key={wardrobe} type="button" className="hall-button px-4 capitalize aria-pressed:bg-[#603a46]! aria-pressed:text-[#fffaf0]!" aria-pressed={avatar.wardrobe===wardrobe} onClick={()=>{if(avatar.wardrobe!==wardrobe)setAvatar({...avatar,wardrobe,outfit:0,hair:0})}}>{wardrobe}</button>)}</div>
    </fieldset>
    <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
      <div className="mx-auto w-24 self-center border border-[#dccaaf] bg-[#f3dfe1] p-2"><Sprite a={avatar}/></div>
      <div className="grid gap-2">{(Object.keys(choices) as (keyof typeof choices)[]).map(key=><div key={key}>
        <div className="grid grid-cols-[44px_1fr_44px] items-center text-center">
        {[-1,1].map((d,i)=><button key={d} type="button" className={`hall-button row-start-1 ${i?'col-start-3':'col-start-1'}`} aria-label={`${i?'Next':'Previous'} ${key}`} onClick={()=>setAvatar({...avatar,[key]:(avatar[key]+d+choices[key].length)%choices[key].length})}>{i?'›':'‹'}</button>)}
        <span className="col-start-2 row-start-1 px-1" aria-live="polite"><strong className="capitalize">{key==='hair'?'Hair / headwear':key}</strong><br/>{choices[key][avatar[key]]}</span>
        </div>
        {key==='outfit'&&<fieldset className="mt-2 border border-[#dccaaf] bg-[#fffaf0] px-2 pb-2">
          <legend className="px-1 font-bold">Outfit color</legend>
          <div className="flex flex-wrap gap-1">
            {([['original',fabricColor({...avatar,outfitColor:'original'})],...outfitColors] as const).map(([name,color])=><button key={name} type="button" className="grid size-11 place-items-center border border-[#bc9c8e] bg-[#f7ecdf] aria-pressed:border-2 aria-pressed:border-[#603a46]" aria-pressed={avatar.outfitColor===name} aria-label={name==='original'?'Original color':name} title={name==='original'?'Original color':name} onClick={()=>setAvatar({...avatar,outfitColor:name})}>
              <span aria-hidden="true" className="size-6 border border-[#665247]" style={{background:name==='original'?`linear-gradient(135deg, ${color} 50%, #f7ecdf 50%)`:color}}/>
            </button>)}
          </div>
          <p className="mt-1" aria-live="polite">{avatar.outfitColor==='original'?'Original color':avatar.outfitColor}</p>
        </fieldset>}
      </div>)}</div>
    </div>
  </details>
}

function SaveCharacter({defaultName,onSave}:{defaultName:string;onSave?:(name:string)=>Promise<string>}) {
  const [name,setName]=useState(defaultName)
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  const [error,setError]=useState('')
  useEffect(()=>setName(defaultName),[defaultName])
  if(!onSave)return null
  return <form className="mt-4 border border-[#dccaaf] bg-[#f7ecdf] p-3" onSubmit={e=>{
    e.preventDefault()
    const trimmed=name.trim()
    if(!trimmed){setError('Add your name so we know whose character this is.');return}
    setBusy(true);setError('');setNotice('')
    void onSave(trimmed)
      .then(message=>setNotice(message))
      .catch((err:unknown)=>setError(err instanceof Error?err.message:'Couldn’t save your character. Please try again.'))
      .finally(()=>setBusy(false))
  }}>
    <h3 className="font-bold">Save your character</h3>
    <p>Your design is saved with your RSVP and appears in the hall when you’re attending.</p>
    <label>Your name<input value={name} maxLength={80} onChange={e=>setName(e.target.value)} placeholder="Name on your RSVP"/></label>
    <button className="primary" disabled={busy}>{busy?'Saving…':'Save my character'}</button>
    {error&&<p role="alert" className="mt-2 font-bold">{error}</p>}
    <p role="status" className="mt-2">{notice}</p>
  </form>
}

const samples:HallGuest[] = [
  {name:'Aina',wish:'Selamat pengantin baru! Wishing you both endless happiness.',avatar:{...defaultAvatar,wardrobe:'women',body:1,outfit:1,face:2,hair:3,accessory:3}},
  {name:'Faris',wish:'Semoga bahagia hingga ke syurga!',avatar:{...defaultAvatar,body:3,outfit:3,face:1,hair:4,accessory:1}},
  {name:'Mei',wish:'Here’s to a lifetime of laughter and good food together.',avatar:{...defaultAvatar,wardrobe:'women',body:0,outfit:2,hair:1}},
]
type Point = [number,number]
const dirs:Point[]=[[0,-1],[-1,0],[0,1],[1,0]]
const columns=25, rows=16
const spawns:Point[]=[[9,5],[15,7],[11,10]]
const tables:Point[]=[5,8,11].flatMap(y=>[3,21].map(x=>[x,y] as Point))
const occupiedSeats=[0,2,4,5,7,9]
const same=(a:Point,b:Point)=>a[0]===b[0]&&a[1]===b[1]
const blocked=([x,y]:Point)=>x<0||x>=columns||y>=rows||y<1||(y<3&&x!==10&&x!==14)||tables.some(([tx,ty])=>Math.abs(x-tx)<=1&&y===ty)
function route(start:Point,end:Point) {
  const queue:{at:Point;steps:Point[]}[]=[{at:start,steps:[]}]
  const visited=new Set([start.join()])
  for(const {at,steps} of queue){
    if(same(at,end))return steps
    for(const [dx,dy] of dirs){
      const p:Point=[at[0]+dx,at[1]+dy]
      if(!blocked(p)&&!visited.has(p.join())){visited.add(p.join());queue.push({at:p,steps:[...steps,p]})}
    }
  }
  return []
}
const Floor=memo(function Floor() {
  return <svg viewBox="0 0 1000 640" className="block w-full" aria-hidden="true" shapeRendering="crispEdges">
    <defs>
      <pattern id="tile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#e8dbc5"/><path d="M0 0h40v40H0z" fill="none" stroke="#d8c4ae"/><path d="M20 16h4v8h-8v-4h4z" fill="#e0cdb7"/></pattern>
      <pattern id="aisle" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#d9a8ae"/><path d="M10 4h4v4h4v4h4v4h-4v4h-4v4h-4v-4H6v-4H2v-4h4V8h4z" fill="#ecc8c5"/><path d="M10 10h4v6h-4z" fill="#b87787"/></pattern>
    </defs>
    <rect width="1000" height="640" fill="url(#tile)"/>
    <path fill="#985f48" d="M0 0h1000v15H0zm0 15h12v625H0zm988 0h12v625h-12z"/>
    <path fill="#9b576c" d="M428 116h144v524H428z"/><path fill="url(#aisle)" d="M436 116h128v524H436z"/>
    <path fill="#a77555" d="M338 25h324v99H338z"/><path fill="#efdbc0" d="M347 28h306v81H347z"/><path fill="#d1a77d" d="M397 109h206v8H397zm8 8h190v6H405z"/>
    <path fill="#754638" d="M305 33h390v-7h-24v-7h-34v-7h-45V6H408v6h-45v7h-34v7h-24zm42 0h12v73h-12zm294 0h12v73h-12z"/>
    <path fill="#d3a372" d="M333 24h334v4H333zm36-10h262v3H369z"/>
    {[462,538].map(x=><g key={x} transform={`translate(${x} 0)`}><path fill="#a17048" d="M-29 48h8v-9h9v-5h24v5h9v9h8v39h-8v16h-7V89h-28v14h-7V87h-8z"/><path fill="#a05c72" d="M-21 51h6v-7h30v7h6v21h-42z"/><path fill="#f2cd86" d="M-31 69h10v7h42v-7h10v7h-6v10h-50V76h-6z"/></g>)}
    {[367,633].map(x=><g key={x} transform={`translate(${x} 0)`}><path fill="#668260" d="M-6 52h12v35h-12zm-13 12h38v10h-38z"/><path fill="#dc9aa7" d="M-17 48h10v10h-10zm12-7H5v10H-5zm12 9h10v10H7z"/><path fill="#a5704d" d="M-13 80h26v13h-26z"/></g>)}
    {[110,890].map((x,i)=><g key={x} transform={`translate(${x} 0)`}><path fill="#96624c" d="M-73 42h146v49H-73z"/><path fill={i?'#b98eaa':'#9bab80'} d="M-73 42h146v37H-73z"/><text x="0" y="69" fill="#32251e" textAnchor="middle" fontWeight="bold" fontFamily="monospace" fontSize="17">{i?'PHOTO BOOTH':'JAMUAN'}</text></g>)}
    {tables.map(([x,y],i)=><g key={i} transform={`translate(${x*40+20} ${y*40+20})`}>
      {occupiedSeats.map(seat=>{
        const sx=(seat%5-2)*17,sy=seat<5?-30:26,color=['#90556a','#668578','#78668d','#ad735e','#475e67'][(seat+i)%5]
        return <g key={seat} transform={`translate(${sx} ${sy})`}><path fill="#95694d" d="M-7-8H7V9H-7z"/><path fill={color} d="M-5 0H5V7H-5z"/><path fill={['#e7b28c','#b97957','#80503c'][(i+seat)%3]} d="M-4-6H4V1H-4z"/><path fill="#453239" d="M-4-7H4V-4H-4z"/></g>
      })}
      <path fill="#a2785b" d="M-49-12h98v29h-98z"/><path fill={i%2?'#a5b592':'#d7a4ad'} d="M-49-15h98v26h-98z"/>
      {[-34,-17,0,17,34].map(dx=><g key={dx}><path fill="#fff2dc" d={`M${dx-4} -11h8v6h-8zm0 13h8v6h-8z`}/></g>)}
      <path fill="#846c48" d="M-4-5h8v9h-8z"/><path fill="#f8cf85" d="M-5-7h10v4h-10z"/>
      {x===3&&y===11&&<g><path fill="#fff1db" d="M-26-7h17v12h-17zm35 0h17v12H9z"/><path fill="#ae684c" d="M-24-5h6v6h-6zm36 0h6v7h-6z"/><path fill="#638258" d="M-17-4h5v7h-5zm36 0h5v6h-5z"/></g>}
    </g>)}
  </svg>
})

const reactions=[['♡','Heart'],['✦','Clap'],['❋','Confetti'],['◇','Makan']] as const
type Reaction=typeof reactions[number][1]
const makanSeat:Point=[4,12]
const confettiColors=['#a24364','#527952','#aa681b','#685295','#317b79']
const confettiPieces=Array.from({length:52},(_,i)=>({
  left:`${(i*37)%100}%`,top:`${(i*43)%96}%`,backgroundColor:confettiColors[i%confettiColors.length],
  animationDelay:`${(i%7)*45}ms`,rotate:`${i*47}deg`,
}))

type PhotoPartner='bride'|'groom'
const photoSpots:Record<PhotoPartner,Point>={bride:[14,1],groom:[10,1]}
const groomAvatar={...defaultAvatar,hair:5}
const brideAvatar:Avatar={...defaultAvatar,wardrobe:'women',hair:3}
const photoFrames=[
  {name:'Classic cream',paper:'#fff9ed',ink:'#663b46',trim:'#a77555'},
  {name:'Dusty rose',paper:'#f4dce1',ink:'#663344',trim:'#aa687e'},
  {name:'Sage batik',paper:'#e2ecd9',ink:'#344d3b',trim:'#668260'},
  {name:'Lavender songket',paper:'#ebe1f4',ink:'#4d3c66',trim:'#8a6fa7'},
]
const photoStickers=[
  {name:'None',color:'transparent',path:''},
  {name:'Hearts',color:'#aa4769',path:'M-13-9h9v4h8v-4h9V3h-4v4H5v4H1v4h-2v-4h-4V7h-4V3h-4z'},
  {name:'Flowers',color:'#a25077',path:'M-4-13h8v8h9v9H4v9h-8V4h-9v-9h9z'},
  {name:'Sparkles',color:'#956222',path:'M-3-14h6v8h5v3h6v6H8v3H3v8h-6V6h-5V3h-6v-6h6v-3h5z'},
]

function Portrait({partner,avatar,onClose}:{partner:PhotoPartner;avatar:Avatar;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const artwork=useRef<SVGSVGElement>(null)
  const [error,setError]=useState('')
  const [saving,setSaving]=useState(false)
  const [frameIndex,setFrameIndex]=useState(0)
  const [stickerIndex,setStickerIndex]=useState(0)
  const [caption,setCaption]=useState('At the pelamin')
  const frame=photoFrames[frameIndex]
  const sticker=photoStickers[stickerIndex]
  const bride=partner==='bride'
  const groomX=bride?99:200, brideX=bride?200:301, guestX=bride?301:99
  useEffect(()=>{
    const node=dialog.current
    node?.showModal()
    return ()=>node?.close()
  },[])
  function download() {
    if(!artwork.current)return
    setSaving(true);setError('')
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(artwork.current)],{type:'image/svg+xml;charset=utf-8'}))
    const img=new Image()
    img.onload=()=>{
      try {
        const canvas=document.createElement('canvas')
        canvas.width=800;canvas.height=960
        const ctx=canvas.getContext('2d')
        if(!ctx)throw new Error()
        ctx.drawImage(img,0,0,800,960)
        const link=document.createElement('a')
        link.href=canvas.toDataURL('image/png');link.download=`pelamin-polaroid-${partner}-side.png`;link.click()
      } catch {setError('The photo couldn’t be downloaded. Please try again.')}
      finally {URL.revokeObjectURL(url);setSaving(false)}
    }
    img.onerror=()=>{URL.revokeObjectURL(url);setSaving(false);setError('The photo couldn’t be prepared. Please try again.')}
    img.src=url
  }
  return <dialog ref={dialog} aria-labelledby="portrait-title" onCancel={e=>{e.preventDefault();onClose()}} className="m-auto w-[min(700px,calc(100%_-_32px))] max-h-[90dvh] overflow-auto border-2 border-[#a98069] bg-[#fffaf0] p-4 text-[#47352f] backdrop:bg-[#382921b0]">
    <h2 id="portrait-title">Design your Polaroid</h2>
    <div className="grid items-start gap-4 sm:grid-cols-2">
    <svg ref={artwork} xmlns="http://www.w3.org/2000/svg" width="400" height="480" viewBox="0 0 400 480" className="mx-auto block h-auto max-h-[54dvh] w-full border border-[#dccaaf]" role="img" aria-label={`Polaroid with the bride, groom, and your avatar standing beside the ${partner}`}>
      <rect width="400" height="480" fill={frame.paper}/>
      {frameIndex!==0&&<path d="M12 12h376v456H12z" fill="none" stroke={frame.trim} strokeWidth="2" strokeDasharray={frameIndex===1?'2 5':frameIndex===2?'7 4':'12 4 2 4'}/>}
      <g shapeRendering="crispEdges">
        <rect x="20" y="20" width="360" height="368" fill="#edd6c5"/>
        <path fill="#e1b7be" d="M20 283h360v105H20z"/>
        <path fill="#80503f" d="M35 111h330V99h-20V87h-22V75h-30V63H107v12H77v12H55v12H35zm17 0h13v215H52zm283 0h13v215h-13z"/>
        <path fill="#cba371" d="M63 92h274v6H63zm30-14h214v5H93z"/>
        <path fill="#f5e3ca" d="M65 116h270v158H65z"/>
        {[groomX,brideX].map(x=><g key={x} transform={`translate(${x} 0)`}><path fill="#a17048" d="M-28 183h8v-10h40v10h8v89h-9v15h-7v-15h-24v15h-7v-15h-9z"/><path fill="#a05c72" d="M-21 185h42v56h-42z"/><path fill="#f2cd86" d="M-29 235h58v12h-58z"/></g>)}
        {[78,322].map(x=><g key={x} transform={`translate(${x} 0)`}><path fill="#668260" d="M-4 238h8v40h-8zm-15 1h38v10h-38z"/><path fill="#ba7487" d="M-21 225h12v12h-12zm15-12H6v13H-6zm15 10h12v13H9z"/><path fill="#a5704d" d="M-12 265h24v17h-24z"/></g>)}
        <g transform={`translate(${groomX-40} 161) scale(3.33)`}><Sprite a={groomAvatar} ceremonial="groom" portrait/></g>
        <g transform={`translate(${brideX-40} 161) scale(3.33)`}><Sprite a={brideAvatar} ceremonial="bride" portrait/></g>
        <g transform={`translate(${guestX-39} 164) scale(3.25)`}><Sprite a={avatar} portrait/></g>
        <path fill="#ac7382" d="M20 338h360v6H20zm0 25h360v6H20z"/>
        <path fill="#fff0d3" d="M190 351h7v-7h6v7h7v6h-7v7h-6v-7h-7z"/>
      </g>
      {sticker.path&&<g fill={sticker.color} stroke={frame.paper} strokeWidth="2"><path d={sticker.path} transform="translate(38 386) rotate(-12)"/><path d={sticker.path} transform="translate(361 34) rotate(12)"/></g>}
      <text x="200" y="428" textAnchor="middle" fill={frame.ink} fontFamily="monospace" fontSize="23" fontWeight="bold">AISYAH &amp; HAKIM</text>
      <svg x="24" y="435" width="352" height="30" overflow="hidden"><text x="176" y="19" textAnchor="middle" fill={frame.ink} fontFamily="sans-serif" fontSize={caption.length>26?14:16} textLength={caption.length>34?346:undefined} lengthAdjust="spacingAndGlyphs">{caption}</text></svg>
    </svg>
    <div>
      <p>Both newlyweds are in the picture. You’re standing beside the {partner}.</p>
      <label>Frame style<select value={frameIndex} onChange={e=>setFrameIndex(Number(e.target.value))}>{photoFrames.map(({name},i)=><option key={name} value={i}>{name}</option>)}</select></label>
      <label>Corner stickers<select value={stickerIndex} onChange={e=>setStickerIndex(Number(e.target.value))}>{photoStickers.map(({name},i)=><option key={name} value={i}>{name}</option>)}</select></label>
      <label>Caption<input autoFocus value={caption} onChange={e=>setCaption(e.target.value)} maxLength={42} placeholder="Add a caption or leave it blank"/></label>
      <button className="hall-button mt-3 px-3" onClick={()=>{setFrameIndex(0);setStickerIndex(0);setCaption('At the pelamin')}}>Reset design</button>
    </div>
    </div>
    {error&&<p role="alert" className="mt-2">{error}</p>}
    <div className="mt-3 flex flex-wrap gap-2"><button className="hall-button px-3" disabled={saving} onClick={download}>{saving?'Preparing…':'Download PNG'}</button><button className="hall-button px-3" onClick={onClose}>Back to hall</button></div>
  </dialog>
}

type HallProps = AvatarProps & {
  guest?: HallGuest
  guests?: (HallGuest & {id?: string | number})[]
  ownId?: string | number
  onRSVP: () => void
  onSaveAvatar?: (name: string) => Promise<string>
  savedName?: string
}

export default function Hall({avatar,setAvatar,guest,guests=[],ownId,onRSVP,onSaveAvatar,savedName=''}:HallProps) {
  const [player,setPlayer]=useState<Point>([12,14])
  const [npcs,setNpcs]=useState(spawns)
  const [selected,setSelected]=useState<number|null>(null)
  const [effect,setEffect]=useState<{kind:Reaction;id:number}>()
  const [reactionNotice,setReactionNotice]=useState('')
  const [sound,setSound]=useState(true)
  const [posing,setPosing]=useState<PhotoPartner>()
  const [flash,setFlash]=useState(false)
  const [portrait,setPortrait]=useState<{partner:PhotoPartner;avatar:Avatar}>()
  const [fullscreen,setFullscreen]=useState(false)
  const [screenNotice,setScreenNotice]=useState('')
  const [paused,setPaused]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const path=useRef<Point[]>([])
  const npcPaths=useRef<Point[][]>([[],[],[]])
  const timer=useRef<number>(0)
  const reactionID=useRef(0)
  const mealTrip=useRef(false)
  const photoTrip=useRef<{partner:PhotoPartner;avatar:Avatar}|undefined>(undefined)
  const cameraTimer=useRef(0)
  const poseButtons=useRef<Partial<Record<PhotoPartner,HTMLButtonElement|null>>>({})
  const audio=useRef<AudioContext|null>(null)
  const input=useRef<HTMLDivElement>(null)
  const hall=useRef<HTMLElement>(null)
  const screenButton=useRef<HTMLButtonElement>(null)
  function capture(pose:{partner:PhotoPartner;avatar:Avatar}) {
    photoTrip.current=undefined
    setFlash(true)
    setReactionNotice('Photo taken!')
    cameraTimer.current=window.setTimeout(()=>{setFlash(false);setPosing(undefined);setPortrait(pose)},320)
  }
  useEffect(()=>{
    function syncFullscreen() {
      const active=document.fullscreenElement===hall.current
      setFullscreen(active)
      if(!active)screenButton.current?.focus()
    }
    document.addEventListener('fullscreenchange',syncFullscreen)
    return ()=>document.removeEventListener('fullscreenchange',syncFullscreen)
  },[])
  async function toggleFullscreen() {
    setScreenNotice('')
    try {
      if(fullscreen)await document.exitFullscreen()
      else if(hall.current?.requestFullscreen)await hall.current.requestFullscreen()
      else setScreenNotice('Fullscreen isn’t available in this browser. Try opening the invitation in a separate tab.')
    } catch {
      setScreenNotice('Fullscreen couldn’t open here. Try opening the invitation in a separate tab.')
    }
  }
  useEffect(()=>{
    const id=window.setInterval(()=>{
      const next=path.current.shift()
      if(next){
        setPlayer(next)
        const pose=photoTrip.current
        if(pose&&same(next,photoSpots[pose.partner]))capture(pose)
        if(mealTrip.current&&same(next,makanSeat)){
          mealTrip.current=false
          setEffect({kind:'Makan',id:++reactionID.current})
          setReactionNotice('You reached the table. Selamat makan!')
          timer.current=window.setTimeout(()=>setEffect(undefined),2400)
        }
      }
    },135)
    return ()=>{clearInterval(id);clearTimeout(timer.current);clearTimeout(cameraTimer.current);void audio.current?.close().catch(()=>{});audio.current=null}
  },[])
  useEffect(()=>{
    if(paused)return
    let tick=0
    let positions=spawns
    const targets:Point[]=[[9,9],[15,9],[11,4],[13,13],[16,5],[8,11]]
    const id=window.setInterval(()=>{
      positions=positions.map((p,i)=>{
        const steps=npcPaths.current[i]
        if(steps.length)return steps.shift()!
        if((tick+i*3)%10===0)npcPaths.current[i]=route(p,targets[(Math.floor(tick/10)+i*2)%targets.length])
        return p
      })
      tick++;setNpcs(positions)
    },225)
    return ()=>{clearInterval(id);npcPaths.current=[[],[],[]]}
  },[paused])
  function step([dx,dy]:Point) {
    if(flash)return
    cancelPhotoTrip()
    cancelMealTrip()
    path.current=[]
    const p:Point=[player[0]+dx,player[1]+dy]
    if(!blocked(p))setPlayer(p)
  }
  function cancelMealTrip() {
    if(mealTrip.current){mealTrip.current=false;setReactionNotice('Walk to the table canceled.')}
  }
  function cancelPhotoTrip() {
    if(!photoTrip.current)return
    photoTrip.current=undefined;path.current=[];setPosing(undefined);setReactionNotice('Photo walk canceled.')
  }
  function poseWith(partner:PhotoPartner) {
    if(flash)return
    cancelMealTrip()
    path.current=route(player,photoSpots[partner])
    const pose={partner,avatar}
    if(same(player,photoSpots[partner])){setPosing(partner);capture(pose);return}
    if(!path.current.length){setReactionNotice('Could not reach the pelamin.');return}
    photoTrip.current=pose;setPosing(partner);setReactionNotice(`Walking to the ${partner}…`)
  }
  async function playClap() {
    try {
      const ctx=audio.current??(audio.current=new AudioContext())
      await ctx.resume()
      const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.16),ctx.sampleRate)
      const data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++){
        const t=i/ctx.sampleRate
        const envelope=[0,.013,.028].reduce((sum,start)=>sum+(t>=start?Math.exp(-(t-start)*72):0),0)
        data[i]=(Math.random()*2-1)*envelope*.13
      }
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
      filter.type='bandpass';filter.frequency.value=1500;filter.Q.value=.65
      source.buffer=buffer;source.connect(filter);filter.connect(ctx.destination);source.start()
    } catch { /* The visual clap still works when audio is unavailable. */ }
  }
  function react(kind:Reaction) {
    if(flash)return
    cancelPhotoTrip()
    clearTimeout(timer.current)
    if(mealTrip.current)path.current=[]
    mealTrip.current=false
    if(kind==='Makan'&&!same(player,makanSeat)){
      path.current=route(player,makanSeat)
      mealTrip.current=path.current.length>0
      setEffect(undefined)
      setReactionNotice(mealTrip.current?'Walking to the banquet table…':'Could not reach the table.')
      return
    }
    if(kind==='Clap'&&sound)void playClap()
    setEffect({kind,id:++reactionID.current})
    setReactionNotice(kind==='Makan'?'You’re at the table. Selamat makan!':`${kind} reaction sent.`)
    timer.current=window.setTimeout(()=>setEffect(undefined),kind==='Heart'||kind==='Clap'?1250:2400)
  }
  const at=([x,y]:Point)=>({left:`${(x+.5)/columns*100}%`,top:`${(y+.5)/rows*100}%`})
  const otherGuests=guests.filter(entry=>entry.id===undefined||entry.id!==ownId)
  const displayGuests=otherGuests.length?otherGuests.slice(0,3):samples
  const message=selected===3?{name:guest?.name??'You',wish:guest?.wish??'Submit an RSVP to give your avatar a wedding wish.'}:selected===4?{name:'Aisyah & Hakim',wish:'Selamat datang! Thank you for celebrating with us.'}:selected===null?null:displayGuests[selected]??null
  return <section ref={hall} className="card panel relative left-1/2 mx-0! w-[min(1080px,calc(100vw_-_32px))] -translate-x-1/2 fullscreen:left-0 fullscreen:translate-x-0 fullscreen:overflow-auto">
    <div className="flex flex-wrap items-start justify-between gap-2"><div><div className="mb-2 font-bold uppercase tracking-widest text-[#754e59]">✿ Majlis Maya</div><h2>Virtual Wedding Hall</h2></div><span className="border border-[#d4b7a7] bg-[#f1dfd7] px-2 py-1 font-bold">{otherGuests.length?'Live hall':'Sample guests'}</span></div>
    <p id="hall-guide">Tap the floor or use the arrow keys or WASD when the hall is focused. Choose a wandering guest or the couple to read their message.</p>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-bold">
      <span className="border border-[#d4b7a7] bg-[#f1dfd7] px-2 py-1">{tables.length} side tables · Open walking floor</span>
      <button ref={screenButton} className="hall-button px-3" onClick={toggleFullscreen}>{fullscreen?'Exit fullscreen':'⛶ Fullscreen'}</button>
    </div>
    {screenNotice&&<p role="status" className="mt-2">{screenNotice}</p>}
    <div id="hall-map" ref={input} tabIndex={0} role="group" aria-label="Walkable wedding hall" aria-describedby="hall-guide" className={`hall-map relative mt-4 cursor-crosshair border-2 border-[#a98069] ${paused?'hall-paused':''}`} onKeyDown={e=>{
      if(e.target!==e.currentTarget)return
      const i=['arrowup w','arrowleft a','arrowdown s','arrowright d'].findIndex(keys=>keys.split(' ').includes(e.key.toLowerCase()))
      if(i>=0){e.preventDefault();step(dirs[i])}
    }} onClick={e=>{
      if(flash)return
      cancelPhotoTrip()
      cancelMealTrip()
      const r=e.currentTarget.getBoundingClientRect()
      path.current=route(player,[Math.floor((e.clientX-r.left)/r.width*columns),Math.floor((e.clientY-r.top)/r.height*rows)])
      input.current?.focus({preventScroll:true})
    }}>
      <Floor/>
      {flash&&<div aria-hidden="true" className="hall-photo-flash pointer-events-none absolute inset-0 z-10"/>}
      {effect?.kind==='Confetti'&&<div key={effect.id} aria-hidden="true" className="hall-confetti">{confettiPieces.map((style,i)=><span key={i} style={style}/>)}</div>}
      <button className="hall-couple top-[11%]! w-[15.2%]! [&_svg]:max-w-[42px]!" aria-label="Read the couple's welcome at the pelamin" onClick={e=>{e.stopPropagation();setSelected(4)}}><Sprite a={groomAvatar} ceremonial="groom"/><Sprite a={brideAvatar} ceremonial="bride"/></button>
      {npcs.slice(0,displayGuests.length).map((p,i)=>{
        const label=displayGuests[i].name
        return <button key={`guest-${i}`} className="hall-token [&_svg]:max-w-[clamp(12px,3.5vw,24px)]!" style={at(p)} aria-label={`Read ${label}’s wish`} onClick={e=>{e.stopPropagation();setSelected(i)}}>
          <Sprite a={displayGuests[i].avatar}/>
          <span aria-hidden="true" className="hall-name-label">{label}</span>
        </button>
      })}
      <button className="hall-token hall-you [&_svg]:max-w-[clamp(12px,3.5vw,24px)]!" style={at(player)} aria-label="Read your wish" onClick={e=>{e.stopPropagation();setSelected(3)}}>
        <Sprite a={avatar}/>
        <span aria-hidden="true" className="hall-name-label">YOU</span>
        {effect&&effect.kind!=='Confetti'&&<span key={effect.id} aria-hidden="true" className={`hall-reaction ${effect.kind==='Heart'?'hall-heart':''}`}>{effect.kind==='Heart'?'♥':effect.kind==='Clap'?'👏':'🍽️'}</span>}
      </button>
    </div>
    {message&&<div className="mt-3 flex items-start justify-between gap-2 border-2 border-[#bc8e92] bg-[#f5e0e2] p-3" role="status"><div className="min-w-0 break-words"><strong>{message.name}</strong><p>{message.wish||'No wish was left.'}</p></div><button className="hall-button w-11 shrink-0" aria-label="Dismiss wish" onClick={()=>{setSelected(null);input.current?.focus()}}>×</button></div>}
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-1" aria-label="Movement controls">{dirs.map((d,i)=><button key={i} className="hall-button w-11" aria-label={`Move ${['up','left','down','right'][i]}`} onClick={()=>step(d)}>{['↑','←','↓','→'][i]}</button>)}</div>
      <button className="hall-button px-3" aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?'Resume guests':'Pause guests'}</button>
    </div>
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Reactions">{reactions.map(([icon,label])=><button key={label} className="hall-button px-3" onClick={()=>react(label)}>{icon} {label}</button>)}<button className="hall-button px-3" aria-pressed={sound} onClick={()=>setSound(s=>!s)}>Clap sound: {sound?'On':'Off'}</button></div>
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Pelamin photos">
      {(['bride','groom'] as const).map(partner=><button key={partner} ref={node=>{poseButtons.current[partner]=node}} className="hall-button px-3" aria-disabled={flash||posing===partner} onClick={()=>{if(posing!==partner)poseWith(partner)}}>▣ Photo with the {partner}</button>)}
    </div>
    <p className="mt-1 min-h-6" role="status">{reactionNotice}</p>
    {portrait&&<Portrait {...portrait} onClose={()=>{setPortrait(undefined);requestAnimationFrame(()=>poseButtons.current[portrait.partner]?.focus())}}/>}
    <AvatarCreator avatar={avatar} setAvatar={setAvatar}/>
    <SaveCharacter defaultName={guest?.name??savedName} onSave={onSaveAvatar}/>
    <p className="mt-3">{guests.length?'Guests who RSVP appear here. Save your character, then send your RSVP to join them.':'Sample guests are shown until the first RSVP arrives. Save your character, then send your RSVP to join the hall.'}</p>
    {!guest&&<button className="primary" onClick={onRSVP}>Add your RSVP & wish</button>}
  </section>
}
