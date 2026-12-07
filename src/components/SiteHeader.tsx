import { wedding } from '@/lib/wedding-details'

export default function SiteHeader() {
  return <header className="top"><div className="top-inner"><a href="/#invite" className="brand"><span>✿</span> {wedding.bride[0]} & {wedding.groom[0]} <span>✿</span></a><span className="preview">INVITATION PREVIEW</span></div></header>
}
