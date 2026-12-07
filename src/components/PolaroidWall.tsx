'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

type Photo={id:string|number;url:string;caption:string;alt:string}
type Gallery={photos:Photo[];nextPage:number|null;total:number}
const empty:Gallery={photos:[],nextPage:null,total:0}
const button='hall-button px-3 disabled:cursor-not-allowed disabled:opacity-60'

function Polaroid({photo, featured=false}:{photo:Photo;featured?:boolean}) {
  const [failed,setFailed]=useState(false)
  return <figure className="min-w-0 border border-[#dcc1ad] bg-[#fffcf5] p-2 shadow-[2px_3px_0_#e3cbbc] sm:p-3">
    <div className={`relative grid place-items-center overflow-hidden bg-[#ebd8cb] ${featured?'aspect-[4/3]':'aspect-square'}`}>
      {failed?<p className="p-2 text-center">Photo unavailable</p>:<Image src={photo.url} alt={photo.alt} fill sizes={featured?'(max-width: 640px) 85vw, 540px':'(max-width: 640px) 42vw, 215px'} className={featured?'object-contain':'object-cover'} onError={()=>setFailed(true)}/>}
    </div>
    <figcaption className="min-h-10 pt-2 text-center font-semibold break-words">{photo.caption||'A wedding moment'}</figcaption>
  </figure>
}

async function readPage(page:number,signal?:AbortSignal):Promise<Gallery> {
  const response=await fetch(`/api/photo-wall?page=${page}`,{cache:'no-store',signal})
  if(!response.ok)throw new Error('Couldn’t load the wall. Please try again.')
  return response.json()
}

function jpeg(source:CanvasImageSource,width:number,height:number):Promise<Blob> {
  return new Promise((resolve,reject)=>{
    if(!width||!height){reject(new Error('The camera isn’t ready yet.'));return}
    const canvas=document.createElement('canvas')
    const scale=Math.min(1,1200/Math.max(width,height))
    canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale))
    const ctx=canvas.getContext('2d')
    if(!ctx){reject(new Error('Could not prepare the photo.'));return}
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(source,0,0,canvas.width,canvas.height)
    canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not prepare the photo.')),'image/jpeg',.86)
  })
}

function Capture({onPost,onClose}:{onPost:(photo:Photo)=>void;onClose:()=>void}) {
  const video=useRef<HTMLVideoElement>(null)
  const stream=useRef<MediaStream|null>(null)
  const stillMounted=useRef(false)
  const [camera,setCamera]=useState<'off'|'starting'|'ready'>('off')
  const [draft,setDraft]=useState<Blob>()
  const [preview,setPreview]=useState('')
  const [caption,setCaption]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [status,setStatus]=useState('')
  useEffect(()=>{
    stillMounted.current=true
    return ()=>{stillMounted.current=false;stream.current?.getTracks().forEach(track=>track.stop())}
  },[])
  useEffect(()=>{
    if(!draft){setPreview('');return}
    const url=URL.createObjectURL(draft)
    setPreview(url)
    return ()=>URL.revokeObjectURL(url)
  },[draft])

  async function startCamera(){
    setError('');setCamera('starting')
    try {
      const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
      if(!stillMounted.current||!video.current){media.getTracks().forEach(track=>track.stop());return}
      stream.current=media;video.current.srcObject=media
      await video.current.play()
      if(stillMounted.current)setCamera('ready')
    } catch {
      stream.current?.getTracks().forEach(track=>track.stop());stream.current=null
      if(stillMounted.current){setCamera('off');setError('Camera unavailable. You can still upload a photo.')}
    }
  }
  async function prepare(run:()=>Promise<Blob>){
    setBusy(true);setError('');setStatus('')
    try {setDraft(await run())}
    catch {setError('Couldn’t open that photo. Try a different image or snap again.')}
    finally {setBusy(false)}
  }
  async function post(){
    if(!draft||busy)return
    setBusy(true);setError('');setStatus('')
    const form=new FormData()
    form.set('photo',draft,'wedding-photo.jpg');form.set('caption',caption)
    try {
      const response=await fetch('/api/photo-wall',{method:'POST',body:form})
      const result=await response.json()
      if(!response.ok)throw new Error(result.error||'Couldn’t post the photo.')
      onPost(result.photo);setDraft(undefined);setCaption('');setStatus('Posted to the wall! You can take another photo.')
    } catch(e){setError(e instanceof Error?e.message:'Couldn’t post the photo.')}
    finally {setBusy(false)}
  }
  return <section id="capture-panel" aria-label="Capture the moment" className="mt-4 border border-[#d6b6a3] bg-[#f7eadd] p-3 sm:p-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">Make a Polaroid</h3><button className={button} onClick={onClose}>Close camera panel</button></div>
    <form onSubmit={e=>{e.preventDefault();void post()}} className="mt-2 grid gap-4 sm:grid-cols-2">
      <div>
        <video ref={video} muted playsInline aria-label="Live camera preview" hidden={camera!=='ready'} className="aspect-[4/3] w-full object-contain"/>
        {camera!=='ready'&&<div className="grid aspect-[4/3] place-items-center border border-[#dac1af] bg-[#f0ded2] p-4 text-center"><p>Snap a photo or choose one from your device.</p></div>}
        <div className="mt-2 flex flex-wrap gap-2">
          {camera==='ready'?<button type="button" className={button} disabled={busy} onClick={()=>void prepare(()=>jpeg(video.current!,video.current!.videoWidth,video.current!.videoHeight))}>Snap photo</button>:<button type="button" className={button} onClick={startCamera} disabled={camera==='starting'}>{camera==='starting'?'Opening camera…':'Start camera'}</button>}
        </div>
        <label>Upload a photo<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" disabled={busy} onChange={e=>{
          const file=e.currentTarget.files?.[0];e.currentTarget.value=''
          if(!file)return
          if(file.size>20*1024*1024){setError('Choose an image smaller than 20 MB.');return}
          void prepare(async()=>{
            const url=URL.createObjectURL(file)
            try {
              const image=new window.Image();image.src=url;await image.decode()
              return await jpeg(image,image.naturalWidth,image.naturalHeight)
            } finally {URL.revokeObjectURL(url)}
          })
        }}/></label>
      </div>
      <div>
        {preview&&<Polaroid key={preview} photo={{id:'draft',url:preview,alt:'Your photo before posting',caption}}/>}
        <label>Caption <input value={caption} maxLength={140} onChange={e=>setCaption(e.target.value)} placeholder="A little wedding memory"/></label>
        <p className="mt-2">Posted photos and captions are visible to anyone who can open the invitation.</p>
        <button className="primary disabled:cursor-not-allowed disabled:opacity-60" disabled={!draft||busy}>{busy?'Working…':'Post to the wall'}</button>
      </div>
    </form>
    {error&&<p role="alert" className="mt-3 font-bold">{error}</p>}
    <p role="status">{status}</p>
  </section>
}

