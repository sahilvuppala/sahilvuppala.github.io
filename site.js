'use strict';

const byId = id => document.getElementById(id);
const set = (id, key, value) => byId(id).setAttribute(key, value);
const controls = byId('controls');
const joints = [byId('q1'), byId('q2')];

// Both angles are relative. Work in millimetres, with the shoulder at (0,0).
const radians = deg => deg * Math.PI / 180;
const polar = (r, angle) => [r * Math.cos(radians(angle)), r * Math.sin(radians(angle))];
const svgPoint = (x, y) => [x, -y];
const move = (id, x, y) => set(id, 'transform', `translate(${x} ${-y})`);

function angleMark(joint, x, y, radius, start, delta) {
  const at = (r, angle) => {
    const [u, v] = polar(r, angle);
    return svgPoint(x + u, y + v);
  };
  const path = `M${at(radius, start)} A${radius} ${radius} 0 0 ${delta < 0 ? 1 : 0} ${at(radius, start + delta)}`;
  set('arc' + joint, 'd', path);
  const [tx, ty] = at(radius + 20, start + delta / 2);
  const id = 'theta' + joint;
  set(id, 'x', tx - 9);
  set(id, 'y', ty + 6);
  set(id, 'opacity', Math.abs(delta) < 24 ? 0 : 1);
}

function renderArm() {
  const [a, b] = joints.map(input => input.valueAsNumber);
  const [ex, ey] = polar(250, a);
  const [dx, dy] = polar(260, a + b);
  const x = ex + dx;
  const y = ey + dy;
  const [rx, ry] = polar(103, a);

  set('link1', 'transform', `rotate(${-a})`);
  move('elbow', ex, ey);
  set('link2', 'transform', `rotate(${-a - b})`);
  move('tip', x, y);
  move('callout', x, y);
  set('callout', 'opacity', (a + b > 10 || x < 130) ? 0 : 1);
  set('projection', 'd', `M0 ${-y}H${x}V0`);
  set('ref2', 'd', `M${ex} ${-ey}l${rx} ${-ry}`);
  angleMark(1, 0, 0, 85, 0, a);
  angleMark(2, ex, ey, 81, a, b);

  // Expand the camera only as needed so the elbow, tool and base stay in-frame.
  const left = Math.min(0, 124 + ex - 115, 124 + x - 55);
  const top = Math.min(0, 297 - ey - 114, 297 - y - 83);
  const right = Math.max(620, 124 + x + 126);
  const bottom = Math.max(388, 297 - y + 45);
  set('arm', 'viewBox', [left, top, right - left, bottom - top].join(' '));
  byId('x').textContent = x.toFixed(1);
  byId('y').textContent = y.toFixed(1);
  joints.forEach((input, i) => {
    const v = input.valueAsNumber;
    const percent = (v - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--progress', percent + '%');
    input.setAttribute('aria-valuetext', v + ' degrees');
    byId('a' + (i + 1)).textContent = String(Math.round(v)).replace('-', '−') + '°';
  });
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let frame;
function resetPose() {
  cancelAnimationFrame(frame);
  frame = null;
  joints.forEach(input => {
    input.removeAttribute('step');
    input.value = input.defaultValue;
  });
  renderArm();
  byId('xy').removeAttribute('aria-busy');
}
function finishIntro() {
  if (frame) resetPose();
}

// Drive the native controls so the geometry and readout share one FK calculation.
function settle(start) {
  const remaining = 1 - (performance.now() - start) / 620;
  if (remaining <= 0 || !motion.matches) return finishIntro();
  const offset = remaining * remaining * (3 - 2 * remaining);
  joints[0].value = Number(joints[0].defaultValue) + 9 * offset;
  joints[1].value = Number(joints[1].defaultValue) - 20 * offset;
  renderArm();
  frame = requestAnimationFrame(() => settle(start));
}

renderArm();
if (motion.matches && !location.hash && joints.every(input => input.value === input.defaultValue)) {
  byId('xy').setAttribute('aria-busy', 'true');
  joints.forEach(input => input.step = '0.01');
  settle(performance.now());
}
controls.addEventListener('focusin', finishIntro);
controls.addEventListener('pointerdown', finishIntro);
controls.addEventListener('input', event => {
  // An assistive device can send input without first moving focus.
  if (frame) {
    const value = event.target.value;
    resetPose();
    event.target.value = value;
  }
  renderArm();
});
controls.addEventListener('reset', event => {
  event.preventDefault();
  resetPose();
});
controls.hidden = false;
byId('demo-mode').textContent = 'Interactive demo';

const menu = byId('menu');
const nav = byId('nav');
menu.hidden = false;
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = event => {
  const opening = !nav.classList.contains('open');
  showMenu(opening);
  if (opening && event.detail === 0) links[0].focus();
};
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', e => {
  if (!e.currentTarget.contains(e.relatedTarget)) showMenu(false);
});

const links = [...nav.querySelectorAll('a')];
function currentSection() {
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const visible = links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * .32);
  const sharedRow = byId('skills').offsetTop === byId('about').offsetTop;
  let current = visible.at(-1) || links[0];
  if (sharedRow && current.hash === '#skills' && location.hash !== '#skills') current = links[2];
  if (end && (location.hash === '#contact' || byId('about').getBoundingClientRect().top < 95)) {
    current = links.at(-1);
  }
  for (const link of links) {
    if (link === current && !link.hasAttribute('aria-current')) link.setAttribute('aria-current','location');
    else if (link === current) continue;
    else link.removeAttribute('aria-current');
  }
}
for (const event of ['scroll','resize','hashchange','load']) {
  window.addEventListener(event, currentSection, {passive:true});
}
currentSection();

const layout = document.querySelector('.switch');
layout.hidden = false;
const views = [...layout.querySelectorAll('button')];
views.forEach((button, index) => button.onclick = () => {
  byId('cards').classList.toggle('list', index === 1);
  views.forEach(view => view.setAttribute('aria-pressed', String(view === button)));
});

const copyEmail = byId('copy-email');
const copyStatus = byId('copy-status');
let statusTimer;
copyEmail.hidden = false;
copyEmail.addEventListener('click', async () => {
  const address = document.querySelector('.address');
  clearTimeout(statusTimer);
  copyStatus.textContent = '';
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copyStatus.textContent = 'Email address copied.';
  } catch {
    window.getSelection().selectAllChildren(address);
    copyStatus.textContent = 'Copy unavailable. Please copy the selected address manually.';
  }
  statusTimer = setTimeout(() => { copyStatus.textContent = ''; }, 6000);
});

// Static by default. Only play each accent on its first viewport entry.
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motion.matches) entry.target.classList.add('entered');
    }
  });
  document.querySelectorAll('.kicker, h2, article').forEach(el => observer.observe(el));
}
