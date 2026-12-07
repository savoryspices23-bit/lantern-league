// Who has the ball: dribbling it at the feet, bringing a loose ball under control, and winning it
// off an opponent with a standing or a slide tackle.
import { BALL, PLAYER, TACKLE } from './config.js';
import { ballSpeed } from './ball.js';
import { distance, inOwnBox } from './pitch.js';

/** Hand the ball to a player. A keeper who gathers it holds it for a moment before releasing. */
export function giveBall(world, p) {
  const ball = world.ball;
  ball.owner = p;
  ball.dead = false;
  ball.lastTeam = p.team;
  ball.lastKicker = p;
  ball.target = -1;
  ball.shotBy = -1;
  ball.z = 0;
  ball.vz = 0;
  if (p.role === 'keeper') p.hold = 0.8;
}

/** Keep a dribbled ball just ahead of its owner's feet. */
export function carryBall(world) {
  const ball = world.ball;
  const p = ball.owner;
  if (p === null) return;
  ball.x = p.x + Math.cos(p.face) * PLAYER.dribble;
  ball.y = p.y + Math.sin(p.face) * PLAYER.dribble;
  ball.vx = p.vx;
  ball.vy = p.vy;
  ball.z = 0;
  ball.spin += Math.hypot(p.vx, p.vy) * 0.0009;
}

/** Let the nearest player who can reach a loose ball take it; a ball struck too hard bounces off him. */
export function claimLooseBall(world) {
  const ball = world.ball;
  if (ball.owner !== null || ball.dead) return;
  let taker = null;
  let nearest = Infinity;
  for (const p of world.players) {
    if (p.kickLock > 0 || p.stun > 0) continue;
    const keeper = p.role === 'keeper';
    if (ball.z > (keeper ? PLAYER.keeperHeight : BALL.controlHeight)) continue;
    const gap = distance(p.x, p.y, ball.x, ball.y);
    if (gap < (keeper ? PLAYER.keeperReach : PLAYER.reach) && gap < nearest) {
      nearest = gap;
      taker = p;
    }
  }
  if (taker === null) return;
  const hot = ballSpeed(ball) > BALL.tooHot && ball.lastTeam !== taker.team;
  if (taker.role !== 'keeper' && hot) {
    ball.vx = -ball.vx * 0.3 + (world.rng() - 0.5) * 120;
    ball.vy = -ball.vy * 0.3 + (world.rng() - 0.5) * 120;
    ball.vz = 120;
    ball.lastTeam = taker.team;
    ball.shotBy = -1;
    taker.kickLock = 0.3;
    world.events.push({ type: 'block', team: taker.team });
    return;
  }
  if (taker.role === 'keeper' && ball.shotBy !== -1 && ball.shotBy !== taker.team) {
    world.match.stats.saves[taker.team] += 1;
    world.events.push({ type: 'save', team: taker.team });
  }
  giveBall(world, taker);
}

/** Begin a slide tackle in a direction: a longer reach and a better chance, but a long time down if it misses. */
export function startSlide(p, dirX, dirY) {
  p.slide = TACKLE.slideTime;
  p.slideX = dirX * TACKLE.slideSpeed;
  p.slideY = dirY * TACKLE.slideSpeed;
  p.face = Math.atan2(dirY, dirX);
}

/** Opponents close to the dribbler try to win the ball; tired dribblers lose it more often. */
export function contestBall(world) {
  const ball = world.ball;
  const owner = ball.owner;
  if (owner === null) return;
  if (owner.role === 'keeper' && inOwnBox(owner.team, owner.x, owner.y)) return;
  for (const p of world.players) {
    if (p.team === owner.team || p.tackleLock > 0 || p.stun > 0 || p.role === 'keeper') continue;
    const sliding = p.slide > 0;
    if (distance(p.x, p.y, ball.x, ball.y) > (sliding ? TACKLE.slideRange : TACKLE.range)) continue;
    const chance = (sliding ? TACKLE.slideChance : TACKLE.chance) + 0.25 * (1 - owner.stamina);
    if (world.rng() < chance) {
      owner.stun = 0.45;
      owner.kickLock = 0.5;
      p.tackleLock = 0.6;
      giveBall(world, p);
      world.match.stats.tackles[p.team] += 1;
      world.events.push({ type: 'tackle', team: p.team });
      return;
    }
    p.stun = sliding ? 0.8 : 0.3;
    p.tackleLock = 1.1;
  }
}
