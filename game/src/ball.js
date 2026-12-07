// The ball: its flight over the grass and through the air, its bounce, and how a kick launches it.
import { BALL } from './config.js';
import { H, W } from './pitch.js';

export function createBall() {
  return {
    x: W / 2,
    y: H / 2,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    /** The player dribbling it, or null while it is loose. */
    owner: null,
    /** Dead while it waits on its spot for a restart. */
    dead: false,
    lastTeam: -1,
    lastKicker: null,
    /** The id of the team-mate a pass was meant for, or -1. */
    target: -1,
    /** The team whose shot is in flight, or -1. */
    shotBy: -1,
    spin: 0,
  };
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

/** Put the ball at rest on a spot. */
export function restBall(ball, x, y) {
  ball.x = x;
  ball.y = y;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.owner = null;
  ball.target = -1;
  ball.shotBy = -1;
}

/** Send the ball off a kicker's foot. */
export function launchBall(ball, kicker, vx, vy, vz) {
  ball.owner = null;
  ball.dead = false;
  ball.vx = vx;
  ball.vy = vy;
  ball.vz = vz;
  ball.z = Math.max(ball.z, 1);
  ball.lastTeam = kicker.team;
  ball.lastKicker = kicker;
  ball.target = -1;
  ball.shotBy = -1;
}

/** Move a loose ball one step: it rolls and slows on the grass, rises, falls and bounces in the air. */
export function flyBall(ball, dt) {
  if (ball.owner !== null || ball.dead) return;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const airborne = ball.z > 0 || ball.vz > 0;
  if (airborne) {
    ball.vz -= BALL.gravity * dt;
    ball.z += ball.vz * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      if (ball.vz < -70) {
        ball.vz = -ball.vz * BALL.bounce;
        ball.vx *= 0.82;
        ball.vy *= 0.82;
      } else {
        ball.vz = 0;
      }
    }
  }
  const slow = Math.exp(-(airborne ? BALL.airDrag : BALL.groundDrag) * dt);
  ball.vx *= slow;
  ball.vy *= slow;
  const speed = ballSpeed(ball);
  if (speed < 7 && ball.z === 0) {
    ball.vx = 0;
    ball.vy = 0;
  }
  ball.spin += speed * dt * 0.05;
}
