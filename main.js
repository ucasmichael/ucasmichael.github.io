'use strict';

const demos = [
  {
    title: 'QDepth-VLA · Depth prediction',
    detail: 'Drag the divider to compare the RGB input with the colorized depth prediction. The model learns depth during training, so it can act without a depth sensor at inference.'
  },
  {
    title: 'SuperDexGen · Starfruit and spoon',
    src: 'assets/dexterity/starfruit-spoon.mp4',
    detail: 'The robot places the starfruit in the bowl, then adds the spoon with its other hand. The human and simulation clips are retimed to match the duration of the real-robot trial.'
  },
  {
    title: 'Bimanual clothes folding',
    src: 'assets/folding/folding.mp4',
    detail: 'Recovery demonstrations made up about half of the post-training data. This trial shows the fine-tuned policy using three camera views to coordinate two PiPER arms with binary grippers.'
  }
];

const viewer = document.getElementById('viewer');
const comparison = document.getElementById('comparison');
const video = document.getElementById('video');
const frame = comparison.querySelector('.compare-frame');
const slider = frame.querySelector('input');
const scenes = comparison.querySelectorAll('button');
let current = 0;

function updateSplit() {
  frame.style.setProperty('--cut', slider.value + '%');
  slider.setAttribute('aria-valuetext', slider.value + '% RGB, ' + (100 - slider.value) + '% predicted depth');
}

function selectScene(index) {
  frame.querySelector('.rgb').src = 'assets/depth/rgb-' + (index + 1) + '.webp';
  frame.querySelector('.prediction').src = 'assets/depth/depth-' + (index + 1) + '.webp';
  scenes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  slider.value = 50;
  updateSplit();
}

slider.addEventListener('input', updateSplit);
scenes.forEach((button, i) => button.addEventListener('click', () => selectScene(i)));

function stopVideo() {
  if (!video.hasAttribute('src')) return;
  video.pause();
  video.removeAttribute('src');
  video.load();
}

function showDemo(index) {
  current = (index + demos.length) % demos.length;
  const demo = demos[current];
  stopVideo();
  document.getElementById('demo-title').textContent = demo.title;
  document.getElementById('detail').textContent = demo.detail;
  document.getElementById('count').textContent = (current + 1) + ' / ' + demos.length;
  viewer.classList.toggle('depth', !demo.src);
  comparison.hidden = Boolean(demo.src);
  video.hidden = !demo.src;
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
  if (demo.src) {
    video.src = demo.src;
    video.setAttribute('aria-label', demo.title);
    video.play().catch(() => { /* Native controls remain available for manual playback. */ });
  } else {
    selectScene(0);
  }
}

document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => showDemo(Number(button.dataset.open)));
});
document.getElementById('previous').addEventListener('click', () => showDemo(current - 1));
document.getElementById('next').addEventListener('click', () => showDemo(current + 1));
document.getElementById('dismiss').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', stopVideo);
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const box = viewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) viewer.close();
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.disclosure').forEach(button => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    const opening = panel.hidden;
    button.setAttribute('aria-expanded', String(opening));
    panel.hidden = !opening;
    if (opening && panel.getBoundingClientRect().bottom > window.innerHeight) {
      const top = button.getBoundingClientRect().top - document.querySelector('header').offsetHeight - 16;
      if (top > 0) window.scrollBy({ top, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    }
    updateNav();
  });
});

const stageButtons = document.querySelectorAll('.stages button');
stageButtons.forEach(button => button.addEventListener('click', () => {
  stageButtons.forEach(tab => {
    tab.setAttribute('aria-pressed', String(button === tab));
    document.getElementById(tab.getAttribute('aria-controls')).hidden = button !== tab;
  });
}));

document.querySelectorAll('.zoom').forEach(button => {
  button.addEventListener('click', event => {
    const container = button.parentElement;
    const before = button.getBoundingClientRect();
    const x = event.detail ? (event.clientX - before.left) / before.width : 0.5;
    const y = event.detail ? (event.clientY - before.top) / before.height : 0.5;
    const zoomIn = button.getAttribute('aria-pressed') === 'false';
    button.setAttribute('aria-pressed', String(zoomIn));
    button.setAttribute('aria-label', button.getAttribute('aria-label').replace(/^(Enlarge|Shrink)/, zoomIn ? 'Shrink' : 'Enlarge'));
    container.scrollLeft = x * button.offsetWidth - container.clientWidth / 2;
    container.scrollTop = y * button.offsetHeight - container.clientHeight / 2;
  });
});

const research = document.getElementById('research');
const projects = document.getElementById('projects');
const anchors = document.querySelectorAll('nav .anchor');
function updateNav() {
  const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const marker = Math.max(82, Math.min(280, window.innerHeight * 0.36));
  let active = '#about';
  if (research.getBoundingClientRect().top <= marker) active = '#research';
  if (projects.getBoundingClientRect().top <= marker || atEnd) active = '#projects';
  anchors.forEach(link => {
    if (link.hash === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
updateNav();
