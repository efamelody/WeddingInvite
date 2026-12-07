import { useEffect, useRef, useState } from 'react'

const choices = {
  body: ['Porcelain','Warm beige','Golden','Bronze','Deep'],
  outfit: ['Sage Baju Melayu','Rose Kebaya','Lilac Kurung','Midnight suit','Peach dress'],
  face: ['Smile','Bright eyes','Blush'],
  hair: ['Short hair','Bun','Wavy hair','Bawal','Shawl','Songkok'],
  accessory: ['None','Glasses','Sunglasses','Bunga telang pin'],
}
type Avatar = Record<keyof typeof choices,number>
export const defaultAvatar:Avatar = {body:2,outfit:0,face:0,hair:0,accessory:0}
export type HallGuest = {name:string;wish:string;avatar:Avatar}
type AvatarProps = {avatar:Avatar;setAvatar:(avatar:Avatar)=>void}

function Sprite({a}:{a:Avatar}) {
  const skin=['#facfb9','#e5ac88','#c98b60','#a96847','#754736'][a.body]
  const cloth=['#69846b','#b56e83','#8876a6','#46576b','#cc886b'][a.outfit]
  return <svg viewBox="0 0 24 32" aria-hidden="true" shapeRendering="crispEdges">
    <path fill="#8c625047" d="M3 29h18v2H3z"/><path fill="#403538" d="M6 26h5v4H5v-2h1zm7 0h5v2h1v2h-6z"/>
    <path fill={skin} d="M7 5h10v2h2v9h-3v3H8v-3H5V7h2zM2 20h4v5H2zm16 0h4v5h-4z"/>
    <path fill={cloth} d={a.outfit%2===1||a.outfit===4?'M6 17h12v2h3v5h-3v2h2v3H4v-3h2v-2H3v-5h3z':'M6 17h12v2h3v5h-3v4H6v-4H3v-5h3z'}/>
    <path fill="#efd099" d={a.outfit===3?'M11 17h2v8h-2z':'M6 23h12v3H6zm1-4h2v2H7zm8 0h2v2h-2z'}/>
    <path fill="#413338" d={a.face===1?'M8 10h2v3H8zm6 0h2v3h-2zm-3 5h2v1h-2z':'M8 10h1v2H8zm7 0h1v2h-1zm-5 4h4v1h-4z'}/>
    {a.face===2&&<path fill="#d87f81" d="M6 13h3v1H6zm9 0h3v1h-3z"/>}
    <path fill={a.hair===3?'#d9a6b0':a.hair===4?'#9d86ba':'#423238'} d={[
      'M7 3h10v2h2v4h-3V7h-5v2H5V5h2z','M9 1h6v3h3v5h-3V7H9v2H5V5h4z','M7 3h10v2h3v15h-4v-3h2V8h-6V6H9v3H6v8h2v3H4V6h3z','M7 3h10v2h3v13h-3V8H7v8h10v3H7v-2H4V6h3z','M8 3h9v2h3v16h-4v-5h2V8H9v3H7v6h6v3H5V6h3z','M6 3h12v2h2v3H4V5h2z',
    ][a.hair]}/>
    {a.accessory===1&&<path fill="#413338" d="M6 10h12v1H6zm0 1h1v3H6zm5 0h1v3h-1zm2 0h1v3h-1zm4 0h1v3h-1zM7 13h4v1H7zm7 0h3v1h-3z"/>}
    {a.accessory===2&&<path fill="#413338" d="M6 10h12v1h-1v3h-4v-3h-2v3H7v-3H6z"/>}
    {a.accessory===3&&<path fill="#6268ae" d="M16 6h2v1h1v2h-1v1h-2V9h-1V7h1z"/>}
  </svg>
}

export function AvatarCreator({avatar,setAvatar}:AvatarProps) {
  return <details className="mt-4 border border-[#dccaaf] bg-[#f7ecdf] p-3">
    <summary className="cursor-pointer py-3 font-bold">Customize your avatar</summary>
    <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
      <div className="mx-auto w-24 self-center border border-[#dccaaf] bg-[#f3dfe1] p-2"><Sprite a={avatar}/></div>
      <div className="grid gap-2">{(Object.keys(choices) as (keyof Avatar)[]).map(key=><div key={key} className="grid grid-cols-[44px_1fr_44px] items-center text-center">
        {[-1,1].map((d,i)=><button key={d} type="button" className={`hall-button row-start-1 ${i?'col-start-3':'col-start-1'}`} aria-label={`${i?'Next':'Previous'} ${key}`} onClick={()=>setAvatar({...avatar,[key]:(avatar[key]+d+choices[key].length)%choices[key].length})}>{i?'›':'‹'}</button>)}
        <span className="col-start-2 row-start-1 px-1" aria-live="polite"><strong className="capitalize">{key}</strong><br/>{choices[key][avatar[key]]}</span>
      </div>)}</div>
    </div>
  </details>
}

