// The referee: spots a goal, a ball off the woodwork and a ball out of play, and sets up the
// restart that follows (kick-in, corner or goal kick).
import { GOAL } from './config.js';
import { restBall } from './ball.js';
import { giveBall } from './possession.js';
import { H, MID_Y, W, clamp, distance, insideMouth } from './pitch.js';

/** Stop play and wait for a taker to reach the ball on its spot. */
function startRestart(world, kind, taker, x, y) {
  const ball = world.ball;
  restBall(ball, x, y);
  ball.dead = true;
  world.match.phase = 'restart';
  world.match.restart = { kind, taker, x, y, timer: 0 };
  world.events.push({ type: 'out', kind, team: taker.team });
}

function nearestOf(world, team, x, y, keeper) {
  let best = null;
  let nearest = Infinity;
  for (const p of world.players) {
    if (p.team !== team || (p.role === 'keeper') !== keeper) continue;
    const gap = distance(p.x, p.y, x, y);
    if (gap < nearest) {
      nearest = gap;
      best = p;
    }
  }
  return best;
}

/** Award a goal to the team attacking the goal the ball went into. */
function awardGoal(world, team) {
  const match = world.match;
  const ball = world.ball;
  match.score[team] += 1;
  match.phase = 'goal';
  match.timer = 0;
  match.concededBy = 1 - team;
  match.scorer = ball.lastKicker !== null && ball.lastKicker.team === team ? ball.lastKicker : null;
  match.goals.push({ team, name: match.scorer === null ? 'own goal' : match.scorer.name, half: match.half, clock: match.clock });
  ball.owner = null;
  world.events.push({ type: 'goal', team });
}

/** Keep a ball that has gone in rolling around inside the net. */
export function settleInNet(ball) {
  const right = ball.x > W / 2;
  const back = right ? W + GOAL.depth - 5 : -GOAL.depth + 5;
  if (right ? ball.x > back : ball.x < back) {
    ball.x = back;
    ball.vx *= -0.2;
  }
  if (right ? ball.x < W + 3 : ball.x > -3) {
    ball.x = right ? W + 3 : -3;
    ball.vx = Math.abs(ball.vx) * (right ? 0.3 : -0.3);
  }
  const edge = GOAL.mouth / 2 - 5;
  if (Math.abs(ball.y - MID_Y) > edge) {
    ball.y = MID_Y + Math.sign(ball.y - MID_Y) * edge;
    ball.vy *= -0.3;
  }
  ball.vx *= 0.94;
  ball.vy *= 0.94;
}

/** After the ball has moved: is it in the goal, off a post, or out of play? */
export function watchBall(world) {
  const ball = world.ball;
  if (ball.x < 0 || ball.x > W) {
    const right = ball.x > W;
    const defending = right ? 1 : 0;
    const offCentre = Math.abs(ball.y - MID_Y);
    if (insideMouth(ball.y) && ball.z < GOAL.bar) {
      awardGoal(world, 1 - defending);
      return;
    }
    const woodwork = (offCentre < GOAL.mouth / 2 + 5 && ball.z < GOAL.bar + 6) && ball.owner === null;
    if (woodwork) {
      ball.x = right ? W - 2 : 2;
      ball.vx *= -0.55;
      ball.vy += (ball.y > MID_Y ? 1 : -1) * 60;
      ball.shotBy = -1;
      world.events.push({ type: 'post', team: defending });
      return;
    }
    if (ball.lastTeam === defending) {
      const taker = nearestOf(world, 1 - defending, ball.x, ball.y, false);
      taker.mustPass = true;
      startRestart(world, 'corner', taker, right ? W - 5 : 5, ball.y < MID_Y ? 5 : H - 5);
    } else {
      const keeper = nearestOf(world, defending, ball.x, ball.y, true);
      startRestart(world, 'goal kick', keeper, right ? W - 50 : 50, MID_Y + (ball.y < MID_Y ? -36 : 36));
    }
    return;
  }
  if (ball.y < 0 || ball.y > H) {
    const team = ball.lastTeam === 0 ? 1 : 0;
    const x = clamp(ball.x, 8, W - 8);
    const y = ball.y < 0 ? 4 : H - 4;
    const taker = nearestOf(world, team, x, y, false);
    taker.mustPass = true;
    startRestart(world, 'kick-in', taker, x, y);
  }
}

/** Wait for the taker to arrive at the spot, then put the ball back in play at his feet. */
export function runRestart(world, dt) {
  const match = world.match;
  const restart = match.restart;
  const taker = restart.taker;
  restart.timer += dt;
  const arrived = distance(taker.x, taker.y, restart.x, restart.y) < 18;
  if (!(arrived && restart.timer > 0.7) && restart.timer < 3.5) return;
  if (!arrived) {
    taker.x = restart.x;
    taker.y = restart.y;
  }
  taker.face = Math.atan2(MID_Y - restart.y, W / 2 - restart.x);
  taker.vx = 0;
  taker.vy = 0;
  giveBall(world, taker);
  taker.kickLock = 0.25;
  for (const p of world.players) {
    if (p.team !== taker.team) p.tackleLock = Math.max(p.tackleLock, 0.9);
  }
  match.phase = 'play';
  match.restart = null;
  world.events.push({ type: 'whistle', team: taker.team });
}
