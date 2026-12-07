// The kicks: a pass to a team-mate's run, a pass toward a point, a charged shot that rises, a clearance.
import { KICK } from './config.js';
import { ballSpeed, launchBall } from './ball.js';
import { clamp, distance } from './pitch.js';

/** The pace a pass needs to arrive at `gap` pixels still rolling. */
function passPace(gap) {
  return clamp(KICK.passBase + gap * KICK.passPerPixel, KICK.passMin, KICK.passMax);
}

function afterKick(world, kicker, lock) {
  kicker.kickLock = lock;
  kicker.mustPass = false;
  kicker.hold = 0;
}

/** Pass to a team-mate, led into the space he is running into; lofted passes clear a defender's feet. */
export function passTo(world, kicker, mate, lofted) {
  const ball = world.ball;
  const lead = 0.32;
  const tx = mate.x + mate.vx * lead;
  const ty = mate.y + mate.vy * lead;
  const gap = Math.max(1, distance(ball.x, ball.y, tx, ty));
  const pace = passPace(gap) * (lofted ? 0.92 : 1);
  launchBall(ball, kicker, ((tx - ball.x) / gap) * pace, ((ty - ball.y) / gap) * pace, lofted ? KICK.lobLift : KICK.passHop);
  ball.target = mate.id;
  afterKick(world, kicker, 0.35);
  world.match.stats.passes[kicker.team] += 1;
  world.events.push({ type: 'pass', team: kicker.team });
}

/**
 * The human's pass: toward the aim point, picked up by the team-mate standing nearest that line, or
 * played into the space itself when nobody is there.
 */
export function passToward(world, kicker, aimX, aimY) {
  const aim = Math.atan2(aimY - kicker.y, aimX - kicker.x);
  let best = null;
  let bestScore = 0.6;
  for (const mate of world.players) {
    if (mate.team !== kicker.team || mate === kicker) continue;
    const gap = distance(kicker.x, kicker.y, mate.x, mate.y);
    if (gap < 30) continue;
    let off = Math.abs(Math.atan2(mate.y - kicker.y, mate.x - kicker.x) - aim);
    if (off > Math.PI) off = Math.PI * 2 - off;
    const score = off + gap / 2400;
    if (score < bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  if (best !== null) {
    passTo(world, kicker, best, false);
    return;
  }
  const ball = world.ball;
  const gap = clamp(distance(kicker.x, kicker.y, aimX, aimY), 80, 420);
  const pace = passPace(gap);
  launchBall(ball, kicker, Math.cos(aim) * pace, Math.sin(aim) * pace, KICK.passHop);
  afterKick(world, kicker, 0.35);
  world.match.stats.passes[kicker.team] += 1;
  world.events.push({ type: 'pass', team: kicker.team });
}

/**
 * Shoot at a point with a charge from 0 to 1: more charge is more pace and more lift, so a full-power
 * shot from close range sails over the bar. Tired legs and big swings spray the ball wider.
 */
export function shoot(world, kicker, aimX, aimY, charge) {
  const ball = world.ball;
  const wobble = 0.04 + 0.13 * (1 - kicker.stamina) + 0.05 * charge;
  const angle = Math.atan2(aimY - ball.y, aimX - ball.x) + (world.rng() * 2 - 1) * wobble;
  const pace = (KICK.shotMin + (KICK.shotMax - KICK.shotMin) * charge) * (0.82 + 0.18 * kicker.stamina);
  launchBall(ball, kicker, Math.cos(angle) * pace, Math.sin(angle) * pace, KICK.shotHop + KICK.shotLift * charge);
  ball.shotBy = kicker.team;
  afterKick(world, kicker, 0.45);
  world.match.stats.shots[kicker.team] += 1;
  world.events.push({ type: 'shot', team: kicker.team, power: charge });
}

/** Hoof the ball high and long toward a point: a defender's way out of trouble. */
export function clearBall(world, kicker, aimX, aimY) {
  const ball = world.ball;
  const angle = Math.atan2(aimY - ball.y, aimX - ball.x) + (world.rng() * 2 - 1) * 0.2;
  launchBall(ball, kicker, Math.cos(angle) * 520, Math.sin(angle) * 520, 300);
  afterKick(world, kicker, 0.45);
  world.events.push({ type: 'pass', team: kicker.team });
}

/** Whether the ball in flight is a shot still travelling at pace. */
export function isLiveShot(ball) {
  return ball.shotBy !== -1 && ball.owner === null && ballSpeed(ball) > 200;
}
