import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function AnimatedBackground({ previewTheme }) {
  const { user } = useAuth();
  const activeTheme = previewTheme || user?.username || 'dewanshu';
  const isPink = activeTheme === 'himshri';
  const canvasRef = useRef(null);
  const themeRef = useRef(isPink);

  useEffect(() => {
    themeRef.current = isPink;
  }, [isPink]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Subtle 3D camera parallax with mouse
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / width - 0.5) * 2;
      mouse.targetY = (e.clientY / height - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // 3D Starfield & Bokeh Particles
    const STAR_COUNT = 110;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1200,
      z: Math.random() * 1400 + 100,
      speed: Math.random() * 0.65 + 0.25,
      size: Math.random() * 2.2 + 0.8,
      twinkle: Math.random() * Math.PI * 2,
    }));

    // 3D Undulating Wave Grid
    const COLS = 28;
    const ROWS = 14;
    const SPACING_X = 95;
    const SPACING_Z = 85;

    let time = 0;

    function render() {
      time += 0.016;
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const pink = themeRef.current;
      const primaryRgb = pink ? '236, 72, 153' : '16, 185, 129';
      const secondaryRgb = pink ? '244, 114, 182' : '45, 212, 191';
      const highlightRgb = pink ? '251, 207, 232' : '167, 243, 208';

      const fov = 560;
      const cx = width / 2 + mouse.x * 45;
      const cy = height / 2 + mouse.y * 30;

      // 1. Render 3D Perspective Wave Terrain (lower half)
      const projectedGrid = [];
      for (let r = 0; r < ROWS; r++) {
        const rowArr = [];
        for (let c = 0; c < COLS; c++) {
          const wx = (c - COLS / 2) * SPACING_X;
          const wz = r * SPACING_Z + 180;
          const wave =
            Math.sin(c * 0.35 + time * 1.4) * 34 +
            Math.cos(r * 0.45 + time * 1.1) * 28 +
            Math.sin((c + r) * 0.25 - time * 0.9) * 18;
          const wy = 210 + wave - mouse.y * 25;

          const scale = fov / (fov + wz);
          const sx = cx + wx * scale;
          const sy = cy + wy * scale;

          rowArr.push({ sx, sy, scale, wz, wave });
        }
        projectedGrid.push(rowArr);
      }

      // Draw subtle 3D mesh lines with depth fog
      ctx.lineWidth = 0.75;
      for (let r = 0; r < ROWS - 1; r++) {
        for (let c = 0; c < COLS - 1; c++) {
          const p1 = projectedGrid[r][c];
          const p2 = projectedGrid[r][c + 1];
          const p3 = projectedGrid[r + 1][c];
          const depthAlpha = Math.max(0, Math.min(0.24, (1 - p1.wz / 1450) * 0.26));

          if (depthAlpha > 0.01) {
            ctx.strokeStyle = `rgba(${primaryRgb}, ${depthAlpha})`;
            ctx.beginPath();
            ctx.moveTo(p1.sx, p1.sy);
            ctx.lineTo(p2.sx, p2.sy);
            ctx.moveTo(p1.sx, p1.sy);
            ctx.lineTo(p3.sx, p3.sy);
            ctx.stroke();
          }
        }
      }

      // Draw glowing 3D wave vertices
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const p = projectedGrid[r][c];
          const alpha = Math.max(0, Math.min(0.75, (1 - p.wz / 1450) * 0.75));
          if (alpha <= 0.02) continue;

          const radius = Math.max(0.8, p.scale * 2.6);
          ctx.fillStyle = `rgba(${secondaryRgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Render 3D Depth-of-Field Floating Particles / Bokeh
      for (const s of stars) {
        s.z -= s.speed;
        s.twinkle += 0.03;
        if (s.z <= 40) {
          s.z = 1450;
          s.x = (Math.random() - 0.5) * 1800;
          s.y = (Math.random() - 0.5) * 1200;
        }

        const scale = fov / (fov + s.z);
        const sx = cx + (s.x - mouse.x * 80) * scale;
        const sy = cy + (s.y - mouse.y * 60) * scale;

        if (sx < -50 || sx > width + 50 || sy < -50 || sy > height + 50) continue;

        const depthRatio = 1 - s.z / 1450;
        const twinkleAlpha = 0.55 + 0.45 * Math.sin(s.twinkle);
        const alpha = Math.max(0.05, Math.min(0.85, depthRatio * twinkleAlpha));
        const r = s.size * scale * 2.4;

        // Soft radial bokeh glow for closer particles
        if (r > 1.8) {
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.2);
          grad.addColorStop(0, `rgba(${highlightRgb}, ${alpha})`);
          grad.addColorStop(0.35, `rgba(${primaryRgb}, ${alpha * 0.45})`);
          grad.addColorStop(1, `rgba(${primaryRgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${highlightRgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    }

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 -z-10 overflow-hidden pointer-events-none transition-colors duration-700 ${
        isPink
          ? 'bg-gradient-to-b from-[#070208] via-[#10040f] to-[#060208]'
          : 'bg-gradient-to-b from-[#020806] via-[#04120c] to-[#020706]'
      }`}
    >
      {/* Volumetric Ambient Light Blooms */}
      <motion.div
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -35, 25, 0],
          scale: [1, 1.12, 0.95, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-44 -left-32 w-[620px] h-[620px] rounded-full blur-[150px] transition-colors duration-700 ${
          isPink ? 'bg-pink-600/22' : 'bg-emerald-600/22'
        }`}
      />
      <motion.div
        animate={{
          x: [0, -60, 35, 0],
          y: [0, 40, -25, 0],
          scale: [1, 0.94, 1.1, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute top-1/3 -right-40 w-[580px] h-[580px] rounded-full blur-[150px] transition-colors duration-700 ${
          isPink ? 'bg-rose-500/18' : 'bg-teal-500/18'
        }`}
      />

      {/* 3D Perspective Canvas (Wave Mesh + Depth-of-Field Particles) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Subtle Vignette for Cinematic Depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 35%, rgba(0, 0, 0, 0.55) 100%)',
        }}
      />
    </div>
  );
}
