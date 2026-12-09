import React from 'react';
import { ArrowUp, ArrowUpRight, Download } from 'lucide-react';
import { HERO_RETURN_EVENT, WaveText } from './WaveElements';

export function FooterSection({
  homePrefix = '',
  onNavigateRoute,
}: {
  homePrefix?: string;
  onNavigateRoute?: (path: string) => void;
}) {
  return (
    <footer className="site-footer">
      <div className="footer-top wrap">
        <div className="footer-identity">
          <h2>Pranit.</h2>
          <p>
            AI &amp; Data Science
            <br />
            Engineering Student.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <p>Explore</p>
          <div>
            {[
              ['About', 'about'],
              ['Skills', 'skills'],
              ['Projects', 'projects'],
              ['Experience', 'experience'],
              ['Freelance', 'freelance'],
              ['World of Pranit', 'world'],
              ['Contact', 'contact'],
            ].map(([label, slug]) => {
              const isRoute = slug === 'freelance' || slug === 'world';
              const href = isRoute ? `/${slug}` : `${homePrefix}#${slug}`;
              return (
                <a
                  key={slug}
                  className="wave-target"
                  href={href}
                  onClick={(e) => {
                    if (isRoute && onNavigateRoute) {
                      e.preventDefault();
                      onNavigateRoute(`/${slug}`);
                    } else if (homePrefix && onNavigateRoute) {
                      e.preventDefault();
                      onNavigateRoute(`/#${slug}`);
                    }
                  }}
                >
                  <WaveText>{label}</WaveText>
                </a>
              );
            })}
          </div>
        </nav>

        <div className="footer-contact">
          <p>Get in touch</p>
          <a className="wave-target" href="mailto:pranitdeore09@gmail.com">
            <WaveText>pranitdeore09@gmail.com</WaveText>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <span>
            © {new Date().getFullYear()} Pranit Sandeep Deore ·{' '}
            <a
              href="/privacy"
              onClick={(e) => {
                if (onNavigateRoute) {
                  e.preventDefault();
                  onNavigateRoute('/privacy');
                }
              }}
            >
              Privacy
            </a>
          </span>
        </div>
      </div>

      <div className="footer-bottom wrap">
        <div className="footer-bottom-left">
          <small>Nashik, Maharashtra</small>
          <a
            href="/Pranit_Sandeep_Deore_Resume.pdf"
            download="Pranit_Sandeep_Deore_Resume.pdf"
            className="button footer-resume-button wave-target"
          >
            <Download size={16} aria-hidden="true" />
            <WaveText>Download Resume</WaveText>
          </a>
        </div>
        <a
          href="#"
          className="text-link wave-target"
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(new Event(HERO_RETURN_EVENT));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <WaveText>Back to top</WaveText> <ArrowUp size={15} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
