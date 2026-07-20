import { useState, useEffect } from 'react';
import { FiPackage } from 'react-icons/fi';

export default function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const duration = 2500;
    const interval = 30;
    const step = 100 / (duration / interval);
    let current = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= 100) {
        current = 100;
        clearInterval(timer);
        setTimeout(() => {
          setFadeOut(true);
          setTimeout(onFinish, 500);
        }, 300);
      }
      setProgress(Math.min(current, 100));
    }, interval);

    return () => clearInterval(timer);
  }, []);

  const letters = 'Sistema de Inventario'.split('');

  return (
    <div style={{
      ...s.container,
      opacity: fadeOut ? 0 : 1,
      transition: 'opacity 0.5s ease',
    }}>
      {/* Animated background particles */}
      <div style={s.particle1} />
      <div style={s.particle2} />
      <div style={s.particle3} />

      {/* Logo with pulse */}
      <div style={s.logoWrap}>
        <div style={s.logoRing}>
          <div style={s.logoInner}>
            <FiPackage size={36} color="#fff" />
          </div>
        </div>
      </div>

      {/* Animated letters */}
      <div style={s.titleWrap}>
        {letters.map((letter, i) => (
          <span key={i} style={{
            ...s.letter,
            animation: `splashLetterIn 0.4s ease ${0.3 + i * 0.035}s both`,
            color: letter === 'I' ? '#e94560' : '#fff',
          }}>
          {letter === ' ' ? '\u00A0' : letter}
        </span>
        ))}
      </div>

      <p style={s.sub}>Gestión inteligente de inventario</p>

      {/* Progress bar */}
      <div style={s.progressTrack}>
        <div style={{
          ...s.progressFill,
          width: `${progress}%`,
          transition: 'width 0.1s linear',
        }} />
      </div>
      <span style={s.progressText}>{Math.round(progress)}%</span>

      {/* Inline keyframes */}
      <style>{`
        @keyframes splashLetterIn {
          0% { opacity: 0; transform: translateY(20px) scale(0.8); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes splashPulse {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50% { transform: scale(1.05); opacity: 0.7; }
        }
        @keyframes splashFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes splashRing {
          0% { transform: scale(0.8); opacity: 0; }
          50% { transform: scale(1.15); opacity: 0.2; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const s = {
  container: {
    position: 'fixed', inset: 0, zIndex: 9999,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)',
    overflow: 'hidden',
  },
  particle1: {
    position: 'absolute', top: '10%', left: '10%',
    width: 300, height: 300, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(233,69,96,0.08) 0%, transparent 70%)',
    animation: 'splashFloat 8s ease-in-out infinite',
  },
  particle2: {
    position: 'absolute', bottom: '15%', right: '10%',
    width: 250, height: 250, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(233,69,96,0.06) 0%, transparent 70%)',
    animation: 'splashFloat 10s ease-in-out infinite reverse',
  },
  particle3: {
    position: 'absolute', top: '50%', left: '50%',
    width: 400, height: 400, borderRadius: '50%',
    transform: 'translate(-50%, -50%)',
    background: 'radial-gradient(circle, rgba(233,69,96,0.04) 0%, transparent 70%)',
    animation: 'splashPulse 4s ease-in-out infinite',
  },
  logoWrap: { marginBottom: 24 },
  logoRing: {
    width: 90, height: 90, borderRadius: '50%',
    background: 'linear-gradient(135deg, #e94560, #c23152)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 0 40px rgba(233,69,96,0.3)',
    animation: 'splashRing 1s ease-out',
  },
  logoInner: {
    width: 76, height: 76, borderRadius: '50%',
    background: '#1a1a2e',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  titleWrap: {
    display: 'flex', justifyContent: 'center', flexWrap: 'wrap',
    marginBottom: 8,
  },
  letter: {
    fontSize: '2rem', fontWeight: 700, fontFamily: "'Inter', system-ui, sans-serif",
    letterSpacing: '-0.02em',
  },
  sub: {
    fontSize: '0.85rem', color: '#6a6a7a', margin: '0 0 2rem',
    letterSpacing: '0.15em', textTransform: 'uppercase',
  },
  progressTrack: {
    width: 240, height: 4, borderRadius: 2,
    background: 'rgba(255,255,255,0.08)', overflow: 'hidden',
  },
  progressFill: {
    height: '100%', borderRadius: 2,
    background: 'linear-gradient(90deg, #e94560, #ff6b81)',
    boxShadow: '0 0 8px rgba(233,69,96,0.4)',
  },
  progressText: {
    marginTop: 8, fontSize: '0.75rem', color: '#6a6a7a',
    fontVariantNumeric: 'tabular-nums',
  },
};