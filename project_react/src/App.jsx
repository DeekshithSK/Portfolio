import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Mail, MapPin, Radar, ShieldCheck } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { FaLinkedinIn } from 'react-icons/fa6'
import Header from './components/Header'
import GlassDiscs from './components/GlassDiscs'
import Projects from './components/Projects'
import Skills from './components/Skills'
import usePortfolioMotion from './usePortfolioMotion'
import { email, github, linkedin } from './portfolio'

function Socials() {
  return (
    <div className="socials flex items-center">
      <a href={github} aria-label="GitHub" target="_blank" rel="noreferrer"><SiGithub /></a>
      <a href={linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer"><FaLinkedinIn /></a>
      <a href={'mailto:' + email} aria-label="Email Deekshith"><Mail /></a>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero relative flex items-center justify-center text-center" id="home" tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero-content">
        <p className="greeting mono intro">Hello, I’m</p>
        <h1 id="hero-title" className="intro">Deekshith <span>Kulal</span></h1>
        <p className="role intro">Aspiring Cybersecurity Analyst<span className="cursor" aria-hidden="true" /></p>
        <div className="actions intro flex justify-center">
          <a href="#projects" className="pill primary">View Projects <ArrowDown size={18} /></a>
          <a href="#contact" className="pill secondary"><Mail size={18} /> Get in Touch</a>
        </div>
      </div>
      <div className="hero-edge wide flex justify-between items-center">
        <Socials />
        <a href="#about" className="scroll-link mono" aria-label="Scroll down to About">
          <span className="mouse" aria-hidden="true" />
          <span>Scroll down</span>
        </a>
        <span className="location inline-flex items-center gap-2"><MapPin size={16} /> Bengaluru, India</span>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="content-section" id="about" tabIndex={-1} aria-labelledby="about-title">
      <h2 id="about-title" data-reveal>About me<span>.</span></h2>
      <div className="about-grid grid">
        <div data-reveal>
          <p className="about-lead">What can a packet capture tell us when the contents are encrypted?</p>
          <p>My two Tor projects explore that question. I use Python and Scapy to study traffic patterns and turn the results into network diagrams and reports.</p>
          <p>I’m interested in the limits of that evidence, too. Similar traffic patterns can have several explanations, so I treat each potential match as a lead for further investigation.</p>
        </div>
        <div className="facts" data-reveal>
          <div className="flex items-start">
            <Radar aria-hidden="true" />
            <div>
              <h3>Network forensics</h3>
              <p>Analyzing packet captures, comparing traffic flows, and documenting findings.</p>
            </div>
          </div>
          <div className="flex items-start">
            <ShieldCheck aria-hidden="true" />
            <div>
              <h3>Security monitoring</h3>
              <p>Tracking system metrics and setting alerts for unusual activity on cloud servers.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [message, setMessage] = useState('')
  const timer = useRef(null)
  const address = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setMessage('Email copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address.current)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      setMessage('Email selected. Copy it from here.')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), 2600)
  }

  return (
    <section id="contact" className="contact content-section text-center flex items-center justify-center"
      tabIndex={-1} aria-labelledby="contact-title">
      <div data-reveal>
        <p className="greeting mono">Get in touch</p>
        <h2 id="contact-title">Let’s talk<span>.</span></h2>
        <div className="contact-links flex items-center justify-center">
          <a href={'mailto:' + email} className="email-link inline-link">
            <span ref={address}>{email}</span> <ArrowUpRight size={22} />
          </a>
          <button onClick={copyEmail} className="copy-button" type="button" aria-label="Copy email address" title="Copy email address">
            {message === 'Email copied' ? <Check size={18} /> : <Copy size={18} />}
          </button>
          <span className="copy-message" role="status">{message}</span>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  usePortfolioMotion()
  return (
    <>
      <GlassDiscs />
      <Header />
      <main>
        <Hero />
        <div className="page-width">
          <About />
          <Projects />
          <Skills />
          <Contact />
        </div>
      </main>
      <footer className="page-width flex items-center justify-between">
        <span>© {new Date().getFullYear()} Deekshith Kulal</span>
        <Socials />
        <a className="inline-link" href="#home">Back to top <ArrowUp size={16} /></a>
      </footer>
    </>
  )
}
