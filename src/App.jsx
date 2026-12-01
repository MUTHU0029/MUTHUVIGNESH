import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import Hero3DScene from './Hero3DScene.jsx'
import projectGrain from './assets/project-grain-photo.jpg'
import projectAlert from './assets/project-alert-photo.jpg'
import projectRobot from './assets/project-robot-photo.jpg'
import {
  ArrowRight, Award, BadgeCheck, Download, Mail,
  Menu, X, CircuitBoard, Radio, BookOpen,
  MapPin, Phone, GraduationCap, Calendar
} from 'lucide-react'

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55 }
}

const socialLinks = {
  linkedin: 'https://www.linkedin.com/in/',
  github: 'https://github.com/'
}

function SectionTitle({ eyebrow, title, id }) {
  return (
    <motion.div {...fade}>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2 className="section-heading" id={id}>{title}</h2>
    </motion.div>
  )
}

function ArchitectureLayer({ title, index, activeLayer, progress, layerCount }) {
  const layerTransform = useTransform(
    progress,
    (value) => `translateZ(${index * (14 + value * 92)}px)`
  )

  return (
    <motion.div
      className={`architecture-layer ${activeLayer === index ? 'active' : ''}`}
      style={{ transform: layerTransform, zIndex: layerCount - index }}
    >
      {title}
    </motion.div>
  )
}

