import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'))
    if (!target) return
    event.preventDefault()
    lenis.scrollTo(target, { offset: -20 })
  })
})

const filters = document.querySelectorAll('.filter')
const cards = document.querySelectorAll('.project-card')
const search = document.querySelector('#project-search')

function filterProjects() {
  const active = document.querySelector('.filter.active').dataset.filter
  const query = search.value.trim().toLowerCase()
  cards.forEach((card) => {
    const categoryMatch = active === 'all' || card.dataset.category.includes(active)
    const searchMatch = !query || card.dataset.name.includes(query)
    card.hidden = !(categoryMatch && searchMatch)
  })
}

filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((item) => item.classList.remove('active'))
  button.classList.add('active')
  filterProjects()
}))
search.addEventListener('input', filterProjects)

document.querySelectorAll('.experience button').forEach((button) => {
  button.addEventListener('click', () => {
    const item = button.closest('.experience')
    item.classList.toggle('open')
  })
})

const comparison = document.querySelector('#comparison')
const line = comparison.querySelector('.comparison-line')
const live = comparison.querySelector('.comparison-live')

function setComparison(clientX) {
  const rect = comparison.getBoundingClientRect()
  const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
  const percent = (x / rect.width) * 100
  comparison.style.setProperty('--split', `${percent}%`)
  live.style.clipPath = `inset(0 ${100 - percent}% 0 0)`
  line.style.left = `${percent}%`
}

comparison.addEventListener('pointerdown', (event) => {
  comparison.setPointerCapture(event.pointerId)
  setComparison(event.clientX)
})
comparison.addEventListener('pointermove', (event) => {
  if (comparison.hasPointerCapture(event.pointerId)) setComparison(event.clientX)
})

const replayButton = document.querySelector('#replay-build')
replayButton.addEventListener('click', () => {
  const lines = document.querySelectorAll('.terminal-lines p')
  gsap.set(lines, { opacity: 0, x: -8 })
  gsap.to(lines, { opacity: 1, x: 0, duration: 0.35, stagger: 0.45, ease: 'power2.out' })
})

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const filmBuildState = { heroFinished: true, busy: false }

window.__portfolioBuildState = filmBuildState

