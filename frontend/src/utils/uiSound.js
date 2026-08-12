let audioContext = null;

const getAudioContext = () => {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  return audioContext;
};

const playTone = ({ frequency = 440, duration = 0.08, type = 'sine', volume = 0.03, sweep = 0 }) => {
  const context = getAudioContext();
  if (!context) return;

  const oscillator = context.createOscillator();
  const gainNode = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, context.currentTime);

  if (sweep) {
    oscillator.frequency.linearRampToValueAtTime(frequency + sweep, context.currentTime + duration);
  }

  gainNode.gain.setValueAtTime(0.0001, context.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.008);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);

  oscillator.connect(gainNode);
  gainNode.connect(context.destination);

  oscillator.start(context.currentTime);
  oscillator.stop(context.currentTime + duration);
};

export const playUiSound = (kind = 'hover') => {
  if (kind === 'hover') {
    playTone({ frequency: 620, duration: 0.08, type: 'sawtooth', volume: 0.12, sweep: 120 });
    return;
  }

  if (kind === 'tab') {
    playTone({ frequency: 760, duration: 0.09, type: 'square', volume: 0.15, sweep: 150 });
    playTone({ frequency: 960, duration: 0.11, type: 'triangle', volume: 0.11, sweep: 200 });
    return;
  }

  if (kind === 'select') {
    playTone({ frequency: 820, duration: 0.12, type: 'square', volume: 0.18, sweep: 180 });
    playTone({ frequency: 1180, duration: 0.15, type: 'sawtooth', volume: 0.14, sweep: 230 });
    return;
  }

  playTone({ frequency: 680, duration: 0.10, type: 'sawtooth', volume: 0.14, sweep: 140 });
};
