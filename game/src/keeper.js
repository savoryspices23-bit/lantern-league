// The goalkeepers: holding the line, diving across to a shot, coming for a loose ball in the box,
// and throwing it out to an open team-mate.
import { GOAL } from './config.js';
import { ballSpeed } from './ball.js';
import { clearBall, passTo } from './kicks.js';
import { MID_Y, attackSign, clamp, distance, inOwnBox, ownGoalX, targetGoalX } from './pitch.js';
import { bestMate } from './support.js';

/** Where the ball will cross the keeper's line, or null when it is not heading there soon. */
function shotCrossing(ball, lineX) {
  if (ball.owner !== null || Math.abs(ball.vx) < 120) return null;
  const time = (lineX - ball.x) / ball.vx;
  if (time <= 0 || time > 1.3) return null;
  return ball.y + ball.vy * time;
}

/** Decide where a keeper goes this step, and release the ball once he has held it long enough. */
export function planKeeper(world, p) {
  const ball = world.ball;
  const lineX = ownGoalX(p.team) + attackSign(p.team) * 20;
  if (ball.owner === p) {
    p.intent.x = lineX + attackSign(p.team) * 30;
    p.intent.y = p.y;
    p.intent.sprint = false;
    if (p.hold <= 0 && world.match.phase === 'play') {
      const mate = bestMate(world, p, true);
      if (mate !== null) passTo(world, p, mate, distance(p.x, p.y, mate.x, mate.y) > 260);
      else clearBall(world, p, targetGoalX(p.team), MID_Y);
    }
    return;
  }
  const reachY = GOAL.mouth / 2 + 8;
  const crossing = shotCrossing(ball, lineX);
  if (crossing !== null && Math.abs(crossing - MID_Y) < reachY + 40) {
    p.intent.x = lineX;
    p.intent.y = clamp(crossing, MID_Y - reachY, MID_Y + reachY);
    p.intent.sprint = true;
    return;
  }
  const loose = ball.owner === null && !ball.dead && ballSpeed(ball) < 260;
  if (loose && inOwnBox(p.team, ball.x, ball.y)) {
    let rival = Infinity;
    for (const other of world.players) {
      if (other.team !== p.team) rival = Math.min(rival, distance(other.x, other.y, ball.x, ball.y));
    }
    if (distance(p.x, p.y, ball.x, ball.y) < rival + 20) {
      p.intent.x = ball.x;
      p.intent.y = ball.y;
      p.intent.sprint = true;
      return;
    }
  }
  p.intent.x = lineX;
  p.intent.y = MID_Y + clamp((ball.y - MID_Y) * 0.42, -reachY + 12, reachY - 12);
  p.intent.sprint = false;
}
