// The whole match world and the order one step of it runs in: clock, decisions, running, challenges,
// the ball's flight, the referee, then the crowd and the effects.
import { planTeam } from './ai.js';
import { createBall, flyBall } from './ball.js';
import { pickControlled, steerHuman } from './controls.js';
import { createCrowd, stepCrowd } from './crowd.js';
import { createEffects, stepEffects } from './effects.js';
import { advanceMatch, createMatch, kickOff } from './match.js';
import { MID_Y, W } from './pitch.js';
import { createSquads, movePlayer, placeForKickoff, separatePlayers, tickTimers } from './players.js';
import { carryBall, claimLooseBall, contestBall } from './possession.js';
import { runRestart, settleInNet, watchBall } from './referee.js';
import { createRng } from './rng.js';

export function createWorld(seed) {
  const rng = createRng(seed);
  const world = {
    rng,
    time: 0,
    ball: createBall(),
    players: createSquads(),
    match: createMatch(),
    crowd: createCrowd(createRng(seed ^ 0x51ed)),
    effects: createEffects(),
    /** What happened this step: kicks, goals, whistles. Sound, crowd and effects read it. */
    events: [],
    /** The Kite the human controls, or null. */
    controlled: null,
    /** When true both teams are played by the AI (the title backdrop and the screenshot scenes). */
    autoplay: false,
    /** The shot charge being held, 0 to 1. */
    charge: 0,
    aim: { x: W, y: MID_Y },
    mouseAim: false,
  };
  placeForKickoff(world.players, 0);
  return world;
}

/** Start the first half. */
export function startMatch(world) {
  kickOff(world, 0);
}

/** Advance the world by one fixed step. `input` may be null when nobody is at the controls. */
export function stepWorld(world, input, dt) {
  world.events.length = 0;
  world.time += dt;
  const match = world.match;
  const live = match.phase === 'play' || match.phase === 'restart' || match.phase === 'goal';
  if (live) {
    advanceMatch(world, dt);
    const human = world.autoplay || input === null ? null : pickControlled(world, input);
    if (human === null) world.controlled = null;
    planTeam(world, 0, human);
    planTeam(world, 1, null);
    if (human !== null) steerHuman(world, human, input, dt);
    for (const p of world.players) {
      tickTimers(p, dt);
      movePlayer(p, world.ball.owner === p, dt);
    }
    separatePlayers(world.players);
    if (match.phase === 'restart') runRestart(world, dt);
    if (match.phase === 'play') {
      contestBall(world);
      claimLooseBall(world);
    }
    carryBall(world);
    flyBall(world.ball, dt);
    if (match.phase === 'play') watchBall(world);
    else if (match.phase === 'goal') settleInNet(world.ball);
  } else if (match.phase === 'halftime') {
    advanceMatch(world, dt);
  }
  stepCrowd(world, dt);
  stepEffects(world, dt);
}
