import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import {
  Play, ShieldCheck, BarChart3, Video, Brain,
  Sparkles, CheckCircle, ArrowRight, Zap, Target,
  MessageSquare, TrendingUp, Award, Lock,
  Clock, Mic, Eye, Activity
} from 'lucide-react';

// ══════════════════════════════════════════════════════════════
// 3D FLOATING INTERVIEW BOT COMPONENT
// ══════════════════════════════════════════════════════════════
const InterviewBot3D = () => {
  const botRef = useRef(null);
  const ringRef = useRef(null);
  const particlesRef = useRef([]);
  const animFrameRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    let t = 0;
    const animate = () => {
      t += 0.02;
      timeRef.current = t;

      if (botRef.current) {
        // Smooth floating bob
        const floatY = Math.sin(t) * 12;
        const rotateY = Math.sin(t * 0.5) * 8;
        const rotateX = Math.cos(t * 0.3) * 4;
        botRef.current.style.transform = `
          translateY(${floatY}px)
          rotateX(${rotateX}deg)
          rotateY(${rotateY}deg)
        `;
      }

      if (ringRef.current) {
        const scale = 1 + Math.sin(t * 1.5) * 0.08;
        const opacity = 0.4 + Math.sin(t * 1.5) * 0.3;
        ringRef.current.style.transform = `scale(${scale})`;
        ringRef.current.style.opacity = opacity;
      }

      // Animate floating particles
      particlesRef.current.forEach((el, i) => {
        if (!el) return;
        const offset = (i / particlesRef.current.length) * Math.PI * 2;
        const radius = 90 + Math.sin(t + offset) * 20;
        const angle = t * 0.5 + offset;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius * 0.4;
        const z = Math.sin(angle + 1) * 30;
        const scale = 0.6 + (z + 30) / 60 * 0.8;
        el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
        el.style.opacity = 0.3 + (z + 30) / 60 * 0.7;
      });

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  const particles = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    icon: [Brain, Eye, Mic, Activity, BarChart3, Target, Zap, Sparkles][i],
    color: ['#3b82f6','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#6366f1'][i]
  }));

  return (
    <div className="relative w-64 h-64 flex items-center justify-center mx-auto">
      {/* Orbital Glow Ring */}
      <div
        ref={ringRef}
        className="absolute inset-0 rounded-full border-2 border-blue-400/30"
        style={{
          boxShadow: '0 0 40px rgba(59,130,246,0.3), inset 0 0 40px rgba(59,130,246,0.1)'
        }}
      />

      {/* Second orbital ring */}
      <div
        className="absolute rounded-full border border-purple-400/20"
        style={{
          width: '110%', height: '110%',
          top: '-5%', left: '-5%',
          animation: 'spin 8s linear infinite',
          borderStyle: 'dashed'
        }}
      />

      {/* Floating Particles */}
      {particles.map((p, i) => {
        const Icon = p.icon;
        return (
          <div
            key={p.id}
            ref={el => particlesRef.current[i] = el}
            className="absolute w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: `${p.color}20`,
              border: `1px solid ${p.color}40`,
              backdropFilter: 'blur(8px)',
              transition: 'transform 0.05s linear',
              top: '50%', left: '50%',
              marginTop: '-16px', marginLeft: '-16px'
            }}
          >
            <Icon size={14} style={{ color: p.color }} />
          </div>
        );
      })}

      {/* Main Bot Body */}
      <div
        ref={botRef}
        className="relative z-10"
        style={{
          transformStyle: 'preserve-3d',
          perspective: '800px',
          transition: 'transform 0.1s ease-out'
        }}
      >
        {/* Bot Head */}
        <div
          className="relative w-28 h-28 rounded-3xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #1a1040 50%, #0f1729 100%)',
            border: '2px solid rgba(59,130,246,0.5)',
            boxShadow: `
              0 0 30px rgba(59,130,246,0.4),
              0 0 60px rgba(59,130,246,0.2),
              inset 0 1px 0 rgba(255,255,255,0.1),
              inset 0 -1px 0 rgba(0,0,0,0.3)
            `
          }}
        >
          {/* Face Screen */}
          <div
            className="w-20 h-16 rounded-2xl relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #0a0a1a, #0d1b3e)',
              border: '1px solid rgba(59,130,246,0.3)',
              boxShadow: 'inset 0 0 20px rgba(59,130,246,0.3)'
            }}
          >
            {/* Eyes */}
            <div className="flex items-center justify-center gap-3 pt-3">
              {[0, 1].map(i => (
                <div
                  key={i}
                  className="w-4 h-4 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, #60a5fa 0%, #3b82f6 50%, #1d4ed8 100%)',
                    boxShadow: '0 0 10px #3b82f6, 0 0 20px rgba(59,130,246,0.5)',
                    animation: `blink 3s ease-in-out ${i * 0.1}s infinite`
                  }}
                />
              ))}
            </div>

            {/* Animated Mouth / Sound Wave */}
            <div className="flex items-end justify-center gap-0.5 mt-2 h-5 px-2">
              {Array.from({ length: 9 }, (_, i) => (
                <div
                  key={i}
                  className="w-1 rounded-full bg-blue-400"
                  style={{
                    animation: `soundwave 0.8s ease-in-out ${i * 0.08}s infinite alternate`,
                    minHeight: '3px'
                  }}
                />
              ))}
            </div>

            {/* Scan Line */}
            <div
              className="absolute inset-x-0 h-px bg-blue-400/60"
              style={{ animation: 'scanline 2s linear infinite' }}
            />
          </div>

          {/* Status Indicator */}
          <div
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-500"
            style={{
              boxShadow: '0 0 10px #10b981, 0 0 20px rgba(16,185,129,0.5)',
              animation: 'pulse 2s ease-in-out infinite'
            }}
          />

          {/* Antenna */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0">
            <div
              className="w-3 h-3 rounded-full"
              style={{
                background: 'radial-gradient(#a78bfa, #7c3aed)',
                boxShadow: '0 0 8px #7c3aed',
                animation: 'pulse 1.5s ease-in-out infinite'
              }}
            />
            <div className="w-0.5 h-4 bg-gradient-to-b from-purple-400 to-transparent" />
          </div>
        </div>

        {/* Bot Shoulders/Body Base */}
        <div
          className="w-32 h-4 rounded-b-xl mx-auto -mt-1 relative"
          style={{
            background: 'linear-gradient(135deg, #1e3a5f, #0f1729)',
            border: '1px solid rgba(59,130,246,0.3)',
            borderTop: 'none'
          }}
        >
          <div className="absolute inset-x-4 top-1 h-1 rounded-full bg-blue-500/20" />
        </div>
      </div>

      {/* Ground Shadow / Glow */}
      <div
        className="absolute bottom-0 w-32 h-4 rounded-full"
        style={{
          background: 'radial-gradient(ellipse, rgba(59,130,246,0.4), transparent)',
          filter: 'blur(8px)',
          animation: 'shadowPulse 2s ease-in-out infinite'
        }}
      />
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// 3D METRIC CARD COMPONENT
// ══════════════════════════════════════════════════════════════
const MetricCard3D = ({ label, value, color, delay, icon: Icon }) => {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setRotateX(-y * 20);
    setRotateY(x * 20);
  }, []);

  const handleMouseLeave = () => {
    setHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div
      ref={cardRef}
      className="relative cursor-pointer"
      style={{
        perspective: '1000px',
        animationDelay: `${delay}ms`
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative p-6 rounded-2xl transition-all duration-200"
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) ${hovered ? 'scale(1.05)' : 'scale(1)'}`,
          transformStyle: 'preserve-3d',
          background: `linear-gradient(135deg, ${color}15, ${color}05)`,
          border: `1px solid ${color}30`,
          boxShadow: hovered
            ? `0 20px 60px ${color}30, 0 0 30px ${color}20, inset 0 1px 0 rgba(255,255,255,0.1)`
            : `0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)`
        }}
      >
        {/* 3D Depth Layer */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            transform: 'translateZ(-10px)',
            background: `${color}08`,
            border: `1px solid ${color}15`
          }}
        />

        {/* Shimmer Effect */}
        {hovered && (
          <div
            className="absolute inset-0 rounded-2xl opacity-20"
            style={{
              background: `linear-gradient(105deg, transparent 40%, ${color}60 50%, transparent 60%)`,
              animation: 'shimmer 0.6s ease-out'
            }}
          />
        )}

        <div className="relative z-10 flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${color}20`, border: `1px solid ${color}30` }}
          >
            <Icon size={16} style={{ color }} />
          </div>
          <span className="text-xs text-white/50 uppercase tracking-widest font-semibold">
            {label}
          </span>
        </div>

        <div
          className="text-4xl font-black"
          style={{
            background: `linear-gradient(135deg, #fff, ${color})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          {value}
        </div>

        {/* Bottom glow line */}
        <div
          className="absolute bottom-0 left-4 right-4 h-px rounded-full"
          style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)` }}
        />
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// 3D FEATURE CARD COMPONENT
// ══════════════════════════════════════════════════════════════
const FeatureCard3D = ({ icon: Icon, title, description, color, delay }) => {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 25;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 25;
    setTransform({ x, y });
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative group cursor-default"
      style={{
        perspective: '1200px',
        animation: `fadeSlideUp 0.6s ease-out ${delay}ms both`
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setTransform({ x: 0, y: 0 }); }}
    >
      <div
        className="relative p-8 rounded-3xl overflow-hidden transition-all duration-200"
        style={{
          transform: `rotateX(${-transform.y * 0.5}deg) rotateY(${transform.x * 0.5}deg) translateZ(${hovered ? '10px' : '0'})`,
          transformStyle: 'preserve-3d',
          background: `linear-gradient(135deg, ${color}12 0%, rgba(15,23,42,0.8) 100%)`,
          border: `1px solid ${color}${hovered ? '50' : '25'}`,
          boxShadow: hovered
            ? `0 30px 80px ${color}25, 0 0 40px ${color}15`
            : '0 4px 30px rgba(0,0,0,0.4)'
        }}
      >
        {/* Animated Corner Accents */}
        <div
          className="absolute top-0 left-0 w-16 h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(135deg, ${color}30, transparent)`,
            borderRadius: '0 0 100% 0'
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-16 h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(315deg, ${color}30, transparent)`,
            borderRadius: '100% 0 0 0'
          }}
        />

        {/* Floating Icon Container */}
        <div
          className="relative w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:-translate-y-1"
          style={{
            background: `linear-gradient(135deg, ${color}25, ${color}10)`,
            border: `1px solid ${color}40`,
            boxShadow: hovered ? `0 0 20px ${color}40, 0 8px 20px ${color}20` : 'none',
            transformStyle: 'preserve-3d',
            transform: hovered ? `translateZ(20px)` : 'translateZ(0)'
          }}
        >
          <Icon size={28} style={{ color }} />
        </div>

        <h3
          className="text-xl font-bold mb-3 transition-transform duration-300"
          style={{ transform: hovered ? 'translateZ(15px)' : 'translateZ(0)' }}
        >
          {title}
        </h3>

        <p
          className="text-white/55 leading-relaxed text-sm"
          style={{ transform: hovered ? 'translateZ(10px)' : 'translateZ(0)' }}
        >
          {description}
        </p>

        {/* Scan line on hover */}
        {hovered && (
          <div
            className="absolute inset-x-0 h-px opacity-50"
            style={{
              background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
              animation: 'scanline 1.5s linear infinite'
            }}
          />
        )}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// 3D HOLOGRAPHIC STEP CARD
// ══════════════════════════════════════════════════════════════
const StepCard3D = ({ number, title, description, icon: Icon, color }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative p-8 rounded-3xl cursor-default transition-all duration-500"
      style={{
        perspective: '800px',
        background: hovered
          ? `linear-gradient(135deg, ${color}18, rgba(15,23,42,0.9))`
          : 'rgba(255,255,255,0.03)',
        border: `1px solid ${color}${hovered ? '40' : '15'}`,
        transform: hovered ? 'translateY(-8px)' : 'translateY(0)',
        boxShadow: hovered
          ? `0 40px 80px ${color}20, 0 0 60px ${color}10`
          : '0 2px 20px rgba(0,0,0,0.3)'
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Holographic Number Badge */}
      <div
        className="absolute -top-5 left-8 w-12 h-10 rounded-2xl flex items-center justify-center font-black text-sm transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, ${color}, ${color}80)`,
          boxShadow: `0 4px 20px ${color}60`,
          transform: hovered ? 'translateY(-4px) scale(1.1)' : 'none'
        }}
      >
        {number}
      </div>

      {/* Connection Line (right side) */}
      <div
        className="absolute top-1/2 -right-4 w-8 h-px"
        style={{
          background: `linear-gradient(90deg, ${color}40, transparent)`,
          display: 'block'
        }}
      />

      <div
        className="mt-6 mb-4 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300"
        style={{
          background: hovered ? `${color}20` : 'rgba(255,255,255,0.05)',
          border: `1px solid ${color}${hovered ? '40' : '15'}`,
          boxShadow: hovered ? `0 0 20px ${color}30` : 'none',
          transform: hovered ? 'scale(1.1) rotate(5deg)' : 'none'
        }}
      >
        <Icon size={24} style={{ color: hovered ? color : '#ffffff80' }} />
      </div>

      <h4 className="text-xl font-bold mb-3">{title}</h4>
      <p className="text-white/55 leading-relaxed text-sm">{description}</p>

      {/* Progress dots */}
      <div className="flex gap-1 mt-4">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="h-1 rounded-full transition-all duration-500"
            style={{
              width: hovered ? (i === 0 ? '24px' : '8px') : '8px',
              background: i === 0 ? color : `${color}30`
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// ANIMATED WAVE BACKGROUND
// ══════════════════════════════════════════════════════════════
const WaveBackground = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const waves = [
        { amp: 30, freq: 0.008, speed: 0.02, color: 'rgba(59,130,246,0.06)', offset: 0 },
        { amp: 20, freq: 0.012, speed: 0.025, color: 'rgba(139,92,246,0.05)', offset: Math.PI },
        { amp: 15, freq: 0.015, speed: 0.018, color: 'rgba(6,182,212,0.04)', offset: Math.PI / 2 }
      ];

      waves.forEach(wave => {
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        for (let x = 0; x <= canvas.width; x += 4) {
          const y = canvas.height / 2 +
            Math.sin(x * wave.freq + t * wave.speed + wave.offset) * wave.amp +
            Math.sin(x * wave.freq * 2 + t * wave.speed * 1.5) * (wave.amp * 0.3);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      t++;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-60"
    />
  );
};

// ══════════════════════════════════════════════════════════════
// FLOATING PARTICLES FIELD
// ══════════════════════════════════════════════════════════════
const ParticleField = () => {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouse = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouse);

    const colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];
    const particles = Array.from({ length: 60 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      color: colors[i % colors.length],
      opacity: Math.random() * 0.5 + 0.1,
      pulse: Math.random() * Math.PI * 2
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const time = Date.now() * 0.001;
      const { x: mx, y: my } = mouseRef.current;

      // Draw connections
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(59,130,246,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      // Draw and update particles
      particles.forEach(p => {
        // Mouse repulsion
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          p.vx += (dx / dist) * 0.3;
          p.vy += (dy / dist) * 0.3;
        }

        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const pulseSize = p.size * (1 + Math.sin(time * 2 + p.pulse) * 0.3);
        const pulseOpacity = p.opacity * (0.7 + Math.sin(time * 1.5 + p.pulse) * 0.3);

        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseSize, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.round(pulseOpacity * 255).toString(16).padStart(2, '0');
        ctx.fill();

        // Glow
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pulseSize * 4);
        gradient.addColorStop(0, p.color + '30');
        gradient.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseSize * 4, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
};

// ══════════════════════════════════════════════════════════════
// ANIMATED COUNTER
// ══════════════════════════════════════════════════════════════
const AnimatedCounter = ({ value, suffix = '' }) => {
  const [display, setDisplay] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const num = parseFloat(value.replace(/[^0-9.]/g, ''));
          let start = 0;
          const steps = 60;
          const increment = num / steps;
          let step = 0;
          const timer = setInterval(() => {
            step++;
            start += increment;
            setDisplay(Math.min(start, num));
            if (step >= steps) clearInterval(timer);
          }, 25);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, hasAnimated]);

  const isDecimal = value.includes('.');
  return (
    <span ref={ref}>
      {isDecimal ? display.toFixed(1) : Math.round(display)}{suffix}
    </span>
  );
};

// ══════════════════════════════════════════════════════════════
// SESSION HISTORY CARD
// ══════════════════════════════════════════════════════════════
const SessionCard = ({ session }) => {
  const ev = session.evaluation || {};
  const score = ev.overallScore ?? 0;
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#3b82f6' : score >= 40 ? '#f59e0b' : '#ef4444';
  const date = new Date(session.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
  const duration = session.endTime
    ? Math.round((new Date(session.endTime) - new Date(session.startTime)) / 60000)
    : null;

  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative p-6 rounded-2xl cursor-default transition-all duration-400 overflow-hidden"
      style={{
        background: hovered
          ? `linear-gradient(135deg, ${scoreColor}12, rgba(15,23,42,0.9))`
          : 'rgba(255,255,255,0.03)',
        border: `1px solid ${scoreColor}${hovered ? '40' : '20'}`,
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? `0 20px 60px ${scoreColor}15` : 'none'
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Score Arc */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs text-white/30 font-mono mb-1">#{session.sessionId.slice(-8)}</p>
          <p className="text-xs text-white/40 flex items-center gap-1">
            <Clock size={10} /> {date}
            {duration && <span className="ml-1">· {duration}m</span>}
          </p>
        </div>
        <div className="text-right">
          <div
            className="text-4xl font-black"
            style={{ color: scoreColor, textShadow: `0 0 20px ${scoreColor}60` }}
          >
            {score}
          </div>
          <div className="text-[10px] text-white/30 uppercase tracking-wider">Score</div>
        </div>
      </div>

      {/* Score Bar */}
      <div className="h-1 bg-white/5 rounded-full mb-4 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: hovered ? `${score}%` : '0%',
            background: `linear-gradient(90deg, ${scoreColor}80, ${scoreColor})`,
            boxShadow: `0 0 8px ${scoreColor}60`
          }}
        />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Eye', val: ev.eyeContactScore ?? 0, icon: Eye },
          { label: 'Head', val: ev.headStabilityScore ?? 0, icon: Activity },
          { label: 'Focus', val: ev.focusScore ?? 0, icon: Target },
        ].map(m => {
          const MIcon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded-xl p-2 text-center transition-all duration-300"
              style={{
                background: hovered ? `${scoreColor}10` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${hovered ? scoreColor + '25' : 'rgba(255,255,255,0.06)'}`
              }}
            >
              <MIcon size={10} className="mx-auto mb-1" style={{ color: scoreColor }} />
              <div className="text-sm font-black text-white">{m.val}</div>
              <div className="text-[9px] text-white/30 uppercase">{m.label}</div>
            </div>
          );
        })}
      </div>

      {ev.suggestions?.[0] && (
        <p className="text-xs text-white/35 italic line-clamp-2 leading-relaxed">
          "{ev.suggestions[0]}"
        </p>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
// MAIN LANDING PAGE
// ══════════════════════════════════════════════════════════════
const LandingPage = ({ onStart }) => {
  const [loading, setLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      });
    };
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    axios.get('http://localhost:5000/api/sessions')
      .then(r => setSessions(r.data.filter(s => !s.isActive && s.evaluation)))
      .catch(() => setSessions([]))
      .finally(() => setSessionsLoading(false));
  }, []);

  const handleStart = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/session/start');
      onStart(response.data.sessionId);
    } catch (error) {
      alert('Could not connect to backend. Please ensure it is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Video,
      title: 'Real-time Video Analysis',
      description: 'Advanced MediaPipe technology tracks facial expressions, eye contact, and body language in real-time with sub-100ms latency.',
      color: '#3b82f6',
      delay: 0
    },
    {
      icon: Brain,
      title: 'AI-Powered Conversations',
      description: 'Intelligent AI interviewer that adapts to your responses and provides natural, contextual dialogue.',
      color: '#8b5cf6',
      delay: 100
    },
    {
      icon: BarChart3,
      title: 'Deep Performance Analytics',
      description: 'Comprehensive metrics on eye contact, posture stability, engagement levels, confidence, and 12+ more signals.',
      color: '#10b981',
      delay: 200
    },
    {
      icon: Target,
      title: 'Personalized Coaching',
      description: 'Specific, actionable recommendations tailored to your performance patterns and improvement areas.',
      color: '#f59e0b',
      delay: 300
    },
    {
      icon: ShieldCheck,
      title: 'Privacy First Design',
      description: 'All video processing happens locally on your device. Zero data transmission. Complete confidentiality.',
      color: '#06b6d4',
      delay: 400
    },
    {
      icon: Award,
      title: 'Professional PDF Reports',
      description: 'Download detailed reports with scores, visual graphs, strengths, weaknesses, and next steps.',
      color: '#ec4899',
      delay: 500
    }
  ];

  return (
    <>
      {/* CSS Animations */}
      <style>{`
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); opacity: 1; }
          95% { transform: scaleY(0.1); opacity: 0.5; }
        }
        @keyframes soundwave {
          0% { height: 3px; }
          100% { height: 14px; }
        }
        @keyframes scanline {
          0% { top: 0%; }
          100% { top: 100%; }
        }
        @keyframes shadowPulse {
          0%, 100% { transform: scaleX(1); opacity: 0.4; }
          50% { transform: scaleX(0.8); opacity: 0.6; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes heroEntrance {
          from { opacity: 0; transform: translateY(40px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .hero-title {
          animation: heroEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .hero-sub {
          animation: heroEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both;
        }
        .hero-cta {
          animation: heroEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
        }
        .gradient-text {
          background: linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6, #60a5fa);
          background-size: 300% 300%;
          animation: gradientShift 4s ease infinite;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <div
        className="min-h-screen text-white overflow-hidden relative"
        style={{ background: 'linear-gradient(135deg, #020817 0%, #0a0f1e 50%, #050b18 100%)' }}
      >
        {/* Particle Field */}
        <ParticleField />

        {/* Mouse-following gradient */}
        <div
          className="fixed inset-0 pointer-events-none transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse 600px 600px at ${mousePosition.x}% ${mousePosition.y}%, rgba(59,130,246,0.08), transparent)`,
            zIndex: 1
          }}
        />

        {/* Grid */}
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
            zIndex: 1
          }}
        />

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-6 py-12" style={{ zIndex: 10 }}>

          {/* ── NAVBAR ── */}
          <nav className="flex items-center justify-between mb-24">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center relative"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                  boxShadow: '0 0 20px rgba(59,130,246,0.5)'
                }}
              >
                <Brain className="w-7 h-7" />
                <div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    filter: 'blur(10px)',
                    opacity: 0.5,
                    zIndex: -1
                  }}
                />
              </div>
              {/* <span className="text-2xl font-black tracking-tight">
                Intera<span style={{ color: '#60a5fa' }}>.ai</span>
              </span> */}
            </div>

            <div className="flex items-center gap-3">
              <div
                className="px-4 py-2 rounded-full flex items-center gap-2"
                style={{
                  background: 'rgba(16,185,129,0.08)',
                  border: '1px solid rgba(16,185,129,0.25)'
                }}
              >
                <div
                  className="w-2 h-2 rounded-full bg-emerald-500"
                  style={{ animation: 'pulse 2s infinite', boxShadow: '0 0 6px #10b981' }}
                />
                <span className="text-sm font-semibold text-emerald-400">System Online</span>
              </div>
            </div>
          </nav>

          {/* ── HERO ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">

            {/* Left: Text */}
            <div className="space-y-8">
              <div
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full"
                style={{
                  background: 'rgba(59,130,246,0.08)',
                  border: '1px solid rgba(59,130,246,0.2)',
                  animation: 'fadeSlideUp 0.6s ease-out both'
                }}
              >
                <Sparkles size={14} style={{ color: '#60a5fa' }} />
                <span className="text-sm font-bold" style={{ color: '#93c5fd' }}>
                  Next-Generation AI Interview Platform
                </span>
              </div>

              <h1 className="hero-title text-6xl xl:text-7xl font-black tracking-tight leading-[0.9]">
                Master Your
                <br />
                <span className="gradient-text">Interview Skills</span>
                <br />
                <span style={{ color: 'rgba(255,255,255,0.9)' }}>with Intera.ai</span>
              </h1>

              <p className="hero-sub text-lg text-white/55 leading-relaxed max-w-lg">
                Real-time behavioral analysis, AI-powered feedback, and professional
                interview simulation — all in one intelligent platform.
              </p>

              <div className="hero-cta flex flex-col gap-5">
                <button
                  onClick={handleStart}
                  disabled={loading}
                  className="group relative w-fit flex items-center gap-4 px-10 py-5 rounded-2xl font-bold text-lg transition-all duration-300"
                  style={{
                    background: loading
                      ? 'rgba(30,41,59,0.8)'
                      : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                    boxShadow: loading
                      ? 'none'
                      : '0 0 40px rgba(59,130,246,0.4), 0 20px 60px rgba(59,130,246,0.2)',
                    transform: loading ? 'none' : undefined
                  }}
                  onMouseEnter={e => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 0 60px rgba(59,130,246,0.5), 0 30px 80px rgba(59,130,246,0.3)';
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = '';
                    e.currentTarget.style.boxShadow = loading
                      ? 'none'
                      : '0 0 40px rgba(59,130,246,0.4), 0 20px 60px rgba(59,130,246,0.2)';
                  }}
                >
                  {/* Button glow bg */}
                  {!loading && (
                    <div
                      className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                        filter: 'blur(20px)',
                        zIndex: -1
                      }}
                    />
                  )}

                  {loading ? (
                    <>
                      <div
                        className="w-6 h-6 rounded-full border-2 border-white/20 border-t-white"
                        style={{ animation: 'spin 0.8s linear infinite' }}
                      />
                      <span className="text-white/70">Initializing AI System...</span>
                    </>
                  ) : (
                    <>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: 'rgba(255,255,255,0.15)' }}
                      >
                        <Play size={18} fill="white" />
                      </div>
                      <span>Start Practice Interview</span>
                      <ArrowRight
                        size={20}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>

                <div className="flex items-center gap-6 text-sm text-white/35">
                  {[
                    { icon: CheckCircle, label: 'No signup required', color: '#10b981' },
                    { icon: Lock, label: '100% Private', color: '#3b82f6' },
                    { icon: Zap, label: 'Instant feedback', color: '#8b5cf6' }
                  ].map(({ icon: I, label, color }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <I size={14} style={{ color }} />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: 3D Bot + Floating Metrics */}
            <div className="relative flex items-center justify-center h-96">

              {/* Bot */}
              <InterviewBot3D />

              {/* Floating metric chips */}
              {[
                { label: 'Eye Contact', val: '94%', color: '#3b82f6', pos: 'top-2 left-4' },
                { label: 'Confidence', val: '87%', color: '#10b981', pos: 'top-8 right-0' },
                { label: 'Posture', val: '91%', color: '#8b5cf6', pos: 'bottom-8 left-0' },
                { label: 'Engagement', val: '96%', color: '#f59e0b', pos: 'bottom-2 right-4' }
              ].map((chip, i) => (
                <div
                  key={chip.label}
                  className="absolute px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{
                    [chip.pos.includes('top') ? 'top' : 'bottom']: chip.pos.includes('top-2') || chip.pos.includes('bottom-2') ? '8px' : '32px',
                    [chip.pos.includes('left') ? 'left' : 'right']: chip.pos.includes('left-0') || chip.pos.includes('right-0') ? '0' : '16px',
                    background: `${chip.color}15`,
                    border: `1px solid ${chip.color}35`,
                    backdropFilter: 'blur(12px)',
                    animation: `float ${3 + i * 0.5}s ease-in-out ${i * 0.3}s infinite`
                  }}
                >
                  <span style={{ color: chip.color }}>{chip.val}</span>
                  <span className="text-white/40 ml-1.5 text-xs">{chip.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── STATS ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-32">
            {[
              { label: 'Accuracy Rate', value: '98', suffix: '%', color: '#3b82f6', icon: Target },
              { label: 'Response Time', value: '<100', suffix: 'ms', color: '#10b981', icon: Zap },
              { label: 'Metrics Tracked', value: '15', suffix: '+', color: '#8b5cf6', icon: BarChart3 },
              { label: 'Privacy Score', value: '100', suffix: '%', color: '#f59e0b', icon: ShieldCheck }
            ].map((s, i) => (
              <MetricCard3D key={s.label} {...s} delay={i * 100} />
            ))}
          </div>

          {/* ── FEATURES ── */}
          <div className="mb-32">
            <div className="text-center mb-16">
              <p className="text-sm font-semibold tracking-widest uppercase mb-3" style={{ color: '#60a5fa' }}>
                Capabilities
              </p>
              <h2 className="text-5xl font-black mb-4">
                Everything You Need to
                <span className="gradient-text"> Succeed</span>
              </h2>
              <p className="text-white/50 text-lg max-w-2xl mx-auto">
                Built with cutting-edge AI and computer vision for the most comprehensive interview preparation experience.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map(f => (
                <FeatureCard3D key={f.title} {...f} />
              ))}
            </div>
          </div>

          {/* ── HOW IT WORKS ── */}
          <div className="mb-32">
            <div className="text-center mb-16">
              <p className="text-sm font-semibold tracking-widest uppercase mb-3" style={{ color: '#a78bfa' }}>
                Process
              </p>
              <h2 className="text-5xl font-black mb-4">How It Works</h2>
              <p className="text-white/50 text-lg">Get started in three simple steps</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Connecting line */}
              <div
                className="absolute top-16 left-1/6 right-1/6 h-px hidden md:block"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.3), rgba(139,92,246,0.3), transparent)' }}
              />

              {[
                {
                  number: '01', title: 'Start Session', color: '#3b82f6', icon: Play,
                  description: 'Click to initialize your AI interview session. Grant camera access for real-time behavioral tracking.'
                },
                {
                  number: '02', title: 'Practice Interview', color: '#8b5cf6', icon: MessageSquare,
                  description: 'Engage in a realistic conversation with our adaptive AI interviewer while we analyze 15+ behavioral signals.'
                },
                {
                  number: '03', title: 'Review Results', color: '#10b981', icon: TrendingUp,
                  description: 'Get instant comprehensive feedback with scores, analytics, and personalized improvement recommendations.'
                }
              ].map(step => (
                <StepCard3D key={step.number} {...step} />
              ))}
            </div>
          </div>

          {/* ── SESSIONS HISTORY ── */}
          {(sessionsLoading || sessions.length > 0) && (
            <div className="mb-32">
              <div className="text-center mb-12">
                <p className="text-sm font-semibold tracking-widest uppercase mb-3" style={{ color: '#34d399' }}>
                  History
                </p>
                <h2 className="text-4xl font-black mb-2">Past Sessions</h2>
                <p className="text-white/40">Your previous interview performance records</p>
              </div>

              {sessionsLoading ? (
                <div className="flex items-center justify-center gap-3 py-16">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-blue-500/30 border-t-blue-400"
                    style={{ animation: 'spin 0.8s linear infinite' }}
                  />
                  <span className="text-white/40 text-sm">Loading sessions...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {sessions.slice(0, 6).map(s => (
                    <SessionCard key={s.sessionId} session={s} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── FINAL CTA ── */}
          <div
            className="relative text-center p-16 rounded-3xl overflow-hidden mb-12"
            style={{
              background: 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(124,58,237,0.12), rgba(236,72,153,0.08))',
              border: '1px solid rgba(59,130,246,0.2)'
            }}
          >
            {/* Background Bot Silhouette */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
              <Brain size={400} />
            </div>

            {/* Corner accents */}
            {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((pos, i) => (
              <div
                key={pos}
                className="absolute w-12 h-12"
                style={{
                  top: pos.includes('top-0') ? 0 : undefined,
                  bottom: pos.includes('bottom-0') ? 0 : undefined,
                  left: pos.includes('left-0') ? 0 : undefined,
                  right: pos.includes('right-0') ? 0 : undefined,
                  background: `linear-gradient(${135 + i * 90}deg, rgba(59,130,246,0.3), transparent)`,
                  borderRadius: ['0 0 100% 0', '0 0 0 100%', '0 100% 0 0', '100% 0 0 0'][i]
                }}
              />
            ))}

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
                <Sparkles size={14} style={{ color: '#60a5fa' }} />
                <span className="text-sm font-semibold" style={{ color: '#93c5fd' }}>Ready to begin?</span>
              </div>

              <h3 className="text-4xl md:text-5xl font-black mb-4">
                Ace Your Next Interview
              </h3>
              <p className="text-white/55 text-lg mb-10 max-w-xl mx-auto">
                Join thousands of professionals who improved their interview performance with AI-driven coaching.
              </p>

              <button
                onClick={handleStart}
                disabled={loading}
                className="group relative px-12 py-5 rounded-2xl font-bold text-lg text-slate-900 transition-all duration-300"
                style={{
                  background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
                  boxShadow: '0 0 40px rgba(248,250,252,0.2)',
                  opacity: loading ? 0.6 : 1
                }}
                onMouseEnter={e => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 0 60px rgba(248,250,252,0.3), 0 20px 60px rgba(0,0,0,0.3)';
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = '';
                  e.currentTarget.style.boxShadow = '0 0 40px rgba(248,250,252,0.2)';
                }}
              >
                {loading ? 'Initializing...' : (
                  <span className="flex items-center gap-3">
                    <Play size={20} fill="currentColor" />
                    Begin Practice Session
                    <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LandingPage;