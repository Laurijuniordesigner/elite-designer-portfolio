import React, { useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshDistortMaterial, MeshWobbleMaterial, PerspectiveCamera, Stars, Html } from '@react-three/drei'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Login, AdminPanel } from './Admin'
import * as THREE from 'three'
import './index.css'

/* ═══════════════════════════════════════════
   3D SCENE COMPONENTS
   ═══════════════════════════════════════════ */

/* ─── Camera Parallax (segue o mouse) ─── */
function CameraRig() {
  const mouse = useRef({ x: 0, y: 0 })
  const { camera } = useThree()

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useFrame(() => {
    camera.position.x += (mouse.current.x * 1.5 - camera.position.x) * 0.03
    camera.position.y += (-mouse.current.y * 1 - camera.position.y) * 0.03
    camera.lookAt(0, 0, 0)
  })

  return null
}

/* ─── Partículas Flutuantes ─── */
function Particles({ count = 300 }) {
  const mesh = useRef()
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30
    }
    return pos
  }, [count])

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.elapsedTime * 0.02
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1
    }
  })

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#9040ff" transparent opacity={0.7} sizeAttenuation />
    </points>
  )
}

/* ─── Geometria pulsante ─── */
function PulsingShape({ position, geometry, color, speed = 1, distort = 0.3, size = 1 }) {
  const meshRef = useRef()

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime * speed
    meshRef.current.scale.setScalar(size + Math.sin(t) * 0.08)
    meshRef.current.rotation.x = t * 0.3
    meshRef.current.rotation.y = t * 0.2
  })

  const GeometryComponent = {
    icosahedron: <icosahedronGeometry args={[1, 1]} />,
    octahedron: <octahedronGeometry args={[1, 0]} />,
    torus: <torusGeometry args={[1, 0.4, 32, 100]} />,
    torusKnot: <torusKnotGeometry args={[0.8, 0.25, 128, 32]} />,
    dodecahedron: <dodecahedronGeometry args={[1, 0]} />,
    sphere: <sphereGeometry args={[1, 64, 64]} />,
    box: <boxGeometry args={[1, 1, 1]} />,
  }

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={1.5}>
      <mesh ref={meshRef} position={position}>
        {GeometryComponent[geometry]}
        <MeshDistortMaterial
          color={color}
          speed={speed * 2}
          distort={distort}
          transparent
          opacity={0.4}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </Float>
  )
}

/* ─── Hero Central com Wireframe ─── */
function HeroGeometry() {
  const solidRef = useRef()
  const wireRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const scale = 1 + Math.sin(t * 0.5) * 0.05
    ;[solidRef, wireRef].forEach(ref => {
      if (ref.current) {
        ref.current.rotation.x = t * 0.1
        ref.current.rotation.y = t * 0.15
        ref.current.scale.setScalar(scale)
      }
    })
  })

  return (
    <group position={[0, 0, -1]}>
      <mesh ref={solidRef}>
        <icosahedronGeometry args={[2.5, 2]} />
        <MeshDistortMaterial color="#5800cc" speed={1.5} distort={0.25} transparent opacity={0.12} />
      </mesh>
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[2.6, 2]} />
        <meshBasicMaterial color="#7000ff" wireframe transparent opacity={0.18} />
      </mesh>
    </group>
  )
}

