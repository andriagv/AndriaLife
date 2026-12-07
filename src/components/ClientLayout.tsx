'use client'

import React, { useState } from 'react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { AppStateProvider } from '@/contexts/AppStateContext'
import { CategoryProvider, useCategory } from '@/contexts/CategoryContext'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import ErrorBoundary from '@/components/ErrorBoundary'
import ClickSpark from '@/components/ClickSpark'
import WelcomeAlert from '@/components/WelcomeAlert'
import ReflectBackground2 from '@/components/common/ReflectBackground2'
import Navbar from '@/components/Navbar'
import SplashCursor from '@/components/SplashCursor'
import { useIsMobile } from '@/hooks/use-mobile'

const queryClient = new QueryClient()

// MusicPlayer component to handle music logic inside CategoryProvider
const MusicPlayer: React.FC<{ children: (props: { musicPlaying: boolean; onMusicToggle: () => void; audioRef: React.RefObject<HTMLAudioElement>; audioLoaded: boolean; isLoadingMusic: boolean; volume: number; setVolume: (v: number) => void }) => React.ReactNode }> = ({ children }) => {
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [isLoadingMusic, setIsLoadingMusic] = useState(false);
  const [currentMusicSrc, setCurrentMusicSrc] = useState<string>('');
  const [volume, setVolume] = useState(60);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const gainRef = React.useRef<GainNode | null>(null);
  const { category } = useCategory();
  const musicMap: Record<string, string> = {
    sports: "/music/sportmusic.mp3",
    camps: "/music/campmusic.mp3",
    mathematics: "/music/mathsong.mp3",
    robotics: "/music/robotsong.mp3",
  };
  const musicSrc = musicMap[category] || "/music/mainmusic.mp3";

  // iOS Safari ignores `audio.volume` (it is always 1), so the volume goes through a GainNode where Web Audio exists.
  // Must be called from the tap handler so the AudioContext may start.
  const ensureGraph = () => {
    const audio = audioRef.current;
    if (!audio || audioCtxRef.current) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    try {
      const ctx = new Ctx();
      const gain = ctx.createGain();
      ctx.createMediaElementSource(audio).connect(gain);
      gain.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainRef.current = gain;
    } catch (error) {
      console.error('Web Audio unavailable, using element volume:', error);
    }
  };

  React.useEffect(() => {
    const audio = audioRef.current;
    if (gainRef.current) {
      gainRef.current.gain.value = volume / 100;
      if (audio) audio.volume = 1;
    } else if (audio) {
      audio.volume = volume / 100;
    }
  }, [volume, audioLoaded]);

  // Load audio only when user first enables music
  const loadAudio = async (src: string) => {
    setIsLoadingMusic(true);
    try {
      if (audioRef.current) {
        audioRef.current.src = src;
        audioRef.current.load();
        setCurrentMusicSrc(src);
        setAudioLoaded(true);
      }
    } catch (error) {
      console.error('Failed to load audio:', error);
    } finally {
      setIsLoadingMusic(false);
    }
  };

  // Handle category changes - update music source if already loaded
  React.useEffect(() => {
    if (audioLoaded && audioRef.current && musicSrc !== currentMusicSrc) {
      const wasPlaying = musicPlaying;
      if (wasPlaying) {
        audioRef.current.pause();
      }
      
      // Load new music source
      loadAudio(musicSrc).then(() => {
        if (wasPlaying && audioRef.current) {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {
              setMusicPlaying(false);
            });
          }
        }
      });
    }
  }, [musicSrc, audioLoaded]);

  // On phones the background music would play into the microphone while the visitor talks to the voice
  // assistant. A tap inside its iframe moves focus there, which is all the host page can observe.
  React.useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const onBlur = () => {
      setTimeout(() => {
        const active = document.activeElement;
        if (active instanceof HTMLIFrameElement && active.src.startsWith("https://georgian-voice-avatar.lovable.app")) {
          audioRef.current?.pause();
          setMusicPlaying(false);
        }
      }, 0);
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, []);

  // Everything up to play() has to run synchronously inside the tap: phones only allow audio to start from a
  // user gesture and an `await` before play() used to make it fail silently (music never started).
  const handleMusicToggle = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }

    ensureGraph();
    audioCtxRef.current?.resume().catch(() => {});
    if (!audioLoaded) {
      audio.src = musicSrc;
      audio.load();
      setCurrentMusicSrc(musicSrc);
      setAudioLoaded(true);
    }
    audio.play().then(
      () => setMusicPlaying(true),
      (error) => {
        console.error('Music could not start:', error);
        setMusicPlaying(false);
      }
    );
  };

  return <>
    <audio ref={audioRef} loop style={{ display: 'none' }} preload="none" />
    {children({ musicPlaying, onMusicToggle: handleMusicToggle, audioRef, audioLoaded, isLoadingMusic, volume, setVolume })}
  </>;
};

type BackgroundMode = 'none' | 'warm' | 'reflect';

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <ClickSpark sparkColor="#fff" sparkSize={10} sparkRadius={15} sparkCount={8} duration={400}>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AppStateProvider>
            <CategoryProvider>
              <ThemeProvider>
                <LanguageProvider>
                  <WelcomeAlert />
                  <TooltipProvider>
                    <MusicPlayer>
                      {({ musicPlaying, onMusicToggle, audioLoaded, isLoadingMusic, volume, setVolume }) => {
                        const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>('reflect');
                        const [showParticles, setShowParticles] = useState(false);
                        const [showSplashCursor, setShowSplashCursor] = useState(false);
                        const [showTargetCursor, setShowTargetCursor] = useState(false);
                        const isMobile = useIsMobile();

                        return <>
                          {showSplashCursor && !isMobile && <SplashCursor />}
                          <Toaster />
                          <Sonner />
                          {backgroundMode === 'reflect' && <ReflectBackground2 />}
                          {backgroundMode === 'warm' && (
                            <div
                              aria-hidden
                              className="fixed inset-0 -z-10"
                              style={{ backgroundColor: '#EBCFB8' }}
                            />
                          )}
                          <Navbar
                            showParticles={showParticles}
                            setShowParticles={setShowParticles}
                            showSplashCursor={showSplashCursor}
                            setShowSplashCursor={setShowSplashCursor}
                            showTargetCursor={showTargetCursor}
                            setShowTargetCursor={setShowTargetCursor}
                            musicPlaying={musicPlaying}
                            onMusicToggle={onMusicToggle}
                            volume={volume}
                            onVolumeChange={setVolume}
                            backgroundMode={backgroundMode}
                            setBackgroundMode={setBackgroundMode}
                            audioLoaded={audioLoaded}
                            isLoadingMusic={isLoadingMusic}
                          />
                          {children}
                        </>;
                      }}
                    </MusicPlayer>
                  </TooltipProvider>
                </LanguageProvider>
              </ThemeProvider>
            </CategoryProvider>
          </AppStateProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </ClickSpark>
  );
}
