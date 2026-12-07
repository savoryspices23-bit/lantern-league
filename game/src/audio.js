// Sound made in the browser, no files: a crowd murmur that swells with the mood, the thud of a kick,
// the referee's whistle, and the roar and horn when a goal goes in.

export function createAudio() {
  let context = null;
  let crowdGain = null;
  let muted = false;

  function noiseBuffer(seconds) {
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /** Start the audio after the first key or click, as browsers require. */
  function unlock() {
    if (context !== null) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context === undefined) return;
    context = new Context();
    const source = context.createBufferSource();
    source.buffer = noiseBuffer(2);
    source.loop = true;
    const band = context.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 900;
    band.Q.value = 0.6;
    crowdGain = context.createGain();
    crowdGain.gain.value = 0.02;
    source.connect(band).connect(crowdGain).connect(context.destination);
    source.start();
  }

  function tone(type, from, to, seconds, volume) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  }

  function whistle(long) {
    tone('square', 2300, 2100, long ? 0.7 : 0.22, 0.05);
  }

  function goalHorn() {
    for (const pitch of [196, 247, 294]) tone('sawtooth', pitch, pitch * 1.01, 1.1, 0.06);
  }

  /** Play this step's events and set the crowd's volume from the louder end's mood. */
  function play(events, mood) {
    if (context === null || muted) return;
    for (const event of events) {
      if (event.type === 'pass') tone('sine', 190, 70, 0.09, 0.18);
      else if (event.type === 'shot') tone('sine', 150, 45, 0.16, 0.32);
      else if (event.type === 'tackle' || event.type === 'block') tone('triangle', 110, 60, 0.08, 0.2);
      else if (event.type === 'post') tone('triangle', 620, 580, 0.25, 0.2);
      else if (event.type === 'whistle' || event.type === 'out') whistle(false);
      else if (event.type === 'halftime' || event.type === 'fulltime') whistle(true);
      else if (event.type === 'goal') goalHorn();
    }
    const level = 0.02 + Math.min(1.5, Math.max(mood[0], mood[1])) * 0.11;
    crowdGain.gain.setTargetAtTime(level, context.currentTime, 0.15);
  }

  function toggleMute() {
    muted = !muted;
    if (crowdGain !== null) crowdGain.gain.value = muted ? 0 : 0.02;
    return muted;
  }

  return { unlock, play, toggleMute };
}
