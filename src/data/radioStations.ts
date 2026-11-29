import { RadioStation, AudioOutputMode } from '../types';

export const INITIAL_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'cool_fahrenheit',
    name: 'COOL Fahrenheit 93.0 MHz',
    frequency: '93.0 MHz',
    frequencyNum: 93.0,
    category: 'เพลงไทยสตริง & สากล',
    streamUrl: 'https://coolism-live.cdn.byteark.com/live/playlist.m3u8',
    bitrate: '128 kbps',
    location: 'กรุงเทพฯ (Bangkok)',
    province: 'กรุงเทพฯ',
    signalStrength: 98
  },
  {
    id: 'greenwave',
    name: 'Green Wave 106.5 FM',
    frequency: '106.5 MHz',
    frequencyNum: 106.5,
    category: 'เพลงสบายๆ & กรีนเวฟ',
    streamUrl: 'https://atime.live/greenwave/index.m3u8',
    bitrate: '128 kbps',
    location: 'กรุงเทพฯ (Bangkok)',
    province: 'กรุงเทพฯ',
    signalStrength: 95
  },
  {
    id: 'efm',
    name: 'EFM 94.0 Top Hits Music',
    frequency: '94.0 MHz',
    frequencyNum: 94.0,
    category: 'เพลงฮิตวัยรุ่น & ทอล์กโชว์',
    streamUrl: 'https://atime.live/efm/index.m3u8',
    bitrate: '128 kbps',
    location: 'กรุงเทพฯ (Bangkok)',
    province: 'กรุงเทพฯ',
    signalStrength: 92
  },
  {
    id: 'mcot_news',
    name: 'MCOT News Network 100.5 FM',
    frequency: '100.5 MHz',
    frequencyNum: 100.5,
    category: 'ข่าวสาร & เกาะติดสถานการณ์',
    streamUrl: 'https://stream.mcot.net/live/1005.m3u8',
    bitrate: '96 kbps',
    location: 'กรุงเทพฯ / ทั่วประเทศ',
    province: 'ทั่วประเทศ',
    signalStrength: 90
  },
  {
    id: 'lookthung_mahanakhon',
    name: 'FM 95 ลูกทุ่งมหานคร',
    frequency: '95.0 MHz',
    frequencyNum: 95.0,
    category: 'ลูกทุ่ง & เพื่อชีวิต',
    streamUrl: 'https://stream.mcot.net/live/fm95.m3u8',
    bitrate: '128 kbps',
    location: 'กรุงเทพฯ (MCOT)',
    province: 'กรุงเทพฯ',
    signalStrength: 96
  },
  {
    id: 'chula_radio',
    name: 'สถานีวิทยุแห่งจุฬาลงกรณ์มหาวิทยาลัย 101.5 FM',
    frequency: '101.5 MHz',
    frequencyNum: 101.5,
    category: 'สาระความรู้ & ดนตรีคลาสสิก',
    streamUrl: 'https://radio.chula.ac.th/live/stream',
    bitrate: '128 kbps',
    location: 'ปทุมวัน กรุงเทพฯ',
    province: 'กรุงเทพฯ',
    signalStrength: 88
  },
  {
    id: 'thaipbs_radio',
    name: 'Thai PBS Radio Online',
    frequency: 'Web Radio',
    frequencyNum: 98.5,
    category: 'ข่าวสาร สังคม เสียงประชาชน',
    streamUrl: 'https://live-radio.thaipbs.or.th/radio/live.m3u8',
    bitrate: '128 kbps',
    location: 'ไทยพีบีเอส (Thai PBS)',
    province: 'ทั่วประเทศ',
    signalStrength: 94
  },
  {
    id: 'met107',
    name: 'MET 107 FM Bangkok Hits',
    frequency: '107.0 MHz',
    frequencyNum: 107.0,
    category: 'International Pop & Hits',
    streamUrl: 'https://stream.mcot.net/live/met107.m3u8',
    bitrate: '128 kbps',
    location: 'กรุงเทพฯ',
    province: 'กรุงเทพฯ',
    signalStrength: 91
  }
];

export interface RadioEngineState {
  currentStation: RadioStation;
  isPlaying: boolean;
  isBuffering: boolean;
  volume: number;
  audioMode: AudioOutputMode;
  isMuted: boolean;
  bookmarkedStationIds: string[];
}

class RadioEngine {
  private state: RadioEngineState = {
    currentStation: INITIAL_RADIO_STATIONS[0],
    isPlaying: false,
    isBuffering: false,
    volume: 0.8,
    audioMode: 'SPEAKER',
    isMuted: false,
    bookmarkedStationIds: ['cool_fahrenheit', 'lookthung_mahanakhon']
  };

  private listeners: Set<() => void> = new Set();
  private audioEl: HTMLAudioElement | null = null;
  private synthCtx: AudioContext | null = null;
  private synthOsc: OscillatorNode | null = null;
  private synthGain: GainNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.audioEl.volume = this.state.volume;