function LayerStackSection({ id, eyebrow, heading, hint, layers }) {
  const sectionRef = useRef(null)
  const [activeLayer, setActiveLayer] = useState(0)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end']
  })
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })
  const stackTransform = useTransform(
    progress,
    (value) => `translateY(${20 + value * 40}px) rotateX(58deg) rotateZ(${-40 + value * 80}deg)`
  )

  useMotionValueEvent(progress, 'change', (value) => {
    const nextLayer = Math.min(layers.length - 1, Math.floor(value * layers.length))
    setActiveLayer((currentLayer) => currentLayer === nextLayer ? currentLayer : nextLayer)
  })

  return (
    <section className="architecture-section" id={id} ref={sectionRef}>
      <div className="architecture-sticky">
        <div className="container architecture-layout">
          <div className="architecture-copy">
            <div className="eyebrow">{eyebrow}</div>
            <h2 className="section-heading">{heading}</h2>
            <p className="architecture-hint">{hint}</p>
            <div className="architecture-legend">
              {layers.map(([title, detail], index) => (
                <div className={`architecture-legend-item ${activeLayer === index ? 'active' : ''}`} key={title}>
                  <strong>0{index + 1} · {title}</strong>
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            className={`architecture-scene ${id === 'skills' ? 'skills-architecture-scene' : ''}`}
            aria-label={`${eyebrow} layers in 3D`}
          >
            <motion.div className="architecture-stack" style={{ transform: stackTransform }}>
              {layers.map(([title], index) => (
                <ArchitectureLayer
                  key={title}
                  title={title}
                  index={index}
                  activeLayer={activeLayer}
                  progress={progress}
                  layerCount={layers.length}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const heroParagraph = 'I’m Muthuvignesh, an Electronics and Communication Engineering student passionate about developing embedded systems, firmware, IoT applications, and robotics solutions that solve real-world problems.'
  const [heroText, setHeroText] = useState('')
  const projectsTrackRef = useRef(null)
  const educationPathRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const { scrollYProgress: educationScrollProgress } = useScroll({
    target: educationPathRef,
    offset: ['start 80%', 'end 35%']
  })
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 })
  const educationPathProgress = useSpring(educationScrollProgress, { stiffness: 90, damping: 24, restDelta: 0.001 })
  const revealInDepth = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 42, rotateX: 9, scale: 0.96 },
    whileInView: { opacity: 1, y: 0, rotateX: 0, scale: 1 },
    viewport: { once: true, amount: 0.25 },
    transition: { duration: 0.7, delay, ease: [0.2, 0.75, 0.25, 1] }
  })
  const revealEducation = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, x: -28 },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.65, delay, ease: [0.2, 0.75, 0.25, 1] }
  })

  useEffect(() => {
    if (reduceMotion) {
      setHeroText(heroParagraph)
      return undefined
    }

    let characterIndex = 0
    let timeoutId
    setHeroText('')

    const typeNextCharacter = () => {
      characterIndex += 1
      setHeroText(heroParagraph.slice(0, characterIndex))
      if (characterIndex < heroParagraph.length) {
        const previousCharacter = heroParagraph[characterIndex - 1]
        const nextCharacter = heroParagraph[characterIndex]
        let delay = 20 + Math.random() * 28

        if (/[,.]/.test(previousCharacter)) {
          delay += 60 + Math.random() * 90
        } else if (previousCharacter === ' ') {
          delay *= 0.65
        } else if (/[A-Z]/.test(nextCharacter)) {
          delay += 8
        } else if (Math.random() < 0.025) {
          delay += 90 + Math.random() * 120
        }

        timeoutId = window.setTimeout(typeNextCharacter, delay)
      }
    }

    timeoutId = window.setTimeout(typeNextCharacter, 350)
    return () => window.clearTimeout(timeoutId)
  }, [heroParagraph, reduceMotion])

  useEffect(() => {
    const track = projectsTrackRef.current
    if (!track) return
    const scrollSurface = track.closest('#projects') || track

    let lastWheelTime = Number.NEGATIVE_INFINITY
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const handleWheel = (event) => {
      if (event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return

      const maxScrollLeft = track.scrollWidth - track.clientWidth
      const movingRight = event.deltaY > 0
      const canMove = movingRight
        ? track.scrollLeft < maxScrollLeft - 1
        : track.scrollLeft > 1
      if (!canMove) return

      event.preventDefault()
      const now = window.performance.now()
      if (now - lastWheelTime < 650) return

      lastWheelTime = now
      const nextLeft = movingRight
        ? Math.min(track.scrollLeft + track.clientWidth, maxScrollLeft)
        : Math.max(track.scrollLeft - track.clientWidth, 0)
      track.scrollTo({
        left: nextLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      })
    }

    scrollSurface.addEventListener('wheel', handleWheel, { passive: false })
    return () => scrollSurface.removeEventListener('wheel', handleWheel)
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frameId = 0
    const updateDepth = () => {
      document.querySelectorAll('[data-scroll-3d]').forEach((element) => {
        const rect = element.getBoundingClientRect()
        const progress = Math.max(0, Math.min(1, 1 - ((rect.top + rect.height * 0.5) / window.innerHeight)))
        element.style.setProperty('--scroll-progress', progress.toFixed(3))
        element.style.setProperty('--scroll-rotate', `${((0.5 - progress) * 12).toFixed(2)}deg`)
        element.style.setProperty('--scroll-offset-y', `${((0.5 - progress) * 18).toFixed(2)}px`)
        element.style.setProperty('--scroll-depth', `${(-24 + progress * 48).toFixed(2)}px`)
        element.style.setProperty('--scroll-scale', (0.96 + progress * 0.04).toFixed(3))
        element.style.setProperty('--board-y', `${(8 + progress * 8).toFixed(2)}deg`)
        element.style.setProperty('--board-x', `${(-12 + progress * 20).toFixed(2)}deg`)
      })
      frameId = 0
    }
    const requestUpdate = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updateDepth)
    }

    updateDepth()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      if (frameId) window.cancelAnimationFrame(frameId)
    }
  }, [])

  const navItems = ['Home','About','Skills','Projects','Experience','Achievements','Contact']
  const skillLayers = [
    ['Protocols and Peripherals', 'UART · I2C · SPI · RS 232 · CAN · ADC · DAC · PWM · Timers · Interrupts'],
    ['Microcontroller/Microprocessor', 'ARM · Arduino · ESP32 · Raspberry Pi · Jetson Nano'],
    ['Programming Languages', 'Embedded C · C · C++ · Python · Java'],
    ['Platforms / Tools', 'Linux · RTOS · GitHub · VS Code · MATLAB · Arduino IDE · EasyEDA'],
    ['Database Management Systems', 'MongoDB · Firebase · Firestore · MySQL']
  ]

  const handleNavClick = (event, item) => {
    setMenuOpen(false)
    const sectionId = item.toLowerCase()
    if (!['about', 'experience', 'achievements', 'contact'].includes(sectionId)) return

    const section = document.getElementById(sectionId)
    const content = sectionId === 'contact'
      ? section?.querySelector('.contact-panel')
      : section?.querySelector('.container')
    if (!section || !content) return

    event.preventDefault()
    window.history.pushState(null, '', `#${sectionId}`)

    const contentRect = content.getBoundingClientRect()
    const navBottom = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 0
    const availableHeight = window.innerHeight - navBottom - 32
    const targetTop = contentRect.height <= availableHeight
      ? window.scrollY + contentRect.top + contentRect.height / 2 - window.innerHeight / 2
      : window.scrollY + contentRect.top - navBottom - 16

    window.scrollTo({
      top: Math.max(0, Math.min(targetTop, document.documentElement.scrollHeight - window.innerHeight)),
      behavior: 'smooth'
    })
  }

  let heroCharacterIndex = 0
  const heroCopySegments = heroParagraph.split(/(\s+)/).map((word, wordIndex) => {
    const wordStart = heroCharacterIndex
    heroCharacterIndex += word.length

    return (
      <span className={/^\s+$/.test(word) ? undefined : 'hero-copy-word'} key={wordIndex}>
        {word.split('').map((character, index) => {
          const currentIndex = wordStart + index

          return (
            <span
              key={index}
              style={{ visibility: currentIndex < heroText.length ? 'visible' : 'hidden' }}
            >
              {character}
              {!reduceMotion && currentIndex + 1 === heroText.length && <span className="typing-cursor" />}
            </span>
          )
        })}
      </span>
    )
  })

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: scrollProgress }} aria-hidden="true" />
      <header className="nav-wrap">
        <nav className="nav container" aria-label="Primary navigation">
          <a className="logo" href="#home" aria-label="Muthu Vignesh home">MUTHUVIGNESH K</a>
          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {navItems.map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={(event) => handleNavClick(event, item)}>{item}</a>
            ))}
            <a className="nav-resume" href="/MUTHUVIGNESH K.pdf" download>
              <Download size={15} /> Resume
            </a>
          </div>
          <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>
      </header>

      <main>
        <section className="container hero" id="home">
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.65}}>
            <div className="hero-label">ECE ENGINEER </div>
            <h1>
              <span className="hero-heading-line">Building Intelligent</span>
              <span className="hero-heading-line">Systems.</span>
              <span className="hero-heading-line hero-heading-accent">Bridging Hardware</span>
              <span className="hero-heading-line hero-heading-accent">&amp; Software.</span>
            </h1>
            <p className="hero-copy" aria-label={heroParagraph}>
              <span className="hero-copy-reserve" aria-hidden="true">{heroParagraph}</span>
              <span className="hero-copy-typed" aria-hidden="true">
                {heroText.length === 0 && !reduceMotion && <span className="typing-cursor" />}
                {heroCopySegments}
              </span>
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#projects">Explore My Work <ArrowRight size={16}/></a>
              <a className="btn btn-secondary" href="/MUTHUVIGNESH K.pdf" download><Download size={16}/> Download Resume</a>
            </div>
            <div className="social-row">
              <a className="icon-link" href={socialLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.47-.28-5.06-1.24-5.06-5.5 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.27-2.6 5.21-5.08 5.49.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
              </a>
              <a className="icon-link" href={socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.44-2.13 2.94v5.67H9.35V8.98h3.42v1.57h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V8.98h3.56v11.47ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.44c.98 0 1.79-.77 1.79-1.72V1.72C24 .77 23.2 0 22.22 0Z"/></svg>
              </a>
              <a className="icon-link" href="mailto:muthuofficial29@gmail.com" aria-label="Email Muthu"><Mail size={18}/></a>
            </div>
          </motion.div>

          <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} transition={{duration:.8,delay:.12}}>
            <Hero3DScene />
          </motion.div>
        </section>

        <section className="section section-soft" id="about">
          <div className="container">
            <div className="about-grid about-editorial">
              <motion.div className="about-heading" {...fade}>
                <div className="eyebrow">Profile</div>
                <h2 className="section-heading">Beyond the <span>Circuit.</span></h2>
              </motion.div>
              <div className="about-content">
                <motion.div className="about-copy" {...fade}>
                  <p className="about-lead"><strong>Electronics & Communication Engineering</strong> is where I connect embedded firmware with the physical world — through microcontrollers, sensors, wireless communication, and robotics.</p>
                  <p className="personal-note">“I enjoy understanding how things work at the hardware level and transforming those ideas into functional, intelligent systems.”</p>
                </motion.div>
                <motion.div className="focus-grid" {...fade}>
                {[
                  ['01','Embedded Systems','Microcontrollers, peripherals and real-time hardware behavior.'],
                  ['02','Firmware Development','Efficient C/C++ software for connected embedded platforms.'],
                  ['03','IoT & Connectivity','Sensor networks and practical communication architectures.'],
                  ['04','Robotics & Automation','Control, sensing and remote operation of robotic systems.']
                ].map(([n,title,desc]) => (
                  <article className="focus-item" key={n}>
                    <span>{n}</span>
                    <div><h3>{title}</h3><p>{desc}</p></div>
                  </article>
                ))}
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <LayerStackSection
          id="skills"
          eyebrow="Technical Stack"
          heading="Hardware to cloud, layer by layer."
          hint="Scroll to explore the skill layers."
          layers={skillLayers}
        />

        <section className="section section-soft" id="projects">
          <div className="container">
            <SectionTitle eyebrow="Selected Work" title={<>Projects built for <span>real-world impact.</span></>} />
            <div
              className="projects-grid"
              ref={projectsTrackRef}
              role="region"
              aria-label="Project showcase"
              tabIndex={0}
            >
              <motion.article className="project-card featured" {...revealInDepth()}>
                <div className="project-art" data-scroll-3d><img className="project-illustration" src={projectGrain} alt="Close-up view of harvested wheat grains" /></div>
                <div className="project-body">
                  <div className="project-category">Embedded Systems | IoT | Agriculture Technology</div>
                  <h3>Smart Grain Post-Harvest Monitoring System</h3>
                  <p>A solar-powered IoT monitoring system designed to help rural farmers protect stored grains from spoilage.</p>
                  <div className="project-details">
                    <div><strong>Problem</strong><span>Storage conditions can cause crop spoilage.</span></div>
                    <div><strong>Contribution</strong><span>System development and sensor-based monitoring.</span></div>
                  </div>
                  <div className="tech-row"><span>Embedded C</span><span>IoT</span><span>Sensors</span><span>Cloud</span></div>
                  <div className="project-actions"><a className="btn btn-primary" href="#contact">Learn More <ArrowRight size={14}/></a></div>
                </div>
              </motion.article>

              <motion.article className="project-card" {...revealInDepth()}>
                <div className="project-art" data-scroll-3d><img className="project-illustration" src={projectAlert} alt="Modern vehicle dashboard and in-car navigation system" /></div>
                <div className="project-body">
                  <div className="project-category">Embedded Systems | IoT | Vehicle Safety</div>
                  <h3>Automatic Accident Alerting System</h3>
                  <p>An embedded IoT system that detects vehicle collisions and sends GPS-based emergency notifications.</p>
                  <div className="tech-row"><span>Embedded Systems</span><span>GPS</span><span>IoT</span><span>Web Dashboard</span></div>
                  <div className="project-actions"><a className="btn btn-secondary" href="#contact">Learn More <ArrowRight size={14}/></a></div>
                </div>
              </motion.article>

              <motion.article className="project-card" {...revealInDepth()}>
                <div className="project-art" data-scroll-3d><img className="project-illustration" src={projectRobot} alt="Mobile inspection robot with cameras and environmental sensors" /></div>
                <div className="project-body">
                  <div className="project-category">Robotics | Embedded Systems | Remote Control</div>
                  <h3>Smart Bomb Disposal Robot</h3>
                  <p>A remotely operated robotic system for hazardous-environment navigation, surveillance and controlled object handling.</p>
                  <div className="tech-row"><span>Robotics</span><span>IoT</span><span>Mobile Interface</span><span>Live Video</span></div>
                  <div className="project-actions"><a className="btn btn-secondary" href="#contact">Learn More <ArrowRight size={14}/></a></div>
                </div>
              </motion.article>
            </div>
            <div className="projects-scroll-cue" aria-hidden="true">
              <span>Scroll down to explore projects</span>
              <ArrowRight size={16}/>
            </div>
          </div>
        </section>

        <section className="section" id="experience">
          <div className="container">
            <SectionTitle eyebrow="Experience" title={<>Applied learning in <span>industry.</span></>} />
            <motion.div className="timeline" {...fade}>
              {[
                ['January 2025 – February 2025','BETA TECHNOLOGIES INDIA PVT LTD','Coimbatore','Hands-on Embedded C and Python, microcontroller programming, sensor and motor driver interfacing, and hardware-software integration.'],
                ['June 2025 – July 2025','TECHUC AUTOMATION','Coimbatore','Worked on embedded systems and IoT automation, integrating microcontrollers with sensors and communication modules.']
              ].map(([date,company,place,desc]) => (
                <div className="timeline-item" key={company}>
                  <div className="timeline-date">{date}</div>
                  <div className="timeline-content"><h3>{company}</h3><p><MapPin size={13} style={{display:'inline',marginRight:6}}/> {place}</p><p>{desc}</p></div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="section section-soft" id="achievements">
          <div className="container">
            <SectionTitle eyebrow="Recognition" title={<>Achievements & <span>involvement.</span></>} />
            <motion.div className="achievement-grid" {...fade}>
              {[
                [Award,'IEEE Paper Publication','AI-Based Integrated Assistant for Empowering Differently Abled'],
                [BadgeCheck,'Innovsense 2025 Winner','Best Genesis Product Category'],
                [CircuitBoard,'IEEE Funded Project','Contributing to an IEEE-funded project focused on smart grain storage monitoring'],
                [Radio,'IEEE Executive Member','Electron Devices Society, KPRIET Student Branch']
              ].map(([Icon,title,text], index) => (
                <motion.article className="achievement-card" key={title} {...revealInDepth(index * 0.08)}>
                  <Icon/><h3>{title}</h3><p>{text}</p>
                </motion.article>
              ))}
            </motion.div>
            <div className="certification-grid certification-editorial">
              <motion.div className="certification-heading" {...fade}>
                <div className="eyebrow">Courses</div>
                <h2 className="section-heading">Certifications.</h2>
              </motion.div>
              <motion.div className="cert-row" {...fade}>
                {[
                  'Microchip - ARM Cortex - M architecture',
                  'NPTEL – Industry 4.0 and IIoT',
                  'MongoDB Associate Developer',
                  'Hackerrank - Problem solving, Python, Java'
                ].map((cert, index) => (
                  <motion.div className="cert" key={cert} {...revealInDepth(index * 0.07)}>
                    <BookOpen />
                    <span>{cert}</span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        <section className="section" id="education">
          <div className="container">
            <div className="education-grid education-editorial">
              <motion.div className="education-heading" {...fade}>
                <div className="eyebrow">Education</div>
                <h2 className="section-heading">Academic <span>foundation.</span></h2>
              </motion.div>
              <div className="education-content" ref={educationPathRef}>
                <div className="education-path" aria-hidden="true">
                  <motion.span
                    className="education-path-progress"
                    style={{ scaleY: reduceMotion ? 1 : educationPathProgress }}
                  />
                </div>
                <motion.article className="education-item" {...revealEducation()}>
                  <GraduationCap />
                  <div>
                    <h3>KPR Institute of Engineering and Technology</h3>
                    <p>B.E. Electronics and Communication Engineering</p>
                    <strong>2023 – 2027</strong>
                  </div>
                </motion.article>
                <motion.article className="education-item" {...revealEducation(0.12)}>
                  <Calendar />
                  <div>
                    <h3>Infant Jesus Matriculation HSS</h3>
                    <p>HSC — 2022–2023</p>
                    <p>SSLC — 2020–2021</p>
                  </div>
                </motion.article>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-soft process-section">
          <div className="container">
            <SectionTitle eyebrow="Method" title={<>From first sketch to <span>reliable systems.</span></>} />
            <p className="process-intro">A practical, hardware-first approach to turning engineering ideas into working prototypes.</p>
            <motion.div className="process-grid" {...fade}>
              {[
                ['01','Understand','Set the requirements, operating conditions, and constraints before choosing a solution.'],
                ['02','Prototype','Test the core idea with microcontrollers, sensors, and focused experiments.'],
                ['03','Integrate','Bring firmware, hardware, and communication together as one system.'],
                ['04','Verify','Test real-world behavior, refine reliability, and document what works.']
              ].map(([number,title,description]) => (
                <article className="process-step" key={number}>
                  <span className="process-index">{number}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </motion.div>
            <div className="learning-row">
              <span className="learning-label">Currently exploring</span>
              <div className="exploring">
                {['Embedded Linux','FreeRTOS','ARM Cortex','Robotics','IoT Architecture','Firmware Debugging'].map(topic => <span key={topic}>{topic}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="contact">
          <div className="container">
            <motion.div className="contact-panel" {...fade}>
              <div className="contact-intro">
                <div className="eyebrow">Let’s connect</div>
                <h2>Have an interesting engineering challenge?</h2>
                <p>Whether it’s embedded development, firmware, IoT, robotics, or an exciting engineering opportunity, I’d love to connect.</p>
                <div className="contact-location"><MapPin size={15}/> Coimbatore, India</div>
              </div>
              <div className="contact-details">
                <div className="contact-list-label">Get in touch</div>
                <div className="contact-links">
                  <a className="contact-link" href="https://mail.google.com/mail/?view=cm&fs=1&to=muthuofficial29%40gmail.com" target="_blank" rel="noreferrer">
                    <span className="contact-link-copy"><span>Email</span><strong>muthuofficial29@gmail.com</strong></span>
                    <ArrowRight size={17}/>
                  </a>
                  <a className="contact-link" href="tel:+918148231583">
                    <span className="contact-link-copy"><span>Phone</span><strong>+91 8148231583</strong></span>
                    <ArrowRight size={17}/>
                  </a>
                  <a className="contact-link" href={socialLinks.linkedin} target="_blank" rel="noreferrer">
                    <span className="contact-link-copy"><span>Professional network</span><strong>LinkedIn</strong></span>
                    <ArrowRight size={17}/>
                  </a>
                  <a className="contact-link" href={socialLinks.github} target="_blank" rel="noreferrer">
                    <span className="contact-link-copy"><span>Code and projects</span><strong>GitHub</strong></span>
                    <ArrowRight size={17}/>
                  </a>
                </div>
              </div>
            </motion.div>
            <footer className="footer"><span>© 2026 Muthu Vignesh K</span><span>Coimbatore, India · ECE · Embedded Systems</span></footer>
          </div>
        </section>
      </main>
    </>
  )
}

export default App
