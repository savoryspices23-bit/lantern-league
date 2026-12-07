// The page's entry: sizes the canvas, runs the fixed-step loop, starts and restarts matches, and
// draws each frame (stands, crowd, pitch, players, effects, scoreboard, screens).
import { createAudio } from './audio.js';
import { STEP, VIEW } from './config.js';
import { wantsStart } from './controls.js';
import { createInput } from './input.js';
import { drawConfetti, drawFans, drawStands } from './renderCrowd.js';
import { drawHud } from './renderHud.js';
import { paintPitch } from './renderPitch.js';
import { drawPlayersAndBall } from './renderPlayers.js';
import { drawFullTimeScreen, drawHalfTimeScreen, drawPauseScreen, drawTitleScreen } from './renderScreens.js';
import { stageShot } from './shots.js';
import { createWorld, startMatch, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9) + 1;
const pitchImage = paintPitch();
const audio = createAudio();
const view = { scale: 1, left: 0, top: 0 };

/** Fit the 1280 by 720 view inside the window, centred, sharp on dense screens. */
function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  view.left = (canvas.width - VIEW.width * view.scale) / 2;
  view.top = (canvas.height - VIEW.height * view.scale) / 2;
}

function toView(clientX, clientY) {
  const ratio = window.devicePixelRatio || 1;
  return { x: (clientX * ratio - view.left) / view.scale, y: (clientY * ratio - view.top) / view.scale };
}

function drawFrame(world, paused) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0f17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.left, view.top);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, VIEW.height);
  ctx.clip();
  drawStands(ctx);
  drawFans(ctx, world.crowd, world.time);
  ctx.drawImage(pitchImage, 0, 0);
  drawPlayersAndBall(ctx, world);
  drawConfetti(ctx, world.effects);
  drawHud(ctx, world);
  const phase = world.match.phase;
  if (phase === 'title') drawTitleScreen(ctx, world.time);
  else if (phase === 'halftime') drawHalfTimeScreen(ctx, world.match);
  else if (phase === 'fulltime') drawFullTimeScreen(ctx, world.match, world.time);
  else if (paused) drawPauseScreen(ctx);
  ctx.restore();
}

function announce(world) {
  const match = world.match;
  status.textContent = `${match.phase}: Kites ${match.score[0]}, Herons ${match.score[1]}`;
}

/** Play: the loop a person plays the game in. */
function play() {
  const input = createInput(canvas, toView);
  let world = createWorld(seed);
  let paused = false;
  let last = performance.now();
  let owed = 0;
  let matches = 0;

  function frame(now) {
    owed = Math.min(owed + (now - last) / 1000, 0.1);
    last = now;
    if (input.pressed.size > 0) audio.unlock();
    if (input.wasPressed('KeyM')) audio.toggleMute();
    if (input.wasPressed('KeyP') && world.match.phase !== 'title' && world.match.phase !== 'fulltime') paused = !paused;
    const phase = world.match.phase;
    if (phase === 'title' && wantsStart(input)) {
      startMatch(world);
      input.endFrame();
    } else if (phase === 'fulltime' && wantsStart(input)) {
      matches += 1;
      world = createWorld(seed + matches * 7919);
      startMatch(world);
      input.endFrame();
    }
    while (owed >= STEP) {
      owed -= STEP;
      if (paused) continue;
      const before = world.match.phase;
      stepWorld(world, input, STEP);
      audio.play(world.events, world.crowd.mood);
      if (world.match.phase !== before || world.events.some((event) => event.type === 'goal')) announce(world);
      input.endFrame();
    }
    input.endFrame();
    drawFrame(world, paused);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
if (shot !== null) {
  const world = stageShot(shot, seed);
  const redraw = () => drawFrame(world, false);
  window.addEventListener('resize', redraw);
  redraw();
  announce(world);
  document.body.dataset.ready = 'true';
} else {
  play();
}
