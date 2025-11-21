export class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceNodes: AudioNode[] = [];
  private isMuted: boolean = false;
  private isInitialized: boolean = false;
  private bgmInterval: number | null = null;

  private static instance: SoundManager;

  private constructor() {}

  static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  init() {
    if (this.isInitialized) return;
    
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    this.masterGain = this.ctx!.createGain();
    this.masterGain.gain.value = 0.4; // Default volume
    this.masterGain.connect(this.ctx!.destination);
    
    this.isInitialized = true;
    
    // Start background ambience
    this.startAmbience();
  }

  toggleMute(): boolean {
    if (!this.ctx || !this.masterGain) {
      this.init(); // Try to init if toggled before interaction
      if (!this.ctx || !this.masterGain) return true;
    }
    
    this.isMuted = !this.isMuted;
    
    const t = this.ctx.currentTime;
    if (this.isMuted) {
      this.masterGain.gain.setTargetAtTime(0, t, 0.1);
      if (this.ctx.state === 'running') {
        this.ctx.suspend();
      }
    } else {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.masterGain.gain.setTargetAtTime(0.4, t, 0.1);
    }
    return this.isMuted;
  }

  private startAmbience() {
    if (!this.ctx || !this.masterGain) return;

    // 1. Pink Noise Generator (Simulate Kitchen/Diner Hum)
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    let lastOut = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // (roughly) compensate for gain
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 400;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.15;

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start();
    this.ambienceNodes.push(noise, noiseGain);

    // 2. Simple Bass Loop (The "Vibe")
    // Very simple C -> F progression loop
    this.bgmInterval = window.setInterval(() => {
      if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      
      // Simple bass note every 2 seconds
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      // Toggle between C2 (65.41) and F2 (87.31)
      const note = (Date.now() / 2000) % 2 < 1 ? 65.41 : 87.31;
      
      osc.frequency.setValueAtTime(note, t);
      osc.type = 'triangle';
      
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 1.5);
    }, 2000);
  }

  // --- SFX Methods ---

  playPop() {
    this.playOsc('sine', 600, 0.1, 0.3, 0); // High blip
  }

  playTrash() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.3);
    
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.3);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  playRing() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    
    // Old phone ringer style
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, t);
    
    lfo.type = 'square';
    lfo.frequency.setValueAtTime(15, t);
    
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 50; // Modulate frequency by +/- 50Hz
    
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.setValueAtTime(0.1, t + 0.4);
    gain.gain.linearRampToValueAtTime(0, t + 0.5);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.5);
    lfo.stop(t + 0.5);
  }

  playMotor() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    // Scooter rev
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, t);
    osc.frequency.linearRampToValueAtTime(150, t + 1.5);
    
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.linearRampToValueAtTime(0, t + 1.5);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 1.5);
  }

  playWin() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    // Major Arpeggio
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      this.playOsc('triangle', freq, 0.3, 0.2, i * 0.1);
    });
  }

  playLose() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    // Sad slide
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.8);
    
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.8);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.8);
  }

  playClick() {
    this.playOsc('sine', 800, 0.05, 0.1, 0);
  }

  private playOsc(type: OscillatorType, freq: number, dur: number, vol: number, delay: number = 0) {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime + delay;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.01, t + dur);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur);
  }
}

export const soundManager = SoundManager.getInstance();