const samples:HallGuest[] = [
  {name:'Aina',wish:'Selamat pengantin baru! Wishing you both endless happiness.',avatar:{body:1,outfit:2,face:2,hair:3,accessory:3}},
  {name:'Faris',wish:'Semoga bahagia hingga ke syurga!',avatar:{body:3,outfit:3,face:1,hair:5,accessory:1}},
  {name:'Mei',wish:'Here’s to a lifetime of laughter and good food together.',avatar:{body:0,outfit:1,face:0,hair:1,accessory:0}},
]
type Point = [number,number]
const dirs:Point[]=[[0,-1],[-1,0],[0,1],[1,0]]
const spawns:Point[]=[[3,5],[8,5],[8,7]]
const same=(a:Point,b:Point)=>a[0]===b[0]&&a[1]===b[1]
const blocked=([x,y]:Point)=>x<0||x>11||y<0||y>8||y<2||(y>=3&&y<=4&&(x<3||x>8))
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
function Floor() {
  return <svg viewBox="0 0 480 360" className="block w-full" aria-hidden="true" shapeRendering="crispEdges">
    <defs>
      <pattern id="tile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#e8dbc5"/><path d="M0 0h40v40H0z" fill="none" stroke="#d8c4ae"/><path d="M20 16h4v8h-8v-4h4z" fill="#e0cdb7"/></pattern>
      <pattern id="aisle" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#d9a8ae"/><path d="M10 4h4v4h4v4h4v4h-4v4h-4v4h-4v-4H6v-4H2v-4h4V8h4z" fill="#ecc8c5"/><path d="M10 10h4v6h-4z" fill="#b87787"/></pattern>
    </defs>
    <rect width="480" height="360" fill="url(#tile)"/><path fill="#c2927b" d="M0 0h480v12H0zM0 12h8v348H0zm472 0h8v348h-8z"/>
    <path fill="#a56c7a" d="M181 73h118v279H181z"/><path fill="url(#aisle)" d="M188 75h104v270H188z"/>
    <path fill="#ab806c" d="M115 18h250v63H115z"/><path fill="#eed2c6" d="M120 18h240v55H120z"/><path fill="#7e916c" d="M142 24h196v7H142zm0 7h7v39h-7zm189 0h7v39h-7z"/>
    {[57,419].map(x=><g key={x} transform={`translate(${x} 0)`}><path fill="#795e51" d="M-14 47h28v22h-28z"/><path fill="#779167" d="M-20 33h40v14h-40zm7-9h26v11h-26z"/><path fill="#d694a0" d="M-13 28h7v7h-7zm19 8h7v7H6z"/></g>)}
    <path fill="#ad7e68" d="M15 124h98v58H15zm352 0h98v58h-98z"/><path fill="#a9b692" d="M15 124h98v45H15z"/><path fill="#bd9ab4" d="M367 124h98v45h-98z"/>
    {[35,65,95].map(x=><g key={x}><path fill="#fbebd9" d={`M${x-10} 133h20v18h-20z`}/><path fill="#b98056" d={`M${x-6} 137h12v10h-12z`}/></g>)}
    <path fill="#66515c" d="M401 130h31v22h-31z"/><path fill="#eddee0" d="M410 134h13v13h-13z"/><path fill="#a784a0" d="M413 137h7v7h-7z"/>
    <g fill="#50382f" fontFamily="monospace" fontWeight="bold" textAnchor="middle" fontSize="13"><text x="64" y="200">BUFFET</text><text x="415" y="200">PHOTO BOOTH</text></g>
  </svg>
}

