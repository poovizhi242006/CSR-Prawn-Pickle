import { Link } from 'react-router-dom'
import { BRAND, CONTACT, FOOTER_GROUPS, SOCIALS } from '../../data/site'
import { ThemeSwitch } from '../../theme/ThemeSwitch'
import { Container } from '../ui/Container'
import { Seal } from '../ui/Seal'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="site-footer overflow-hidden border-t border-line bg-[#050505] pt-20 pb-9">
      <Container>
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="flex items-center gap-3" aria-label={`${BRAND.name} home`}>
              <Seal />
              <span className="font-serif text-[23px] font-semibold">Prawn Pickle</span>
            </Link>
            <p className="mt-5 max-w-[300px] text-[15px] leading-relaxed text-soft">{BRAND.tagline}</p>
            <div className="mt-6 flex gap-2.5">
              {SOCIALS.map((s) => (
                <a
                  key={s.short}
                  href={s.href}
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-[11px] text-soft transition-colors duration-300 hover:border-crimson-hi hover:text-white"
                >
                  {s.short}
                </a>
              ))}
            </div>
          </div>

          {FOOTER_GROUPS.map((g) => (
            <div key={g.title}>
              <h2 className="mb-5 text-xs font-semibold uppercase tracking-[3px] text-soft">{g.title}</h2>
              <ul className="flex flex-col gap-3 text-[15px]">
                {g.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="transition-colors duration-300 hover:text-soft">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="mb-5 text-xs font-semibold uppercase tracking-[3px] text-soft">Contact</h2>
            <ul className="flex flex-col gap-3 text-[15px] text-soft">
              <li>{CONTACT.whatsapp}</li>
              <li>{CONTACT.email}</li>
              <li>{CONTACT.address}</li>
              <li>{CONTACT.hours}</li>
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-20 text-center font-serif text-[clamp(30px,10.4vw,164px)] leading-[0.9] font-bold tracking-tight whitespace-nowrap text-transparent select-none footer-mark"
        >
          CSR Prawn Pickle
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[13px] text-mute">
          <span>© {YEAR} {BRAND.name}</span>
          <ThemeSwitch size="sm" />
          <span>Prices are estimates until confirmed on WhatsApp.</span>
        </div>
      </Container>
    </footer>
  )
}
