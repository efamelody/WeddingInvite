'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { wedding } from '@/lib/wedding-details'

function GamepadIcon() {
  return <svg viewBox="0 0 16 16" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true" className="game-icon">
    <g fill="currentColor">
      <rect x="4" y="5" width="8" height="1"/>
      <rect x="3" y="6" width="10" height="1"/>
      <rect x="2" y="7" width="12" height="4"/>
      <rect x="3" y="11" width="10" height="1"/>
      <rect x="4" y="12" width="8" height="1"/>
    </g>
    <g fill="var(--cta-bg,#566746)">
      <rect x="5" y="7" width="2" height="4"/>
      <rect x="4" y="8" width="4" height="2"/>
      <rect x="9" y="7" width="2" height="2"/>
      <rect x="11" y="9" width="2" height="1"/>
    </g>
  </svg>
}

const items = [
  { key: 'invite', href: '/#invite', label: 'Invite', icon: '✉' },
  { key: 'venue', href: '/#venue', label: 'Map', icon: '⌖' },
  { key: 'hall', href: '/hall', label: 'Hall', icon: '✿' },
  { key: 'photos', href: '/photos', label: 'Polaroid', icon: '▣' },
  { key: 'gifts', href: '/gifts', label: 'Gift', icon: '◇' },
] as const

export default function MobileDock() {
  const pathname = usePathname()
  const [scrollKey, setScrollKey] = useState<'invite' | 'venue'>('invite')
  useEffect(() => {
    if (pathname !== '/') return
    const targets = ['invite', 'venue'].map(id => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node))
    if (!targets.length) return
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setScrollKey(entry.target.id as 'invite' | 'venue') })
    }, { rootMargin: '-40% 0px -52% 0px' })
    targets.forEach(target => observer.observe(target))
    return () => observer.disconnect()
  }, [pathname])
  const page = pathname === '/hall' ? 'hall' : pathname === '/photos' ? 'photos' : pathname === '/gifts' ? 'gifts' : ''
  const active = pathname === '/' ? scrollKey : page
  return <div className="mobile-dock">
    {pathname !== '/hall' && <a className="game-cta" href="/hall" aria-label={`${wedding.hallCta} — open the virtual wedding hall`}><GamepadIcon/>{wedding.hallCta}</a>}
    <nav className="bottom-nav" aria-label="Quick sections">
      {items.map(({ key, icon, label, href }) => <a key={key} href={href} aria-current={active === key ? 'location' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>)}
    </nav>
  </div>
}
