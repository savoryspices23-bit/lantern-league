// The screenshot scenes behind ?shot=match|goal|fulltime|title. Each plays the real rules forward
// from a fresh world with the AI on both teams until the moment asked for, so the frame is a real
// moment of a real match and the same seed always gives the same frame.
import { STEP } from './config.js';
import { isLiveShot } from './kicks.js';
import { forwardness } from './pitch.js';
import { createWorld, startMatch, stepWorld } from './world.js';

const LIMIT_STEPS = 60 * 400;

/** Whether the world has reached the moment a scene wants. */
function reached(name, world) {
  const match = world.match;
  const ball = world.ball;
  if (name === 'goal') return match.phase === 'goal' && match.goals.length >= 2 && match.timer > 0.8;
  if (name === 'fulltime') return match.phase === 'fulltime';
  return match.goals.length >= 1 && match.phase === 'play' && isLiveShot(ball) && ball.shotBy === 0 && ball.z > 8 && forwardness(0, ball.x) > 0.72;
}

/** Build the world for the named scene: title, match (a Kites shot in flight), goal or fulltime. */
export function stageShot(name, seed) {
  const world = createWorld(seed);
  world.autoplay = true;
  if (name === 'title') {
    for (let i = 0; i < 90; i += 1) stepWorld(world, null, STEP);
    return world;
  }
  startMatch(world);
  for (let i = 0; i < LIMIT_STEPS; i += 1) {
    stepWorld(world, null, STEP);
    if (reached(name, world)) break;
  }
  if (name === 'fulltime') {
    for (let i = 0; i < 45; i += 1) stepWorld(world, null, STEP);
  } else if (name !== 'goal' && world.ball.lastKicker !== null) {
    world.controlled = world.ball.lastKicker;
  }
  return world;
}
