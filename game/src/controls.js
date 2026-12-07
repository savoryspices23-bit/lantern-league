// The human's hands on the Kites: which player is under control, where he runs, where he aims, and
// when he passes, charges a shot or slides in.
import { GOAL, KICK, PITCH, STAMINA } from './config.js';
import { passToward, shoot } from './kicks.js';
import { MID_Y, distance, targetGoalX } from './pitch.js';
import { startSlide } from './possession.js';

const HUMAN_TEAM = 0;
const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];
const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const SPRINT = ['ShiftLeft', 'ShiftRight'];
const PASS = ['Mouse0', 'KeyJ', 'KeyX'];
const SHOOT = ['Mouse2', 'Space', 'KeyK'];
const SWITCH = ['KeyQ', 'KeyE', 'Tab'];

function isMine(p) {
  return p !== undefined && p !== null && p.team === HUMAN_TEAM && p.role !== 'keeper';
}

/**
 * Choose the Kite the human controls: whoever has the ball, else the one a pass is meant for, else
 * the current one until a switch is asked for or he is left far behind the play.
 */
export function pickControlled(world, input) {
  const ball = world.ball;
  let current = world.controlled;
  if (isMine(ball.owner)) {
    current = ball.owner;
  } else if (ball.owner === null && isMine(world.players[ball.target])) {
    current = world.players[ball.target];
  } else {
    let nearest = null;
    let gap = Infinity;
    for (const p of world.players) {
      if (!isMine(p)) continue;
      const d = distance(p.x, p.y, ball.x, ball.y);
      if (d < gap) {
        gap = d;
        nearest = p;
      }
    }
    const asked = input.wasPressed(...SWITCH) || (input.wasPressed('Mouse0') && ball.owner !== null && ball.owner.team !== HUMAN_TEAM);
    if (asked || !isMine(current) || distance(current.x, current.y, ball.x, ball.y) > gap + 240) current = nearest;
  }
  world.controlled = current;
  return current;
}

/** Where the human aims: the mouse while it is in use, else the way he runs, else the goal. */
function aimPoint(world, p, input, dirX, dirY) {
  const goalX = targetGoalX(HUMAN_TEAM);
  world.mouseAim = performance.now() - input.mouse.lastMoved < 5000;
  if (world.mouseAim) return { x: input.mouse.x - PITCH.left, y: input.mouse.y - PITCH.top };
  if (dirX > 0.3) return { x: goalX, y: MID_Y + dirY * (GOAL.mouth / 2 - 12) };
  if (dirX !== 0 || dirY !== 0) return { x: p.x + dirX * 220, y: p.y + dirY * 220 };
  return { x: goalX, y: MID_Y };
}

/** Turn this step's keys and buttons into the controlled player's run, pass, shot or slide. */
export function steerHuman(world, p, input, dt) {
  let dirX = (input.isDown(...RIGHT) ? 1 : 0) - (input.isDown(...LEFT) ? 1 : 0);
  let dirY = (input.isDown(...DOWN) ? 1 : 0) - (input.isDown(...UP) ? 1 : 0);
  const length = Math.hypot(dirX, dirY);
  if (length > 0) {
    dirX /= length;
    dirY /= length;
  }
  p.intent.x = p.x + dirX * 90;
  p.intent.y = p.y + dirY * 90;
  p.intent.sprint = input.isDown(...SPRINT);
  const aim = aimPoint(world, p, input, dirX, dirY);
  world.aim.x = aim.x;
  world.aim.y = aim.y;
  if (world.match.phase !== 'play') {
    world.charge = 0;
    return;
  }
  if (world.ball.owner === p) {
    if (p.kickLock > 0) return;
    if (world.charge === 0 && input.wasPressed(...PASS)) {
      passToward(world, p, aim.x, aim.y);
    } else if (input.isDown(...SHOOT)) {
      world.charge = Math.min(1, world.charge + dt / KICK.chargeTime);
    } else if (world.charge > 0) {
      shoot(world, p, aim.x, aim.y, world.charge);
      world.charge = 0;
    }
    return;
  }
  world.charge = 0;
  if (input.wasPressed(...SHOOT) && p.slide <= 0 && p.tackleLock <= 0 && p.stun <= 0) {
    const faceX = length > 0 ? dirX : Math.cos(p.face);
    const faceY = length > 0 ? dirY : Math.sin(p.face);
    startSlide(p, faceX, faceY);
    p.stamina = Math.max(0, p.stamina - STAMINA.slideCost);
  }
}

/** Whether the human asks to start, restart or continue from a screen. */
export function wantsStart(input) {
  return input.wasPressed('Enter', 'NumpadEnter', 'Mouse0', 'Space');
}

export { HUMAN_TEAM };
