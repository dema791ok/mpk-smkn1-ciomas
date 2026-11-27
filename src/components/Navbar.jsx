import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Eye, House, LayoutDashboard, Menu, MessageSquareHeart, Search, Users, X } from 'lucide-react'
import { NAV_LINKS } from '../data/konten'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

const NAV_ICONS = {
  Beranda: House,
  'Visi Misi': Eye,
  'Program Kerja': ClipboardList,
  'Cek Aspirasi': Search,
  'Form Aspirasi': MessageSquareHeart,
  Pengurus: Users,
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-50 bg-brand text-white shadow-lg shadow-violet-900/20">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="/#beranda" className="flex items-center gap-2.5" aria-label="Beranda MPK SMKN 1 Ciomas">
          <img src="/logo-mpk.jpg" alt="Logo MPK" className="h-10 w-10 rounded-full bg-white object-cover p-0.5" />
          <span className="leading-tight">
            <span className="block text-base font-extrabold">MPK</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/80">SMKN 1 Ciomas</span>
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => {
            const Icon = NAV_ICONS[l.label]
            return (
              <li key={l.href}>
                <a href={l.href} className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/85 transition hover:border-white/25 hover:bg-white/15 hover:text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white transition group-hover:scale-110 group-hover:bg-white/25">
                    {Icon && <Icon size={13} />}
                  </span>
                  {l.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle className="text-white hover:bg-white/15" />
          {user && (
            <Link to="/admin" className="hidden items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-violet-700 transition hover:bg-violet-50 sm:inline-flex">
              <LayoutDashboard size={16} /> Dashboard
            </Link>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/15 lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/15 bg-slate-950/90 px-4 pb-4 pt-2 backdrop-blur lg:hidden">
          <ul className="grid gap-1">
            {NAV_LINKS.map((l) => {
              const Icon = NAV_ICONS[l.label]
              return (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/10">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-violet-200">
                      {Icon && <Icon size={16} />}
                    </span>
                    {l.label}
                  </a>
                </li>
              )
            })}
          </ul>
          {user && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-violet-700"
            >
              <LayoutDashboard size={16} /> Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