export default function PolaroidWall(){
  const [gallery,setGallery]=useState(empty)
  const [active,setActive]=useState(0)
  const [capture,setCapture]=useState(false)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const trigger=useRef<HTMLButtonElement>(null)
  async function load(page:number,signal?:AbortSignal){
    setLoading(true);setError('')
    try {
      const result=await readPage(page,signal)
      if(!signal?.aborted)setGallery(current=>page===1?result:{
        ...result, photos:[...current.photos,...result.photos.filter(photo=>!current.photos.some(p=>p.id===photo.id))],
      })
      if(page===1&&!signal?.aborted)setActive(0)
    } catch {if(!signal?.aborted)setError('The wall couldn’t load. Please try again.')}
    finally {if(!signal?.aborted)setLoading(false)}
  }
  useEffect(()=>{
    const controller=new AbortController()
    void load(1,controller.signal)
    return ()=>controller.abort()
  },[])
  const featured=gallery.photos.slice(0,8)
  const slide=featured[active]??featured[0]
  return <section className="card panel">
    <div className="mb-2 font-bold uppercase tracking-widest text-[#754e59]">✿ Album Kenangan</div>
    <h2>Polaroid Wall</h2>
    <p>Wedding memories, shared one photo at a time.</p>
    <button ref={trigger} className="primary" aria-expanded={capture} aria-controls={capture?'capture-panel':undefined} onClick={()=>setCapture(open=>!open)}>▣ {capture?'Hide capture panel':'Capture the moment'}</button>
    {capture&&<Capture onClose={()=>{setCapture(false);trigger.current?.focus()}} onPost={photo=>{
      setGallery(current=>({...current,photos:[photo,...current.photos.filter(p=>p.id!==photo.id)],total:current.total+(current.photos.some(p=>p.id===photo.id)?0:1)}))
      setActive(0)
    }}/>}
    <section aria-label="Recent photo carousel" className="mt-5 border border-[#ddc8b4] bg-[#f2e2d7] p-3 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">Recent moments</h3>{slide&&<span aria-live="polite">{active+1} / {featured.length}</span>}</div>
      {slide?<div className="mx-auto max-w-lg">
        <Polaroid key={slide.id} photo={slide} featured/>
        {featured.length>1&&<div className="mt-3 flex justify-center gap-2"><button className={button} onClick={()=>setActive(i=>(i+featured.length-1)%featured.length)}>← Previous photo</button><button className={button} onClick={()=>setActive(i=>(i+1)%featured.length)}>Next photo →</button></div>}
      </div>:<div className="grid min-h-44 place-items-center border border-dashed border-[#ac8777] bg-[#fff7eb] p-5 text-center"><div><span aria-hidden="true" className="block text-3xl text-[#754e59]">▣</span><p>{loading?'Loading recent photos…':error?'Recent photos are unavailable.':'Be the first to share a wedding moment.'}</p></div></div>}
    </section>
    <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-lg font-bold">All Polaroids</h3><p>{gallery.total} {gallery.total===1?'photo':'photos'}</p></div><button className={button} disabled={loading} onClick={()=>void load(1)}>Refresh wall</button></div>
    {error&&<p role="alert" className="mb-3">{error}</p>}
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{gallery.photos.map(photo=><Polaroid key={photo.id} photo={photo}/>)}</div>
    {gallery.nextPage&&<button className={`${button} mt-4`} disabled={loading} onClick={()=>void load(gallery.nextPage!)}>{loading?'Loading…':'Load more photos'}</button>}
  </section>
}
