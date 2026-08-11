/* ============================================================
   Monkefy landing — Tally, the ledger monkey
   No dependencies. Everything below drives the hero mascot,
   the live mini-ledger, scroll reveals, and the agent terminal.
   ============================================================ */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     Scroll reveals
     ---------------------------------------------------------- */
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal, .reveal-group').forEach((el) => io.observe(el));

  /* ----------------------------------------------------------
     Tally: bar physics
     Each bar is a spring around scaleY(1) with a soft ambient
     wobble, so Tally reads as a live, breathing ledger. Payment
     pulses kick the springs; clicking him kicks all of them.
     ---------------------------------------------------------- */
  const scene = document.getElementById('tallyScene');
  const hit = document.getElementById('tallyHit');
  const eyesGroup = document.getElementById('tallyEyes');
  if (!scene || !hit || !eyesGroup) return;

  const BAR_IDS = ['barEarL', 'barCrownL', 'barMuzzle', 'barCrownR', 'barEarR'];
  const bars = BAR_IDS.map((id, i) => ({
    rect: document.querySelector(`#${id} rect`),
    v: 0,          // spring velocity
    s: 1,          // current scale
    phase: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random() * 0.5,
    idx: i,
  }));
  const eyes = Array.from(eyesGroup.querySelectorAll('.teye'));

  const BOOT_MS = reducedMotion ? 0 : 2200;
  let idleRunning = false;
  const eyeAim = { x: 0, y: 0, cx: 0, cy: 0 };

  function startIdle() {
    if (idleRunning) return;
    idleRunning = true;
    // Hand control from the CSS boot animation to the JS spring loop.
    bars.forEach((b) => { b.rect.style.animation = 'none'; });
    eyes.forEach((e) => {
      e.style.animation = 'none';
      e.style.opacity = '1';
    });
    requestAnimationFrame(tick);
  }

  let lastT = performance.now();
  function tick(t) {
    const dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;

    for (const b of bars) {
      // ambient wobble: a couple of drifting sines, very subtle
      const wobble =
        Math.sin(t / 1000 * b.speed + b.phase) * 0.018 +
        Math.sin(t / 1000 * b.speed * 2.3 + b.phase * 1.7) * 0.01;
      const target = 1 + wobble;
      // critically-ish damped spring toward the target
      const k = 60, damp = 8.5;
      const accel = (target - b.s) * k - b.v * damp;
      b.v += accel * dt;
      b.s += b.v * dt;
      b.rect.style.transform = `scaleY(${b.s.toFixed(4)})`;
    }

    // eyes drift toward the cursor
    eyeAim.cx += (eyeAim.x - eyeAim.cx) * Math.min(dt * 7, 1);
    eyeAim.cy += (eyeAim.y - eyeAim.cy) * Math.min(dt * 7, 1);
    const ex = eyeAim.cx.toFixed(3), ey = eyeAim.cy.toFixed(3);
    eyes.forEach((e) => { e.style.transform = `translate(${ex}px, ${ey}px)`; });

    requestAnimationFrame(tick);
  }

  function kickBar(i, strength) {
    const b = bars[i];
    if (b) b.v += strength;
  }
  function kickAll(strength) {
    bars.forEach((b, i) => { b.v += strength * (0.7 + Math.random() * 0.6) * (i % 2 ? 1 : 0.85); });
  }

  if (!reducedMotion) setTimeout(startIdle, BOOT_MS);

  /* ----------------------------------------------------------
     Eye tracking (viewBox units; clamped so pupils stay in bars)
     ---------------------------------------------------------- */
  window.addEventListener('pointermove', (ev) => {
    const r = hit.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2);
    const dy = ev.clientY - (r.top + r.height * 0.32); // eye line
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.min(dist / 260, 1);
    eyeAim.x = (dx / dist) * 1.15 * reach;
    eyeAim.y = (dy / dist) * 1.05 * reach;
  }, { passive: true });

  /* ----------------------------------------------------------
     Blinking
     ---------------------------------------------------------- */
  function blink(double) {
    eyesGroup.classList.add('blink');
    setTimeout(() => {
      eyesGroup.classList.remove('blink');
      if (double) setTimeout(() => blink(false), 140);
    }, 130);
  }
  (function blinkLoop() {
    setTimeout(() => {
      if (idleRunning) blink(Math.random() < 0.22);
      blinkLoop();
    }, 2400 + Math.random() * 3800);
  })();

  /* ----------------------------------------------------------
     The live ledger: payment pulses + rows + balance
     ---------------------------------------------------------- */
  const rowsEl = document.getElementById('ledgerRows');
  const balEl = document.getElementById('ledgerBal');
  let balance = 4820.55;

  const TXS = {
    x402: [
      ['api.tavily.dev', 0.04], ['data.helios.xyz', 0.02], ['gpu.spin.run', 0.35],
      ['docs.paywall.io', 0.10], ['search.kagi.ai', 0.05],
    ],
    mpp: [
      ['tempo:usdc', 0.01], ['inference.lab', 0.12], ['translate.mpp.dev', 0.03],
      ['weather.feed', 0.02],
    ],
    card: [
      ['AWS *cloud', 12.40], ['Figma Inc', 15.00], ['DigitalOcean', 6.00],
      ['OpenAI *api', 20.00], ['Vercel Inc', 20.00],
    ],
    transfer: [
      ['wire → Northwind', 250.00], ['SEPA → Lisbon', 120.00],
      ['payroll batch', 480.00], ['ACH ← operating acct', -500.00],
    ],
  };

  const fmt = (n) => (n < 0 ? '+' : '−') + '$' + Math.abs(n).toFixed(2);

  function pushRow(rail, merchant, amount) {
    if (!rowsEl) return;
    const li = document.createElement('li');
    li.innerHTML =
      `<span class="rail">${rail}</span><span>${merchant}</span>` +
      `<span class="amt">${fmt(amount)}</span><span class="ok">✓</span>`;
    rowsEl.prepend(li);
    while (rowsEl.children.length > 4) rowsEl.lastElementChild.remove();
    balance -= amount;
    if (balance < 200) balance += 5000; // Tally tops himself up
    if (balEl) balEl.textContent = '$' + balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function firePulse() {
    const chips = Array.from(scene.querySelectorAll('.orbit-chip'));
    if (!chips.length) return;
    const chip = chips[Math.floor(Math.random() * chips.length)];
    const rail = chip.dataset.rail;
    const [merchant, amount] = TXS[rail][Math.floor(Math.random() * TXS[rail].length)];

    chip.classList.add('firing');
    setTimeout(() => chip.classList.remove('firing'), 700);

    const sceneR = scene.getBoundingClientRect();
    const chipR = chip.getBoundingClientRect();
    const tallyR = hit.getBoundingClientRect();
    const x0 = chipR.left + chipR.width / 2 - sceneR.left;
    const y0 = chipR.top + chipR.height / 2 - sceneR.top;
    const x1 = tallyR.left + tallyR.width / 2 - sceneR.left;
    const y1 = tallyR.top + tallyR.height * 0.55 - sceneR.top;

    const dot = document.createElement('span');
    dot.style.cssText =
      'position:absolute;z-index:5;width:9px;height:9px;border-radius:50%;' +
      'pointer-events:none;background:#ddf84d;box-shadow:0 0 14px #b5db00,0 0 4px #ddf84d;' +
      `left:${x0}px;top:${y0}px;`;
    scene.appendChild(dot);

    const mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 60;
    const my = Math.min(y0, y1) - 30 - Math.random() * 40;
    const anim = dot.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.6)', offset: 0, opacity: 0.9 },
        { transform: `translate(calc(${mx - x0}px - 50%), calc(${my - y0}px - 50%)) scale(1)`, offset: 0.55, opacity: 1 },
        { transform: `translate(calc(${x1 - x0}px - 50%), calc(${y1 - y0}px - 50%)) scale(0.4)`, offset: 1, opacity: 0.9 },
      ],
      { duration: 760, easing: 'cubic-bezier(0.35, 0, 0.3, 1)' }
    );
    anim.onfinish = () => {
      dot.remove();
      // the ledger absorbs the payment: bars jump, row appears
      const hot = 1 + Math.floor(Math.random() * 3);
      kickBar(hot, 3.4);
      kickBar(hot - 1, 1.6);
      kickBar(hot + 1, 1.6);
      pushRow(rail, merchant, amount);
    };
  }

  (function pulseLoop() {
    setTimeout(() => {
      if (idleRunning && document.visibilityState === 'visible') firePulse();
      pulseLoop();
    }, 2300 + Math.random() * 2400);
  })();

  // seed a couple of rows so the ledger never looks empty
  setTimeout(() => {
    pushRow('card', 'Figma Inc', 15.0);
    pushRow('x402', 'api.tavily.dev', 0.04);
  }, BOOT_MS + 400);

  /* ----------------------------------------------------------
     Click Tally: hop + citrus confetti + a treat on the ledger
     ---------------------------------------------------------- */
  const CONFETTI_COLORS = ['#b5db00', '#ddf84d', '#ff9900', '#ffd269', '#f1f1f5'];
  function confettiBurst() {
    const sceneR = scene.getBoundingClientRect();
    const tallyR = hit.getBoundingClientRect();
    const cx = tallyR.left + tallyR.width / 2 - sceneR.left;
    const cy = tallyR.top + tallyR.height * 0.45 - sceneR.top;
    const n = 26;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'confetti';
      p.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      scene.appendChild(p);
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 70 + Math.random() * 120;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 60;
      p.animate(
        [
          { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1 },
          { transform: `translate(calc(${dx}px - 50%), calc(${dy + 140}px - 50%)) rotate(${360 + Math.random() * 360}deg) scale(0.5)`, opacity: 0 },
        ],
        { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(0.15, 0.6, 0.35, 1)' }
      ).onfinish = () => p.remove();
    }
  }

  let lastHop = 0;
  hit.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastHop < 450) return;
    lastHop = now;
    startIdle();
    hit.classList.remove('hop');
    void hit.offsetWidth; // restart the hop animation
    hit.classList.add('hop');
    kickAll(4.5);
    blink(true);
    if (!reducedMotion) confettiBurst();
    pushRow('card', 'banana stand 🍌', 0.5);
  });

  /* ----------------------------------------------------------
     Agent terminal: a paidFetch session, typed on loop
     ---------------------------------------------------------- */
  const term = document.querySelector('#termBody code');
  if (term) {
    const LINES = [
      ['c-dim', '$ '], ['', 'agent pay https://api.example.dev/report'], ['nl'],
      ['c-dim', '→ GET /report'], ['nl'],
      ['c-amb', '← 402 Payment Required'], ['c-dim', '   (x402 v2 · eip155:8453 · $0.04)'], ['nl'],
      ['c-dim', '→ mandate check '], ['', 'budget $250.00 · per-tx $5.00 · domain '], ['c-cit', 'allow'], ['nl'],
      ['c-ok', '✓ policy: allow'], ['c-dim', '  — signing payment credential'], ['nl'],
      ['c-dim', '→ retry with '], ['', 'PAYMENT-SIGNATURE'], ['nl'],
      ['c-ok', '← 200 OK'], ['c-dim', '  + settlement receipt recorded'], ['nl'],
      ['nl'],
      ['c-dim', 'ledger: '], ['c-cit', 'value −$0.04'], ['c-dim', ' · '], ['c-amb', 'permission −$0.04'], ['c-dim', ' · balanced ✓'], ['nl'],
    ];

    let started = false;
    const termIO = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !started) {
        started = true;
        typeLoop();
        termIO.disconnect();
      }
    }, { threshold: 0.3 });
    termIO.observe(term.parentElement);

    function typeLoop() {
      term.innerHTML = '';
      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      term.appendChild(cursor);

      let li = 0, ci = 0, span = null;
      (function step() {
        if (li >= LINES.length) {
          setTimeout(typeLoop, 6500);
          return;
        }
        const [cls, text] = LINES[li];
        if (cls === 'nl') {
          term.insertBefore(document.createTextNode('\n'), cursor);
          li++; ci = 0; span = null;
          setTimeout(step, 120);
          return;
        }
        if (!span) {
          span = document.createElement('span');
          if (cls) span.className = cls;
          term.insertBefore(span, cursor);
        }
        span.textContent = text.slice(0, ++ci);
        if (ci >= text.length) { li++; ci = 0; span = null; }
        setTimeout(step, reducedMotion ? 0 : 14 + Math.random() * 20);
      })();
    }
  }
})();