if (reduceMotion.matches) {
  document.querySelectorAll('.build-hidden').forEach((element) => element.classList.remove('build-hidden'))
} else {
  const cursorColours = [
    '#FFA94D', '#3BD9EC', '#A98BFF', '#FF7EB3',
    '#5EE6B0', '#FFD43B', '#FF8A80', '#7AA8FF'
  ]

  const status = document.createElement('div')
  status.className = 'build-status visible'
  status.innerHTML = `
    <span class="agent-count">18 agents · 0 / ${document.querySelectorAll('.build-layer').length} layers</span>
    <div class="build-progress-track"><div class="build-progress"></div></div>
    <span class="build-state">Building</span>
    <button class="replay-build" type="button">Replay <span>↻</span></button>
  `
  document.body.appendChild(status)

  const agentCountLabel = status.querySelector('.agent-count')
  const progressLine = status.querySelector('.build-progress')
  const buildState = status.querySelector('.build-state')
  const replayStatus = status.querySelector('.replay-build')

  const layerSelectors = [
    '.topbar .brand', '.topbar nav a',
    '.hero .hello', '.hero h1', '.hero .role', '.hero .role b', '.hero .intro', '.hero .button',
    '.portrait-wrap', '.portrait',
    '.hero-stats > p', '.hero-stats .stat', '.hero-stats .stat strong', '.hero-stats .stat span',
    '.section-heading > p', '.section-heading > p span', '.filter', '.search',
    '.project-card', '.project-card .app-screen', '.project-card .phone-status span',
    '.project-card .bank-header span', '.project-card .bank-header i',
    '.project-card .balance small', '.project-card .balance strong',
    '.project-card .bank-actions b', '.project-card .mini-chart i',
    '.project-card .savy-header b', '.project-card .savy-header i',
    '.project-card .cashback small', '.project-card .cashback strong',
    '.project-card .sawy > span', '.project-card .sawy b', '.project-card .sawy small',
    '.project-card .offer-row b', '.project-card .saayr-header b',
    '.project-card .map', '.project-card .pin', '.project-card .route',
    '.project-card .trip-card small', '.project-card .trip-card strong',
    '.project-card .project-meta p b', '.project-card .project-meta p span', '.project-card .arrow', '.project-card .project-desc',
    '.slider-title p', '.comparison', '.comparison-draft', '.comparison-live', '.comparison-line',
    '.comparison-line button', '.wire-shell b', '.wire-shell i', '.wire-shell span',
    '.kicker', '.bio h2', '.bio > p:last-child', '.process li', '.process li span', '.process li b', 'blockquote',
    '.experience button', '.experience button span', '.experience button b', '.experience button i', '.experience button em',
    '.experience-detail p', '.contact-rows a', '.contact-rows a span', '.contact-rows a b', '.contact-rows a i',
    '.built-card', '.terminal-head span', '.terminal-head b', '.terminal-lines p', '.terminal-lines i',
    '.built-card button', 'footer .brand', 'footer p'
  ]

  const originals = new Map()
  const layers = []
  const seen = new Set()
  const builtLayers = new Set()
  const busyAgents = new Set()

  layerSelectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      if (seen.has(element)) return
      seen.add(element)
      originals.set(element, { html: element.innerHTML, text: element.textContent.trim(), style: element.getAttribute('style') })
      element.classList.add('build-hidden', 'build-layer')
      layers.push(element)
    })
  })

  const heroWord = document.querySelector('.hero-word')
  heroWord.innerHTML = 'PORTFOLIO'.split('').map((letter, index) =>
    [1, 5, 8].includes(index) ? `<span class="blink-letter">${letter}</span>` : letter
  ).join('')
  heroWord.classList.add('build-hidden')
  const agents = []

  function createAgent(index) {
    const cursor = document.createElement('div')
    cursor.className = 'agent-cursor'
    const colour = cursorColours[index % cursorColours.length]
    cursor.style.setProperty('--cursor', colour)
    cursor.innerHTML = `
      <svg viewBox="0 0 22 28" aria-hidden="true">
        <polygon class="arrow-shadow" points="3,1 20,16 12,17 9,26 5,24 8,15 1,12"/>
        <polygon class="arrow-fill" points="3,1 20,16 12,17 9,26 5,24 8,15 1,12"/>
      </svg>
    `
    document.body.appendChild(cursor)
    const offset = 42 + (index % 6) * 18
    gsap.set(cursor, { x: 24 + offset, y: 150 + (index % 9) * 38 })
    agents.push(cursor)
  }

  for (let index = 0; index < 18; index += 1) createAgent(index)

  let activeAgentCount = 18
  let builtCount = 0
  let finalState = false
  let activeBuildCount = 0
  const startedSections = new WeakSet()

  function ensureAgents(count) {
    count = Math.min(22, count)
    while (agents.length < count) createAgent(agents.length)
    activeAgentCount = count
    agentCountLabel.textContent = `${count} agents · ${builtLayers.size} / ${layers.length} layers`
  }

  function updateProgress() {
    const total = layers.length
    const percent = total ? (Math.min(builtLayers.size, total) / total) * 100 : 100
    progressLine.style.width = `${percent}%`
    agentCountLabel.textContent = `${activeAgentCount} agents · ${Math.min(builtLayers.size, total)} / ${total} layers`
  }

  function cursorFor(rect, helper = false) {
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let nearest = null
    let nearestDistance = Infinity
    agents.slice(0, activeAgentCount).forEach((agent) => {
      if (busyAgents.has(agent)) return
      const pos = gsap.getProperty(agent, 'x')
      const py = gsap.getProperty(agent, 'y')
      const distance = Math.hypot(pos - cx, py - cy)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearest = agent
      }
    })
    return nearest || agents[0]
  }

  function makeBox(element, rect) {
    const box = document.createElement('div')
    box.className = `build-box${element.matches('.stat strong, .process li span, .hero-stats .stat strong') ? ' red' : ''}`
    box.style.left = `${rect.left}px`
    box.style.top = `${rect.top}px`
    box.style.width = '4px'
    box.style.height = '4px'
    box.innerHTML = `<div class="build-box-fill"></div><span class="build-badge">${Math.round(rect.width)} × ${Math.round(rect.height)}</span>`
    document.body.appendChild(box)
    gsap.to(box, { width: rect.width, height: rect.height, duration: .28, ease: 'power2.out' })
    return box
  }

  function revealText(element, original, delay) {
    if (element.querySelector('.build-layer')) {
      element.classList.remove('build-hidden')
      gsap.set(element, { visibility: 'visible', opacity: 1 })
      element.innerHTML = original.html
      return
    }

    const shouldType = element.matches('p, b, i, span, a, button, li, small, label')
    if (!shouldType) {
      gsap.to(element, { opacity: 1, visibility: 'visible', duration: delay || .18 })
      element.classList.remove('build-hidden')
      return
    }

    element.classList.remove('build-hidden')
    gsap.set(element, { visibility: 'visible', opacity: 1 })

    if (element.matches('.stat strong') || /^\d/.test(original.text)) {
      const match = original.text.match(/\d[\d+]*/)
      if (match) {
        const target = parseInt(match[0].replace('+', ''), 10)
        const suffix = original.text.includes('+') ? '+' : ''
        const prefix = original.text.replace(match[0], '').replace(suffix, '')
        let value = 0
        element.textContent = `${prefix}0${suffix}`
        const interval = window.setInterval(() => {
          value += Math.max(1, Math.ceil(target / 14))
          if (value >= target) {
            value = target
            window.clearInterval(interval)
          }
          element.textContent = `${prefix}${value}${suffix}`
        }, 28)
        return
      }
    }

    if (element.innerHTML === original.html && original.text.length) {
      element.textContent = ''
      let index = 0
      const interval = window.setInterval(() => {
        element.textContent = original.text.slice(0, index)
        index += 1
        if (index > original.text.length) window.clearInterval(interval)
      }, Math.max(8, Math.min(22, 420 / original.text.length)))
      return
    }

    element.innerHTML = original.html
  }

  function revealElement(element, original) {
    if (element.matches('img')) {
      element.classList.remove('build-hidden')
      gsap.fromTo(element, { opacity: 0, scale: .985 }, { opacity: 1, scale: 1, duration: .55, ease: 'power2.out' })
    } else {
      revealText(element, original, .22)
    }
  }

  const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))

  async function buildLayer(element, index) {
    if (!element.isConnected) return
    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      element.classList.remove('build-hidden')
      gsap.set(element, { opacity: 1, visibility: 'visible' })
      builtLayers.add(element)
      updateProgress()
      return
    }

    const agent = cursorFor(rect)
    busyAgents.add(agent)
    const targetX = rect.left - 2
    const targetY = rect.top - 2
    agent.classList.remove('ibeam')
    gsap.killTweensOf(agent)
    await new Promise((resolve) => {
      gsap.to(agent, { x: targetX, y: targetY, duration: .34, ease: 'power2.inOut', onComplete: resolve })
    })

    const box = makeBox(element, rect)
    if (element.matches('.project-card, .comparison, blockquote, .built-card')) {
      const extra = agents.slice(0, activeAgentCount).filter((item) => item !== agent).slice(0, element.matches('.project-card') ? 2 : 3)
      extra.forEach((item, offset) => {
        gsap.to(item, { x: rect.left + rect.width * (.35 + offset * .25), y: rect.top + rect.height * (.25 + offset * .18), duration: .38, ease: 'power2.out' })
        gsap.delayedCall(.45, () => gsap.to(item, { x: rect.right - 30 - offset * 24, y: rect.bottom - 24, duration: .3 }))
      })
      agent.classList.add('ibeam')
    }

    await wait(280)
    revealElement(element, originals.get(element))
    gsap.to(box, { opacity: 0, scale: .98, duration: .18, delay: .08, onComplete: () => box.remove() })
    await wait(260)

    agent.classList.remove('ibeam')
    busyAgents.delete(agent)
    builtLayers.add(element)
    builtCount += 1
    updateProgress()
  }

  async function buildSection(root, name, agentCount) {
    if (startedSections.has(root)) return
    startedSections.add(root)
    activeBuildCount += 1
    filmBuildState.busy = true
    if (root === document.querySelector('.hero')) filmBuildState.heroFinished = false
    ensureAgents(agentCount)
    buildState.textContent = `Building · ${name}`
    buildState.classList.remove('live')

    if (root === document.querySelector('.hero')) {
      heroWord.classList.remove('build-hidden')
      heroWord.classList.remove('build-sign-wipe')
      void heroWord.offsetWidth
      heroWord.classList.add('build-sign-wipe')
      const wordRect = heroWord.getBoundingClientRect()
      gsap.to(agents[0], {
        x: wordRect.left,
        y: wordRect.top - 12,
        duration: .35,
        ease: 'power2.out'
      })
      gsap.to(agents[0], {
        x: wordRect.right - 20,
        y: wordRect.top - 12,
        duration: 1.05,
        delay: .35,
        ease: 'power1.inOut'
      })
      gsap.delayedCall(.32, () => {
        heroWord.classList.remove('build-sign-wipe')
      })
    }

    const sectionLayers = layers.filter((element) => root === element || root.contains(element))
    for (let index = 0; index < sectionLayers.length; index += activeAgentCount) {
      const batch = sectionLayers.slice(index, index + activeAgentCount)
      await Promise.all(batch.map((element, batchIndex) => buildLayer(element, index + batchIndex)))
      await wait(24)
    }

    activeBuildCount -= 1
    if (root === document.querySelector('.hero')) filmBuildState.heroFinished = true
    if (activeBuildCount === 0) filmBuildState.busy = false
    if (builtLayers.size >= layers.length) finishBuild()
  }

  function finishBuild() {
    if (finalState) return
    finalState = true
    buildState.textContent = 'Building · final frame'
    buildState.classList.remove('live')

    const centerX = window.innerWidth / 2
    const centerY = window.innerHeight / 2
    busyAgents.clear()
    const activeAgents = agents.slice(0, activeAgentCount)
    let remaining = activeAgents.length
    activeAgents.forEach((agent, index) => {
      gsap.to(agent, {
        x: centerX - 11 + (index - activeAgentCount / 2) * 3,
        y: centerY - 14 + (index % 3) * 4,
        opacity: index === activeAgentCount - 1 ? 1 : .28,
        duration: 1,
        delay: index * .015,
        ease: 'power3.inOut',
        onComplete: () => {
          remaining -= 1
          if (remaining !== 0) return
          const last = agents[activeAgentCount - 1]
          last.style.setProperty('--cursor', '#F2F1EE')
          agentCountLabel.textContent = `1 agent · ${layers.length} / ${layers.length} layers`
          buildState.textContent = 'Live'
          buildState.classList.add('live')
        }
      })
      if (index !== activeAgentCount - 1) agent.style.setProperty('--cursor', '#3B3B40')
    })
  }

  const hero = document.querySelector('.hero')
  const projectSection = document.querySelector('#projects')
  const aboutSection = document.querySelector('#about')
  const journeySection = document.querySelector('#journey')
  const contactSection = document.querySelector('#contact')
  const footer = document.querySelector('footer')

  buildSection(hero, 'Hero', 18)

  window.setTimeout(() => {
    if (builtLayers.size === 0 || builtLayers.size < layers.length) {
      layers.forEach((element) => {
        element.classList.remove('build-hidden')
        gsap.set(element, { opacity: 1, visibility: 'visible', scale: 1 })
        const original = originals.get(element)
        if (original && element.innerHTML !== original.html) element.innerHTML = original.html
      })
      heroWord.classList.remove('build-hidden')
      heroWord.classList.remove('build-sign-wipe')
      layers.forEach((element) => builtLayers.add(element))
      builtCount = layers.length
      updateProgress()
      activeBuildCount = 0
      filmBuildState.heroFinished = true
      filmBuildState.busy = false
      finishBuild()
    }
  }, 22000)

  ScrollTrigger.create({ trigger: projectSection, start: 'top 80%', onEnter: () => buildSection(projectSection, 'Projects', 20), once: true })
  ScrollTrigger.create({ trigger: aboutSection, start: 'top 80%', onEnter: () => buildSection(aboutSection, 'About', 22), once: true })
  ScrollTrigger.create({ trigger: journeySection, start: 'top 80%', onEnter: () => buildSection(journeySection, 'Journey', 22), once: true })
  ScrollTrigger.create({ trigger: contactSection, start: 'top 80%', onEnter: () => buildSection(contactSection, 'Contact', 22), once: true })

  const footerTrigger = () => {
    if (startedSections.has(footer)) return
    const rect = footer.getBoundingClientRect()
    if (rect.top <= window.innerHeight * .8) buildSection(footer, 'Footer', 22)
  }
  window.addEventListener('scroll', footerTrigger, { passive: true })

  window.addEventListener('scroll', () => {
    const activeRoot = [projectSection, aboutSection, journeySection, contactSection, footer].find((section) => {
      const rect = section.getBoundingClientRect()
      return rect.top < window.innerHeight * .55 && rect.bottom > 0
    })
    if (!activeRoot) return
    const unbuilt = layers.find((element) => activeRoot.contains(element) && element.classList.contains('build-hidden'))
    if (!unbuilt) return
    const rect = unbuilt.getBoundingClientRect()
    agents.slice(0, activeAgentCount).forEach((agent, index) => {
      if (busyAgents.has(agent)) return
      if (!gsap.isTweening(agent)) {
        gsap.to(agent, {
          x: rect.left + rect.width * (.15 + (index % 4) * .22),
          y: rect.top + rect.height * (.2 + (index % 3) * .24),
          duration: .45,
          ease: 'power2.out'
        })
      }
    })
  }, { passive: true })

  replayStatus.addEventListener('click', () => replayBuild())

  function replayBuild() {
    gsap.killTweensOf('*')
    builtCount = 0
    builtLayers.clear()
    finalState = false
    activeBuildCount = 0
    filmBuildState.heroFinished = false
    filmBuildState.busy = true
    activeAgentCount = 18
    ensureAgents(18)
    progressLine.style.width = '0%'
    buildState.textContent = 'Building'
    buildState.classList.remove('live')

    layers.forEach((element) => {
      element.classList.add('build-hidden')
      const original = originals.get(element)
      element.innerHTML = original.html
      gsap.set(element, { opacity: 0, visibility: 'hidden', scale: 1 })
    })

    heroWord.classList.remove('build-sign-wipe')
    startedSections.delete(hero)
    startedSections.delete(projectSection)
    startedSections.delete(aboutSection)
    startedSections.delete(journeySection)
    startedSections.delete(contactSection)
    startedSections.delete(footer)

    agents.forEach((agent, index) => {
      agent.style.opacity = '1'
      agent.style.setProperty('--cursor', cursorColours[index % cursorColours.length])
      gsap.set(agent, { x: 24 + 42 + (index % 6) * 18, y: 150 + (index % 9) * 38 })
    })

    lenis.scrollTo(hero, { immediate: true })
    gsap.delayedCall(.15, () => buildSection(hero, 'Hero', 18))
  }
}

