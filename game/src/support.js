// Reading the play: how much pressure a player is under, whether a passing lane is open, and which
// team-mate is the best one to give the ball to.
import { distance, distanceToSegment, forwardness } from './pitch.js';

/** The distance from a player to the nearest opponent. */
export function pressureOn(world, p) {
  let nearest = Infinity;
  for (const other of world.players) {
    if (other.team !== p.team) nearest = Math.min(nearest, distance(p.x, p.y, other.x, other.y));
  }
  return nearest;
}

/** Whether an opponent of `team` stands close enough to the line a-b to cut a pass along it out. */
export function laneBlocked(world, team, ax, ay, bx, by) {
  for (const other of world.players) {
    if (other.team === team) continue;
    if (distanceToSegment(other.x, other.y, ax, ay, bx, by) < 24) return true;
  }
  return false;
}

/** Score a pass from p to mate: forward, into space and along an open lane is best. */
export function ratePass(world, p, mate) {
  const gap = distance(p.x, p.y, mate.x, mate.y);
  let score = (forwardness(p.team, mate.x) - forwardness(p.team, p.x)) * 1.3;
  score += Math.min(pressureOn(world, mate), 120) / 120;
  if (laneBlocked(world, p.team, p.x, p.y, mate.x, mate.y)) score -= 1;
  if (gap > 520) score -= 0.5;
  if (gap < 60) score -= 0.6;
  if (mate.role === 'keeper') score -= 0.7;
  return score;
}

/** The team-mate worth passing to most, or null when none is worth it (any is, when `anyone`). */
export function bestMate(world, p, anyone) {
  let best = null;
  let bestScore = anyone ? -Infinity : 0.2;
  for (const mate of world.players) {
    if (mate.team !== p.team || mate === p) continue;
    const score = ratePass(world, p, mate);
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}
