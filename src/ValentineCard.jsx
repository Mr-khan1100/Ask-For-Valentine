import React, { useRef, useState, useEffect, useCallback } from 'react';

export default function ValentineCard() {
  const containerRef = useRef(null);
  const noBtnRef = useRef(null);
  const yesBtnRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const streamerCanvasRef = useRef(null);
  const animationRef = useRef(null);

  const [noPos, setNoPos] = useState({ left: '65%', top: '40%' });
  const [isNoNear, setIsNoNear] = useState(false);
  const [yesClicked, setYesClicked] = useState(false);
  const [yayVisible, setYayVisible] = useState(false);

  // Improved Particle System for Confetti/Fireworks
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let streamers = [];
    let fireworks = [];
    let rafId = null;

    function resize() {
      const container = containerRef.current;
      if (!container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    }

    resize();
    window.addEventListener('resize', resize);

    // Particle Types
    const particleTypes = {
      CONFETTI: 'confetti',
      HEART: 'heart',
      STAR: 'star',
      CIRCLE: 'circle',
      STREAMER: 'streamer',
      FIREWORK: 'firework'
    };

    // Create different particle shapes
    function createParticle(x, y, type = particleTypes.CONFETTI) {
      const colors = [
        '#FF5D7A', '#FF8AB3', '#FFB6C1', '#FFE4E9',
        '#FFC0CB', '#FF91A4', '#FF69B4', '#FF1493'
      ];
      
      const size = Math.random() * 8 + 4;
      const life = 80 + Math.random() * 40;
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      const baseParticle = {
        x, y, type, color, life, maxLife: life,
        vx: (Math.random() - 0.5) * 12,
        vy: Math.random() * -8 - 6,
        size,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        gravity: 0.25,
        friction: 0.98,
        opacity: 1
      };

      switch(type) {
        case particleTypes.HEART:
          return {
            ...baseParticle,
            size: size * 1.5,
            color: '#FF5D7A'
          };
        case particleTypes.STAR:
          return {
            ...baseParticle,
            size: size * 1.2,
            vx: (Math.random() - 0.5) * 8,
            vy: Math.random() * -10 - 4
          };
        case particleTypes.STREAMER:
          return {
            ...baseParticle,
            width: Math.random() * 4 + 2,
            height: Math.random() * 40 + 20,
            vy: Math.random() * 2 + 1,
            vx: (Math.random() - 0.5) * 0.5,
            life: 200,
            maxLife: 200
          };
        case particleTypes.FIREWORK:
          return {
            ...baseParticle,
            color: '#FFD700',
            size: Math.random() * 4 + 2,
            trail: [],
            maxTrail: 10,
            explosionSize: Math.random() * 30 + 20,
            exploded: false
          };
        default:
          return baseParticle;
      }
    }

    // Create firework explosion
    function explodeFirework(firework) {
      for (let i = 0; i < 50; i++) {
        particles.push(createParticle(firework.x, firework.y, particleTypes.CONFETTI));
      }
      for (let i = 0; i < 15; i++) {
        particles.push(createParticle(firework.x, firework.y, particleTypes.HEART));
      }
      for (let i = 0; i < 10; i++) {
        particles.push(createParticle(firework.x, firework.y, particleTypes.STAR));
      }
    }

    // Draw different particle types
    function drawParticle(p, ctx) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.opacity;

      switch(p.type) {
        case particleTypes.HEART:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size/2);
          ctx.bezierCurveTo(p.size, -p.size, p.size, p.size/2, 0, p.size);
          ctx.bezierCurveTo(-p.size, p.size/2, -p.size, -p.size, 0, -p.size/2);
          ctx.fill();
          break;
          
        case particleTypes.STAR:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          for(let i = 0; i < 5; i++) {
            const angle = (i * 2 * Math.PI / 5) - Math.PI/2;
            const x = Math.cos(angle) * p.size;
            const y = Math.sin(angle) * p.size;
            if(i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          break;
          
        case particleTypes.STREAMER:
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.width/2, -p.height/2, p.width, p.height);
          break;
          
        case particleTypes.FIREWORK:
          // Draw firework trail
          if(p.trail && p.trail.length > 1) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x - p.x, p.trail[0].y - p.y);
            for(let i = 1; i < p.trail.length; i++) {
              ctx.lineTo(p.trail[i].x - p.x, p.trail[i].y - p.y);
            }
            ctx.stroke();
          }
          
          // Draw firework core
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
          
        default: // Confetti/Circle
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
      }
      
      ctx.restore();
    }

    // Update particle
    function updateParticle(p) {
      p.vx *= p.friction || 0.98;
      p.vy *= p.friction || 0.98;
      p.vy += p.gravity || 0.25;
      
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr || 0;
      
      // Life and opacity
      p.life--;
      p.opacity = p.life / p.maxLife;
      
      // Firework specific
      if(p.type === particleTypes.FIREWORK) {
        if(!p.trail) p.trail = [];
        p.trail.push({x: p.x, y: p.y});
        if(p.trail.length > p.maxTrail) p.trail.shift();
        
        // Explode when velocity changes direction
        if(!p.exploded && p.vy > 0) {
          p.exploded = true;
          explodeFirework(p);
          return false; // Remove original firework
        }
      }
      
      return p.life > 0 && p.opacity > 0.1;
    }

    // Spawn functions
    function spawnConfetti(x, y, count = 30) {
      for(let i = 0; i < count; i++) {
        const type = Math.random() > 0.7 ? particleTypes.HEART : 
                    Math.random() > 0.5 ? particleTypes.STAR : particleTypes.CONFETTI;
        particles.push(createParticle(x, y, type));
      }
    }

    function spawnFirework(x, y) {
      fireworks.push(createParticle(x, y, particleTypes.FIREWORK));
    }

    function spawnStreamer() {
      if(!containerRef.current) return;
      const x = Math.random() * containerRef.current.clientWidth;
      streamers.push(createParticle(x, -20, particleTypes.STREAMER));
    }

    // Animation loop
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Update and draw all particles
      particles = particles.filter(p => updateParticle(p));
      streamers = streamers.filter(p => updateParticle(p));
      fireworks = fireworks.filter(p => updateParticle(p));
      
      // Draw all
      [...particles, ...streamers, ...fireworks].forEach(p => drawParticle(p, ctx));
      
      rafId = requestAnimationFrame(animate);
    }

    // Start animation
    animate();

    // Expose spawn functions
    canvas.spawnConfetti = spawnConfetti;
    canvas.spawnFirework = spawnFirework;
    canvas.spawnStreamer = spawnStreamer;

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Streamer system (continuous falling)
  useEffect(() => {
    if (!yesClicked) return;
    
    const interval = setInterval(() => {
      const canvas = confettiCanvasRef.current;
      if (canvas && canvas.spawnStreamer) {
        // Spawn multiple streamers
        for(let i = 0; i < 3; i++) {
          setTimeout(() => {
            canvas.spawnStreamer();
          }, i * 100);
        }
      }
    }, 300);
    
    return () => clearInterval(interval);
  }, [yesClicked]);

  // Firework system
  useEffect(() => {
    if (!yesClicked) return;
    
    const canvas = confettiCanvasRef.current;
    if (!canvas || !canvas.spawnFirework || !canvas.spawnConfetti) return;
    
    const container = containerRef.current;
    if (!container) return;
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    // Big initial burst
    setTimeout(() => {
      // Center explosion
      canvas.spawnConfetti(width / 2, height / 2, 100);
      canvas.spawnFirework(width / 2, height / 2);
      
      // Multiple fireworks around
      const positions = [
        [width * 0.3, height * 0.2],
        [width * 0.7, height * 0.2],
        [width * 0.2, height * 0.6],
        [width * 0.8, height * 0.6],
        [width * 0.5, height * 0.3]
      ];
      
      positions.forEach(([x, y], i) => {
        setTimeout(() => {
          canvas.spawnFirework(x, y);
          canvas.spawnConfetti(x, y, 50);
        }, i * 200 + 300);
      });
    }, 100);
    
    // Continuous smaller bursts
    const burstInterval = setInterval(() => {
      const x = Math.random() * width;
      const y = Math.random() * height * 0.3;
      canvas.spawnFirework(x, y);
      canvas.spawnConfetti(x, y, 30);
    }, 1500);
    
    return () => clearInterval(burstInterval);
  }, [yesClicked]);

  // Mouse movement for NO button
  const handleMouseMove = useCallback((e) => {
    if (!noBtnRef.current || !containerRef.current || yesClicked) return;
    
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    const noRect = noBtnRef.current.getBoundingClientRect();
    const centerX = noRect.left + noRect.width / 2;
    const centerY = noRect.top + noRect.height / 2;
    const distance = Math.sqrt(
      Math.pow(centerX - mouseX, 2) + Math.pow(centerY - mouseY, 2)
    );
    
    const threshold = 140;
    if (distance < threshold) {
      setIsNoNear(true);
      const container = containerRef.current.getBoundingClientRect();
      const btn = noBtnRef.current.getBoundingClientRect();
      
      // Calculate new position with bounce effect
      const offsetX = (mouseX - centerX) / distance * threshold * 1.2;
      const offsetY = (mouseY - centerY) / distance * threshold * 1.2;
      
      let newX = centerX - offsetX - btn.width / 2 - container.left;
      let newY = centerY - offsetY - btn.height / 2 - container.top;
      
      // Boundary check
      newX = Math.max(0, Math.min(newX, container.width - btn.width));
      newY = Math.max(0, Math.min(newY, container.height - btn.height));
      
      setNoPos({
        left: `${(newX / container.width) * 100}%`,
        top: `${(newY / container.height) * 100}%`
      });
    } else {
      setIsNoNear(false);
    }
  }, [yesClicked]);

  const handleNoClick = useCallback(() => {
    if (yesClicked) return;
    
    setIsNoNear(true);
    const container = containerRef.current.getBoundingClientRect();
    const btn = noBtnRef.current.getBoundingClientRect();
    
    // Bounce to random position
    const newX = Math.random() * (container.width - btn.width);
    const newY = Math.random() * (container.height - btn.height);
    
    setNoPos({
      left: `${(newX / container.width) * 100}%`,
      top: `${(newY / container.height) * 100}%`
    });
    
    // Add confetti on NO click (fun effect)
    const canvas = confettiCanvasRef.current;
    if (canvas && canvas.spawnConfetti) {
      const x = btn.left + btn.width / 2 - container.left;
      const y = btn.top + btn.height / 2 - container.top;
      canvas.spawnConfetti(x, y, 20);
    }
  }, [yesClicked]);

  const handleYesClick = useCallback(() => {
    setYesClicked(true);
    setYayVisible(true);
    
    // Show YAY message
    setTimeout(() => setYayVisible(false), 2500);
  }, []);

  return (
    <div className="page-wrap">
      <div className="hearts-bg">
        <div className="heart h1" />
        <div className="heart h2" />
        <div className="heart h3" />
        {/* Add more hearts */}
        <div className="heart" style={{
          left: '20%',
          top: '50%',
          width: '180px',
          height: '180px',
          animationDelay: '1s',
          opacity: 0.08
        }} />
        <div className="heart" style={{
          left: '50%',
          top: '10%',
          width: '140px',
          height: '140px',
          animationDelay: '3s',
          opacity: 0.1
        }} />
      </div>

      <div className="card" ref={containerRef} onMouseMove={handleMouseMove}>
        <canvas ref={confettiCanvasRef} className="confetti-canvas" />
        
        {!yesClicked ? (
          <>
            <h1 className="headline">Will you be my Valentine? 💕</h1>

            <div className="cats-row">
              {/* Happy cat */}
              <div className={`cat happy ${yesClicked ? 'celebrate' : ''}`}>
                <svg viewBox="0 0 120 120" className="cat-svg" xmlns="http://www.w3.org/2000/svg">
                  <g>
                    <circle cx="60" cy="60" r="36" className="face" />
                    <path className="ear" d="M36 30 L30 12 L48 26 Z" />
                    <path className="ear" d="M84 30 L90 12 L72 26 Z" />
                    <circle cx="48" cy="58" r="4" className="eye" />
                    <circle cx="72" cy="58" r="4" className="eye" />
                    <path className="smile" d="M48 74 Q60 84 72 74" />
                    <text x="60" y="106" textAnchor="middle" className="cat-label">Happy</text>
                  </g>
                </svg>
              </div>

              {/* Sad cat */}
              <div className={`cat sad ${isNoNear ? 'shake' : ''}`}>
                <svg viewBox="0 0 120 120" className="cat-svg" xmlns="http://www.w3.org/2000/svg">
                  <g>
                    <circle cx="60" cy="60" r="36" className="face" />
                    <path className="ear" d="M36 30 L30 12 L48 26 Z" />
                    <path className="ear" d="M84 30 L90 12 L72 26 Z" />
                    <circle cx="48" cy="58" r="3" className="eye" />
                    <circle cx="72" cy="58" r="3" className="eye" />
                    <path className="frown" d="M48 78 Q60 68 72 78" />
                    <text x="60" y="106" textAnchor="middle" className="cat-label">Sad</text>
                  </g>
                </svg>
              </div>
            </div>

            <div className="buttons-area">
              <button ref={yesBtnRef} className="btn yes" onClick={handleYesClick}>
                ❤️ Yes, Absolutely!
              </button>

              <button
                ref={noBtnRef}
                className={`btn no ${isNoNear ? 'avoided' : ''}`}
                onClick={handleNoClick}
                style={{
                  position: 'absolute',
                  left: noPos.left,
                  top: noPos.top,
                  transition: isNoNear ? 'left 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none'
                }}
              >
                😿 Maybe Not
              </button>
            </div>

            {/* {yayVisible && (
              <div className="yay" style={{
                animation: 'fadeInOut 2.5s ease-in-out',
                fontSize: '18px',
                padding: '12px 20px',
                background: 'linear-gradient(90deg, #FF5D7A, #FF8AB3)',
                backdropFilter: 'blur(10px)'
              }}>
                YAY! 🥳 You made the right choice!
              </div>
            )} */}

            <p className="subtext">Made with ❤️ — Follow your heart</p>
          </>
        ) : (
          <div className="success-overlay">
            <div className="success-card">
              <div className="popper">
                <div className="popper-top">🎉</div>
                <div className="streamers" />
              </div>

              <h2 className="success-title">YAY!! I love you! 💖</h2>
              <p className="success-sub">You made my day — let's celebrate forever together!</p>
              
              {/* Animated hearts in success card */}
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                overflow: 'hidden'
              }}>
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="heart" style={{
                    width: '60px',
                    height: '60px',
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animation: `float 4s ease-in-out infinite ${i * 0.2}s`,
                    opacity: 0.15,
                    background: 'linear-gradient(180deg, #FF5D7A, #FFB6C1)'
                  }} />
                ))}
              </div>

              <div className="forever-button-wrap">
                <button className="btn close" onClick={() => window.location.reload()}>
                  🎊 Celebrate Again!
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}