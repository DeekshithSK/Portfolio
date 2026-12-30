import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { github } from '../portfolio'

const links = ['Home', 'About', 'Projects', 'Skills', 'Contact']

export default function Header() {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  useEffect(() => {
    const sections = links.map(name => document.getElementById(name.toLowerCase()))
    function update() {
      const y = window.scrollY
      const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = sections.findLast(section => section.getBoundingClientRect().top <= window.innerHeight * 0.33)
      setActive(atBottom ? 'contact' : current?.id ?? 'home')
      setScrolled(y > 28)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    function outside(event) {
      if (!event.target.closest('header')) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  return (
    <header className={scrolled || open ? 'site-header solid' : 'site-header'}
      onClick={event => { if (event.target.closest('a')) setOpen(false) }}>
      <div className="wide flex items-center justify-end">
        <button className="menu-button" ref={toggle} type="button"
          aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" aria-label="Main" data-lenis-prevent className={open ? 'navigation open' : 'navigation'}>
          {links.map(name => {
            const id = name.toLowerCase()
            return (
              <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
                {name}
              </a>
            )
          })}
        </nav>
        <a className="github-link pill" href={github} target="_blank" rel="noreferrer">
          <SiGithub size={17} />
          GitHub
          <ArrowUpRight size={16} />
        </a>
      </div>
    </header>
  )
}
