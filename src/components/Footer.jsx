import { Mail } from 'lucide-react'
import { NAV_LINKS, PERIODE } from '../data/konten'

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
      <path d="M12.04 2a9.82 9.82 0 0 0-8.37 14.96L2.4 22l5.2-1.36A9.93 9.93 0 0 0 12.04 22 10 10 0 0 0 12.04 2Zm0 18.18a8.15 8.15 0 0 1-4.16-1.14l-.3-.18-3.08.8.82-3-.2-.31a8.17 8.17 0 1 1 6.92 3.83Zm4.49-6.12c-.25-.13-1.48-.73-1.71-.81-.23-.08-.4-.13-.56.13-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.26-1.49-1.4-1.74-.15-.25-.02-.39.1-.52.11-.11.25-.29.38-.43.13-.15.17-.25.25-.42.08-.17.04-.32-.02-.45-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.09s.9 2.42 1.02 2.59c.13.17 1.77 2.7 4.29 3.79.6.26 1.06.42 1.42.54.6.19 1.14.16 1.57.1.48-.07 1.48-.61 1.69-1.19.21-.59.21-1.09.15-1.19-.06-.11-.23-.17-.48-.29Z" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.8" r="1.2" fill="currentColor" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="bg-brand-v text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img src="/logo-sekolah.jpg" alt="Logo SMKN 1 Ciomas" className="h-12 w-auto rounded-md bg-white p-1" />
            <img src="/logo-mpk.jpg" alt="Logo MPK" className="h-12 w-12 rounded-full bg-white object-cover p-0.5" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold">MPK SMKN 1 Ciomas</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/75">
            Majelis Perwakilan Kelas: wadah suara, penyalur aspirasi, dan penggerak sinergi siswa SMKN 1 Ciomas.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-white/60">Navigasi</h4>
          <ul className="mt-3 grid gap-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-white/80 hover:text-white">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-white/60">Kontak</h4>
          <p className="mt-3 text-sm leading-relaxed text-white/80">SMK Negeri 1 Ciomas, Kabupaten Bogor, Jawa Barat.</p>
          <div className="mt-5">
            <h5 className="text-xs font-bold uppercase tracking-widest text-white/60">Media Sosial MPK</h5>
            <div className="mt-3 grid gap-2">
              <a
                href="https://wa.me/62895415976896"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 transition hover:border-emerald-300/40 hover:bg-emerald-500/10"
                aria-label="Hubungi MPK melalui WhatsApp di 0895415976896"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                  <WhatsAppIcon />
                </span>
                <span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-white/55">WhatsApp</span>
                  <span className="block text-sm font-semibold text-white/90">0895-4159-76896</span>
                </span>
              </a>
              <a
                href="https://www.instagram.com/mpksknc_/"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 transition hover:border-pink-300/40 hover:bg-pink-500/10"
                aria-label="Kunjungi Instagram MPK @mpksknc_"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-400/30 via-pink-500/30 to-violet-500/30 text-pink-200">
                  <InstagramIcon />
                </span>
                <span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-white/55">Instagram</span>
                  <span className="block text-sm font-semibold text-white/90">@mpksknc_</span>
                </span>
              </a>
              <a
                href="mailto:mpksmknciomas@gmail.com"
                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 transition hover:border-sky-300/40 hover:bg-sky-500/10"
                aria-label="Kirim email ke MPK di mpksmknciomas@gmail.com"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/20 text-sky-300">
                  <Mail size={20} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-white/55">Email</span>
                  <span className="block text-sm font-semibold text-white/90">mpksmknciomas@gmail.com</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} MPK SMKN 1 Ciomas · Periode {PERIODE}. Seluruh hak cipta dilindungi.
      </div>
    </footer>
  )
}
