// Pitch geometry: which way each team attacks, where the goals and boxes are, and small vector helpers.
import { AREA, GOAL, PITCH } from './config.js';
import { FORMATION } from './teams.js';

export const W = PITCH.width;
export const H = PITCH.height;
export const MID_Y = H / 2;

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

/** The x of the goal line a team defends: the Kites (team 0) defend the left goal. */
export function ownGoalX(team) {
  return team === 0 ? 0 : W;
}

/** The x of the goal line a team attacks. */
export function targetGoalX(team) {
  return team === 0 ? W : 0;
}

/** +1 when the team attacks to the right, -1 to the left. */
export function attackSign(team) {
  return team === 0 ? 1 : -1;
}

/** How far up the pitch x is for a team: 0 on its own goal line, 1 on the one it attacks. */
export function forwardness(team, x) {
  return team === 0 ? x / W : 1 - x / W;
}

/** A pitch point from fractions measured from a team's own goal line and the top touchline. */
export function fromOwnGoal(team, fx, fy) {
  return { x: team === 0 ? fx * W : W - fx * W, y: fy * H };
}

/** Whether y lies between the posts. */
export function insideMouth(y) {
  return Math.abs(y - MID_Y) < GOAL.mouth / 2;
}

/** Whether a point is inside the penalty area a team defends. */
export function inOwnBox(team, x, y) {
  return forwardness(team, x) * W < AREA.boxDepth && Math.abs(y - MID_Y) < AREA.boxWidth / 2;
}

/** The distance from point p to the segment a-b. */
export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : clamp(((px - ax) * dx + (py - ay) * dy) / lengthSquared, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

/**
 * Where a slot of the formation should stand right now: the shape slides up and down the pitch with
 * the ball, squeezes toward its side, and pushes on when its own team has it.
 */
export function shapeSpot(team, slot, ball, attacking) {
  const base = FORMATION[slot];
  if (base.role === 'keeper') return fromOwnGoal(team, base.x, base.y);
  let fx = base.x + (forwardness(team, ball.x) - 0.5) * 0.5 + (attacking ? 0.08 : -0.04);
  if (attacking && base.role === 'forward') fx += 0.06;
  const fy = base.y + (ball.y / H - 0.5) * 0.3;
  return fromOwnGoal(team, clamp(fx, 0.1, 0.92), clamp(fy, 0.06, 0.94));
}