let filmEnabled = window.location.search.includes('film')
let filmFrame = 0
let lastFilmTime = 0
let sweepStarted = false
let sweepActive = false

function setFilmMode(enabled) {
  filmEnabled = enabled
  document.body.classList.toggle('film-mode', enabled)
  if (enabled) {
    lenis.stop()
    lastFilmTime = performance.now()
    cancelAnimationFrame(filmFrame)
    filmFrame = requestAnimationFrame(autoScrollFilm)
  } else {
    lenis.start()
    cancelAnimationFrame(filmFrame)
  }
}

function sweepComparison() {
  if (sweepStarted) return
  sweepStarted = true
  sweepActive = true
  const state = { value: 0 }
  gsap.to(state, {
    value: 100,
    duration: 2.8,
    ease: 'power1.inOut',
    onUpdate: () => {
      const percent = state.value
      comparison.style.setProperty('--split', `${percent}%`)
      live.style.clipPath = `inset(0 ${100 - percent}% 0 0)`
      line.style.left = `${percent}%`
    },
    onComplete: () => { sweepActive = false }
  })
}

function autoScrollFilm(now) {
  if (!filmEnabled) return

  const deltaSeconds = Math.min((now - lastFilmTime) / 1000, 0.05)
  lastFilmTime = now

  const comparisonRect = comparison.getBoundingClientRect()
  const comparisonVisible = comparisonRect.top < window.innerHeight * .72 && comparisonRect.bottom > window.innerHeight * .2
  if (comparisonVisible) sweepComparison()

  let speed = 190
  if (!window.__portfolioBuildState.heroFinished) speed = 0
  else if (window.__portfolioBuildState.busy) speed = 110
  else if (sweepActive) speed = 8

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const nextY = Math.min(maxScroll, window.scrollY + speed * deltaSeconds)
  window.scrollTo(0, nextY)

  if (nextY < maxScroll) filmFrame = requestAnimationFrame(autoScrollFilm)
  else sweepActive = false
}

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'f' && !event.repeat) setFilmMode(!filmEnabled)
})

if (filmEnabled) setFilmMode(true)
