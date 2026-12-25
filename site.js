{
  const base = new URL('.', document.currentScript.src).href;
  const sizes = {
    compact: [343, 38], lyric: [375, 66], music: [433, 276], call: [375, 38], power: [435, 38], volume: [411, 38],
  };
  const island = document.getElementById('island');
  const eyes = island.querySelector('.eyes');
  const clip = document.createElement('span');
  clip.className = 'clip';
  island.prepend(clip);
  const views = {};
  for (const [name, [w, h]] of Object.entries(sizes)) {
    const view = new Image(w, h);
    view.src = `${base}img/${name}.png`;
    view.alt = '';
    view.className = 'view';
    clip.append(view);
    views[name] = view;
  }

  let section = 'eyes', isOpen = false, shown = '';
  const show = () => {
    const narrow = innerWidth <= 720;
    let name = isOpen ? 'music' : section;
    if (narrow && !isOpen) name = 'eyes';
    const key = name + innerWidth;
    if (key === shown) return;
    shown = key;
    const [w, h] = sizes[name] ?? [narrow ? Math.min(150, innerWidth * 0.4) : 286, 38];
    const k = Math.min(1, (innerWidth - 40) / w);
    island.style.setProperty('--w', `${(w - (name === 'music' ? 22 : 12)) * k}px`);
    island.style.setProperty('--h', `${h * k}px`);
    island.style.setProperty('--r', name === 'music' ? `${32 * k}px` : name === 'lyric' ? '20px' : '11px');
    for (const [other, view] of Object.entries(views)) {
      view.classList.toggle('on', other === name);
      view.style.width = `${sizes[other][0] * k}px`;
    }
    eyes.classList.toggle('off', name !== 'eyes');
    island.setAttribute('aria-expanded', isOpen);
    island.setAttribute('aria-label', isOpen ? island.dataset.close : island.dataset.open);
  };
  const open = on => { isOpen = on; show(); };

  let wait;
  const later = (on, ms) => { clearTimeout(wait); wait = setTimeout(() => open(on), ms); };
  island.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') later(true, 90); });
  island.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(false, 200); });
  island.addEventListener('click', e => {
    const byMouse = e.pointerType === 'mouse';
    clearTimeout(wait);
    open(byMouse || !isOpen);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  document.addEventListener('pointerdown', e => { if (isOpen && !island.contains(e.target)) open(false); });

  const lang = document.querySelector('.lang');
  document.addEventListener('pointerdown', e => { if (!lang.contains(e.target)) lang.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape') lang.open = false; });

  const sections = [...document.querySelectorAll('[data-island]')];
  const locate = () => {
    const line = innerHeight * 0.45;
    section = (sections.findLast(s => s.getBoundingClientRect().top <= line) ?? sections[0]).dataset.island;
    show();
  };
  addEventListener('scroll', locate, { passive: true });
  addEventListener('resize', locate);
  addEventListener('load', locate);
  new ResizeObserver(locate).observe(document.body);

  const pupils = [...eyes.querySelectorAll('i')];
  addEventListener('pointermove', e => {
    for (const eye of pupils) {
      const box = eye.getBoundingClientRect();
      const dx = e.clientX - box.x - box.width / 2, dy = e.clientY - box.y - box.height / 2;
      const far = Math.hypot(dx, dy) || 1, reach = Math.min(3.6, far / 12);
      eye.firstElementChild.style.setProperty('--x', `${dx / far * reach}px`);
      eye.firstElementChild.style.setProperty('--y', `${dy / far * reach}px`);
    }
  }, { passive: true });

  locate();
}