/* ─── Cena 3D Completa ─── */
function Scene3D() {
  return (
    <>
      {/* Névoa volumétrica */}
      <fog attach="fog" args={['#050510', 8, 35]} />

      {/* Câmera Parallax */}
      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={55} />
      <CameraRig />

      {/* Iluminação dinâmica */}
      <ambientLight intensity={0.15} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#7000ff" distance={30} />
      <pointLight position={[-10, -5, 5]} intensity={1.2} color="#00d2ff" distance={25} />
      <pointLight position={[0, 12, -5]} intensity={1} color="#ff0080" distance={20} />
      <pointLight position={[8, -8, -3]} intensity={0.6} color="#00ffcc" distance={20} />
      <pointLight position={[-6, 6, 8]} intensity={0.5} color="#4400ff" distance={18} />

      {/* Estrelas */}
      <Stars radius={60} depth={100} count={2000} factor={4} saturation={0.3} fade speed={0.4} />

      {/* Partículas */}
      <Particles count={250} />

      {/* Hero central */}
      <HeroGeometry />

      {/* Geometrias pulsantes distribuídas */}
      <PulsingShape position={[5, 2, -6]} geometry="octahedron" color="#00d2ff" speed={0.8} size={0.7} distort={0.4} />
      <PulsingShape position={[-5, -2, -5]} geometry="torusKnot" color="#ff0080" speed={0.6} size={0.5} distort={0.2} />
      <PulsingShape position={[6, -3, -8]} geometry="dodecahedron" color="#00ffcc" speed={0.9} size={0.6} distort={0.3} />
      <PulsingShape position={[-6, 4, -7]} geometry="sphere" color="#7000ff" speed={0.7} size={0.8} distort={0.5} />
      <PulsingShape position={[3, 5, -9]} geometry="torus" color="#4400ff" speed={0.5} size={0.5} distort={0.2} />
      <PulsingShape position={[-4, -4, -6]} geometry="box" color="#00d2ff" speed={1} size={0.6} distort={0.35} />
      <PulsingShape position={[7, 0, -10]} geometry="icosahedron" color="#ff00ff" speed={0.4} size={0.4} distort={0.3} />
    </>
  )
}

/* ═══════════════════════════════════════════
   ANIMATION VARIANTS
   ═══════════════════════════════════════════ */
const pageVariants = {
  initial: { opacity: 0, y: 40, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -30, filter: 'blur(6px)', transition: { duration: 0.4 } }
}
const stagger = { animate: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }
const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
}

/* ═══════════════════════════════════════════
   FLIP CARD COMPONENT
   ═══════════════════════════════════════════ */
function FlipCard({ icon, title, desc, price, link }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <motion.div
      className="flip-card-wrapper"
      variants={fadeUp}
      onHoverStart={() => setFlipped(true)}
      onHoverEnd={() => setFlipped(false)}
    >
      <motion.div
        className="flip-card-inner"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Frente */}
        <div className="flip-card-front glass-card">
          <div className="service-icon">{icon}</div>
          <h3>{title}</h3>
          <p className="service-desc">{desc}</p>
        </div>
        {/* Verso */}
        <div className="flip-card-back glass-card">
          {price && <span className="price-tag">{price}</span>}
          <p>Pronto para transformar sua marca?</p>
          <motion.a
            href={link}
            target="_blank"
            className="button-primary flip-cta"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            SOLICITAR AGORA
          </motion.a>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════ */
