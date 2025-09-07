import { useEffect, useMemo, useRef, useState } from 'react'

function useTypingCycle(list) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const current = useMemo(() => list[index], [index, list])

  useEffect(() => {
    const tick = () => {
      const target = current
      if (isDeleting) {
        setText(prev => prev.slice(0, Math.max(prev.length - 1, 0)))
        if (text.length === 0) {
          setIsDeleting(false)
          setIndex((index + 1) % list.length)
        }
      } else {
        setText(target.slice(0, text.length + 1))
        if (text.length + 1 === target.length) {
          setTimeout(() => setIsDeleting(true), 1500)
        }
      }
    }
    const speed = isDeleting ? 70 : 120
    const id = setTimeout(tick, speed)
    return () => clearTimeout(id)
  }, [text, isDeleting, current, index, list])

  return text
}

function useProgressAnimation() {
  const [isVisible, setIsVisible] = useState(false)
  const [animatedValues, setAnimatedValues] = useState({})
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
          // Animer les barres de progression avec un délai
          const skills = [
            { name: 'JS', value: 50 },
            { name: 'PHP', value: 50 },
            { name: 'PYTHON', value: 50 },
            { name: 'MYSQL', value: 50 }
          ]
          
          skills.forEach((skill, index) => {
            setTimeout(() => {
              setAnimatedValues(prev => ({
                ...prev,
                [skill.name]: skill.value
              }))
            }, index * 200) // Délai de 200ms entre chaque barre
          })
        }
      },
      { threshold: 0.3 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  return { ref, animatedValues, isVisible }
}

