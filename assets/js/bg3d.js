(() => {
  const canvas = document.getElementById('bg3d');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mx = 0, my = 0, tx = 0, ty = 0;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('pointermove', (e) => {
    tx = (e.clientX / w - 0.5) * 2;
    ty = (e.clientY / h - 0.5) * 2;
  }, { passive: true });

  // 3D Neural Nodes
  const COUNT = window.innerWidth < 640 ? 28 : 54;
  const nodes = Array.from({ length: COUNT }, () => ({
    x: (Math.random() - 0.5) * 1400,
    y: (Math.random() - 0.5) * 900,
    z: Math.random() * 900 - 300,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    vz: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 2 + 1.2
  }));

  function getColors() {
    const light = document.documentElement.dataset.theme === 'light';
    return {
      node: light ? 'rgba(79, 70, 229, 0.48)' : 'rgba(124, 140, 255, 0.55)',
      line: light ? '79, 70, 229' : '56, 208, 245',
      accent: light ? 'rgba(8, 145, 178, 0.35)' : 'rgba(168, 85, 247, 0.4)'
    };
  }

  function project(p, rotX, rotY) {
    // Rotate around Y
    let x1 = p.x * Math.cos(rotY) - p.z * Math.sin(rotY);
    let z1 = p.z * Math.cos(rotY) + p.x * Math.sin(rotY);
    // Rotate around X
    let y2 = p.y * Math.cos(rotX) - z1 * Math.sin(rotX);
    let z2 = z1 * Math.cos(rotX) + p.y * Math.sin(rotX);

    const fov = 720;
    const scale = fov / (fov + z2 + 450);
    return {
      sx: w / 2 + x1 * scale,
      sy: h / 2 + y2 * scale,
      scale,
      z: z2
    };
  }

  let angle = 0;
  function frame() {
    ctx.clearRect(0, 0, w, h);
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    if (!rm) angle += 0.0012;

    const rotY = angle + mx * 0.25;
    const rotX = my * 0.18;
    const colors = getColors();

    const projected = nodes.map((n) => {
      if (!rm) {
        n.x += n.vx;
        n.y += n.vy;
        n.z += n.vz;
        if (Math.abs(n.x) > 720) n.vx *= -1;
        if (Math.abs(n.y) > 480) n.vy *= -1;
        if (n.z > 600 || n.z < -350) n.vz *= -1;
      }
      return { ...project(n, rotX, rotY), r: n.r };
    });

    // Draw 3D connections
    for (let i = 0; i < projected.length; i++) {
      const a = projected[i];
      if (a.scale <= 0) continue;
      for (let j = i + 1; j < projected.length; j++) {
        const b = projected[j];
        if (b.scale <= 0) continue;
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          const alpha = (1 - dist / 145) * 0.18 * Math.min(a.scale, b.scale);
          ctx.strokeStyle = `rgba(${colors.line}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    for (const p of projected) {
      if (p.scale <= 0) continue;
      const radius = Math.max(0.8, p.r * p.scale * 1.4);
      ctx.fillStyle = p.z > 100 ? colors.accent : colors.node;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!rm) requestAnimationFrame(frame);
  }

  frame();
})();

