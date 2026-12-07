'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { defaultAvatar, type Avatar, type HallGuest } from '@/components/Hall'

export type GuestEntry = HallGuest & { id: string | number }
export type Identity = {
  id: string | number
  editToken: string
  name: string
  avatar: Avatar
  status: 'attending' | 'unable' | 'pending'
  pax?: number
  session?: string
  wish?: string
}

const storageKey = 'wedding-rsvp'

function readIdentity(): Identity | undefined {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return
    const value = JSON.parse(raw) as Partial<Identity>
    if ((typeof value.id === 'number' || typeof value.id === 'string') && typeof value.editToken === 'string' && typeof value.name === 'string' && value.avatar && typeof value.avatar === 'object') {
      if (value.avatar.wardrobe!=='women'&&value.avatar.wardrobe!=='men') return
      return {...value as Identity, avatar:{...defaultAvatar, ...value.avatar}}
    }
  } catch { return }
}

export function useWeddingRsvp() {
  const [avatar, setAvatar] = useState(defaultAvatar)
  const [guest, setGuest] = useState<HallGuest>()
  const [guests, setGuests] = useState<GuestEntry[]>([])
  const [identity, setIdentity] = useState<Identity>()
  const [notice, setNotice] = useState('')
  const [rsvpError, setRsvpError] = useState('')
  const [saving, setSaving] = useState(false)
  const wishes = guests.filter(entry=>entry.wish.trim())

  async function refreshGuests(signal?: AbortSignal) {
    try {
      const response = await fetch('/api/rsvp',{cache:'no-store',signal})
      if (!response.ok) return
      const result = await response.json() as {guests?:GuestEntry[]}
      if (!signal?.aborted) setGuests(Array.isArray(result.guests)?result.guests:[])
    } catch {}
  }

  function persistIdentity(next:Identity) {
    setIdentity(next)
    try { window.localStorage.setItem(storageKey,JSON.stringify(next)) } catch {}
  }

  function clearIdentity() {
    setIdentity(undefined)
    try { window.localStorage.removeItem(storageKey) } catch {}
  }

  async function postRsvp(payload:Record<string,unknown>) {
    const send = (withIdentity:boolean) => fetch('/api/rsvp',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(withIdentity&&identity?{...payload,id:identity.id,editToken:identity.editToken}:payload),
    })
    const response = await send(true)
    if (response.status===410 && identity) {
      clearIdentity()
      return send(false)
    }
    return response
  }

  useEffect(()=>{
    const saved = readIdentity()
    if (saved) {
      setIdentity(saved)
      setAvatar(saved.avatar)
      if (saved.status==='attending') setGuest({name:saved.name,wish:saved.wish??'',avatar:saved.avatar})
    }
    const controller = new AbortController()
    void refreshGuests(controller.signal)
    return ()=>controller.abort()
  },[])

  async function saveCharacter(name:string) {
    const response = await postRsvp({name,avatar})
    const result = await response.json() as {rsvp?:GuestEntry & {status:Identity['status'];wish:string;pax:number;session:string};editToken?:string;error?:string}
    if (!response.ok || !result.rsvp) throw new Error(result.error||'Couldn’t save your character.')
    const saved = result.rsvp
    const token = result.editToken ?? identity?.editToken
    if (!token) throw new Error('Couldn’t save your character. Please try again.')
    const next:Identity = {id:saved.id,editToken:token,name:saved.name,avatar:saved.avatar,status:saved.status,pax:saved.pax,session:saved.session,wish:saved.wish}
    persistIdentity(next)
    setGuest(next.status==='attending'?{name:saved.name,wish:saved.wish,avatar:saved.avatar}:undefined)
    await refreshGuests()
    return next.status==='attending'?'Character saved! You’re in the hall.':next.status==='unable'?'Character saved with your RSVP.':'Character saved. Send your RSVP to appear in the hall.'
  }

  async function submitRSVP(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')??'').trim()
    const status = String(data.get('status'))==='Attending'?'attending':'unable'
    const pax = Number(data.get('pax'))
    const session = String(data.get('slot')??'11:00 AM')
    const wish = String(data.get('wish')??'').trim()
    const website = String(data.get('website')??'')
    if (!name) { setRsvpError('Please add your name.'); return }
    setSaving(true); setRsvpError(''); setNotice('')
    try {
      const response = await postRsvp({name,status,pax,session,wish,avatar,website})
      const result = await response.json() as {rsvp?:GuestEntry & {status:Identity['status'];wish:string;pax:number;session:string};editToken?:string;error?:string}
      if (!response.ok || !result.rsvp) throw new Error(result.error||'Couldn’t save your RSVP.')
      const saved = result.rsvp
      const token = result.editToken ?? identity?.editToken
      if (!token) throw new Error('Couldn’t save your RSVP. Please try again.')
      const next:Identity = {id:saved.id,editToken:token,name:saved.name,avatar:saved.avatar,status:saved.status,pax:saved.pax,session:saved.session,wish:saved.wish}
      persistIdentity(next)
      setGuest(status==='attending'?{name:saved.name,wish:saved.wish,avatar:saved.avatar}:undefined)
      setNotice(`${saved.name}: ${status==='attending'?`attending · ${pax} guest(s), ${session}`:'unable to attend'}. Saved!`)
      await refreshGuests()
    } catch (error) {
      setRsvpError(error instanceof Error?error.message:'Couldn’t save your RSVP. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return { avatar, setAvatar, guest, guests, identity, notice, rsvpError, saving, wishes, submitRSVP, saveCharacter }
}