function App() {
  const [dark, setDark] = useState(() => {
    try {
      const stored = localStorage.getItem('theme')
      if (stored) return stored === 'dark'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch (_) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const typing = useTypingCycle(['Full Stack Developer', 'Web Designer', 'UI/UX Designer'])
  const sectionsRef = useRef({})
  const { ref: progressRef, animatedValues } = useProgressAnimation()

  const handleEmailClick = (subject) => {
    const email = 'othmane.belhouari20@ump.ac.ma'
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}`
    
    try {
      window.location.href = mailtoLink
    } catch (error) {
      // Fallback: copier l'email dans le presse-papiers
      navigator.clipboard.writeText(email).then(() => {
        alert(`Email copié dans le presse-papiers: ${email}`)
      }).catch(() => {
        alert(`Mon email: ${email}`)
      })
    }
  }

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch (_) {}
  }, [dark])

  // Appliquer le thème au chargement initial
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  // Sync with OS theme changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => {
      const stored = localStorage.getItem('theme')
      if (!stored) setDark(e.matches)
    }
    if (mq && mq.addEventListener) mq.addEventListener('change', onChange)
    else if (mq && mq.addListener) mq.addListener(onChange)
    return () => {
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onChange)
      else if (mq && mq.removeListener) mq.removeListener(onChange)
    }
  }, [])

  // Scroll progress
  useEffect(() => {
    const bar = document.getElementById('scroll-progress')
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0
      if (bar) bar.style.width = `${percent}%`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Active link on scroll
  const [active, setActive] = useState('home')
  useEffect(() => {
    const ids = ['home','about','services','portfolio','contact']
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id)
            entry.target.classList.add('reveal-visible')
          }
        })
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    )
    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const navLink = (href, icon, label) => (
    <a
      key={href}
      href={`#${href}`}
      onClick={() => setMenuOpen(false)}
      className={`relative flex items-center gap-3 px-4 py-2 rounded-lg font-semibold transition-colors ${active===href ? 'text-rose-600' : 'text-neutral-800 dark:text-neutral-100'} hover:bg-rose-500 hover:text-white`}
    >
      <i className={`${icon} w-5 text-inherit`}></i>
      {label}
      {active===href && <span className="absolute inset-y-0 left-0 w-1 bg-rose-600 rounded-r"></span>}
    </a>
  )


  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100">      
      {/* Aside */}
      <aside className={`fixed top-0 left-0 h-screen bg-white dark:bg-neutral-800 shadow-md w-64 z-40 transition-all ${menuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between md:justify-center">
          <a href="#home" className="text-3xl font-extrabold tracking-widest text-neutral-900 dark:text-neutral-100">
            <span className="font-[\'Clicker Script\'] text-4xl text-rose-600">A</span>tlas
          </a>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setDark(!dark)} 
              className="p-2 rounded-lg bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-colors"
              aria-label={dark ? "Passer au mode clair" : "Passer au mode sombre"}
              title={dark ? "Passer au mode clair" : "Passer au mode sombre"}
            >
              <i className={`fa ${dark ? 'fa-sun' : 'fa-moon'} text-lg`}></i>
            </button>
            <button className="md:hidden text-2xl" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <i className="fa fa-times"></i>
            </button>
          </div>
        </div>
        <nav className="px-4 flex flex-col gap-3">
          {navLink('home','fa fa-home','Home')}
          {navLink('about','fa fa-user','About')}
          {navLink('services','fa fa-list','Services')}
          {navLink('portfolio','fa fa-briefcase','Portfolio')}
          {navLink('contact','fa fa-comments','Contact')}
        </nav>
        
      </aside>

      {/* Toggler */}
      <div className="md:hidden fixed top-4 left-4 z-50 flex items-center gap-2">
        <button 
          onClick={() => setDark(!dark)} 
          className="h-10 w-10 rounded-md border border-neutral-300 bg-white dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          aria-label={dark ? "Passer au mode clair" : "Passer au mode sombre"}
          title={dark ? "Passer au mode clair" : "Passer au mode sombre"}
        >
          <i className={`fa ${dark ? 'fa-sun' : 'fa-moon'}`}></i>
        </button>
        <button onClick={() => setMenuOpen(true)} className="h-10 w-12 rounded-md border border-neutral-300 bg-white dark:bg-neutral-800 flex items-center justify-center">
          <span className="h-0.5 w-5 bg-rose-600 relative before:content-[''] before:absolute before:-top-2 before:h-0.5 before:w-5 before:bg-rose-600 after:content-[''] after:absolute after:top-2 after:h-0.5 after:w-5 after:bg-rose-600"></span>
        </button>
      </div>

      {/* Overlay */}
      {menuOpen && <div onClick={() => setMenuOpen(false)} className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 md:hidden"></div>}

      {/* Scroll progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-transparent z-50 md:pl-64">
        <div id="scroll-progress" className="h-full bg-rose-600 w-0"></div>
      </div>

      {/* Main */}
      <main className="md:pl-64 p-6 space-y-6">
        {/* Home */}
        <section id="home" className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-sm">
          <div className="grid md:grid-cols-5 gap-6 items-center">
            <div className="md:col-span-3">
              <h3 className="text-xl md:text-2xl font-semibold mb-2">Hello, my name is <span className="text-rose-600">Belhouari Othmane</span></h3>
              <h3 className="text-2xl md:text-3xl font-bold mb-4">I'm a <span className="text-rose-600 border-r-2 border-rose-600 pr-1">{typing}</span></h3>
              <p className="text-neutral-600 dark:text-neutral-300 mb-6">I'm a passionate Full Stack Developer with the ability to build complete web applications from the user interface to the database. I enjoy solving complex problems, exploring new technologies, and delivering fast, scalable, and well-structured solutions.</p>
              <a href="mailto:othmane.belhouari20@ump.ac.ma" className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-rose-600 text-white font-semibold hover:bg-rose-700 transition-colors">Hire Me</a>
            </div>
            <div className="md:col-span-2 flex justify-center">
              <img alt="Profile" src="/img/PROFIL.png" className="h-80 w-auto rounded-lg shadow-md img-float" />
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-2xl font-bold mb-6">About Me</h3>
          <p className="text-neutral-600 dark:text-neutral-300 mb-6">I'm a dedicated Full Stack Developer with strong skills in both frontend and backend technologies. I enjoy building dynamic, responsive web applications that provide seamless user experiences.</p>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              {[
                ['Birthday','25 August 2002'],
                ['Age','22'],
                ['Email','othmane.belhouari20@ump.ac.ma'],
                ['Phone','+212 6 20 46 73 42'],
                ['Address','Oujda, Morocco'],
                ['Degree','TS'],
                ['Freelance','Available'],
                ['Languages','Arabic, French, English'],
              ].map(([k,v]) => (
                <p key={k} className="font-semibold border-b border-neutral-200 dark:border-neutral-700 pb-2">{k}: <span className="font-normal text-neutral-600 dark:text-neutral-300 ml-1">{v}</span></p>
              ))}
              <div className="flex gap-3 pt-2">
                <a
                  href="/cv.pdf"
                  download="Belhouari_Othmane_CV.pdf"
                  className="px-5 py-3 rounded-full bg-rose-600 text-white font-semibold"
                  aria-label="Télécharger mon CV en PDF"
                >
                  Download CV
                </a>
                <a href="mailto:othmane.belhouari20@ump.ac.ma" className="px-5 py-3 rounded-full bg-rose-600 text-white font-semibold hover:bg-rose-700 transition-colors">Hire Me</a>
              </div>
            </div>
            <div ref={progressRef} className="space-y-5">
              {[
                ['JS',50],['PHP',50],['PYTHON',50],['MYSQL',50]
              ].map(([label, val], index) => (
                <div key={label} className="group">
                  <div className="flex justify-between items-center mb-2">
                    <div className="text-center font-semibold text-neutral-900 dark:text-neutral-100 transition-all duration-300 group-hover:text-rose-600">
                      {label}
                    </div>
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {animatedValues[label] || 0}%
                    </div>
                  </div>
                  <div className="h-3 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden relative progress-bar">
                    <div 
                      className="h-full bg-gradient-to-r from-rose-500 to-rose-600 rounded-full progress-bar-animated"
                      style={{ 
                        width: `${animatedValues[label] || 0}%`,
                        '--target-width': `${val}%`,
                        animationDelay: `${index * 200}ms`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div>
              <h4 className="text-xl font-bold mb-4">Education</h4>
              <div className="space-y-6">
                <div>
                  <div className="text-sm text-neutral-500 mb-1"><i className="fa fa-calendar mr-2"></i>2023-2025</div>
                  <div className="font-bold">Specialized Technician in Full Stack Development</div>
                  <p className="text-neutral-600 dark:text-neutral-300">Studied software development with a focus on both front-end and back-end technologies.</p>
                </div>
                <div>
                  <div className="text-sm text-neutral-500 mb-1"><i className="fa fa-calendar mr-2"></i>2020-2022</div>
                  <div className="font-bold">Bachelor in Computer Science</div>
                  <p className="text-neutral-600 dark:text-neutral-300">Studied computer science fundamentals including algorithms, data structures, and programming languages.</p>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-4">Experience</h4>
              <div className="space-y-6">
                <div>
                  <div className="text-sm text-neutral-500 mb-1"><i className="fa fa-calendar mr-2"></i>2024-Present</div>
                  <div className="font-bold">Full Stack Developer Intern</div>
                  <p className="text-neutral-600 dark:text-neutral-300">Developed and maintained web applications using modern technologies.</p>
                </div>
                <div>
                  <div className="text-sm text-neutral-500 mb-1"><i className="fa fa-calendar mr-2"></i>2023-2024</div>
                  <div className="font-bold">Web Development Trainee</div>
                  <p className="text-neutral-600 dark:text-neutral-300">Built several projects using HTML, CSS, JavaScript, and PHP.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-sm reveal">
          <h3 className="text-2xl font-bold mb-6">Services</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ['fa fa-mobile-alt','Web Design','Creating modern, responsive, and user-friendly web designs.'],
              ['fa fa-laptop-code','Web Development','Building robust and scalable web applications.'],
              ['fa fa-database','Database Management','Designing and managing efficient databases.'],
              ['fas fa-brain','Artificial Intelligence','Developing AI-powered solutions and automations.'],
              ['fas fa-code-branch','API Development','Designing and implementing secure, scalable APIs.'],
              ['fas fa-tachometer-alt','Performance Optimization','Improving speed with optimization and caching.'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="rounded-xl border border-neutral-200 dark:border-neutral-700 p-6 text-center hover:-translate-y-1 hover:shadow-md transition hover-shine animate-soft-float">
                <div className="mx-auto mb-4 h-14 w-14 rounded-full flex items-center justify-center bg-rose-50 text-rose-600 dark:bg-rose-900/30">
                  <i className={`${icon} text-2xl`}></i>
                </div>
                <h4 className="font-bold mb-2">{title}</h4>
                <p className="text-neutral-600 dark:text-neutral-300 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Portfolio */}
        <section id="portfolio" className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-sm reveal">
          <h3 className="text-2xl font-bold mb-6">Portfolio</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              ['/img/project1.png','Project 1','A sample web application showcasing modern design and functionality.'],
              ['/img/project2.png','Project 2','Another project demonstrating responsive design and backend integration.'],
              ['/img/photo.png','Project 3','project club fitness demonstrating responsive design and backend integration.'],
            ].map(([src, title, desc]) => (
              <div key={title} className="rounded-xl border border-neutral-200 dark:border-neutral-700 overflow-hidden hover:-translate-y-1 hover:shadow-md transition hover-shine animate-soft-float">
                <img src={src} alt={title} className="w-full h-auto transition-transform duration-300 hover:scale-[1.03]" />
                <div className="p-4">
                  <h4 className="font-bold">{title}</h4>
                  <p className="text-neutral-600 dark:text-neutral-300 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="bg-white dark:bg-neutral-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-2xl font-bold mb-6">Contact</h3>
          <div className="text-center space-y-2">
            <p>Email: <a className="text-rose-600 hover:underline" href="mailto:othmane.belhouari20@ump.ac.ma">othmane.belhouari20@ump.ac.ma</a></p>
            <p>Phone: +212 6 20 46 73 42</p>
            <p>Address: Oujda, Morocco</p>
            <a href="mailto:othmane.belhouari20@ump.ac.ma" className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-rose-600 text-white font-semibold mt-3 hover:bg-rose-700 transition-colors">Email Me</a>
          </div>
        </section>
        {/* Back to top */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 h-12 w-12 rounded-full bg-rose-600 text-white shadow-md hover:opacity-90"
          aria-label="Back to top"
        >
          <i className="fa fa-arrow-up"></i>
        </button>

      </main>
      </div>
  )
}

export default App
