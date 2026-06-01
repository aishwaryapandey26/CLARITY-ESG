/**
 * utils/orbs.js — Animated glassmorphic orb background.
 * Renders to a fixed <canvas id="orb-canvas"> behind the app.
 */
const OrbCanvas = (() => {
  const ORBS = [
    { color: [0,255,163],   r: 320, x: 0.15, y: 0.2,  speed: 0.00015 },
    { color: [124,58,237],  r: 400, x: 0.70, y: 0.6,  speed: 0.00011 },
    { color: [6,182,212],   r: 280, x: 0.85, y: 0.15, speed: 0.00019 },
    { color: [245,158,11],  r: 200, x: 0.40, y: 0.85, speed: 0.00023 },
    { color: [236,72,153],  r: 250, x: 0.55, y: 0.35, speed: 0.00013 },
  ];

  let canvas, ctx, orbs = [], animId;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    orbs = ORBS.map(d => ({
      ...d,
      cx: d.x * canvas.width,
      cy: d.y * canvas.height,
      t:  Math.random() * Math.PI * 2,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const orb of orbs) {
      orb.t += orb.speed * 16;
      const ox    = Math.sin(orb.t * 1.3) * 80 + Math.cos(orb.t * 0.7) * 40;
      const oy    = Math.cos(orb.t * 1.1) * 60 + Math.sin(orb.t * 0.9) * 50;
      const scale = 1 + Math.sin(orb.t * 0.5) * 0.08;
      const x = orb.cx + ox, y = orb.cy + oy, r = orb.r * scale;

      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0,   `rgba(${orb.color},0.18)`);
      grad.addColorStop(0.4, `rgba(${orb.color},0.07)`);
      grad.addColorStop(1,   `rgba(${orb.color},0)`);

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
    animId = requestAnimationFrame(draw);
  }

  return {
    init() {
      canvas = document.getElementById('orb-canvas');
      ctx    = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
      requestAnimationFrame(draw);
    },
    destroy() {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    },
  };
})();
