// Homepage headline: "Made for …" rolls through each persona, settles on "you", the full stop
// rolls out from behind the "u", and the persona pills spread out below.
// The page's markup already holds that final state, so without JavaScript or with Reduce Motion
// nothing moves; the inline script in <head> sets .hero-anim only when the animation will run.
(() => {
  const root = document.documentElement;
  const slot = document.querySelector('.who');
  if (!slot || !root.classList.contains('hero-anim')) return;
  const pills = [...document.querySelectorAll('.uses-nav li')];
  const words = pills.map(li => li.textContent.trim());
  const FINAL = 'you';
  const STEP = 800;
  let dot;

  // Roll a new word in: the old one slides up and out, the new one rises from below.
  function show(word) {
    const old = [...slot.children];
    const next = document.createElement('span');
    next.textContent = word;
    if (word === FINAL) {
      const wrap = document.createElement('span');
      wrap.className = 'dot-wrap';
      dot = document.createElement('span');
      dot.className = 'dot';
      dot.textContent = '.';
      wrap.appendChild(dot);
      next.appendChild(wrap);
    }
    slot.appendChild(next);
    next.animate([{transform: 'translateY(100%)', opacity: 0}, {transform: 'none', opacity: 1}],
                 {duration: 520, delay: 140, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.2,1)'});
    old.forEach(o => o.animate([{transform: 'none', opacity: 1}, {transform: 'translateY(-60%)', opacity: 0}],
                               {duration: 280, easing: 'ease-in', fill: 'forwards'}).onfinish = () => o.remove());
  }

  // Roll the full stop along the baseline like a ball: it turns about the centre of its own ink,
  // and the angle matches the distance travelled (distance = angle × radius).
  function rollDot() {
    const cs = getComputedStyle(dot);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = ctx.measureText('.');
    const box = dot.getBoundingClientRect();
    const lineH = parseFloat(cs.lineHeight) || box.height;
    const baseline = (lineH - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    const r = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 2;
    const cx = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
    dot.style.transformOrigin = `${cx}px ${baseline - m.actualBoundingBoxAscent + r}px`;
    const dist = box.width * 1.1;
    const deg = dist / r * 180 / Math.PI;
    dot.classList.add('on');
    dot.animate([{transform: `translateX(${-dist}px) rotate(${-deg}deg)`}, {transform: 'none'}],
                {duration: 650, easing: 'cubic-bezier(.25,1.35,.45,1)'});
  }

  // All pills spread out from the middle of the row at once.
  function expand() {
    const ul = document.querySelector('.uses-nav ul').getBoundingClientRect();
    const cx = ul.left + ul.width / 2, cy = ul.top + ul.height / 2;
    pills.forEach((li, i) => {
      const r = li.getBoundingClientRect();
      const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      li.classList.add('in');
      li.animate([
        {transform: `translate(${dx}px, ${dy - 24}px) scale(.4)`, opacity: 0},
        {transform: 'none', opacity: 1}
      ], {duration: 520, delay: Math.abs(i - (pills.length - 1) / 2) * 35, fill: 'backwards', easing: 'cubic-bezier(.2,1.25,.4,1)'});
    });
  }

  // Only time on screen counts: a page opened in a background tab holds the animation until it is
  // first shown, and one hidden part-way through carries on from the same word when it comes back.
  // (Browsers slow timers in hidden tabs but still fire them, so a plain setTimeout would run the
  // words through unseen and leave the visitor arriving at the end.)
  function wait(ms) {
    return new Promise(resolve => {
      let timer = null, started;
      const run = () => { started = performance.now(); timer = setTimeout(done, ms); };
      const done = () => { document.removeEventListener('visibilitychange', onChange); resolve(); };
      const onChange = () => {
        if (document.hidden && timer !== null) {
          clearTimeout(timer);
          timer = null;
          ms = Math.max(0, ms - (performance.now() - started));
        } else if (!document.hidden && timer === null) {
          run();
        }
      };
      document.addEventListener('visibilitychange', onChange);
      if (!document.hidden) run();
    });
  }

  async function play() {
    for (const w of words) {
      show(w);
      await wait(STEP);
    }
    show(FINAL);
    await wait(600);
    rollDot();
    expand();
    root.classList.remove('hero-anim');
  }

  wait(300).then(play);
})();
