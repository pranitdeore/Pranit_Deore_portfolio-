import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { Ellipsis, Moon, Sun, X } from 'lucide-react';
import {
  computeWordmarkSpin,
  getLoopSeekTime,
  MUSIC_LOOP_END_SEC,
  MUSIC_LOOP_START_SEC,
  SpinState,
} from '../utils/portfolioLogic';
import {
  SocialLogo,
  WaveButton,
  WaveIcon,
  smoothScrollToHash,
} from './WaveElements';

export function Music4Icon({
  size = 24,
  ...props
}: React.SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      {...props}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      >
        <path d="M9 18V5l12-2v13M9 9l12-2" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </g>
    </svg>
  );
}

const MUSIC_SRC = '/audio/theme-music.mp3';
const MUSIC_MAX_VOLUME = 0.5;
let sharedAudio: HTMLAudioElement | null = null;
let musicPlaying = false;
let pendingInitialSeek = false;
const musicListeners = new Set<() => void>();

function notifyMusicListeners() {
  musicListeners.forEach((listener) => listener());
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudio) return sharedAudio;

  const audio = document.createElement('audio');
  audio.src = MUSIC_SRC;
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');
  audio.style.display = 'none';
  audio.volume = MUSIC_MAX_VOLUME;
  document.body.appendChild(audio);

  audio.addEventListener('volumechange', () => {
    if (audio.volume > MUSIC_MAX_VOLUME) {
      audio.volume = MUSIC_MAX_VOLUME;
    }
  });

  const applyInitialSeek = () => {
    if (!pendingInitialSeek || audio.readyState < 1) return;
    try {
      audio.currentTime = MUSIC_LOOP_START_SEC;
      if (Math.abs(audio.currentTime - MUSIC_LOOP_START_SEC) < 1.5) {
        pendingInitialSeek = false;
        audio.muted = false;
      }
    } catch {
      // wait for canplay/seeked
    }
  };

  audio.addEventListener('loadedmetadata', applyInitialSeek);
  audio.addEventListener('loadeddata', applyInitialSeek);
  audio.addEventListener('canplay', applyInitialSeek);
  audio.addEventListener('seeked', () => {
    if (pendingInitialSeek && audio.currentTime >= MUSIC_LOOP_START_SEC - 0.5) {
      pendingInitialSeek = false;
    }
    audio.muted = false;
  });

  audio.addEventListener('timeupdate', () => {
    if (pendingInitialSeek) {
      applyInitialSeek();
      return;
    }
    if (!audio.paused && getLoopSeekTime(audio.currentTime) !== null) {
      audio.currentTime = MUSIC_LOOP_START_SEC;
    }
  });

  audio.addEventListener('ended', () => {
    if (musicPlaying) {
      audio.currentTime = MUSIC_LOOP_START_SEC;
      audio.play().catch(() => {
        musicPlaying = false;
        notifyMusicListeners();
      });
    }
  });

  audio.addEventListener('play', () => {
    musicPlaying = true;
    notifyMusicListeners();
  });

  audio.addEventListener('pause', () => {
    musicPlaying = false;
    audio.muted = false;
    notifyMusicListeners();
  });

  audio.addEventListener('error', () => {
    musicPlaying = false;
    pendingInitialSeek = false;
    audio.muted = false;
    notifyMusicListeners();
  });

  audio.load();
  sharedAudio = audio;
  return audio;
}

function subscribeMusic(callback: () => void) {
  musicListeners.add(callback);
  return () => {
    musicListeners.delete(callback);
  };
}

function toggleMusicPlayback() {
  const audio = getSharedAudio();
  if (!audio) return;

  if (!audio.paused) {
    pendingInitialSeek = false;
    audio.muted = false;
    audio.pause();
    if (audio.readyState >= 1) {
      try {
        audio.currentTime = MUSIC_LOOP_START_SEC;
      } catch {
        // ignore if not seekable
      }
    }
    return;
  }

  audio.volume = MUSIC_MAX_VOLUME;
  pendingInitialSeek = true;

  if (audio.readyState >= 1) {
    try {
      audio.currentTime = MUSIC_LOOP_START_SEC;
      if (Math.abs(audio.currentTime - MUSIC_LOOP_START_SEC) < 1.5) {
        pendingInitialSeek = false;
        audio.muted = false;
      } else {
        audio.muted = true;
      }
    } catch {
      audio.muted = true;
    }
  } else {
    audio.muted = true;
  }

  audio.play().catch(() => {
    musicPlaying = false;
    pendingInitialSeek = false;
    audio.muted = false;
    notifyMusicListeners();
  });
}

