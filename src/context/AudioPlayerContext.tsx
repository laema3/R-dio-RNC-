import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useCMS } from './CMSContext';
import { RadioChannel } from '../types';

type PlaybackMode = 'idle' | 'live-stream' | 'studio-preview';

interface AudioPlayerContextValue {
  isPlaying: boolean;
  isLoading: boolean;
  isMuted: boolean;
  volume: number;
  elapsedSeconds: number;
  mode: PlaybackMode;
  statusMessage: string;
  activeChannel: RadioChannel;
  togglePlay: () => void;
  playChannel: (channelId: string, overrideUrl?: string) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

// Gentle acoustic country/viola chord arpeggiator fallback so 24/7 radio playback
// can be tested immediately even before the owner pastes their Icecast/Shoutcast stream link.
class StudioAcousticBed {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;

  // Warm D Major -> G Major -> Bm7 -> A7 acoustic progression (Hz)
  private progressions = [
    [146.83, 220.0, 293.66, 369.99, 440.0, 369.99, 293.66, 220.0], // D
    [196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 246.94], // G
    [123.47, 185.0, 246.94, 293.66, 369.99, 293.66, 246.94, 185.0], // Bm
    [110.0, 164.81, 220.0, 277.18, 329.63, 277.18, 220.0, 164.81], // A
  ];

  start(volume: number) {
    this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = Math.max(0, Math.min(1, volume)) * 0.22;
    this.masterGain.connect(this.ctx.destination);
    this.step = 0;

    const playNote = () => {
      if (!this.ctx || !this.masterGain) return;
      const chordIdx = Math.floor(this.step / 8) % this.progressions.length;
      const noteIdx = this.step % 8;
      const freq = this.progressions[chordIdx][noteIdx];

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(480, now + 0.75);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.45, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      const harmonicGain = this.ctx.createGain();
      harmonicGain.gain.value = 0.16;

      osc.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.9);
      harmonic.stop(now + 0.9);

      this.step += 1;
    };

    playNote();
    this.timer = window.setInterval(playNote, 360);
  }

  setVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.22, this.ctx.currentTime, 0.05);
    }
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const { state, setActiveChannelId } = useCMS();
  const activeChannel =
    state.channels.find((c) => c.id === state.activeChannelId) ?? state.channels[0];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bedRef = useRef<StudioAcousticBed | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.8);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [mode, setMode] = useState<PlaybackMode>('idle');
  const [statusMessage, setStatusMessage] = useState('Pronto para ouvir');

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;
    bedRef.current = new StudioAcousticBed();

    return () => {
      audio.pause();
      audio.src = '';
      bedRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const effectiveVolume = isMuted ? 0 : volume;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = effectiveVolume;
    }
    bedRef.current?.setVolume(effectiveVolume);
  }, [effectiveVolume]);

  const stopAll = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    bedRef.current?.stop();
    setIsPlaying(false);
    setIsLoading(false);
    setMode('idle');
    setStatusMessage('Transmissão pausada');
  }, []);

  useEffect(() => {
    if (!state.modules.player && isPlaying) {
      stopAll();
    }
  }, [state.modules.player, isPlaying, stopAll]);

  const startChannelPlayback = useCallback(
    async (channel: RadioChannel, overrideUrl?: string) => {
      setIsLoading(true);
      setElapsedSeconds(0);
      bedRef.current?.stop();

      const trimmedUrl = (overrideUrl !== undefined ? overrideUrl : channel.streamUrl).trim();
      if (trimmedUrl && audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.src = trimmedUrl;
          audioRef.current.load();
          audioRef.current.volume = isMuted ? 0 : volume;
          await audioRef.current.play();
          setIsPlaying(true);
          setIsLoading(false);
          setMode('live-stream');
          setStatusMessage('Ao vivo · Streaming conectado');
          return;
        } catch {
          audioRef.current.pause();
          bedRef.current?.start(isMuted ? 0 : volume);
          setIsPlaying(true);
          setIsLoading(false);
          setMode('studio-preview');
          setStatusMessage('Não foi possível abrir o link (verifique se a URL usa HTTPS e áudio direto)');
          return;
        }
      }

      bedRef.current?.start(isMuted ? 0 : volume);
      setIsPlaying(true);
      setIsLoading(false);
      setMode('studio-preview');
      setStatusMessage('Som demonstrativo · Cole a URL da rádio no Painel');
    },
    [isMuted, volume]
  );

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stopAll();
    } else {
      void startChannelPlayback(activeChannel);
    }
  }, [isPlaying, stopAll, startChannelPlayback, activeChannel]);

  const playChannel = useCallback(
    (channelId: string, overrideUrl?: string) => {
      const target = state.channels.find((c) => c.id === channelId);
      if (!target) return;
      setActiveChannelId(channelId);
      void startChannelPlayback(target, overrideUrl);
    },
    [state.channels, setActiveChannelId, startChannelPlayback]
  );

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  return (
    <AudioPlayerContext.Provider
      value={{
        isPlaying,
        isLoading,
        isMuted,
        volume,
        elapsedSeconds,
        mode,
        statusMessage,
        activeChannel,
        togglePlay,
        playChannel,
        setVolume,
        toggleMute,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error('useAudioPlayer deve ser utilizado dentro de AudioPlayerProvider');
  return ctx;
}
