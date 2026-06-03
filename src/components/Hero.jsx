import { useState, useEffect, useCallback, useRef } from 'react'
import { ArrowLeft, ArrowRight, ArrowDown } from 'lucide-react'

// ── Data ────────────────────────────────────────────────────────────────────
const IMAGES = [
  {
    src:   '/hero/asset-1.png',
    video: '/hero/background/asset-1.mp4',
    bg:    '#F4845F',
  },
  {
    src:   '/hero/asset-2.png',
    video: '/hero/background/asset-2.mp4',
    bg:    '#6BBF7A',
  },
  {
    src:   '/hero/asset-3.png',
    video: '/hero/background/asset-3.mp4',
    bg:    '#E882B4',
  },
  {
    src:   '/hero/asset-4.png',
    video: '/hero/background/asset-4.mp4',
    bg:    '#6EB5FF',
  },
]

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")`

const TRANSITION = '650ms cubic-bezier(0.4, 0, 0.2, 1)'

// ── Component ────────────────────────────────────────────────────────────────
export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isMobile, setIsMobile]       = useState(() => window.innerWidth < 640)
  const videoRefs = useRef([])

  // Preload all images
  useEffect(() => {
    IMAGES.forEach(({ src }) => { const img = new Image(); img.src = src })
  }, [])

  // Play active video, pause others
  useEffect(() => {
    videoRefs.current.forEach((vid, i) => {
      if (!vid) return
      if (i === activeIndex) {
        vid.currentTime = 0
        vid.play().catch(() => {})
      } else {
        vid.pause()
      }
    })
  }, [activeIndex])

  // Track viewport
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Navigate
  const navigate = useCallback((dir) => {
    if (isAnimating) return
    setIsAnimating(true)
    setActiveIndex((prev) => dir === 'next' ? (prev + 1) % 4 : (prev + 3) % 4)
    setTimeout(() => setIsAnimating(false), 650)
  }, [isAnimating])

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft')  navigate('prev')
      if (e.key === 'ArrowRight') navigate('next')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  // Roles
  const center = activeIndex
  const left   = (activeIndex + 3) % 4
  const right  = (activeIndex + 1) % 4
  const back   = (activeIndex + 2) % 4

  const roleOf = (i) => {
    if (i === center) return 'center'
    if (i === left)   return 'left'
    if (i === right)  return 'right'
    return 'back'
  }

  const styleFor = (role) => {
    const base = {
      position:   'absolute',
      aspectRatio: '0.6 / 1',
      transition: `transform ${TRANSITION}, filter ${TRANSITION}, opacity ${TRANSITION}, left ${TRANSITION}, bottom ${TRANSITION}`,
      willChange: 'transform, filter, opacity',
    }
    switch (role) {
      case 'center': return {
        ...base,
        transform: `translateX(-50%) scale(${isMobile ? 1.25 : 1.68})`,
        filter:     'blur(0px)',
        opacity:    1,
        zIndex:     20,
        left:       '50%',
        height:     isMobile ? '60%' : '92%',
        bottom:     isMobile ? '22%' : 0,
      }
      case 'left': return {
        ...base,
        transform:     'translateX(-50%) scale(1)',
        filter:        'blur(2px)',
        opacity:       0,
        pointerEvents: 'none',
        zIndex:        10,
        left:          isMobile ? '20%' : '30%',
        height:        isMobile ? '16%' : '28%',
        bottom:        isMobile ? '32%' : '12%',
      }
      case 'right': return {
        ...base,
        transform:     'translateX(-50%) scale(1)',
        filter:        'blur(2px)',
        opacity:       0,
        pointerEvents: 'none',
        zIndex:        10,
        left:          isMobile ? '80%' : '70%',
        height:        isMobile ? '16%' : '28%',
        bottom:        isMobile ? '32%' : '12%',
      }
      case 'back': return {
        ...base,
        transform:     'translateX(-50%) scale(1)',
        filter:        'blur(4px)',
        opacity:       0,
        pointerEvents: 'none',
        zIndex:        5,
        left:          '50%',
        height:        isMobile ? '13%' : '22%',
        bottom:        isMobile ? '32%' : '12%',
      }
    }
  }

  return (
    <div
      id="hero"
      style={{
        backgroundColor: IMAGES[activeIndex].bg,
        fontFamily:      "'Manrope', sans-serif",
        position:        'relative',
        width:           '100%',
        overflow:        'hidden',
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>

        {/* ── 0. Video backgrounds — stacked, crossfade on switch ── */}
        {IMAGES.map((img, i) => (
          <video
            key={i}
            ref={(el) => (videoRefs.current[i] = el)}
            src={img.video}
            autoPlay={i === 0}
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            style={{
              position:   'absolute',
              inset:      0,
              width:      '100%',
              height:     '100%',
              objectFit:  'cover',
              zIndex:     1,
              opacity:    i === activeIndex ? 1 : 0,
              transition: `opacity ${TRANSITION}`,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* ── 1. Grain overlay ── */}
        <div
          aria-hidden="true"
          style={{
            position:           'absolute',
            inset:              0,
            pointerEvents:      'none',
            zIndex:             50,
            backgroundImage:    GRAIN_SVG,
            backgroundSize:     '200px 200px',
            backgroundRepeat:   'repeat',
            opacity:            0.4,
          }}
        />

        {/* ── 2. Giant ghost text ── */}
        <div
          aria-hidden="true"
          style={{
            position:      'absolute',
            insetInline:   0,
            top:           '28%',
            zIndex:        2,
            display:       'flex',
            alignItems:    'center',
            justifyContent:'center',
            pointerEvents: 'none',
            userSelect:    'none',
          }}
        >
          <span
            style={{
              fontFamily:    "'Viltrum', sans-serif",
              fontSize:      'clamp(120px, 20vw, 300px)',
              fontWeight:    400,
              color:         'white',
              opacity:       1,
              lineHeight:    1,
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              whiteSpace:    'nowrap',
            }}
          >
            COLLECTIBLES
          </span>
        </div>

        {/* ── 3. Navbar ── */}
        <div
          style={{
            position:            'absolute',
            top:                 0,
            left:                0,
            right:               0,
            zIndex:              60,
            display:             'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems:          'center',
            padding:             isMobile ? '0 16px' : '0 36px',
            height:              isMobile ? 60 : 76,
          }}
        >
          {/* Left — tagline */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!isMobile && (
              <span
                style={{
                  fontSize:   13,
                  fontFamily: "'Manrope', sans-serif",
                  color:      'rgba(255,255,255,0.75)',
                  whiteSpace: 'nowrap',
                }}
              >
                Limited drops, unlimited obsession.{' '}
                <a
                  href="#products"
                  style={{
                    color:          '#fff',
                    fontWeight:     600,
                    textDecoration: 'none',
                    borderBottom:   '1px solid rgba(255,255,255,0.5)',
                    paddingBottom:  1,
                    transition:     'border-color 150ms',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#fff' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)' }}
                >
                  Shop →
                </a>
              </span>
            )}
          </div>

          {/* Center — logo */}
          <a
            href="#hero"
            style={{
              display:         'flex',
              flexDirection:   'column',
              alignItems:      'center',
              justifyContent:  'center',
              textDecoration:  'none',
              gap:             4,
            }}
          >
            <img
              src="/Logo.png"
              alt="TOONHUB"
              draggable={false}
              style={{ height: isMobile ? 42 : 84, display: 'block' }}
            />
          </a>

          {/* Right — CTA + hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
            {!isMobile && (
              <a
                href="#products"
                style={{
                  padding:        '10px 24px',
                  borderRadius:   999,
                  background:     'rgba(255,255,255,0.18)',
                  border:         '1px solid rgba(255,255,255,0.3)',
                  color:          '#fff',
                  fontSize:       13,
                  fontWeight:     700,
                  fontFamily:     "'Manrope', sans-serif",
                  letterSpacing:  '0.03em',
                  textDecoration: 'none',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  whiteSpace:     'nowrap',
                  transition:     'background 150ms, transform 150ms',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.28)'; e.currentTarget.style.transform = 'scale(0.97)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; e.currentTarget.style.transform = 'scale(1)' }}
              >
                Shop Drops
              </a>
            )}
            {/* Hamburger */}
            <button
              aria-label="Menu"
              style={{
                width:          isMobile ? 40 : 44,
                height:         isMobile ? 40 : 44,
                borderRadius:   999,
                background:     'rgba(255,255,255,0.18)',
                border:         '1px solid rgba(255,255,255,0.3)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                display:        'flex',
                flexDirection:  'column',
                alignItems:     'center',
                justifyContent: 'center',
                gap:            5,
                cursor:         'pointer',
                flexShrink:     0,
                transition:     'background 150ms',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.28)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)' }}
            >
              <span style={{ display: 'block', width: 18, height: 1.5, background: '#fff', borderRadius: 2 }} />
              <span style={{ display: 'block', width: 18, height: 1.5, background: '#fff', borderRadius: 2 }} />
            </button>
          </div>
        </div>

        {/* ── 4. Carousel ── */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
          {IMAGES.map((img, i) => (
            <div key={i} style={styleFor(roleOf(i))}>
              <img
                src={img.src}
                alt={`figurine ${i + 1}`}
                draggable={false}
                style={{
                  width:          '100%',
                  height:         '100%',
                  objectFit:      'contain',
                  objectPosition: 'bottom center',
                  userSelect:     'none',
                }}
              />
            </div>
          ))}
        </div>

        {/* ── 5. Bottom-left text + nav ── */}
        <div
          style={{
            position:  'absolute',
            bottom:    isMobile ? 24 : 80,
            left:      isMobile ? 16 : 96,
            zIndex:    60,
            maxWidth:  320,
          }}
        >
          {/* Nav buttons */}
          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { dir: 'prev', Icon: ArrowLeft },
              { dir: 'next', Icon: ArrowRight },
            ].map(({ dir, Icon }) => (
              <button
                key={dir}
                onClick={() => navigate(dir)}
                aria-label={dir === 'prev' ? 'Previous' : 'Next'}
                style={{
                  width:           isMobile ? 48 : 64,
                  height:          isMobile ? 48 : 64,
                  borderRadius:    '50%',
                  background:      'transparent',
                  border:          '2px solid white',
                  color:           'white',
                  display:         'flex',
                  alignItems:      'center',
                  justifyContent:  'center',
                  cursor:          'pointer',
                  transition:      'transform 150ms, background-color 150ms',
                  flexShrink:      0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform       = 'scale(1.08)'
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform       = 'scale(1)'
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
              >
                <Icon size={26} strokeWidth={2.25} />
              </button>
            ))}
          </div>
        </div>

        {/* ── 6. Bottom-right "SCROLL DOWN" link ── */}
        <a
          href="#about"
          style={{
            position:       'absolute',
            bottom:         isMobile ? 24 : 80,
            right:          isMobile ? 16 : 40,
            zIndex:         60,
            display:        'flex',
            flexDirection:  'column',
            alignItems:     'center',
            gap:            6,
            fontFamily:     "'Viltrum', sans-serif",
            fontSize:       'clamp(16px, 2.8vw, 40px)',
            fontWeight:     400,
            color:          'white',
            opacity:        0.95,
            letterSpacing:  '0em',
            lineHeight:     1,
            textTransform:  'uppercase',
            textDecoration: 'none',
            transition:     'opacity 200ms',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '1' }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.95' }}
        >
          SCROLL DOWN
          <ArrowDown
            style={{ width: isMobile ? 18 : 28, height: isMobile ? 18 : 28 }}
            strokeWidth={2.25}
          />
        </a>

      </div>
    </div>
  )
}