function subscribeTheme(callback: () => void) {
  window.addEventListener('portfolio-theme', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('portfolio-theme', callback);
    window.removeEventListener('storage', callback);
  };
}

function NavMenuText({ children }: { children: string }) {
  return (
    <span className="nav-menu-text">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {Array.from(children).map((char, idx) => (
          <span className="nav-menu-piece" key={idx}>
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </span>
    </span>
  );
}

export interface NavPillProps {
  activeTab: string;
  homePrefix?: string;
  onNavigateRoute?: (path: string) => void;
}

export function NavPill({ activeTab, homePrefix = '', onNavigateRoute }: NavPillProps) {
  const isDark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme !== 'light',
    () => true
  );
  const isMusicPlaying = useSyncExternalStore(
    subscribeMusic,
    () => musicPlaying,
    () => false
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const stateRef = useRef<'closed' | 'open' | 'closing'>('closed');
  const wordmarkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    getSharedAudio();
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  function closeMenu(afterClose?: () => void) {
    const dialog = dialogRef.current;
    if (!dialog?.open || stateRef.current === 'closing') return;
    timelineRef.current?.kill();
    stateRef.current = 'closing';
    dialog.dataset.motion = 'closing';

    const finish = () => {
      dialog.close();
      afterClose?.();
    };

    const pieces = Array.from(dialog.querySelectorAll<HTMLElement>('.nav-menu-piece'));
    const rect = dialog.getBoundingClientRect();
    const fallDistances = pieces.map(
      (el) => rect.bottom - el.getBoundingClientRect().top + 80
    );
    const triggerRect = triggerRef.current?.getBoundingClientRect();

    timelineRef.current = gsap
      .timeline({ onComplete: finish })
      .set(pieces, { willChange: 'transform,opacity' }, 0.22)
      .to(
        pieces,
        {
          y: (idx) => `+=${fallDistances[idx]}`,
          x: (idx) => `+=${((29 * idx) % 83) - 41}`,
          rotation: (idx) => ((37 * idx) % 97) - 48,
          duration: 0.7,
          stagger: { amount: 0.18, from: 'random' },
          ease: 'power2.in',
        },
        0.22
      )
      .to(
        pieces,
        {
          autoAlpha: 0,
          duration: 0.16,
          stagger: { amount: 0.18 },
          ease: 'power1.in',
        },
        0.76
      )
      .to(
        dialog,
        {
          scaleX: triggerRect ? triggerRect.width / rect.width : 0.06,
          scaleY: triggerRect ? triggerRect.height / rect.height : 0.04,
          x: triggerRect ? triggerRect.right - rect.right : 0,
          y: triggerRect ? triggerRect.top - rect.top : -16,
          transformOrigin: 'top right',
          autoAlpha: 0,
          '--nav-backdrop-opacity': 0,
          duration: 0.46,
          ease: 'power3.inOut',
        },
        '+=.12'
      );
  }

  useEffect(() => {
    let intervalId: number | undefined;
    const wordmark = wordmarkRef.current;
    const anchor = wordmark?.closest('a');
    if (!wordmark || !anchor) return;

    let spinState: SpinState | null = null;
    let rafId = 0;
    let hovering = false;

    const resetSpin = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      spinState = null;
      wordmark.style.removeProperty('transform');
      wordmark.style.removeProperty('will-change');
      wordmark.dataset.spinning = 'false';
    };

    const step = (now: number) => {
      const res = computeWordmarkSpin(spinState, now);
      if (res.finished) {
        resetSpin();
      } else {
        wordmark.style.transform = `rotate(${res.angle}deg)`;
        rafId = requestAnimationFrame(step);
      }
    };

    const startSpin = (nextState: SpinState) => {
      cancelAnimationFrame(rafId);
      spinState = nextState;
      wordmark.style.willChange = 'transform';
      wordmark.dataset.spinning = 'true';
      rafId = requestAnimationFrame(step);
    };

    const triggerSpin = () => {
      if (document.hidden) return;
      const now = performance.now();
      const { angle } = computeWordmarkSpin(spinState, now);
      let remaining = 360 - (((angle % 360) + 360) % 360);
      if (remaining < 180) remaining += 360;
      startSpin({
        from: angle,
        target: angle + remaining,
        started: now,
        speed: 1.05,
        fastFor: 120,
        coastFor: (2 * (remaining - 126)) / 1.05,
      });
    };

    const settleSpin = () => {
      if (!spinState) return;
      const now = performance.now();
      const current = computeWordmarkSpin(spinState, now);
      if (current.finished || current.speed <= 0) {
        resetSpin();
      } else {
        startSpin({
          from: current.angle,
          target: spinState.target,
          started: now,
          speed: current.speed,
          fastFor: 0,
          coastFor: (2 * (spinState.target - current.angle)) / current.speed,
        });
      }
    };

    const scheduleIdleSpin = () => {
      window.clearInterval(intervalId);
      if (document.hidden) {
        hovering = false;
        resetSpin();
        return;
      }
      if (!hovering && document.activeElement !== anchor) {
        intervalId = window.setInterval(() => {
          if (!spinState && !hovering) triggerSpin();
        }, 3000);
      }
    };

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' && !hovering) {
        hovering = true;
        window.clearInterval(intervalId);
        triggerSpin();
      }
    };

    const onPointerLeave = () => {
      hovering = false;
      settleSpin();
      scheduleIdleSpin();
    };

    const onFocus = () => {
      window.clearInterval(intervalId);
      if (!hovering && anchor.matches(':focus-visible')) {
        triggerSpin();
      }
    };

    const onBlur = () => {
      if (!hovering) settleSpin();
      scheduleIdleSpin();
    };

    anchor.addEventListener('pointerenter', onPointerEnter);
    anchor.addEventListener('pointerleave', onPointerLeave);
    anchor.addEventListener('focus', onFocus);
    anchor.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', scheduleIdleSpin);
    scheduleIdleSpin();

    return () => {
      window.clearInterval(intervalId);
      resetSpin();
      anchor.removeEventListener('pointerenter', onPointerEnter);
      anchor.removeEventListener('pointerleave', onPointerLeave);
      anchor.removeEventListener('focus', onFocus);
      anchor.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', scheduleIdleSpin);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a
            className="wordmark"
            href={`${homePrefix}#about`}
            aria-label="Pranit Deore, home"
            onClick={(e) => {
              if (homePrefix && onNavigateRoute) {
                e.preventDefault();
                onNavigateRoute('/');
              }
            }}
          >
            <span className="wordmark-text" ref={wordmarkRef}>
              Pranit
            </span>
          </a>
          <div className="header-actions">
            <WaveButton
              iconOnly
              type="button"
              className="icon-button theme-toggle music-toggle"
              onClick={toggleMusicPlayback}
              aria-label={isMusicPlaying ? 'Pause background music' : 'Play background music'}
              aria-pressed={isMusicPlaying}
            >
              <Music4Icon size={18} aria-hidden="true" />
            </WaveButton>
            <WaveButton
              iconOnly
              className="icon-button theme-toggle"
              onClick={() => {
                const nextTheme = isDark ? 'light' : 'dark';
                document.documentElement.dataset.theme = nextTheme;
                try {
                  localStorage.setItem('portfolio-theme', nextTheme);
                } catch {
                  // ignore storage errors
                }
                window.dispatchEvent(new Event('portfolio-theme'));
              }}
              aria-label="Toggle dark mode"
              aria-pressed={isDark}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </WaveButton>
            <button
              ref={triggerRef}
              type="button"
              className="icon-button nav-menu-trigger wave-target"
              aria-label="Navigation menu"
              aria-expanded={isOpen}
              aria-controls="navigation-panel"
              aria-haspopup="dialog"
              onClick={() => {
                const dialog = dialogRef.current;
                if (!dialog || stateRef.current !== 'closed') return;
                timelineRef.current?.kill();
                const pieces = Array.from(
                  dialog.querySelectorAll<HTMLElement>('.nav-menu-piece')
                );
                gsap.set([dialog, ...pieces], {
                  clearProps: 'transform,opacity,visibility,willChange',
                });
                gsap.set(dialog, { '--nav-backdrop-opacity': 1 });
                stateRef.current = 'open';
                dialog.dataset.motion = 'open';
                dialog.showModal();
                setIsOpen(true);
                dialog.querySelector('.nav-panel')?.scrollTo(0, 0);
              }}
            >
              <WaveIcon size={24}>
                <Ellipsis size={24} />
              </WaveIcon>
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        id="navigation-panel"
        className="nav-dialog"
        aria-label="Navigation menu"
        onCancel={(e) => {
          e.preventDefault();
          closeMenu();
        }}
        onClose={() => {
          timelineRef.current?.kill();
          stateRef.current = 'closed';
          if (dialogRef.current) {
            delete dialogRef.current.dataset.motion;
          }
          setIsOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return;
          const focusables = e.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          );
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.target === e.currentTarget &&
            (e.clientX < rect.left ||
              e.clientX > rect.right ||
              e.clientY < rect.top ||
              e.clientY > rect.bottom)
          ) {
            closeMenu();
            return;
          }
          const targetEl = e.target as HTMLElement;
          const link = targetEl.closest<HTMLAnchorElement>('a[href]');
          if (
            link &&
            link.target !== '_blank' &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey
          ) {
            e.preventDefault();
            const rawHref = link.getAttribute('href') || '';
            closeMenu(() => {
              if (rawHref.startsWith('/') && !rawHref.startsWith('/#') && onNavigateRoute) {
                onNavigateRoute(rawHref);
              } else if (!smoothScrollToHash(link.href)) {
                if (onNavigateRoute) onNavigateRoute('/');
              }
            });
          }
        }}
      >
        <div className="nav-panel">
          <div className="nav-panel-top">
            <button
              type="button"
              className="nav-panel-close"
              onClick={() => closeMenu()}
              aria-label="Close navigation menu"
            >
              <NavMenuText>close</NavMenuText>
              <span className="nav-close-circle nav-menu-piece">
                <X size={23} aria-hidden="true" />
              </span>
            </button>
          </div>

          <nav className="nav-panel-links" aria-label="Site navigation">
            <div className="nav-menu-primary">
              {[
                { id: 'projects', label: 'Projects' },
                { id: 'about', label: 'About' },
                { id: 'contact', label: 'Contact' },
              ].map((item) => (
                <a
                  key={item.id}
                  href={`${homePrefix}#${item.id}`}
                  aria-current={activeTab === item.id ? 'location' : undefined}
                >
                  <NavMenuText>{item.label}</NavMenuText>
                </a>
              ))}
            </div>
            <div className="nav-menu-secondary">
              {[
                { id: 'skills', label: 'Skills' },
                { id: 'experience', label: 'Experience' },
                { id: 'freelance', label: 'Freelance' },
                { id: 'world', label: 'World of Pranit' },
              ].map((item) => (
                <a
                  key={item.id}
                  href={
                    item.id === 'freelance' || item.id === 'world'
                      ? `/${item.id}`
                      : `${homePrefix}#${item.id}`
                  }
                  aria-current={activeTab === item.id ? 'page' : undefined}
                >
                  <NavMenuText>{item.label}</NavMenuText>
                </a>
              ))}
            </div>
          </nav>

          <div className="nav-panel-footer">
            <a className="nav-panel-email" href="mailto:pranitdeore09@gmail.com">
              <NavMenuText>pranitdeore09@gmail.com</NavMenuText>
            </a>
            <div className="nav-panel-socials">
              {[
                ['GitHub', 'https://github.com/pranitdeore'],
                ['LinkedIn', 'https://www.linkedin.com/in/pranit-deore-a5687a322/'],
              ].map(([platform, url]) => (
                <a
                  key={platform}
                  className="nav-menu-piece"
                  href={url}
                  aria-label={platform}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SocialLogo platform={platform} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