function App() {
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('home')
  const [isAdmin, setIsAdmin] = useState(false)

  const [siteData, setSiteData] = useState(() => {
    const saved = localStorage.getItem('laurijr_data')
    const defaults = {
      profile: {
        username: "designer_laurijr",
        bio: "✨ Design que conecta\nCriação de posts | Identidade visual | Criatividade sem limites\n📍 Lauri Jr • 8 anos de experiência",
        profilePic: "https://cdn2.behold.pictures/MhuIHddm78NJL3gE1GXc8Dqx1G83/17841478181774262/profile.webp",
        whatsapp: "5583998198837"
      },
      services: [
        { title: "Identidade Visual", desc: "Logos e manuais de marca focados no seu público.", price: "A partir de R$ 497", icon: "🖋️" },
        { title: "Social Media", desc: "Posts e banners estratégicos para engajamento.", price: "Consulte Planos", icon: "📱" },
        { title: "Banners & Peças", desc: "Artes visuais que comunicam a mensagem certa.", price: "Sob Orçamento", icon: "🖼️" },
        { title: "Design Estratégico", desc: "Transformo ideias em visuais que convertem.", price: "Consultoria", icon: "✨" }
      ],
      instagramFeed: [
        { url: "https://behold.pictures/MhuIHddm78NJL3gE1GXc8Dqx1G83/C99ABE4S3cW6HdZj2fP0/18040300640570317/medium.jpg", link: "https://www.instagram.com/p/DWyuwytEQpm/" },
        { url: "https://behold.pictures/MhuIHddm78NJL3gE1GXc8Dqx1G83/C99ABE4S3cW6HdZj2fP0/18096614360036291/medium.jpg", link: "https://www.instagram.com/p/DWyj0KHEagu/" },
        { url: "https://behold.pictures/MhuIHddm78NJL3gE1GXc8Dqx1G83/C99ABE4S3cW6HdZj2fP0/18148889596467239/medium.jpg", link: "https://www.instagram.com/p/DWyfTxkkXzn/" },
        { url: "https://behold.pictures/MhuIHddm78NJL3gE1GXc8Dqx1G83/C99ABE4S3cW6HdZj2fP0/18082843292457941/medium.jpg", link: "https://www.instagram.com/p/DWwbDmSEV7C/" }
      ],
      images: []
    }
    if (!saved) return defaults
    try {
      const parsed = JSON.parse(saved)
      return { ...defaults, ...parsed, profile: { ...defaults.profile, ...(parsed.profile || {}) }, instagramFeed: parsed.instagramFeed || defaults.instagramFeed }
    } catch { return defaults }
  })

  useEffect(() => {
    localStorage.setItem('laurijr_data', JSON.stringify(siteData))
    // Simular carregamento de assets
    const timer = setTimeout(() => setLoading(false), 2500)
    return () => clearTimeout(timer)
  }, [siteData])

  const whatsappLink = `https://wa.me/${siteData.profile?.whatsapp || '5583998198837'}`

  return (
    <Router>
      <div className="app-container">
        <AnimatePresence>
          {loading && (
            <motion.div
              key="loader"
              className="preloader"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
            >
              <div className="loader-content">
                <motion.div
                  className="loader-logo"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  LAURIJR<span className="logo-dot">.</span>
                </motion.div>
                <div className="loader-bar-bg">
                  <motion.div
                    className="loader-bar"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                  />
                </div>
                <motion.span
                  className="loader-status"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  CARREGANDO EXPERIÊNCIA...
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Routes>
          <Route path="/" element={
            <div className="site-wrapper">
              {/* ═══ 3D CANVAS (fullscreen background) ═══ */}
              <div className="canvas-container">
                <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
                  <Scene3D />
                </Canvas>
              </div>

              {/* ═══ NAVBAR ═══ */}
              <nav className="glass-navbar">
                <div className="logo">LAURIJR<span className="logo-dot">.</span></div>
                <div className="nav-links">
                  {['home', 'portfolio', 'contact'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} className={activeTab === tab ? 'active' : ''}>
                      {tab === 'home' ? 'Home' : tab === 'portfolio' ? 'Portfólio' : 'Contato'}
                    </button>
                  ))}
                </div>
              </nav>

              {/* ═══ PAGE CONTENT ═══ */}
              <main className="main-content">
                <AnimatePresence mode="wait">

                  {/* ──────── HOME ──────── */}
                  {activeTab === 'home' && (
                    <motion.div key="home" variants={pageVariants} initial="initial" animate="animate" exit="exit">

                      {/* Hero */}
                      <section className="hero">
                        <motion.div
                          className="profile-blob"
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.2 }}
                        >
                          <img src={siteData.profile?.profilePic} alt="Lauri Jr" />
                          <div className="blob-ring" />
                        </motion.div>

                        <motion.h1
                          className="hero-title"
                          initial={{ opacity: 0, y: 40 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        >
                          Marcas Que<br /><span className="accent-glow">Ficam na Memória</span>.
                        </motion.h1>

                        <motion.p className="bio-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                          {siteData.profile?.bio}
                        </motion.p>

                        <motion.div className="cta-group" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>
                          <motion.button className="button-primary" onClick={() => setActiveTab('portfolio')} whileHover={{ scale: 1.06, y: -4 }} whileTap={{ scale: 0.96 }}>
                            Ver Portfólio
                          </motion.button>
                          <motion.a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="button-glass" whileHover={{ scale: 1.06, y: -4 }} whileTap={{ scale: 0.96 }}>
                            💬 WhatsApp
                          </motion.a>
                        </motion.div>

                        <motion.div className="scroll-hint" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} transition={{ delay: 1.5 }}>
                          <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}>↓</motion.span>
                        </motion.div>
                      </section>

                      {/* Stats */}
                      <section className="stats-section">
                        <motion.div className="stats-row" variants={stagger} initial="initial" whileInView="animate" viewport={{ once: true }}>
                          {[
                            { n: "8+", l: "Anos de experiência" },
                            { n: "200+", l: "Projetos entregues" },
                            { n: "98%", l: "Clientes satisfeitos" },
                            { n: "24h", l: "Tempo de resposta" },
                          ].map((s, i) => (
                            <motion.div key={i} className="stat-item" variants={fadeUp}>
                              <span className="stat-number">{s.n}</span>
                              <span className="stat-label">{s.l}</span>
                            </motion.div>
                          ))}
                        </motion.div>
                      </section>

                      {/* Avaliações */}
                      <section className="testimonials-section">
                        <motion.h2 className="section-title" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
                          O Impacto do Meu Design <span className="accent-glow">nos Negócios</span>
                        </motion.h2>
                        <motion.div className="testimonials-grid" variants={stagger} initial="initial" whileInView="animate" viewport={{ once: true }}>
                          {[
                            { name: "Fernanda Melo", role: "Loja de roupas, RN", text: "Cara, eu tava com o logo feio há anos e não sabia nem por onde começar. O Lauri fez tudo em menos de uma semana, ficou muito melhor do que eu imaginava. Minhas clientes perguntaram se mudei de loja kkk" },
                            { name: "Thiago Bandeira", role: "Barber shop, JP", text: "Contratei pra fazer uns posts pro Instagram da barbearia. Resultado: semana passada tive o maior número de agendamentos desde que abri. Não sei se é só o design mas com certeza ajudou demais." },
                            { name: "Raquele Freitas", role: "Nutricionista", text: "Demorei um tempão pra contratar porque achava caro, mas cara, valeu cada centavo. Meu perfil ganhou uma cara profissional de verdade. Pacientes novos me falam que me acharam pelo visual do Instagram." },
                            { name: "Douglas Pereira", role: "Prestador de serviços", text: "Precisava urgente de um banner pra feira e ele entregou no dia seguinte. Qualidade top, preço justo e ainda me deu umas dicas de como usar os materiais. Já indiquei pra dois amigos." },
                          ].map((t, i) => (
                            <motion.div key={i} className="glass-card testimonial-card" variants={fadeUp}>
                              <div className="stars">★★★★★</div>
                              <p className="testimonial-text">"{t.text}"</p>
                              <div className="testimonial-author">
                                <strong>{t.name}</strong>
                                <span>{t.role}</span>
                              </div>
                            </motion.div>
                          ))}
                        </motion.div>
                      </section>

                      {/* Footer */}
                      <footer className="site-footer">
                        <div className="footer-inner">
                          <span className="footer-logo">LAURIJR<span className="logo-dot">.</span></span>
                          <p>© 2026 Lauri Jr — Todos os direitos reservados</p>
                          <div className="footer-links">
                            <a href="https://www.instagram.com/designer_laurijr" target="_blank" rel="noopener noreferrer">Instagram</a>
                            <a href={whatsappLink} target="_blank">WhatsApp</a>
                          </div>
                        </div>
                      </footer>
                    </motion.div>
                  )}

                  {/* ──────── PORTFÓLIO ──────── */}
                  {activeTab === 'portfolio' && (
                    <motion.div key="portfolio" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="portfolio-page">

                      <section className="portfolio-section">
                        <motion.h2 className="section-title" variants={fadeUp} initial="initial" animate="animate">
                          Soluções sob Medida para <span className="accent-glow">suas Necessidades</span>
                        </motion.h2>

                        {/* Flip Cards */}
                        <motion.div className="services-grid" variants={stagger} initial="initial" animate="animate">
                          {siteData.services.map((item, i) => (
                            <FlipCard key={i} icon={item.icon || ['🖋️','📱','🖼️','✨'][i]} title={item.title} desc={item.desc} price={item.price} link={whatsappLink} />
                          ))}
                        </motion.div>

                        {/* Instagram Feed */}
                        <motion.div className="feed-header" variants={fadeUp} initial="initial" whileInView="animate" viewport={{ once: true }}>
                          <h3 className="feed-title">📸 Feed do Instagram</h3>
                          <p>Trabalhos reais direto do meu perfil.</p>
                        </motion.div>

                        <motion.div className="ig-grid" variants={stagger} initial="initial" whileInView="animate" viewport={{ once: true }}>
                          {siteData.instagramFeed?.map((post, i) => (
                            <motion.a key={i} href={post.link} target="_blank" rel="noopener noreferrer" className="ig-item glass-card" variants={fadeUp} whileHover={{ scale: 1.04, y: -5 }}>
                              <img src={post.url} alt={`Post ${i+1}`} loading="lazy" />
                              <div className="ig-overlay"><span>Ver →</span></div>
                            </motion.a>
                          ))}
                        </motion.div>

                        {siteData.images?.length > 0 && (
                          <motion.div className="ig-grid" variants={stagger} initial="initial" whileInView="animate" viewport={{ once: true }}>
                            {siteData.images.map((img, i) => (
                              <motion.div key={i} className="ig-item glass-card" variants={fadeUp}>
                                <img src={img.url} alt={img.title || 'projeto'} loading="lazy" />
                              </motion.div>
                            ))}
                          </motion.div>
                        )}

                        <div className="ig-cta">
                          <a href="https://www.instagram.com/designer_laurijr" target="_blank" rel="noopener noreferrer" className="button-glass">
                            Seguir @designer_laurijr
                          </a>
                        </div>
                      </section>

                      <footer className="site-footer">
                        <div className="footer-inner">
                          <span className="footer-logo">LAURIJR<span className="logo-dot">.</span></span>
                          <p>© 2026 Lauri Jr — Todos os direitos reservados</p>
                        </div>
                      </footer>
                    </motion.div>
                  )}

                  {/* ──────── CONTATO ──────── */}
                  {activeTab === 'contact' && (
                    <motion.div key="contact" variants={pageVariants} initial="initial" animate="animate" exit="exit">
                      <section className="contact-section">
                        <motion.div className="glass-card contact-form" variants={stagger} initial="initial" animate="animate">
                          <motion.h2 variants={fadeUp}>Vamos Levar sua Ideia para o <span className="accent-glow">Próximo Nível</span>?</motion.h2>
                          <motion.p variants={fadeUp}>Preencha abaixo para receber um orçamento personalizado.</motion.p>
                          
                          <motion.form 
                            onSubmit={e => {
                              e.preventDefault();
                              const name = e.target.name.value;
                              const email = e.target.email.value;
                              const msg = e.target.message.value;
                              const text = `Olá Lauri! Vim pelo site.%0A%0A*Nome:* ${name}%0A*E-mail:* ${email}%0A*Interesse:* ${msg}`;
                              window.open(`https://wa.me/${siteData.profile?.whatsapp || '5583998198837'}?text=${text}`, '_blank');
                            }} 
                            variants={stagger} 
                            initial="initial" 
                            animate="animate"
                          >
                            <motion.input variants={fadeUp} name="name" type="text" placeholder="Seu Nome" required />
                            <motion.input variants={fadeUp} name="email" type="email" placeholder="Seu Melhor E-mail" required />
                            <motion.textarea variants={fadeUp} name="message" placeholder="Fale sobre seu projeto ou serviço desejado..." required />
                            <motion.button variants={fadeUp} type="submit" className="button-primary" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                              🚀 Solicitar Orçamento via WhatsApp
                            </motion.button>
                          </motion.form>
                          
                          <motion.div className="contact-alt" variants={fadeUp}>
                            <span>ou fale direto no</span>
                            <motion.a href={whatsappLink} target="_blank" className="whatsapp-btn" whileHover={{ scale: 1.05 }}>
                              💬 Chat Direto
                            </motion.a>
                          </motion.div>
                        </motion.div>
                      </section>
                    </motion.div>
                  )}

                </AnimatePresence>
              </main>
            </div>
          } />

          <Route path="/admin" element={isAdmin ? <AdminPanel data={siteData} onLogout={() => setIsAdmin(false)} onUpdate={setSiteData} /> : <Login onLogin={() => setIsAdmin(true)} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>

      {/* ═══════════════════════════════════════════
          INLINE STYLES
          ═══════════════════════════════════════════ */}
      <style>{`
        /* ── Preloader ── */
        .preloader {
          position: fixed; inset: 0; z-index: 9999;
          background: #050510;
          display: flex; align-items: center; justify-content: center;
        }
        .loader-content { text-align: center; width: 250px; }
        .loader-logo { font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 1.5rem; letter-spacing: 5px; margin-bottom: 2rem; color: white; }
        .loader-bar-bg { width: 100%; height: 2px; background: rgba(255,255,255,0.05); border-radius: 10px; overflow: hidden; margin-bottom: 1rem; }
        .loader-bar { height: 100%; background: #7000ff; box-shadow: 0 0 15px #7000ff; }
        .loader-status { font-size: 0.6rem; letter-spacing: 2px; color: rgba(255,255,255,0.4); text-transform: uppercase; }

        .site-wrapper { position: relative; min-height: 100vh; }

        /* ── Canvas ── */
        .canvas-container {
          position: fixed; inset: 0;
          z-index: 0;
        }
        .canvas-container canvas { display: block; }

        .main-content { position: relative; z-index: 1; }

        /* ── Navbar ── */
        .glass-navbar {
          position: fixed; top: 1.5rem; left: 50%; transform: translateX(-50%);
          background: rgba(5,5,15,0.65); backdrop-filter: blur(25px); -webkit-backdrop-filter: blur(25px);
          border: 1px solid rgba(255,255,255,0.06);
          padding: 0.7rem 2rem; border-radius: 100px;
          display: flex; align-items: center; gap: 2.5rem; z-index: 100;
        }
        .logo { font-family: 'Outfit', sans-serif; font-weight: 800; letter-spacing: 3px; font-size: 1rem; }
        .logo-dot { color: #7000ff; }
        .nav-links { display: flex; gap: 1.2rem; }
        .nav-links button {
          background: none; border: none; color: rgba(255,255,255,0.5);
          font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 0.8rem;
          cursor: pointer; transition: color 0.3s; text-transform: uppercase; letter-spacing: 1.5px;
        }
        .nav-links button.active { color: #7000ff; }
        .nav-links button:hover { color: #fff; }

        /* ── Hero ── */
        .hero {
          min-height: 100vh; display: flex; flex-direction: column;
          justify-content: center; align-items: center; text-align: center;
          padding: 0 2rem; position: relative;
        }

        .hero-title {
          font-size: clamp(3.5rem, 10vw, 7rem); line-height: 0.95;
          margin-bottom: 1.5rem;
          background: linear-gradient(180deg, #fff 0%, #666 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }

        .accent-glow {
          -webkit-text-fill-color: transparent;
          -webkit-text-stroke: 2px #7000ff;
          filter: drop-shadow(0 0 20px rgba(112,0,255,0.5));
        }

        .profile-blob {
          width: 130px; height: 130px; margin-bottom: 1.5rem;
          margin-top: 4rem; /* Descer a foto para não cortar com a navbar */
          border-radius: 50%; overflow: hidden; position: relative;
          border: 3px solid #7000ff;
          box-shadow: 0 0 50px rgba(112,0,255,0.4), 0 0 100px rgba(112,0,255,0.15);
        }
        .profile-blob img { width: 100%; height: 100%; object-fit: cover; }
        .blob-ring {
          position: absolute; inset: -8px; border-radius: 50%;
          border: 2px solid rgba(112,0,255,0.3);
          animation: ring-pulse 3s ease-out infinite;
        }
        @keyframes ring-pulse { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.4); opacity: 0; } }

        .bio-text { white-space: pre-wrap; font-size: 1.1rem !important; margin-bottom: 2rem !important; line-height: 1.8; max-width: 500px; }
        .cta-group { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
        .scroll-hint { position: absolute; bottom: 2rem; font-size: 1.5rem; color: rgba(255,255,255,0.3); }

        /* ── Buttons ── */
        .button-glass {
          border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.04);
          color: white; padding: 0.9rem 2rem; border-radius: 100px;
          text-decoration: none; font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 0.9rem;
          display: inline-flex; align-items: center; gap: 0.4rem;
          backdrop-filter: blur(10px); transition: all 0.3s;
        }
        .button-glass:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.2); }

        /* ── Stats ── */
        .stats-section { padding: 4rem 2rem; }
        .stats-row {
          display: flex; justify-content: center; gap: 3.5rem; flex-wrap: wrap;
          max-width: 900px; margin: 0 auto;
          padding: 3rem 0; border-top: 1px solid rgba(255,255,255,0.06); border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .stat-item { text-align: center; display: flex; flex-direction: column; gap: 0.3rem; }
        .stat-number {
          font-family: 'Outfit', sans-serif; font-size: 2.8rem; font-weight: 800;
          background: linear-gradient(135deg, #7000ff, #00d2ff);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .stat-label { font-size: 0.8rem; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 1.5px; }

        /* ── Testimonials ── */
        .testimonials-section { padding: 4rem 2rem; max-width: 1200px; margin: 0 auto; }
        .section-title { text-align: center; font-size: clamp(1.8rem, 4vw, 2.5rem); margin-bottom: 3rem; }
        .testimonials-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.2rem; }
        .testimonial-card { text-align: left; padding: 1.8rem !important; }
        .stars { color: #ffb800; font-size: 1rem; letter-spacing: 2px; margin-bottom: 0.8rem; }
        .testimonial-text { font-size: 0.9rem !important; font-style: italic; line-height: 1.7 !important; margin-bottom: 1.2rem !important; color: rgba(255,255,255,0.5) !important; }
        .testimonial-author { display: flex; flex-direction: column; gap: 0.15rem; }
        .testimonial-author strong { color: white; font-size: 0.9rem; }
        .testimonial-author span { color: #7000ff; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }

        /* ── Portfolio ── */
        .portfolio-page { min-height: 100vh; }
        .portfolio-section { padding: 7rem 2rem 3rem; max-width: 1200px; margin: 0 auto; }

        /* ── Flip Cards ── */
        .services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; margin-bottom: 5rem; }
        .flip-card-wrapper { perspective: 1000px; height: 300px; }
        .flip-card-inner { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; }
        .flip-card-front, .flip-card-back {
          position: absolute; inset: 0; backface-visibility: hidden;
          display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
          padding: 2rem !important;
        }
        .flip-card-back { transform: rotateY(180deg); }
        .service-icon { font-size: 2.5rem; margin-bottom: 0.8rem; }
        .service-desc { font-size: 0.9rem !important; margin-bottom: 0 !important; }
        .flip-cta { font-size: 0.8rem; padding: 0.8rem 1.8rem; margin-top: 1rem; text-decoration: none; }

        /* ── Instagram Grid ── */
        .feed-header { text-align: center; margin-bottom: 2rem; }
        .feed-title { font-size: 2rem; color: white; margin-bottom: 0.3rem; }
        .ig-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.2rem; margin-bottom: 2rem; }
        .ig-item { padding: 0 !important; overflow: hidden; border-radius: 20px; position: relative; }
        .ig-item img { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; transition: transform 0.6s cubic-bezier(0.16,1,0.3,1); }
        .ig-item:hover img { transform: scale(1.08); }
        .ig-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(180deg, transparent 50%, rgba(112,0,255,0.6) 100%);
          display: flex; align-items: flex-end; justify-content: center; padding-bottom: 1.2rem;
          opacity: 0; transition: opacity 0.4s;
        }
        .ig-item:hover .ig-overlay { opacity: 1; }
        .ig-overlay span { color: white; font-weight: 700; font-size: 0.85rem; }
        .ig-cta { text-align: center; padding: 2rem 0 3rem; }

        /* ── Contact ── */
        .contact-section { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 6rem 2rem; }
        .contact-form { max-width: 550px; width: 100%; text-align: center; }
        .contact-form h2 { margin-bottom: 0.5rem; font-size: 2rem; }
        form { display: flex; flex-direction: column; gap: 1rem; margin-top: 2rem; }
        input, textarea {
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          padding: 1rem 1.2rem; border-radius: 14px; color: white; font-family: inherit; font-size: 0.95rem;
          transition: all 0.3s;
        }
        textarea { height: 110px; resize: none; }
        input:focus, textarea:focus { outline: none; border-color: #7000ff; background: rgba(112,0,255,0.06); box-shadow: 0 0 0 3px rgba(112,0,255,0.1); }
        .contact-alt { margin-top: 2rem; display: flex; align-items: center; gap: 1rem; justify-content: center; }
        .contact-alt span { color: rgba(255,255,255,0.3); font-size: 0.85rem; }
        .whatsapp-btn { color: #25d366; font-weight: 700; text-decoration: none; font-size: 1rem; transition: color 0.3s; }
        .whatsapp-btn:hover { color: #4eff91; }

        /* ── Footer ── */
        .site-footer { padding: 3rem 2rem; border-top: 1px solid rgba(255,255,255,0.05); }
        .footer-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
        .footer-logo { font-family: 'Outfit', sans-serif; font-weight: 800; letter-spacing: 3px; font-size: 0.9rem; }
        .footer-inner p { font-size: 0.8rem !important; color: rgba(255,255,255,0.3) !important; margin: 0 !important; }
        .footer-links { display: flex; gap: 1.5rem; }
        .footer-links a { color: rgba(255,255,255,0.4); text-decoration: none; font-size: 0.85rem; transition: color 0.3s; }
        .footer-links a:hover { color: #7000ff; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .glass-navbar { padding: 0.5rem 1.2rem; gap: 1.2rem; }
          .nav-links button { font-size: 0.7rem; letter-spacing: 1px; }
          .services-grid { grid-template-columns: 1fr 1fr; }
          .flip-card-wrapper { height: 260px; }
          .ig-grid { grid-template-columns: repeat(2, 1fr); gap: 0.8rem; }
          .testimonials-grid { grid-template-columns: 1fr; }
          .stats-row { gap: 2rem; }
          .footer-inner { flex-direction: column; text-align: center; }
          .cta-group { flex-direction: column; }
        }
        @media (max-width: 480px) {
          .services-grid { grid-template-columns: 1fr; }
          .ig-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </Router>
  )
}

export default App
