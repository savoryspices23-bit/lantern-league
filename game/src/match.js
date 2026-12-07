// The match itself: the score, the clock, the two halves, kick-offs, and the final whistle.
import { MATCH } from './config.js';
import { restBall } from './ball.js';
import { placeForKickoff } from './players.js';
import { giveBall } from './possession.js';
import { MID_Y, W } from './pitch.js';

export function createMatch() {
  return {
    /** title, play, restart, goal, halftime or fulltime. */
    phase: 'title',
    half: 1,
    /** Seconds played in this half. */
    clock: 0,
    score: [0, 0],
    timer: 0,
    restart: null,
    scorer: null,
    concededBy: 0,
    goals: [],
    stats: { shots: [0, 0], passes: [0, 0], tackles: [0, 0], saves: [0, 0], possession: [0, 0] },
  };
}

/** The clock as the scoreboard shows it: each half runs from 0 to 45 minutes. */
export function shownClock(match) {
  const played = Math.min(match.clock / MATCH.halfSeconds, 1);
  const seconds = Math.floor(((match.half - 1) + played) * MATCH.shownMinutes * 60);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

/** Line both teams up and give the ball to the kicking team's forward on the centre spot. */
export function kickOff(world, team) {
  const match = world.match;
  placeForKickoff(world.players, team);
  restBall(world.ball, W / 2, MID_Y);
  world.ball.dead = false;
  world.ball.lastTeam = team;
  const taker = world.players.find((p) => p.team === team && p.slot === 4);
  giveBall(world, taker);
  taker.mustPass = true;
  taker.kickLock = 0.5;
  match.phase = 'play';
  match.restart = null;
  match.scorer = null;
  world.charge = 0;
  world.events.push({ type: 'whistle', team });
}

/** Run the clock and the pauses: after a goal, at half time, and the final whistle. */
export function advanceMatch(world, dt) {
  const match = world.match;
  if (match.phase === 'play') {
    match.clock += dt;
    const team = world.ball.lastTeam;
    if (team === 0 || team === 1) match.stats.possession[team] += dt;
    if (match.clock >= MATCH.halfSeconds) {
      match.clock = MATCH.halfSeconds;
      if (match.half < MATCH.halves) {
        match.phase = 'halftime';
        match.timer = MATCH.breakSeconds;
        world.events.push({ type: 'halftime' });
      } else {
        match.phase = 'fulltime';
        world.events.push({ type: 'fulltime' });
      }
    }
  } else if (match.phase === 'goal') {
    match.timer += dt;
    if (match.timer >= MATCH.celebrate) kickOff(world, match.concededBy);
  } else if (match.phase === 'halftime') {
    match.timer -= dt;
    if (match.timer <= 0) {
      match.half += 1;
      match.clock = 0;
      kickOff(world, 1);
    }
  }
}

/** Who won, as the full-time screen says it. */
export function resultLine(match, teams) {
  const [home, away] = match.score;
  if (home === away) return 'Honours even';
  return `${teams[home > away ? 0 : 1].name} win`;
}
