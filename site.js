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


// Orthographic camera. Project the XY link faces, then extrude their outlines
// along -Z. Each exposed edge becomes a shaded quad in the face's coordinates.
const model = byId('model');
const ground = byId('ground');
const view = document.querySelector('.view');
const triad = document.querySelector('.triad');
let spatial = true;
const yaw = radians(28);
const pitch = radians(16);
const cx = Math.cos(yaw), sx = Math.sin(yaw);
const cy = Math.cos(pitch), sy = Math.sin(pitch);
const depthX = sx / cx, depthY = -sy / (cx * cy);

function svgPath(parent, fill, stroke, width) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('fill', fill);
  path.setAttribute('stroke', stroke);
  path.setAttribute('stroke-width', width);
  path.setAttribute('stroke-linejoin', 'round');
  parent.append(path);
  return path;
}

function extrusion(group, outline, depth) {
  const faces = outline.map(() => svgPath(group, 'none', '#6c94ab', .55));
  return (x, y, degrees) => {
    const c = Math.cos(radians(degrees)), s = Math.sin(radians(degrees));
    const points = outline.map(([u,v]) => [x + u*c - v*s, y + u*s + v*c]);
    const dx = depth * depthX, dy = depth * depthY;
    points.forEach(([u,v], i) => {
      const [r,t] = points[(i+1) % points.length];
      const edgeX = r-u, edgeY = t-v;
      const face = faces[i];
      if (edgeX*dy >= edgeY*dx) {
        face.removeAttribute('d');
        return;
      }
      const light = Math.round(23 + 50 * (.5 + .5 * edgeX / Math.hypot(edgeX,edgeY)));
      face.setAttribute('fill', 'rgb(' + light + ' ' + (light+25) + ' ' + (light+42) + ')');
      face.setAttribute('d', `M${u} ${v}L${r} ${t}l${dx} ${dy}L${u+dx} ${v+dy}Z`);
    });
  };
}

const disk = r => Array.from({length:48}, (_,i) => polar(r, i*7.5));
const stand = extrusion(byId('base-depth'), [[-69,57],[-58,51],[58,51],[69,57],[69,68],[-69,68]], 85);
const mount = extrusion(byId('base-depth'), [[-48,-6],[48,-6],[48,32],[56,51],[-56,51],[-48,32]], 52);
const upper = extrusion(byId('upper-depth'), [[0,-37],[50,-37],[70,-31],[184,-31],[210,-37],[245,-37],[245,37],[206,37],[184,32],[65,32],[46,37],[0,37]], 49);
const shoulder = extrusion(byId('upper-depth'), disk(45), 58);
const lower = extrusion(byId('lower-depth'), [[0,-33],[45,-33],[60,-27],[142,-23],[156,-17],[188,-17],[201,-11],[201,11],[188,17],[156,17],[143,23],[60,27],[45,33],[0,33]], 39);
// The round elbow translates without rotating. Shade its rim once.
const rim = document.createElementNS(model.namespaceURI, 'g');
byId('lower-depth').append(rim);
extrusion(rim, disk(41), 50)(0,0,0);
stand(0,0,0);
mount(0,0,0);
shoulder(0,0,0);

// XZ workplane at the bottom of the stand, in projected world units.
const floorPoint = (x,z) => [cx*x - sx*z, cy*68 + sy*(sx*x + cx*z)];
let grid = '';
for (let x=-160; x<=480; x+=40) grid += `M${floorPoint(x,-240)}L${floorPoint(x,120)}`;
for (let z=-240; z<=120; z+=40) grid += `M${floorPoint(-160,z)}L${floorPoint(480,z)}`;
svgPath(ground,'none','#264959',.75).setAttribute('d',grid);

