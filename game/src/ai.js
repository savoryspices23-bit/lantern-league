// The team brain: who presses, who covers, who makes a run, and what the player on the ball does
// with it (dribble into space, pass out of pressure, shoot when the goal opens up).
import { GOAL } from './config.js';
import { clearBall, passTo, shoot } from './kicks.js';
import { planKeeper } from './keeper.js';
import { H, MID_Y, W, attackSign, clamp, distance, forwardness, ownGoalX, shapeSpot, targetGoalX } from './pitch.js';
import { bestMate, pressureOn } from './support.js';

function runTo(p, x, y, sprint) {
  p.intent.x = clamp(x, 6, W - 6);
  p.intent.y = clamp(y, 6, H - 6);
  p.intent.sprint = sprint;
}

/** The corner of the goal farther from the keeper. */
function openCorner(world, p) {
  const keeper = world.players.find((other) => other.team !== p.team && other.role === 'keeper');
  const side = keeper.y > MID_Y ? -1 : 1;
  return { x: targetGoalX(p.team), y: MID_Y + side * (GOAL.mouth / 2 - 14) * (0.35 + world.rng() * 0.75) };
}

/** Steer a dribble toward goal while leaning away from the defenders closing in. */
function dribble(world, p) {
  const goalX = targetGoalX(p.team);
  let dirX = goalX - p.x;
  let dirY = (MID_Y - p.y) * 0.6;
  const length = Math.hypot(dirX, dirY) || 1;
  dirX /= length;
  dirY /= length;
  for (const other of world.players) {
    if (other.team === p.team) continue;
    const gap = distance(p.x, p.y, other.x, other.y);
    if (gap > 95 || gap === 0) continue;
    const push = (95 - gap) / 95;
    dirX += ((p.x - other.x) / gap) * push * 0.9;
    dirY += ((p.y - other.y) / gap) * push * 1.4;
  }
  if (p.y < 40) dirY += 0.6;
  if (p.y > H - 40) dirY -= 0.6;
  const sprint = p.stamina > 0.35 && forwardness(p.team, p.x) > 0.4;
  runTo(p, p.x + dirX * 90, p.y + dirY * 90, sprint);
}

/** What an AI player does with the ball at his feet. */
function playBall(world, p) {
  dribble(world, p);
  if (p.kickLock > 0 || world.match.phase !== 'play') return;
  if (p.mustPass) {
    const mate = bestMate(world, p, true);
    if (mate !== null) passTo(world, p, mate, distance(p.x, p.y, mate.x, mate.y) > 300);
    return;
  }
  const goalX = targetGoalX(p.team);
  const range = distance(p.x, p.y, goalX, MID_Y);
  const pressure = pressureOn(world, p);
  const rng = world.rng;
  if ((range < 130 && rng() < 0.2) || (range < 270 && rng() < 0.03)) {
    const corner = openCorner(world, p);
    shoot(world, p, corner.x, corner.y, clamp(range / 620, 0.12, 0.6));
    return;
  }
  if ((pressure < 42 && rng() < 0.09) || rng() < 0.01) {
    const mate = bestMate(world, p, pressure < 30);
    if (mate !== null) {
      passTo(world, p, mate, pressure < 40 && distance(p.x, p.y, mate.x, mate.y) > 240);
      return;
    }
    if (pressure < 34 && forwardness(p.team, p.x) < 0.35) clearBall(world, p, goalX, p.y < MID_Y ? H * 0.2 : H * 0.8);
  }
}

/** The outfield player of a team nearest a point, skipping one. */
function nearestOutfield(world, team, x, y, skip) {
  let best = null;
  let nearest = Infinity;
  for (const p of world.players) {
    if (p.team !== team || p.role === 'keeper' || p === skip) continue;
    const gap = distance(p.x, p.y, x, y);
    if (gap < nearest) {
      nearest = gap;
      best = p;
    }
  }
  return best;
}

/**
 * Give every player of a team but the human-controlled one somewhere to go, and let its AI player
 * on the ball play it.
 */
export function planTeam(world, team, human) {
  const ball = world.ball;
  const match = world.match;
  const owner = ball.owner;
  const attacking = owner !== null ? owner.team === team : ball.lastTeam === team;
  const restart = match.phase === 'restart' ? match.restart : null;
  const celebrating = match.phase === 'goal';

  let chaser = null;
  let presser = null;
  let cover = null;
  if (restart !== null) {
    if (restart.taker.team === team) chaser = restart.taker;
  } else if (!celebrating && owner === null) {
    const target = world.players[ball.target];
    const lead = Math.min(0.5, distance(ball.x, ball.y, W / 2, MID_Y) / 2000 + 0.15);
    const meetX = ball.x + ball.vx * lead;
    const meetY = ball.y + ball.vy * lead;
    chaser = target !== undefined && target.team === team ? target : nearestOutfield(world, team, meetX, meetY, null);
  } else if (!celebrating && owner.team !== team) {
    presser = nearestOutfield(world, team, owner.x, owner.y, null);
    cover = nearestOutfield(world, team, owner.x, owner.y, presser);
  }

  for (const p of world.players) {
    if (p.team !== team) continue;
    if (p.role === 'keeper') {
      if (restart !== null && restart.taker === p) runTo(p, restart.x, restart.y, true);
      else if (p !== human) planKeeper(world, p);
      continue;
    }
    if (p === human) continue;
    if (celebrating) {
      const scorer = match.scorer;
      if (scorer !== null && scorer.team === team && p !== scorer) runTo(p, scorer.x + (p.slot - 3) * 16, scorer.y + 18, true);
      else if (scorer === p) runTo(p, p.x, p.y < MID_Y ? 30 : H - 30, true);
      else runTo(p, p.x, p.y, false);
      continue;
    }
    if (owner === p) {
      playBall(world, p);
      continue;
    }
    if (p === chaser) {
      if (restart !== null) runTo(p, restart.x, restart.y, true);
      else runTo(p, ball.x + ball.vx * 0.25, ball.y + ball.vy * 0.25, p.stamina > 0.15);
      continue;
    }
    if (p === presser) {
      runTo(p, owner.x + owner.vx * 0.18, owner.y + owner.vy * 0.18, p.stamina > 0.3);
      continue;
    }
    if (p === cover) {
      const goalX = ownGoalX(team);
      const gap = distance(owner.x, owner.y, goalX, MID_Y) || 1;
      runTo(p, owner.x + ((goalX - owner.x) / gap) * 75, owner.y + ((MID_Y - owner.y) / gap) * 75, false);
      continue;
    }
    const spot = shapeSpot(team, p.slot, ball, attacking);
    if (attacking && p.role === 'forward') {
      spot.x += attackSign(team) * 20;
      spot.y += Math.sin(world.time * 1.3 + p.id * 2.1) * 34;
    }
    if (restart !== null && restart.taker.team !== team) {
      const gap = distance(spot.x, spot.y, restart.x, restart.y);
      if (gap < 90) {
        spot.x += ((spot.x - restart.x) / (gap || 1)) * (90 - gap);
        spot.y += ((spot.y - restart.y) / (gap || 1)) * (90 - gap);
      }
    }
    const far = distance(p.x, p.y, spot.x, spot.y) > 140;
    runTo(p, spot.x, spot.y, far && p.stamina > 0.5);
  }
}
