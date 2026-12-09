/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FooterSection } from './components/FooterSection';
import { HeroAboutSection, SiteCodeBackground } from './components/HeroAboutSection';
import { NavPill } from './components/NavPill';
import { ProjectsSection } from './components/ProjectsSection';
import { TechStackSection } from './components/TechStackSection';
import { WaveText, smoothScrollToHash } from './components/WaveElements';

declare global {
  interface Window {
    ScrollCraft?: {
      mount: (root: HTMLElement) => {
        layout: () => void;
        destroy: () => void;
      };
    };
  }
}

const SECTION_IDS = ['about', 'skills', 'projects', 'experience', 'contact'];

function SectionFadeObserver() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.portfolio');
    if (!root) return;
    const targets = Array.from(
      root.querySelectorAll<HTMLElement>(
        '.bio-introduction, .bio-description, #skills, #projects, #experience, #contact, .footer-top'
      )
    );
    const revealed = new WeakSet<HTMLElement>();
    const activeAnims = new Map<HTMLElement, Animation>();
    let io: IntersectionObserver | null = null;
    let disposed = false;

    const setup = () => {
      io?.disconnect();
      activeAnims.forEach((anim) => anim.cancel());
      activeAnims.clear();
      targets.forEach((el) => el.style.removeProperty('opacity'));
      root.dataset.textMotion = 'section-fade';

      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const el = entry.target as HTMLElement;
            if (!entry.isIntersecting || revealed.has(el)) return;
            revealed.add(el);
            io?.unobserve(el);
            if (el.contains(document.activeElement)) {
              el.style.removeProperty('opacity');
              el.dataset.textReveal = 'done';
              return;
            }
            el.dataset.textReveal = 'playing';
            const anim = el.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 1400,
              easing: 'cubic-bezier(.33,0,.2,1)',
              fill: 'both',
            });
            activeAnims.set(el, anim);
            anim.onfinish = () => {
              activeAnims.delete(el);
              el.style.removeProperty('opacity');
              if (!disposed) el.dataset.textReveal = 'done';
              anim.cancel();
            };
          });
        },
        { threshold: 0, rootMargin: '0px 0px 48px 0px' }
      );

      targets.forEach((el) => {
        if (!revealed.has(el)) {
          if (el.getBoundingClientRect().top < window.innerHeight) {
            revealed.add(el);
            el.dataset.textReveal = 'done';
            return;
          }
          el.style.opacity = '0';
          io?.observe(el);
        }
      });
    };

    const onFocusIn = (e: FocusEvent) => {
      activeAnims.forEach((anim, el) => {
        if (e.target instanceof Node && el.contains(e.target)) {
          anim.finish();
        }
      });
      targets.forEach((el) => {
        if (e.target instanceof Node && el.contains(e.target)) {
          el.style.removeProperty('opacity');
          revealed.add(el);
          io?.unobserve(el);
        }
      });
    };

    setup();
    root.addEventListener('focusin', onFocusIn);

    return () => {
      disposed = true;
      io?.disconnect();
      activeAnims.forEach((anim) => anim.cancel());
      root.removeEventListener('focusin', onFocusIn);
      targets.forEach((el) => {
        el.style.removeProperty('opacity');
        delete el.dataset.textReveal;
      });
      delete root.dataset.textMotion;
    };
  }, []);

  return null;
}

function SmoothSlowScroll() {
  useEffect(() => {
    const WHEEL_SPEED = 0.52;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let lastTime = 0;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const hasScrollableParent = (node: EventTarget | null) => {
      let el = node instanceof HTMLElement ? node : null;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.tagName === 'DIALOG' && (el as HTMLDialogElement).open) {
          return true;
        }
        const style = getComputedStyle(el);
        const overflowY = style.overflowY;
        if (
          (overflowY === 'auto' || overflowY === 'scroll') &&
          el.scrollHeight > el.clientHeight
        ) {
          return true;
        }
        el = el.parentElement;
      }
      return false;
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      currentY += (targetY - currentY) * (1 - Math.exp(-dt / 0.16));
      if (Math.abs(targetY - currentY) < 0.5) {
        currentY = targetY;
        window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
        rafId = 0;
        lastTime = 0;
        return;
      }

      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior });
      rafId = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.body.style.overflow === 'hidden') return;
      if (hasScrollableParent(e.target)) return;

      e.preventDefault();

      let deltaY = e.deltaY;
      if (e.deltaMode === 1) deltaY *= 16;
      else if (e.deltaMode === 2) deltaY *= window.innerHeight;

      if (!rafId) {
        currentY = window.scrollY;
        targetY = currentY;
      }

      targetY = Math.max(0, Math.min(getMaxScroll(), targetY + deltaY * WHEEL_SPEED));

      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const cancelSmoothLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      }
      currentY = window.scrollY;
      targetY = currentY;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        cancelSmoothLoop();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.clientX >= document.documentElement.clientWidth) {
        cancelSmoothLoop();
      }
    };

    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('a[href*="#"]')) {
        cancelSmoothLoop();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick, { capture: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, []);

  return null;
}

