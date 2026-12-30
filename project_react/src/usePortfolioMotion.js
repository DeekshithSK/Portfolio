import { useEffect } from 'react'
import Lenis from 'lenis'

export default function usePortfolioMotion() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const scene = document.querySelector('.scene')
    const contact = document.getElementById('contact')
    const intro = document.getElementById('home')
    let lenis

    function moveScene() {
      const progress = Math.min(1, Math.max(0, window.scrollY / intro.offsetHeight))
      const end = Math.max(0, Math.min(1, 1 - contact.getBoundingClientRect().top / window.innerHeight))
      scene.style.opacity = 1 - progress * 0.86 + end * 0.42
      scene.style.transform = 'translateY(' + (-progress * 6 + end * 6) + '%)'
    }

    function configure() {
      lenis?.destroy()
      lenis = null
      window.removeEventListener('scroll', moveScene)
      window.removeEventListener('resize', moveScene)
      if (reduce.matches) {
        scene.removeAttribute('style')
        return
      }
      lenis = new Lenis({ autoRaf: true, lerp: 0.072, wheelMultiplier: 0.78 })
      window.addEventListener('scroll', moveScene, { passive: true })
      window.addEventListener('resize', moveScene)
      moveScene()
    }

    // Keep real fragment links, keyboard focus and browser history with eased scrolling.
    function followLink(event) {
      if (!lenis || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.altKey || event.shiftKey) return
      const link = event.target.closest('a[href^="#"]')
      if (!link) return
      const target = document.getElementById(link.hash.slice(1))
      if (!target) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      lenis.scrollTo(target, {
        duration: 1.2,
        easing: t => 1 - (1 - t) ** 4,
        onComplete: () => target.focus({ preventScroll: true }),
      })
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    }, { rootMargin: '0px 0px -5%' })
    document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el))

    configure()
    // React may mount the sections after the browser's initial fragment lookup.
    const initialTarget = document.getElementById(location.hash.slice(1))
    let disposed = false
    if (initialTarget) {
      document.fonts.ready.then(() => {
        if (disposed || window.scrollY || location.hash !== '#' + initialTarget.id) return
        if (lenis) lenis.scrollTo(initialTarget, { immediate: true })
        else initialTarget.scrollIntoView()
      })
    }
    reduce.addEventListener('change', configure)
    document.addEventListener('click', followLink)
    return () => {
      disposed = true
      observer.disconnect()
      lenis?.destroy()
      reduce.removeEventListener('change', configure)
      document.removeEventListener('click', followLink)
      window.removeEventListener('scroll', moveScene)
      window.removeEventListener('resize', moveScene)
    }
  }, [])
}