let lastShoulder;
function renderSpatial(a,b,ex,ey,x,y) {
  if (a !== lastShoulder) upper(0,0,-a);
  lastShoulder = a;
  lower(ex,-ey,-a-b);
  rim.setAttribute('transform', `translate(${ex} ${-ey})`);
  const px = cx*x, py = sy*sx*x - cy*y;
  const qx = cx*ex, qy = sy*sx*ex - cy*ey;
  const left = Math.min(-106,qx-72,px-56);
  const top = Math.min(-270,qy-84,py-72);
  const right = Math.max(421,qx+92,px+70);
  const bottom = Math.max(115,py+66);
  set('arm','viewBox',[left,top,right-left,bottom-top].join(' '));
}

function renderArm() {
  const [a, b] = joints.map(input => input.valueAsNumber);
  const [ex, ey] = polar(250, a);
  const [dx, dy] = polar(260, a + b);
  const x = ex + dx;
  const y = ey + dy;


  set('link1', 'transform', `rotate(${-a})`);
  move('elbow', ex, ey);
  set('link2', 'transform', `rotate(${-a - b})`);
  move('tip', x, y);
  if (spatial) {
    renderSpatial(a,b,ex,ey,x,y);
  } else {
    const [rx, ry] = polar(103, a);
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
  }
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

function selectView(use3D) {
  spatial = use3D;
  set('model', 'transform', spatial ? `matrix(${cx} ${sy*sx} 0 ${cy} 0 0)` : 'translate(124 297)');
  set('orbit', 'aria-pressed', spatial);
  set('front', 'aria-pressed', !spatial);
  for (const el of [ground, triad, ...model.querySelectorAll('[id$="-depth"]')]) {
    el.toggleAttribute('hidden', !spatial);
  }
  byId('construction').toggleAttribute('hidden', spatial);
  byId('callout').toggleAttribute('hidden', spatial);
  renderArm();
}
view.hidden = false;
byId('orbit').onclick = () => selectView(true);
byId('front').onclick = () => selectView(false);
const reset = document.querySelector('[type="reset"]');
reset.hidden = false;
const panel = document.querySelector('.sim');
panel.addEventListener('focusin', finishIntro);
panel.addEventListener('pointerdown', finishIntro);
motion.addEventListener('change', finishIntro);
selectView(true);
if (motion.matches && !location.hash && joints.every(input => input.value === input.defaultValue)) {
  byId('xy').setAttribute('aria-busy', 'true');
  joints.forEach(input => input.step = '0.01');
  settle(performance.now());
}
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

const menu = byId('menu');
const nav = byId('nav');
menu.hidden = false;
function showMenu(open) {
  if (open === nav.classList.contains('open')) return;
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
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) showMenu(false);
});

const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => byId(link.hash.slice(1)));
let currentLink;
let pending = false;
function scheduleSection() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(currentSection);
}
function currentSection() {
  pending = false;
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = links.filter((link, i) => sections[i].getBoundingClientRect().top <= Math.max(105, innerHeight * .32));
  const sharedRow = byId('skills').offsetTop === byId('about').offsetTop;
  let current = active.at(-1)?.hash;
  if (sharedRow && current === '#skills' && location.hash !== '#skills') current = '#about';
  if (end) current = ['#about','#skills'].includes(location.hash) ? location.hash : '#contact';
  const next = links.find(link => link.hash === current);
  if (currentLink === next) return;
  currentLink?.removeAttribute('aria-current');
  next?.setAttribute('aria-current', 'location');
  currentLink = next;
}
matchMedia('(max-width:840px)').addEventListener('change', e => {
  const focused = document.activeElement;
  showMenu(false);
  if (e.matches && nav.contains(focused)) menu.focus({preventScroll:true});
  if (!e.matches && (focused === menu || focused === links.at(-1))) links[0].focus({preventScroll:true});
});
if ('ResizeObserver' in window) new ResizeObserver(scheduleSection).observe(document.body);
for (const event of ['scroll','resize','hashchange','load']) {
  window.addEventListener(event, scheduleSection, {passive:true});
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
      if (motion.matches && !entry.target.matches(':focus-within')) {
        entry.target.classList.add('entered');
        entry.target.addEventListener('animationend', () => entry.target.classList.remove('entered'), {once:true});
      }
    }
  });
  document.querySelectorAll('section h2, article, .journey li').forEach(el => observer.observe(el));
}