function SubpageView({
  route,
  onNavigateRoute,
}: {
  route: string;
  onNavigateRoute: (path: string) => void;
}) {
  const isFreelance = route === '/freelance';
  const isWorld = route === '/world';

  return (
    <div className="portfolio">
      <SiteCodeBackground />
      <NavPill
        activeTab={isFreelance ? 'freelance' : isWorld ? 'world' : 'about'}
        homePrefix="/"
        onNavigateRoute={onNavigateRoute}
      />
      <main id="main" className="wrap section-pad" style={{ paddingTop: '140px' }}>
        <button
          type="button"
          className="text-link wave-target"
          onClick={() => onNavigateRoute('/')}
          style={{ marginBottom: '32px', background: 'none', border: 0, cursor: 'pointer' }}
        >
          <ArrowLeft size={16} aria-hidden="true" /> <WaveText>Back to portfolio</WaveText>
        </button>

        {isFreelance && (
          <section className="study-content" style={{ maxWidth: '720px' }}>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.05, letterSpacing: '-0.04em' }}>
              Work with Pranit.
            </h1>
            <p className="case-study-summary">
              I build machine learning models, data analytics pipelines, intelligent
              AI applications, and modern web interfaces using Python, SQL, and React.
            </p>
            <div className="stack-list" style={{ marginBottom: '32px' }}>
              {['Machine learning', 'Data analytics', 'AI applications', 'IoT-based systems'].map(
                (service) => (
                  <span key={service}>{service}</span>
                )
              )}
            </div>
            <a
              className="bio-projects wave-target"
              href="/#contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('/#contact');
              }}
            >
              <WaveText>Start a conversation</WaveText>
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </section>
        )}

        {isWorld && (
          <section className="study-content" style={{ maxWidth: '720px' }}>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.05, letterSpacing: '-0.04em' }}>
              World of Pranit.
            </h1>
            <p className="case-study-summary">
              Engineering journey in Nashik, Maharashtra — building AI, data science,
              and IoT solutions across SNJB Late Sau. College of Engineering, R3 Systems,
              Smart India Hackathon, and Kumbh Mela Nashik Student Innovation.
            </p>
            <div className="stack-list" style={{ marginBottom: '32px' }}>
              {['Nashik', 'AI & Data Science', 'SIH 3×', 'Kumbh Mela Innovation'].map((city) => (
                <span key={city}>{city}</span>
              ))}
            </div>
            <button
              type="button"
              className="bio-projects wave-target"
              onClick={() => onNavigateRoute('/')}
            >
              <WaveText>Return to main portfolio</WaveText>
              <ArrowUpRight size={20} aria-hidden="true" />
            </button>
          </section>
        )}

        {!isFreelance && !isWorld && (
          <section className="F9D64a_privacy" style={{ paddingTop: '24px' }}>
            <h1>Privacy</h1>
            <p>
              This portfolio respects your privacy. Optional analytics are only enabled
              if you explicitly opt in, and you can reset your preference at any time.
            </p>
          </section>
        )}
      </main>
      <FooterSection homePrefix="/" onNavigateRoute={onNavigateRoute} />
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('about');
  const [route, setRoute] = useState(() => window.location.pathname || '/');
  const portfolioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('portfolio-theme');
      const initialTheme =
        savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark';
      document.documentElement.dataset.theme = initialTheme;
      window.dispatchEvent(new Event('portfolio-theme'));
    } catch {
      document.documentElement.dataset.theme = 'dark';
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = (path: string) => {
    const [pathname, hash] = path.split('#');
    const cleanPath = pathname || '/';
    window.history.pushState({}, '', path);
    setRoute(cleanPath);
    if (hash) {
      requestAnimationFrame(() => {
        smoothScrollToHash(`#${hash}`);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  useEffect(() => {
    if (route !== '/') return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id);
          }
        });
      },
      { rootMargin: '-15% 0px -65% 0px', threshold: 0 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, [route]);

  useEffect(() => {
    if (route !== '/') return;
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target === '_blank') return;
      const rawHref = anchor.getAttribute('href') || '';
      if (rawHref.startsWith('#') && rawHref.length > 1) {
        if (smoothScrollToHash(anchor.href)) {
          e.preventDefault();
          history.replaceState(null, '', rawHref);
        }
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [route]);

  useEffect(() => {
    if (route !== '/' || !portfolioRef.current) return;
    let sc: { layout: () => void; destroy: () => void } | null = null;
    let ro: ResizeObserver | null = null;

    const mountScrollCraft = () => {
      if (sc || !portfolioRef.current || !window.ScrollCraft) return;
      sc = window.ScrollCraft.mount(portfolioRef.current);
      ro = new ResizeObserver(() => sc?.layout());
      portfolioRef.current
        .querySelectorAll('.measure-content')
        .forEach((el) => ro?.observe(el));
    };

    mountScrollCraft();
    window.addEventListener('load', mountScrollCraft);

    return () => {
      window.removeEventListener('load', mountScrollCraft);
      ro?.disconnect();
      sc?.destroy();
    };
  }, [route]);

  if (route === '/freelance' || route === '/world' || route === '/privacy') {
    return <SubpageView route={route} onNavigateRoute={navigateRoute} />;
  }

  return (
    <div ref={portfolioRef} className="portfolio">
      <SiteCodeBackground />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <NavPill activeTab={activeTab} onNavigateRoute={navigateRoute} />
      <main id="main">
        <HeroAboutSection />
        <TechStackSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
      <FooterSection onNavigateRoute={navigateRoute} />
      <SectionFadeObserver />
      <SmoothSlowScroll />
    </div>
  );
}
