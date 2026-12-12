// A quiet effect for the page: the mouse leaves a thin, solid line of the accent green behind it, like a comet, with
// a small point at its head and a tail that thins and fades out in well under a second. It runs behind the text as
// well as the empty space, stops at an open project, and there is none on touch screens or when the visitor asks for
// less motion.
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const LIFE = 500, WIDTH = 2;           // how long a stretch of the streak lasts (ms), and how wide the line is
  const EASE = 0.38;                     // how quickly the pen catches up with the mouse each frame (1 = at once)
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  let ratio = 1, running = false, colour = "51,255,51";
  // The streak is not drawn from the raw mouse events, which arrive in uneven little jumps. A pen follows the mouse,
  // closing part of the gap every frame, and the line is laid down from where the pen goes. Small, slow movements
  // come out as a smooth curve that way, and the head glides instead of ticking from pixel to pixel.
  let mouse = null;            // where the mouse is, or null once it has gone into an open project or left the page
  let pen = null;              // where the pen is
  let stirred = 0;             // when the pen last moved
  // The path the pen took: { x, y, t } points, with a null wherever it was lifted, so the streak breaks there.
  let path = [];

  function resize() {
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio;
    // The accent comes from the page's own colours, so the effect follows any change of look.
    const acc = getComputedStyle(document.body).getPropertyValue("--acc").trim(), m = /^#([0-9a-f]{6})$/i.exec(acc);
    if (m) colour = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(",");
  }

  // The streak runs behind the text as well as the empty space. Only an open project stops it: that pane covers
  // the page, and a demo in a frame keeps the mouse to itself anyway.
  const bare = (node) => !(node && node.closest && node.closest(".stage, .grip"));

  function frame(now) {
    // Move the pen, and lay down a point wherever it has gone far enough to be worth one.
    let settled = true;
    if (mouse && pen) {
      const dx = mouse.x - pen.x, dy = mouse.y - pen.y, gap = Math.hypot(dx, dy);
      if (gap > 0.05) {
        pen.x += dx * EASE; pen.y += dy * EASE; settled = gap < 0.3;
        if (gap > 0.3) stirred = now;
        const last = path[path.length - 1];
        if (!last || Math.hypot(pen.x - last.x, pen.y - last.y) >= 2.5) path.push({ x: pen.x, y: pen.y, t: now });
      }
    }
    while (path.length && (!path[0] || now - path[0].t > LIFE)) path.shift();

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    // The line runs on from the last point to the pen itself, so the head is always exactly where the pen is.
    const live = pen && mouse && path.length && path[path.length - 1] ? [...path, { x: pen.x, y: pen.y, t: now }] : path;
    // Each stretch between two points is drawn by itself, so it can be as faint and thin as its age says. The curve
    // runs between the midpoints of neighbouring stretches, which rounds off the corners a fast mouse leaves.
    for (let i = 1; i < live.length; i++) {
      const a = live[i - 1], b = live[i];
      if (!a || !b) continue;
      const before = live[i - 2], after = live[i + 1];
      const from = before ? { x: (before.x + a.x) / 2, y: (before.y + a.y) / 2 } : a;
      const to = after ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : b;
      // Solid and full strength for most of its life, like the green bar beside the text; only the last stretch
      // of the tail thins and fades.
      const fresh = Math.max(0, 1 - (now - a.t) / LIFE), tail = Math.min(1, fresh * 2.5);
      ctx.beginPath(); ctx.moveTo(from.x, from.y);
      if (before) ctx.quadraticCurveTo(a.x, a.y, to.x, to.y); else ctx.lineTo(to.x, to.y);
      // It is a touch wider just behind the pen, so the line swells towards its head like a comet's tail.
      const head = Math.max(0, (fresh - 0.75) * 4);
      // Solid stretches get round ends, which close the hairline gaps a tight curve would leave between them.
      // Fading ones meet end to end, since overlapping see-through ends would show as beads.
      ctx.lineCap = tail === 1 ? "round" : "butt";
      ctx.strokeStyle = `rgba(${colour},${tail.toFixed(3)})`; ctx.lineWidth = WIDTH * (0.35 + 0.65 * tail) + head * 0.5; ctx.stroke();
    }
    // The comet's head: a small point of the same green at the tip, with a faint halo, that dies away once the
    // mouse rests.
    const lit = pen && mouse ? Math.max(0, 1 - (now - stirred) / 260) : 0;
    if (lit) {
      const halo = ctx.createRadialGradient(pen.x, pen.y, 0, pen.x, pen.y, 6);
      halo.addColorStop(0, `rgba(${colour},${(0.3 * lit).toFixed(3)})`);
      halo.addColorStop(0.35, `rgba(${colour},${(0.08 * lit).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${colour},0)`);
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(pen.x, pen.y, 6, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(${colour},${lit.toFixed(3)})`; ctx.beginPath(); ctx.arc(pen.x, pen.y, 1.4, 0, 6.283); ctx.fill();
    }
    if (path.length || !settled || lit) requestAnimationFrame(frame); else running = false;
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

  const lift = () => { mouse = pen = null; if (path.length && path[path.length - 1]) path.push(null); };
  function moved(e) {
    if (!bare(e.target)) { lift(); return; }
    mouse = { x: e.clientX, y: e.clientY };
    if (!pen) pen = { x: mouse.x, y: mouse.y };       // the pen comes down where the mouse arrives
    wake();
  }
  addEventListener("mousemove", moved, { passive: true });
  // A demo in a frame swallows the mouse without a word, so entering one (or leaving the window) is heard here.
  addEventListener("mouseover", (e) => { if (!bare(e.target)) lift(); }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) lift(); });
  addEventListener("blur", lift);
  addEventListener("resize", resize);
  resize();
})();
