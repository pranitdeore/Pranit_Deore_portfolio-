import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { buildMailtoDraftUrl } from '../utils/portfolioLogic';
import { SocialLogo, WaveButton, WaveText } from './WaveElements';
import TextHighlight from '@/components/ui/text-highlight';

const SOCIAL_LINKS: Array<[string, string]> = [
  ['LinkedIn', 'https://www.linkedin.com/in/pranit-deore-a5687a322/'],
  ['GitHub', 'https://github.com/pranitdeore'],
];

export function ContactSection() {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [draftHref, setDraftHref] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<number | null>(null);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText('pranitdeore09@gmail.com');
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyStatus('idle'), 3000);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <section id="contact" className="contact-section section-pad" data-sc-act="flow">
      <div className="wrap">
        <div className="contact-layout">
          <div className="contact-opening">
            <h2>Let&apos;s talk.</h2>
            <p>
              Whether it&apos;s a full-time role or a freelance project, my{' '}
              <TextHighlight>inbox is open.</TextHighlight>
            </p>
            <div className="contact-details">
              <div className="email-block">
                <a
                  className="email-link wave-target"
                  href="mailto:pranitdeore09@gmail.com"
                >
                  <WaveText>pranitdeore09@gmail.com</WaveText>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
                <WaveButton
                  iconOnly
                  type="button"
                  className="icon-button copy-email"
                  onClick={handleCopyEmail}
                  aria-label={
                    copyStatus === 'copied' ? 'Email copied' : 'Copy email address'
                  }
                >
                  {copyStatus === 'copied' ? <Check size={18} /> : <Copy size={18} />}
                </WaveButton>
              </div>
              <div className="contact-meta">
                <a href="tel:+917821832426">+91-7821832426</a>
                <span aria-hidden="true">·</span>
                <span>Nashik, Maharashtra</span>
              </div>
              <span className="copy-status" role="status">
                {copyStatus === 'copied'
                  ? 'Email copied'
                  : copyStatus === 'failed'
                    ? 'Please use the email link'
                    : ''}
              </span>
            </div>

            <div className="social-links">
              {SOCIAL_LINKS.map(([platform, url]) => (
                <a
                  key={platform}
                  className="wave-target"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SocialLogo platform={platform} />
                  <WaveText>{platform}</WaveText>
                </a>
              ))}
            </div>
          </div>

          <form
            ref={formRef}
            className="contact-form"
            action="mailto:pranitdeore09@gmail.com"
            method="post"
            encType="text/plain"
            onSubmit={(e) => {
              e.preventDefault();
              if (!formRef.current?.reportValidity()) return;
              const fd = new FormData(formRef.current);
              const url = buildMailtoDraftUrl({
                name: String(fd.get('name') || ''),
                email: String(fd.get('email') || ''),
                project: String(fd.get('project') || ''),
              });
              if (url) setDraftHref(url);
            }}
            onChange={() => setDraftHref('')}
          >
            <div className="contact-field">
              <label htmlFor="inquiry-name">Your name</label>
              <input
                id="inquiry-name"
                name="name"
                placeholder="What should I call you?"
                autoComplete="name"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="inquiry-email">Email address</label>
              <input
                id="inquiry-email"
                name="email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="contact-field contact-message">
              <label htmlFor="inquiry-project">What do you have in mind?</label>
              <textarea
                id="inquiry-project"
                name="project"
                placeholder="A little about your opportunity or project…"
                rows={4}
                required
              />
            </div>

            <div className="contact-submit">
              <button className="button draft-button wave-target" type="submit">
                <WaveText>Create email draft</WaveText>
                <ArrowUpRight size={22} aria-hidden="true" />
              </button>
            </div>

            {draftHref && (
              <div className="draft-ready" role="status">
                <p>Your draft is ready.</p>
                <a className="draft-link wave-target" href={draftHref}>
                  <WaveText>Open in email app</WaveText>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