      this.audioEl.addEventListener('playing', () => {
        this.state.isPlaying = true;
        this.state.isBuffering = false;
        this.notify();
      });

      this.audioEl.addEventListener('waiting', () => {
        this.state.isBuffering = true;
        this.notify();
      });

      this.audioEl.addEventListener('pause', () => {
        this.state.isPlaying = false;
        this.state.isBuffering = false;
        this.notify();
      });

      this.audioEl.addEventListener('error', () => {
        this.state.isBuffering = false;
        this.startSynthRadio();
      });
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  public getState(): RadioEngineState {
    return { ...this.state };
  }

  public async play(station?: RadioStation) {
    if (station) {
      this.state.currentStation = station;
    }
    const current = this.state.currentStation;
    if (!current) return;

    this.state.isPlaying = true;
    this.notify();

    if (this.audioEl) {
      try {
        this.audioEl.src = current.streamUrl;
        await this.audioEl.play();
      } catch (err) {
        this.startSynthRadio();
      }
    } else {
      this.startSynthRadio();
    }
  }

  public playStation(station: RadioStation) {
    this.play(station);
  }

  public togglePlayPause() {
    this.togglePlay();
  }

  public pause() {
    this.state.isPlaying = false;
    this.state.isBuffering = false;
    if (this.audioEl) {
      try {
        this.audioEl.pause();
      } catch (e) {}
    }
    this.stopSynthRadio();
    this.notify();
  }

  public togglePlay() {
    if (this.state.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  public resume() {
    this.play();
  }

  public tuneToFrequency(freq: number, listOrStep?: RadioStation[] | number) {
    const list = Array.isArray(listOrStep) && listOrStep.length > 0 ? listOrStep : INITIAL_RADIO_STATIONS;
    const closest = list.reduce((prev, curr) => {
      return Math.abs(curr.frequencyNum - freq) < Math.abs(prev.frequencyNum - freq) ? curr : prev;
    }, list[0]);
    this.play(closest);
  }

  public setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    this.state.volume = clamped;
    if (this.audioEl) {
      this.audioEl.volume = clamped;
    }
    if (this.synthGain && this.synthCtx) {
      this.synthGain.gain.setValueAtTime(this.state.isMuted ? 0 : clamped * 0.15, this.synthCtx.currentTime);
    }
    this.notify();
  }

  public toggleMute() {
    this.state.isMuted = !this.state.isMuted;
    if (this.audioEl) {
      this.audioEl.muted = this.state.isMuted;
    }
    if (this.synthGain && this.synthCtx) {
      this.synthGain.gain.setValueAtTime(this.state.isMuted ? 0 : this.state.volume * 0.15, this.synthCtx.currentTime);
    }
    this.notify();
  }

  public setAudioMode(mode: AudioOutputMode) {
    this.state.audioMode = mode;
    this.notify();
  }

  public next() {
    const list = INITIAL_RADIO_STATIONS;
    const idx = list.findIndex(s => s.id === this.state.currentStation?.id);
    const nextIdx = (idx + 1) % list.length;
    this.play(list[nextIdx]);
  }

  public prev() {
    const list = INITIAL_RADIO_STATIONS;
    const idx = list.findIndex(s => s.id === this.state.currentStation?.id);
    const prevIdx = (idx - 1 + list.length) % list.length;
    this.play(list[prevIdx]);
  }

  public toggleBookmark(id: string) {
    if (this.state.bookmarkedStationIds.includes(id)) {
      this.state.bookmarkedStationIds = this.state.bookmarkedStationIds.filter(b => b !== id);
    } else {
      this.state.bookmarkedStationIds.push(id);
    }
    this.notify();
  }

  private startSynthRadio() {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.synthCtx) {
        this.synthCtx = new AudioCtx();
      }
      if (this.synthCtx.state === 'suspended') {
        this.synthCtx.resume();
      }

      this.stopSynthRadio();

      const osc = this.synthCtx.createOscillator();
      const gain = this.synthCtx.createGain();
      
      const freq = (this.state.currentStation?.frequencyNum || 93.0) * 4.5;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq % 400 + 150, this.synthCtx.currentTime);

      gain.gain.setValueAtTime(this.state.isMuted ? 0 : this.state.volume * 0.08, this.synthCtx.currentTime);
      osc.connect(gain);
      gain.connect(this.synthCtx.destination);

      osc.start();
      this.synthOsc = osc;
      this.synthGain = gain;
    } catch (e) {}
  }

  private stopSynthRadio() {
    if (this.synthOsc) {
      try {
        this.synthOsc.stop();
        this.synthOsc.disconnect();
      } catch (e) {}
      this.synthOsc = null;
    }
  }
}

export const radioEngine = new RadioEngine();
