// единая логика темы
function currentTheme() {
  const s = localStorage.getItem('theme');
  if (s === 'dark' || s === 'light') return s;
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ? 'dark' : 'light';
}
function applyTheme(t){ document.body.classList.toggle('dark', t==='dark'); }
function updateToggleLabel(btn){ if(btn) btn.textContent = document.body.classList.contains('dark') ? '☀️ Светлая тема' : '🌙 Темная тема'; }
function initTheme(){
  applyTheme(currentTheme());
  const btn = document.getElementById('theme-toggle');
  updateToggleLabel(btn);
  if(btn){
    btn.addEventListener('click', ()=>{
      const t = document.body.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(t); localStorage.setItem('theme', t); updateToggleLabel(btn);
    });
  }
}
// если скрипт подключен поздно, запустим сразу
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTheme);
} else {
  initTheme();
}
// синхронизация между вкладками
window.addEventListener('storage', (e)=>{ if(e.key==='theme'){ applyTheme(currentTheme()); updateToggleLabel(document.getElementById('theme-toggle')); }});

function initSnowfall() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const themeButton = document.getElementById('theme-toggle');
  const controls = document.createElement('div');
  controls.id = 'display-controls';
  if (themeButton) {
    themeButton.before(controls);
    controls.append(themeButton);
  } else {
    document.body.append(controls);
  }

  const toggle = document.createElement('button');
  toggle.id = 'snow-toggle';
  toggle.type = 'button';
  toggle.textContent = '❄';
  controls.append(toggle);
  let enabled = localStorage.getItem('snowfall') !== 'off';

  const canvas = document.createElement('canvas');
  canvas.className = 'snowfall-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) {
    canvas.remove();
    toggle.remove();
    return;
  }

  let width = 0;
  let height = 0;
  let flakes = [];
  let frame = 0;
  let lastFrame = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(width < 600 ? 24 : 48, Math.ceil(width / 24));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 1.4,
      speed: 8 + Math.random() * 15,
      drift: (Math.random() - 0.5) * 8,
    }));
  }

  function draw(now) {
    if (now - lastFrame >= 50) {
      const elapsed = Math.min((now - (lastFrame || now)) / 1000, 0.1);
      lastFrame = now;
      context.clearRect(0, 0, width, height);
      context.fillStyle = document.body.classList.contains('dark')
        ? 'rgba(235,248,255,.62)'
        : 'rgba(80,125,150,.32)';
      for (const flake of flakes) {
        flake.y += flake.speed * elapsed;
        flake.x += flake.drift * elapsed;
        if (flake.y > height + 3) {
          flake.y = -3;
          flake.x = Math.random() * width;
        }
        if (flake.x < -3) flake.x = width + 3;
        if (flake.x > width + 3) flake.x = -3;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }
    }
    frame = window.requestAnimationFrame(draw);
  }

  function start() {
    if (!frame && !document.hidden && !reducedMotion.matches) {
      lastFrame = 0;
      frame = window.requestAnimationFrame(draw);
    }
  }

  function stop() {
    window.cancelAnimationFrame(frame);
    frame = 0;
  }

  function updateActivity() {
    const active = enabled && !reducedMotion.matches;
    toggle.disabled = reducedMotion.matches;
    toggle.setAttribute('aria-pressed', String(active));
    toggle.setAttribute('aria-label', reducedMotion.matches
      ? 'Снег отключен настройками устройства'
      : active ? 'Выключить снег' : 'Включить снег');
    toggle.title = toggle.getAttribute('aria-label');

    if (!active) {
      stop();
      canvas.remove();
    } else if (document.hidden) {
      stop();
    } else {
      if (!canvas.isConnected) document.body.prepend(canvas);
      start();
    }
  }

  resize();
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    localStorage.setItem('snowfall', enabled ? 'on' : 'off');
    updateActivity();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'snowfall') {
      enabled = event.newValue !== 'off';
      updateActivity();
    }
  });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', updateActivity);
  reducedMotion.addEventListener('change', updateActivity);
  updateActivity();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSnowfall);
} else {
  initSnowfall();
}
