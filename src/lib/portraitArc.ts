// Positions are measured in portraits, including fractional steps during a drag.
// Wrap offstage so the first and last members can be neighbours without clones.
export function portraitArc(
  stage: HTMLElement,
  reducedMotion: MediaQueryList,
  onSelect: (index: number) => void,
  onDrag: (dragging: boolean) => void,
) {
  const cards = [...stage.querySelectorAll<HTMLAnchorElement>('.arc-card')];
  const count = cards.length;
  const step = 12;
  const radians = step * Math.PI / 180;
  const spacing = 1.14;
  const radius = spacing / Math.sin(radians);
  const wrap = (value: number) => ((value % count) + count) % count;
  const offset = (value: number) => wrap(value + count / 2) - count / 2;
  let center = 0;
  let selected = 0;
  let frame = 0;
  let preventClick = false;
  let drag: { id: number; x: number; y: number; start: number; pitch: number; active: boolean } | undefined;

  function draw(position: number) {
    center = position;
    for (const [i, card] of cards.entries()) {
      const d = offset(i - center);
      const distance = Math.abs(d);
      const visible = distance < 2.95;
      card.hidden = !visible;
      if (!visible) continue;
      const theta = d * radians;
      // Card dimensions are 3:4. Translate percentages scale with the viewport.
      const x = 100 * radius * Math.sin(theta);
      const y = 75 * radius * (1 - Math.cos(theta));
      const scale = 1 - .16 * Math.min(1, distance) - .044 * distance;
      // Fade the image against its own matte, so the scale doesn't cross faces.
      const opacity = 1 - .255 * distance;
      card.style.transform = `translate3d(${x}%, ${y}%, 0) rotate(${step * d}deg) scale(${scale})`;
      card.style.setProperty('--photo-opacity', String(opacity));
      card.style.opacity = String(Math.min(1, (2.95 - distance) / .75));
      card.style.zIndex = String(10 - Math.round(distance * 2));
    }
  }

  function show(index: number, animated: boolean) {
    cancelAnimationFrame(frame);
    selected = wrap(index);
    cards.forEach((card, i) => {
      card.tabIndex = i === selected ? 0 : -1;
      card.toggleAttribute('data-center', i === selected);
    });
    const start = center;
    const delta = offset(selected - start);
    if (!animated || reducedMotion.matches || Math.abs(delta) < .001) {
      draw(selected);
      return;
    }
    const duration = Math.min(1020, 400 + Math.abs(delta) * 320);
    const since = performance.now();
    function advance(now: number) {
      const t = Math.min(1, Math.max(0, (now - since) / duration));
      const ease = t * t * (3 - 2 * t);
      draw(start + delta * ease);
      if (t < 1) frame = requestAnimationFrame(advance);
      else draw(selected);
    }
    frame = requestAnimationFrame(advance);
  }

  cards.forEach((card, i) => {
    card.addEventListener('click', (event) => {
      if (preventClick && event.detail) {
        preventClick = false;
        event.preventDefault();
        return;
      }
      // The centered portrait is a normal link. Choose a neighbour to bring it forward.
      if (i === selected || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onSelect(i);
      if (event.detail === 0) card.focus({ preventScroll: true });
    });
  });

  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    preventClick = false;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY, start: center,
      pitch: Math.max(1, cards[selected].offsetWidth * spacing), active: false,
    };
  });

  stage.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = drag.x - event.clientX;
    if (!drag.active) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(dx) < Math.abs(drag.y - event.clientY)) { drag = undefined; return; }
      cancelAnimationFrame(frame);
      drag.start = center;
      drag.active = true;
      preventClick = true;
      stage.setPointerCapture(event.pointerId);
      stage.toggleAttribute('data-dragging', true);
      onDrag(true);
    }
    if (!reducedMotion.matches) draw(drag.start + dx / drag.pitch);
  });

  function finish(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const gesture = drag;
    drag = undefined;
    if (!gesture.active) return;
    stage.removeAttribute('data-dragging');
    onDrag(false);
    const dx = gesture.x - event.clientX;
    if (event.type !== 'pointerup' || Math.abs(dx) < Math.min(42, gesture.pitch * .24)) {
      show(selected, true);
      return;
    }
    const steps = Math.max(1, Math.round(Math.abs(dx) / gesture.pitch));
    onSelect(wrap(Math.round(gesture.start) + Math.sign(dx) * steps));
  }
  stage.addEventListener('pointerup', finish);
  stage.addEventListener('pointercancel', finish);
  // Touch starts with implicit capture on the inner link. Its loss bubbles up
  // when the stage takes ownership, before the gesture has actually ended.
  stage.addEventListener('lostpointercapture', event => {
    if (event.target === stage) finish(event);
  });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) show(selected, false); });
  return { show };
}
