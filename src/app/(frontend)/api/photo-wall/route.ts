import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'no-store' }
const reply = (data: unknown, status=200) => Response.json(data,{status, headers})
const maxSize=2*1024*1024

export async function GET(request:Request) {
  try {
    const requested=Number(new URL(request.url).searchParams.get('page')??'1')
    const page=Number.isSafeInteger(requested)&&requested>0 ? Math.min(requested,10000) : 1
    const payload=await getPayload({config})
    const {user}=await payload.auth({headers:request.headers})
    const list=await payload.find({collection:'polaroids',overrideAccess:false,user,depth:1,sort:['-createdAt','-id'],limit:24,page})
    const photos=list.docs.flatMap(p=>typeof p.photo==='object'&&p.photo?.url?[{id:p.id,url:p.photo.url,caption:p.caption??'',alt:p.photo.alt}]:[])
    return reply({photos,nextPage:list.nextPage,total:list.totalDocs})
  } catch { return reply({error:'The photo wall couldn’t load. Please try again.'},503) }
}

export async function POST(request:Request) {
  if(request.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Post directly from the invitation.'},403)
  if(Number(request.headers.get('content-length'))>maxSize+16384)return reply({error:'The photo is too large.'},413)
  try {
    const form=await request.formData()
    const photo=form.get('photo'), rawCaption=form.get('caption')
    if(!(photo instanceof File)||photo.type!=='image/jpeg'||photo.size<4||photo.size>maxSize)return reply({error:'Choose a valid JPEG photo under 2 MB.'},400)
    if(typeof rawCaption!=='string'||rawCaption.trim().length>140)return reply({error:'Keep the caption at 140 characters or fewer.'},400)
    const caption=rawCaption.trim(), data=Buffer.from(await photo.arrayBuffer())
    if(data[0]!==255||data[1]!==216||data[2]!==255||data.at(-2)!==255||data.at(-1)!==217)return reply({error:'This file is not a valid JPEG photo.'},400)
    const payload=await getPayload({config})
    const {user}=await payload.auth({headers:request.headers})
    const context={wallSubmission:true}
    const media=await payload.create({collection:'media',data:{alt:caption||'Guest wedding photo'},file:{data,mimetype:'image/jpeg',name:`polaroid-${randomUUID()}.jpg`,size:data.length},context,overrideAccess:false,user})
    const post=await payload.create({collection:'polaroids',data:{photo:media.id,caption},context,overrideAccess:false,user,depth:0})
    return reply({photo:{id:post.id,url:media.url,caption,alt:media.alt}},201)
  } catch { return reply({error:'The photo couldn’t be posted. Please try again.'},500) }
}
