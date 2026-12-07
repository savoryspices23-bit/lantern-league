// Every tuning number of Lantern League in one place: the view, the pitch, the match and the feel.

/** The logical canvas the game draws on; the page scales it to the window. */
export const VIEW = { width: 1280, height: 720 };

/** Where the pitch sits on the view, in view pixels. Pitch coordinates start at its top-left corner. */
export const PITCH = { left: 110, top: 124, width: 1060, height: 520 };

/** The goals: the mouth along the goal line, the net's depth behind it and the height of the bar. */
export const GOAL = { mouth: 128, depth: 30, bar: 36 };

/** The marked areas, in pitch pixels. */
export const AREA = { boxDepth: 150, boxWidth: 300, sixDepth: 54, sixWidth: 170, spot: 104, circle: 78 };

/** The fixed simulation step, in seconds. */
export const STEP = 1 / 60;

/** A match: two halves of real seconds shown as 45 minutes each, and the pauses between plays. */
export const MATCH = { halfSeconds: 75, halves: 2, shownMinutes: 45, celebrate: 2.8, breakSeconds: 3 };

export const BALL = {
  radius: 7,
  groundDrag: 1.1,
  airDrag: 0.22,
  gravity: 620,
  bounce: 0.5,
  /** The highest ball an outfield player can bring down. */
  controlHeight: 22,
  /** A ball faster than this bounces off an outfield player instead of sticking. */
  tooHot: 640,
};

export const PLAYER = {
  radius: 11,
  run: 150,
  sprint: 218,
  accel: 950,
  reach: 15,
  keeperReach: 25,
  /** How much faster than a sprint a keeper moves when he dives across his line. */
  keeperDive: 1.3,
  keeperHeight: 46,
  /** How far ahead of the feet the ball is dribbled. */
  dribble: 14,
};

/** Sprinting drains stamina; tired legs run slower and shoot wilder. */
export const STAMINA = { drain: 0.2, regen: 0.11, restBonus: 1.7, tired: 0.7, slideCost: 0.07 };

export const KICK = {
  passBase: 140,
  passPerPixel: 1.1,
  passMin: 240,
  passMax: 760,
  passHop: 46,
  lobLift: 230,
  shotMin: 520,
  shotMax: 880,
  shotHop: 90,
  shotLift: 150,
  /** Seconds of holding the shoot button for a full-power shot. */
  chargeTime: 0.8,
};

export const TACKLE = { range: 17, slideRange: 25, chance: 0.42, slideChance: 0.8, slideSpeed: 330, slideTime: 0.32 };
