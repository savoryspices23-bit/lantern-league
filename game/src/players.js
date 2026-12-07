// The players: building the two squads, lining them up, running them toward where they mean to go,
// and the stamina that sprinting spends.
import { PLAYER, STAMINA } from './config.js';
import { FORMATION, HAIR_TONES, SKIN_TONES, TEAMS } from './teams.js';
import { H, W, clamp, fromOwnGoal } from './pitch.js';

export function createSquads() {
  const players = [];
  for (const team of TEAMS) {
    FORMATION.forEach((slot, index) => {
      const id = players.length;
      players.push({
        id,
        team: team.id,
        slot: index,
        role: slot.role,
        number: slot.number,
        name: team.squad[index],
        skin: SKIN_TONES[(id * 5 + 1) % SKIN_TONES.length],
        hair: HAIR_TONES[(id * 7 + 2) % HAIR_TONES.length],
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        face: team.id === 0 ? 0 : Math.PI,
        stamina: 1,
        /** Where the player means to run this step, and whether at a sprint. */
        intent: { x: 0, y: 0, sprint: false },
        /** Seconds until the player may touch the ball again. */
        kickLock: 0,
        /** Seconds left on the ground after losing a challenge. */
        stun: 0,
        /** Seconds until the next tackle attempt. */
        tackleLock: 0,
        /** Seconds left of a slide tackle, and its direction. */
        slide: 0,
        slideX: 0,
        slideY: 0,
        /** Seconds a keeper still holds the ball before releasing it. */
        hold: 0,
        /** Set on a restart taker: an AI taker passes straight away. */
        mustPass: false,
        stride: 0,
      });
    });
  }
  return players;
}

/** Stand both teams in their own halves for a kick-off taken by `kickoffTeam`. */
export function placeForKickoff(players, kickoffTeam) {
  for (const p of players) {
    const slot = FORMATION[p.slot];
    let fx = Math.min(slot.x, 0.43);
    let fy = slot.y;
    if (p.team === kickoffTeam && p.slot === 4) {
      fx = 0.492;
      fy = 0.5;
    } else if (p.team === kickoffTeam && p.slot === 5) {
      fx = 0.47;
      fy = 0.64;
    }
    const spot = fromOwnGoal(p.team, fx, fy);
    p.x = spot.x;
    p.y = spot.y;
    p.vx = 0;
    p.vy = 0;
    p.face = p.team === 0 ? 0 : Math.PI;
    p.intent.x = p.x;
    p.intent.y = p.y;
    p.intent.sprint = false;
    p.kickLock = 0;
    p.stun = 0;
    p.slide = 0;
    p.hold = 0;
    p.mustPass = false;
    p.tackleLock = p.team === kickoffTeam ? 0 : 1.2;
  }
}

/** The top speed a player can reach now: tired legs and a ball at the feet both slow it. */
export function topSpeed(p, hasBall) {
  const sprinting = p.intent.sprint && p.stamina > 0.03;
  const legs = STAMINA.tired + (1 - STAMINA.tired) * p.stamina;
  const dive = sprinting && p.role === 'keeper' ? PLAYER.keeperDive : 1;
  return (sprinting ? PLAYER.sprint : PLAYER.run) * legs * dive * (hasBall ? 0.93 : 1);
}

/** Count a player's timers down by one step. */
export function tickTimers(p, dt) {
  p.kickLock = Math.max(0, p.kickLock - dt);
  p.stun = Math.max(0, p.stun - dt);
  p.tackleLock = Math.max(0, p.tackleLock - dt);
  p.slide = Math.max(0, p.slide - dt);
  p.hold = Math.max(0, p.hold - dt);
}

/** Run a player one step toward its intent, spending or recovering stamina. */
export function movePlayer(p, hasBall, dt) {
  if (p.stun > 0) {
    p.vx *= 0.86;
    p.vy *= 0.86;
  } else if (p.slide > 0) {
    p.vx = p.slideX;
    p.vy = p.slideY;
  } else {
    const dx = p.intent.x - p.x;
    const dy = p.intent.y - p.y;
    const gap = Math.hypot(dx, dy);
    let wantX = 0;
    let wantY = 0;
    if (gap > 2) {
      const speed = topSpeed(p, hasBall) * Math.min(1, gap / 18);
      wantX = (dx / gap) * speed;
      wantY = (dy / gap) * speed;
    }
    const changeX = wantX - p.vx;
    const changeY = wantY - p.vy;
    const change = Math.hypot(changeX, changeY);
    const most = PLAYER.accel * dt;
    const share = change > most ? most / change : 1;
    p.vx += changeX * share;
    p.vy += changeY * share;
  }
  p.x = clamp(p.x + p.vx * dt, -14, W + 14);
  p.y = clamp(p.y + p.vy * dt, -12, H + 12);
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 25) p.face = Math.atan2(p.vy, p.vx);
  p.stride += speed * dt * 0.085;
  if (p.intent.sprint && speed > 60 && p.slide <= 0) p.stamina -= STAMINA.drain * dt;
  else p.stamina += STAMINA.regen * (speed < 40 ? STAMINA.restBonus : 1) * dt;
  p.stamina = clamp(p.stamina, 0, 1);
}

/** Push apart players who stand on each other. */
export function separatePlayers(players) {
  const reach = PLAYER.radius * 1.5;
  for (let i = 0; i < players.length; i += 1) {
    for (let j = i + 1; j < players.length; j += 1) {
      const a = players[i];
      const b = players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const gap = Math.hypot(dx, dy);
      if (gap >= reach || gap === 0) continue;
      const push = (reach - gap) / 2;
      a.x -= (dx / gap) * push;
      a.y -= (dy / gap) * push;
      b.x += (dx / gap) * push;
      b.y += (dy / gap) * push;
    }
  }
}