export default function Hall({avatar,setAvatar,guest,onRSVP}:AvatarProps & {guest?:HallGuest;onRSVP:()=>void}) {
  const [player,setPlayer]=useState<Point>([5,8])
  const [npcs,setNpcs]=useState(spawns)
  const [selected,setSelected]=useState<number|null>(null)
  const [emote,setEmote]=useState('')
  const [paused,setPaused]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const path=useRef<Point[]>([])
  const npcPaths=useRef<Point[][]>([[],[],[]])
  const timer=useRef<number>(0)
  const input=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const id=window.setInterval(()=>{
      const next=path.current.shift()
      if(next)setPlayer(next)
    },135)
    return ()=>{clearInterval(id);clearTimeout(timer.current)}
  },[])
  useEffect(()=>{
    if(paused)return
    let tick=0
    let positions=spawns
    const targets:Point[]=[[2,6],[9,6],[5,3],[6,7],[10,2],[3,7]]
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
    path.current=[]
    const p:Point=[player[0]+dx,player[1]+dy]
    if(!blocked(p))setPlayer(p)
  }
  const at=([x,y]:Point)=>({left:`${(x+.5)/12*100}%`,top:`${(y+.5)/9*100}%`})
  const message=selected===3?{name:guest?.name??'You',wish:guest?.wish??'Try an RSVP to give your avatar a wedding wish.'}:selected===4?{name:'Aisyah & Hakim',wish:'Selamat datang! Thank you for celebrating with us.'}:selected===null?null:samples[selected]
  return <section className="card panel">
    <div className="flex flex-wrap items-start justify-between gap-2"><div><div className="mb-2 font-bold uppercase tracking-widest text-[#754e59]">✿ Majlis Maya</div><h2>Virtual Wedding Hall</h2></div><span className="border border-[#d4b7a7] bg-[#f1dfd7] px-2 py-1 font-bold">Local preview</span></div>
    <p id="hall-guide">Tap the floor to walk, or use the arrow keys or WASD when the hall is focused. Select an avatar to read their wish.</p>
    <div ref={input} tabIndex={0} role="group" aria-label="Walkable wedding hall" aria-describedby="hall-guide" className={`hall-map relative mt-4 cursor-crosshair border-2 border-[#a98069] ${paused?'hall-paused':''}`} onKeyDown={e=>{
      if(e.target!==e.currentTarget)return
      const i=['arrowup w','arrowleft a','arrowdown s','arrowright d'].findIndex(keys=>keys.split(' ').includes(e.key.toLowerCase()))
      if(i>=0){e.preventDefault();step(dirs[i])}
    }} onClick={e=>{
      const r=e.currentTarget.getBoundingClientRect()
      path.current=route(player,[Math.floor((e.clientX-r.left)/r.width*12),Math.floor((e.clientY-r.top)/r.height*9)])
      input.current?.focus({preventScroll:true})
    }}>
      <Floor/>
      <button className="hall-couple" aria-label="Read the couple's welcome" onClick={e=>{e.stopPropagation();setSelected(4)}}><Sprite a={{...defaultAvatar,hair:5}}/><Sprite a={{...defaultAvatar,outfit:1,hair:3,accessory:3}}/></button>
      {[...npcs,player].map((p,i)=><button key={i} className={`hall-token ${i===3?'hall-you':''}`} style={at(p)} aria-label={`Read ${i===3?'your':`${samples[i].name}’s`} wish`} onClick={e=>{e.stopPropagation();setSelected(i)}}><Sprite a={i===3?avatar:samples[i].avatar}/>{i===3&&<span className="hall-you-label">{emote||'YOU'}</span>}</button>)}
    </div>
    {message&&<div className="mt-3 flex items-start justify-between gap-2 border-2 border-[#bc8e92] bg-[#f5e0e2] p-3" role="status"><div className="min-w-0 break-words"><strong>{message.name}</strong><p>{message.wish||'No wish was left.'}</p></div><button className="hall-button w-11 shrink-0" aria-label="Dismiss wish" onClick={()=>{setSelected(null);input.current?.focus()}}>×</button></div>}
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-1" aria-label="Movement controls">{dirs.map((d,i)=><button key={i} className="hall-button w-11" aria-label={`Move ${['up','left','down','right'][i]}`} onClick={()=>step(d)}>{['↑','←','↓','→'][i]}</button>)}</div>
      <button className="hall-button px-3" aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?'Resume guests':'Pause guests'}</button>
    </div>
    <div className="mt-3 flex flex-wrap gap-2" aria-label="Reactions">{[['♡','Heart'],['✦','Clap'],['❋','Confetti'],['◇','Makan']].map(([icon,label])=><button key={label} className="hall-button px-3" onClick={()=>{clearTimeout(timer.current);setEmote(label);timer.current=window.setTimeout(()=>setEmote(''),1400)}}>{icon} {label}</button>)}</div>
    <span className="sr-only" role="status">{emote&&`You reacted: ${emote}`}</span>
    <AvatarCreator avatar={avatar} setAvatar={setAvatar}/>
    <p className="mt-3">Sample guests wander locally. Your avatar and wish are visible only in this preview.</p>
    {!guest&&<button className="primary" onClick={onRSVP}>Add your RSVP & wish</button>}
  </section>
}
