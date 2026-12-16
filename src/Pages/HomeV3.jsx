import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import SignupForm from "../components/SignupForm";
import { getApiUrl } from "../utils/getApiUrl";
import { useUser } from "../contexts/UserContext";
import "../styles/Home.css";   // shared header/footer styling, and the SignupForm's form classes
import "../styles/HomeV3.css";  // this page's own styles - edit this one

// Forms and links on this page are live and use the same destinations as the
// current home page: SignupForm and the contact form resolve their API through
// getApiUrl() (http://localhost:3000 locally via VITE_API_URL, chat.botwerx.ai
// on www.botwerx.ai), and site links are the app's own routes.

// StoreConnect Bot tab hidden for now (2026-11-19). true brings back the tab and the
// BotWerx Agent tab's banner pointing to it; its content below is kept unchanged.
const SHOW_STORECONNECT_BOT_TAB = false;

// BotWerx Agent tab: listed in the tab bar (back on since 2026-11-24, after being
// hidden 2026-11-19 to 2026-11-24). false takes it out of the bar again; its page holds
// the only BotWerx account sign-up form, so it then stays reachable by link (the login
// page's "Create Account", /?tab=botwerx#hv3-signup) and its tab shows only while open.
const SHOW_BOTWERX_AGENT_TAB = true;

// Tabs listed in the tab bar, in order.
const TABS = [
  'bidconnect',
  'storeconnect',
  ...(SHOW_STORECONNECT_BOT_TAB ? ['storeconnect-bot'] : []),
  ...(SHOW_BOTWERX_AGENT_TAB ? ['botwerx'] : []),
];
// Tabs a ?tab= link can open: the listed ones plus the unlisted BotWerx Agent page.
const LINKABLE_TABS = TABS.includes('botwerx') ? TABS : [...TABS, 'botwerx'];

const LANGUAGES = [
  { code: 'en', flagCode: 'us', fullName: 'English' },
  { code: 'es', flagCode: 'es', fullName: 'Español' },
];

// The site-wide favicon lives in index.html, and DomainContext rewrites that
// link per domain once the app starts - after this page has mounted. So while
// this page is open, point every icon link at our favicon and re-apply it if
// anything changes it; on unmount put back whatever the links held.
// ?v= busts the browser's favicon cache; bump it whenever the image file changes.
const FAVICON = '/img/favicon-botwerx-black-round.png?v=1';

function useFavicon(href) {
  useEffect(() => {
    const originals = new Map();
    const apply = () => {
      document.querySelectorAll('link[rel~="icon"]').forEach((link) => {
        const current = link.getAttribute('href');
        if (current === href) return;
        originals.set(link, current); // latest value set by anyone else
        link.setAttribute('href', href);
      });
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
    return () => {
      observer.disconnect();
      originals.forEach((original, link) => link.setAttribute('href', original));
    };
  }, [href]);
}

// Section ids the header links jump to, per tab.
const NAV_ITEMS = {
  bidconnect: [
    { id: 'hv3-top', label: 'nav.home' },
    { id: 'hv3-how', label: 'nav.how' },
    { id: 'hv3-pricing', label: 'nav.pricing' },
    { id: 'hv3-faq', label: 'nav.faq' },
  ],
  storeconnect: [
    { id: 'hv3-top', label: 'nav.home' },
    { id: 'hv3-sc-why', label: 'nav.whyUs' },
    { id: 'hv3-sc-offerings', label: 'nav.offerings' },
  ],
  'storeconnect-bot': [
    { id: 'hv3-top', label: 'nav.home' },
    { id: 'hv3-scb-features', label: 'nav.whatItDoes' },
    { id: 'hv3-scb-customers', label: 'nav.forCustomers' },
  ],
  botwerx: [
    { id: 'hv3-top', label: 'nav.home' },
    { id: 'hv3-services', label: 'nav.benefits' },
    { id: 'hv3-solutions', label: 'nav.solutions' },
    { id: 'hv3-faq', label: 'nav.faq' },
  ],
};

// In-page link that smooth-scrolls like the live header, without adding a hash
// to the URL.
function ScrollLink({ to, className, onNavigate, children }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(to)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        onNavigate?.();
      }}
    >
      {children}
    </a>
  );
}

// ---------------------------------------------------------------------------
// Header: the live HomeHeader's links and auth states, in this page's nav.
// ---------------------------------------------------------------------------
function SiteHeader({ t, i18n, lang, tab }) {
  const { isLoggedIn, logout } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  const handleLogout = async () => {
    close();
    try {
      await logout();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  // Section links, then the account links inline (My Dashboard / Log Out, or
  // Log In), with Contact Us as the only button.
  const authLinks = isLoggedIn ? (
    <>
      <Link to="/dashboard" className="hv3-nav-a" onClick={close}>{t('nav.myDashboard')}</Link>
      <button type="button" className="hv3-nav-a hv3-nav-logout" onClick={handleLogout}>{t('nav.logOut')}</button>
    </>
  ) : (
    <Link to="/login" className="hv3-nav-a" onClick={close}>{t('nav.logIn')}</Link>
  );

  const contactBtn = (
    <ScrollLink to="hv3-contact" className="hv3-btn hv3-btn-p hv3-btn-sm" onNavigate={close}>
      {t('nav.contactUs')}
    </ScrollLink>
  );

  return (
    <div className={`hv3-navbar${menuOpen ? ' hv3-nav-open' : ''}`}>
      <div className="hv3-wrap hv3-nav-in">
        <ScrollLink to="hv3-top" className="hv3-logo-link" onNavigate={close}>
          <span className="hv3-logo" role="img" aria-label="BotWerx"></span>
        </ScrollLink>
        <nav className="hv3-nav-links">
          {NAV_ITEMS[tab].map(({ id, label }) => (
            <ScrollLink key={id} to={id}>{t(label)}</ScrollLink>
          ))}
          {authLinks}
        </nav>
        <div className="hv3-nav-right">
          <div className="hv3-nav-desktop">
            {contactBtn}
          </div>
          {/* The shared LanguageSelector floats as a white pill over this dark nav
              and is hidden on this route, so the page carries its own toggle. */}
          <div className="hv3-lang">
            {LANGUAGES.map(({ code, flagCode, fullName }) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                aria-label={fullName}
                title={fullName}
                onClick={() => i18n.changeLanguage(code)}
              >
                {/* Flat square flags (flag-icons, MIT), served from public/img/flags */}
                <img src={`/img/flags/${flagCode}.svg`} alt="" width="16" height="16" />
                <span className="hv3-lang-code">{code.toUpperCase()}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="hv3-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="hv3-mnav"
            aria-label="Menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="hv3-wrap hv3-mnav" id="hv3-mnav">
        {NAV_ITEMS[tab].map(({ id, label }) => (
          <ScrollLink key={id} to={id} onNavigate={close}>{t(label)}</ScrollLink>
        ))}
        {authLinks}
        {contactBtn}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Botwerx Bot tab: the current home page's content and signup form.
// ---------------------------------------------------------------------------
const HERO_BENEFITS = [
  { key: 'zeroCode', icon: 'fa-wand-magic-sparkles' },
  { key: 'multiChannel', icon: 'fa-comments' },
  { key: 'insights', icon: 'fa-chart-line' },
  { key: 'secure', icon: 'fa-shield-halved' },
];

const SERVICE_ITEMS = [
  { key: 'analytics', icon: 'fa-chart-pie' },
  { key: 'support', icon: 'fa-clock' },
  { key: 'instant', icon: 'fa-bolt' },
  { key: 'qualification', icon: 'fa-filter' },
  { key: 'costs', icon: 'fa-piggy-bank' },
  { key: 'scalable', icon: 'fa-chart-line' },
];

const SLIDER_ITEMS = [
  { img: '/img/icon1.png', key: 'automate' },
  // The live page uses icon2.jpg (white box, invisible on its white band);
  // icon2.png is the same icon with a transparent background.
  { img: '/img/icon2.png', key: 'qualify' },
  { img: '/img/icon3.png', key: 'handle' },
  { img: '/img/icon4.png', key: 'scale' },
  { img: '/img/icon5.png', key: 'personalize' },
  { img: '/img/icon6.png', key: 'freeUp' },
];

// Same behaviour as the live carousel: advance one item every 3s, loop back
// at the halfway point of the duplicated list, pause 5s after user input.
function useAutoScroll(sliderRef) {
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    let scrollInterval;
    let resumeTimeout;
    let isUserInteracting = false;

    const step = () => {
      if (isUserInteracting) return;
      if (slider.scrollLeft >= slider.scrollWidth / 2 - 10) {
        slider.scrollTo({ left: 0, behavior: 'instant' });
      }
      const item = slider.querySelector('.hv3-slide');
      const gap = parseFloat(getComputedStyle(slider).columnGap) || 0;
      slider.scrollBy({ left: (item?.offsetWidth || 0) + gap, behavior: 'smooth' });
    };

    const start = () => {
      clearInterval(scrollInterval);
      scrollInterval = setInterval(step, 3000);
    };

    const handleUserInteraction = () => {
      isUserInteracting = true;
      clearInterval(scrollInterval);
      clearTimeout(resumeTimeout);
      resumeTimeout = setTimeout(() => {
        isUserInteracting = false;
        start();
      }, 5000);
    };

    const events = ['touchstart', 'mousedown', 'wheel'];
    events.forEach((ev) => slider.addEventListener(ev, handleUserInteraction, { passive: true }));
    start();

    return () => {
      clearInterval(scrollInterval);
      clearTimeout(resumeTimeout);
      events.forEach((ev) => slider.removeEventListener(ev, handleUserInteraction));
    };
  }, [sliderRef]);
}

// StoreConnect's logo is blue on transparent, and its dark "store" disappears on
// the navy page, so it always sits on a white chip (.hv3-scb-logo). Used by the
// Botwerx tab's pointer banner and the StoreConnect Bot tab.
const STORECONNECT_LOGO = '/img/add-ons/storeconnect-logo.webp';

function BotwerxBotContent({ t, onSelectTab }) {
  const b = (key, opts) => t(`botwerx.${key}`, opts);
  const sliderRef = useRef(null);
  useAutoScroll(sliderRef);

  const faqs = b('faq.items', { returnObjects: true });

  return (
    <>
      {/* ---------------- Hero: benefits + signup form ---------------- */}
      <section className="hv3-bw-hero">
        <div className="hv3-wrap hv3-bw-hero-grid">
          <div>
            <h1>
              {b('hero.title')} <em>{b('hero.titleEm')}</em>
            </h1>
            <div className="hv3-bw-benefits">
              {HERO_BENEFITS.map(({ key, icon }) => (
                <div className="hv3-bw-benefit" key={key}>
                  <h3>{b(`hero.benefits.${key}.title`)}</h3>
                  <div className="hv3-bw-benefit-row">
                    <i className={`fas ${icon} hv3-bw-icon`} aria-hidden="true"></i>
                    <p dangerouslySetInnerHTML={{ __html: b(`hero.benefits.${key}.description`) }}></p>
                  </div>
                </div>
              ))}
            </div>
            {/* Opens the site assistant, which books a 30-minute call with Keith. */}
            <div className="hv3-hero-cta">
              <button type="button" className="hv3-btn hv3-btn-p hv3-btn-lg" onClick={() => openSiteAssistant(b('hero.bookMeetingMessage'))}>
                <i className="fa-solid fa-calendar" aria-hidden="true"></i> {b('hero.bookMeeting')}
              </button>
            </div>
          </div>

          {/* The live signup component, unchanged: email check, account
              creation and Stripe checkout all run against getApiUrl(). */}
          <div className="hv3-bw-signup" id="hv3-signup">
            <SignupForm isOpen={true} onClose={() => {}} />
          </div>
        </div>
      </section>

      {/* ---------------- Slider ---------------- */}
      {/* Full-bleed like the live page: a full-width title band over an
          edge-to-edge carousel, with the live page's item sizes. */}
      <section className="hv3-bw-slider-sec" id="hv3-solutions">
        <h2 className="hv3-bw-band">{b('slider.title')}</h2>
        <div ref={sliderRef} className="hv3-slider">
          {/* Listed twice so the auto-scroll can loop seamlessly */}
          {[...SLIDER_ITEMS, ...SLIDER_ITEMS].map(({ img, key }, i) => (
            <div className="hv3-slide" key={i} aria-hidden={i >= SLIDER_ITEMS.length || undefined}>
              <img src={img} alt={b(`slider.items.${key}`)} />
              <p>{b(`slider.items.${key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- StoreConnect Bot: pointer to its own tab ---------------- */}
      {SHOW_STORECONNECT_BOT_TAB && (
      <section className="hv3-scb-promo-sec">
        <div className="hv3-wrap">
          <a
            href="/?tab=storeconnect-bot"
            className="hv3-scb-promo"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('storeconnect-bot');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="hv3-scb-logo"><img src={STORECONNECT_LOGO} alt="StoreConnect" /></span>
            <span className="hv3-scb-promo-text">
              <strong>{t('storeconnectBot.hero.label')}</strong>
              <span>{t('storeconnectBot.hero.title')} {t('storeconnectBot.hero.titleEm')}</span>
            </span>
            <span className="hv3-scb-promo-link">
              {t('storeconnectBot.promo.link')} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </span>
          </a>
        </div>
      </section>
      )}

      {/* ---------------- Services ---------------- */}
      <section className="hv3-sec hv3-pricing" id="hv3-services">
        <div className="hv3-wrap">
          <div className="hv3-sec-head">
            <h2>{b('services.title')}</h2>
          </div>
          <div className="hv3-bw-cards">
            {SERVICE_ITEMS.map(({ key, icon }) => (
              <div className="hv3-bw-card" key={key}>
                <div className="hv3-bw-card-head">
                  <i className={`fa-solid ${icon} hv3-bw-icon`} aria-hidden="true"></i>
                  <h3>{b(`services.items.${key}.title`)}</h3>
                </div>
                <p dangerouslySetInnerHTML={{ __html: b(`services.items.${key}.description`) }}></p>
              </div>
            ))}
          </div>
          <div className="hv3-bw-cta">
            <ScrollLink to="hv3-contact" className="hv3-btn hv3-btn-p hv3-btn-lg">
              <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
              {b('services.learnMore')}
            </ScrollLink>
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section className="hv3-sec" id="hv3-faq">
        <div className="hv3-wrap hv3-faqg">
          <div>
            <h2>{b('faq.title')}</h2>
          </div>
          <div>
            {(Array.isArray(faqs) ? faqs : []).map((faq, i) => (
              // name= makes these an exclusive accordion, like the live page.
              <details className="hv3-fitem" key={i} name="hv3-faq-bw">
                <summary>{faq.question}</summary>
                <p dangerouslySetInnerHTML={{ __html: faq.answer }}></p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------------------
// BidConnect tab: content from bidconnect.app, under the `bidconnect` keys.
// ---------------------------------------------------------------------------
const BIDCONNECT_SIGNUP_URL = 'https://bidconnect.app/signup/';

// Font Awesome (loaded site-wide in index.html): bidding, Salesforce, own web address.
const BIDCONNECT_FEATURE_ICONS = ['fa-solid fa-gavel', 'fa-brands fa-salesforce', 'fa-solid fa-globe'];

// BidConnect logins happen on each organization's own subdomain; Sign In sends
// people to the sign-in box on bidconnect.app's home page, which asks for it.
const BIDCONNECT_SIGNIN_URL = 'https://bidconnect.app/#signin';

// The live demo at tryme.bidconnect.app is closed to visitors for now (2026-11-19):
// the hero plays the 32-second walkthrough, which shows no QR code, and nothing
// links to the demo. true brings back the kiosk recording (its QR codes let people
// join the demo), the Try It! button and the link on the video.
const BIDCONNECT_SIMULATION_OPEN = false;

// open: a recording of the live demo's kiosk loop (tryme.bidconnect.app, 2:53)
const BIDCONNECT_DEMO = BIDCONNECT_SIMULATION_OPEN
  ? { video: '/media/bidconnect-kiosk-demo.mp4', poster: '/img/bidconnect-kiosk-poster.jpg', width: 1280, height: 720 }
  : { video: '/media/bidconnect-demo.mp4', poster: '/img/bidconnect-demo-poster.jpg', width: 1920, height: 1080 };
const BIDCONNECT_TRYME_URL = 'https://tryme.bidconnect.app/';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// Tracks the OS/browser "reduce motion" setting, including changes while open.
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(REDUCED_MOTION_QUERY);
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

// Silent looping product demo. Reduced-motion users get the poster frame as a
// still image instead of a playing video.
function BidConnectDemoVideo({ label }) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return <img src={BIDCONNECT_DEMO.poster} alt={label} width={BIDCONNECT_DEMO.width} height={BIDCONNECT_DEMO.height} className="hv3-bc-demo" />;
  }

  return (
    <video
      className="hv3-bc-demo"
      src={BIDCONNECT_DEMO.video}
      poster={BIDCONNECT_DEMO.poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      width={BIDCONNECT_DEMO.width}
      height={BIDCONNECT_DEMO.height}
      aria-label={label}
      // React does not always write the muted attribute, and Safari will not
      // autoplay without it. defaultMuted adds the attribute; muted sets the property.
      ref={(v) => { if (v) { v.defaultMuted = true; v.muted = true; } }}
    />
  );
}

function BidConnectContent({ t }) {
  const b = (key, opts) => t(`bidconnect.${key}`, opts);

  const faqs = b('faq.items', { returnObjects: true });
  const plans = b('pricing.plans', { returnObjects: true });

  // Hero offer box: free first auction on a trial (the link goes to the contact form,
  // like the Trial plan's button) and live support during the auction. Rendered twice:
  // under the demo video on desktop (keeps the hero short), in the text column when the
  // hero stacks (HomeV3.css shows one, display:none hides the other from screen readers).
  const perks = (className) => (
    <ul className={`hv3-bc-perks ${className}`}>
      <li>
        <i className="fa-solid fa-gift hv3-bc-perk-icon" aria-hidden="true"></i>
        <span>
          <strong>{b('hero.trialTitle')}</strong> {b('hero.trialText')}{' '}
          <ScrollLink to="hv3-contact" className="hv3-bc-perk-link">
            {b('hero.trialLink')} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </ScrollLink>
        </span>
      </li>
      <li>
        <i className="fa-solid fa-headset hv3-bc-perk-icon" aria-hidden="true"></i>
        <span>
          <strong>{b('hero.supportTitle')}</strong> {b('hero.supportText')}
        </span>
      </li>
    </ul>
  );

  return (
    <>
      {/* ---------------- Hero + live auction illustration ---------------- */}
      <section className="hv3-hero">
        <div className="hv3-wrap hv3-hero-grid">
          <div>
            <h1>
              {b('hero.titleLead')} <em>{b('hero.titleEm')}</em>
            </h1>
            <p className="hv3-hero-sub hv3-indent">
              {b('hero.subtitle')}{' '}
              {b('hero.storePre')}
              <a href="https://storeconnect.com/" target="_blank" rel="noopener noreferrer">{b('hero.storeLink')}</a>
              {b('hero.storePost')}
            </p>
            {perks('hv3-bc-perks-inline hv3-indent')}
            {/* hv3-bc-hero-cta narrows the buttons so three fit on one line */}
            <div className={`hv3-hero-cta hv3-indent${BIDCONNECT_SIMULATION_OPEN ? ' hv3-bc-hero-cta' : ''}`}>
              <a href={BIDCONNECT_SIGNUP_URL} className="hv3-btn hv3-btn-p hv3-btn-lg">
                <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
                {b('hero.ctaPrimary')}
              </a>
              {BIDCONNECT_SIMULATION_OPEN && (
                <a href={BIDCONNECT_TRYME_URL} target="_blank" rel="noopener noreferrer" className="hv3-btn hv3-btn-s hv3-btn-lg">{b('hero.ctaTry')}</a>
              )}
              <a href={BIDCONNECT_SIGNIN_URL} className="hv3-btn hv3-btn-s hv3-btn-lg">{b('hero.ctaSecondary')}</a>
            </div>
          </div>

          {/* The demo video (muted); poster only for reduced motion. While the live demo
              is open, it links there like the Try It! button. */}
          <div className="hv3-hero-vis">
            {BIDCONNECT_SIMULATION_OPEN ? (
              <a href={BIDCONNECT_TRYME_URL} target="_blank" rel="noopener noreferrer" className="hv3-hero-vis-link" aria-label={b('hero.tryLabel')}>
                <BidConnectDemoVideo label={b('demoVideoLabel')} />
              </a>
            ) : (
              <BidConnectDemoVideo label={b('demoVideoLabel')} />
            )}
            {perks('hv3-bc-perks-side')}
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section className="hv3-sec hv3-bc-features" id="hv3-product">
        <div className="hv3-wrap">
          <div className="hv3-p3 hv3-bc-p3">
            {BIDCONNECT_FEATURE_ICONS.map((icon, i) => (
              <div key={icon}>
                <i className={`${icon} hv3-bc-ficon`} aria-hidden="true"></i>
                <h3>{b(`features.f${i + 1}Title`)}</h3>
                <p>{b(`features.f${i + 1}Text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Every participant, not just the winner ---------------- */}
      <section className="hv3-sec hv3-product-sec">
        <div className="hv3-wrap">
          <div className="hv3-sec-head hv3-bc-record">
            <h2>{b('record.title')}</h2>
            <p>{b('record.text')}</p>
          </div>
        </div>
      </section>

      {/* ---------------- How it works ----------------
          Same layout as the V2 mock's steps section. The copy is written for
          this page from facts on bidconnect.app, not taken from that site. */}
      <section className="hv3-sec" id="hv3-how">
        <div className="hv3-wrap">
          <div className="hv3-sec-head hv3-bc-how-head">
            <h2>{b('how.title')}</h2>
            <p>{b('how.intro')}</p>
          </div>
          <div className="hv3-steps hv3-steps-4">
            {[1, 2, 3, 4].map((n) => (
              <div className="hv3-step" key={n}>
                {/* Numbered circle; "Step 01" stays available to screen readers */}
                <div className="hv3-step-head">
                  <div className="hv3-step-circle" aria-hidden="true">{n}</div>
                  <span className="hv3-sr-only">{b(`how.s${n}Num`)}</span>
                  <h3>{b(`how.s${n}Title`)}</h3>
                </div>
                <p>{b(`how.s${n}Text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Pricing ----------------
          V2's plan cards, three across with no featured tier. Trial goes to the
          contact form (we issue a trial code); Active and Dormant go to
          bidconnect.app's signup. Prices are placeholders from the user. */}
      <section className="hv3-sec hv3-pricing" id="hv3-pricing">
        <div className="hv3-wrap">
          <div className="hv3-sec-head hv3-bc-pricing-head">
            <h2>{b('pricing.title')}</h2>
            <p>{b('pricing.intro')}</p>
          </div>
          <div className="hv3-plans hv3-plans-3">
            {(Array.isArray(plans) ? plans : []).map((plan, i) => (
              <div className="hv3-pl" key={plan.name}>
                <div className="hv3-pl-name">{plan.name}</div>
                <div className="hv3-pl-price">
                  {plan.price}{plan.period && <small>{plan.period}</small>}
                </div>
                <div className="hv3-pl-desc">{plan.desc}</div>
                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6">
                        <path d="M4 10.5l4 4 8-9" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
                {i === 0 ? (
                  <ScrollLink to="hv3-contact" className="hv3-btn hv3-btn-p hv3-btn-lg">
                    <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
                    {plan.cta}
                  </ScrollLink>
                ) : (
                  <a href={BIDCONNECT_SIGNUP_URL} className="hv3-btn hv3-btn-p hv3-btn-lg">
                    <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
                    {plan.cta}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Create an organization / sign in ---------------- */}
      <section className="hv3-sec hv3-start-sec" id="hv3-bc-access">
        <div className="hv3-wrap hv3-start-in">
          <div>
            <h2>{b('access.newTitle')}</h2>
            <div className="hv3-hero-cta">
              <a href={BIDCONNECT_SIGNUP_URL} className="hv3-btn hv3-btn-p hv3-btn-lg">
                <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
                {b('access.newCta')}
              </a>
            </div>
          </div>
          <div className="hv3-start-cta">
            <h2>{b('access.signinTitle')}</h2>
            <a href={BIDCONNECT_SIGNIN_URL} className="hv3-btn hv3-btn-p hv3-btn-lg hv3-bc-signin-btn">
              <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
              {b('access.signinCta')}
            </a>
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section className="hv3-sec" id="hv3-faq">
        <div className="hv3-wrap hv3-faqg">
          <div>
            <h2>{b('faq.title')}</h2>
          </div>
          <div>
            {(Array.isArray(faqs) ? faqs : []).map((faq, i) => (
              <details className="hv3-fitem" key={i} name="hv3-faq-bc">
                <summary>{faq.question}</summary>
                <p dangerouslySetInnerHTML={{ __html: faq.answer }}></p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------------------
// StoreConnect tab: StoreConnect + Salesforce implementation services. The
// message follows syncbridge.tech, rewritten in original wording with a neutral
// "we / our team" voice; text lives under `storeconnect`. Certification badges and partner logos are in
// public/img/storeconnect.
// ---------------------------------------------------------------------------
const SC_IMG = '/img/storeconnect';
const STORECONNECT_URL = 'https://getstoreconnect.com/';

// Turns the first "StoreConnect" in a string into a link to their site, so the
// mention is linked once per block of text in both languages.
function linkStoreConnect(text) {
  if (typeof text !== 'string') return text;
  const at = text.indexOf('StoreConnect');
  if (at === -1) return text;
  const after = at + 'StoreConnect'.length;
  return (
    <>
      {text.slice(0, at)}
      <a href={STORECONNECT_URL} target="_blank" rel="noopener noreferrer" className="hv3-sc-link">StoreConnect</a>
      {text.slice(after)}
    </>
  );
}

const STORECONNECT_BADGES = [
  { key: 'scFundamentals', src: `${SC_IMG}/badge-storeconnect-fundamentals.svg` },
  { key: 'scAdministrator', src: `${SC_IMG}/badge-storeconnect-administrator.svg` },
  { key: 'scThemeDeveloper', src: `${SC_IMG}/badge-storeconnect-theme-developer.svg` },
  { key: 'sfAdministrator', src: `${SC_IMG}/badge-salesforce-administrator.png` },
  { key: 'sfPlatformDeveloper', src: `${SC_IMG}/badge-salesforce-platform-developer.png` },
  { key: 'sfCommerceDeveloper', src: `${SC_IMG}/badge-salesforce-b2b-developer.png` },
  { key: 'sfAiAssociate', src: `${SC_IMG}/badge-salesforce-ai-associate.png` },
  { key: 'sfAssociate', src: `${SC_IMG}/badge-salesforce-associate.png` },
];

// Font Awesome icons, in the same order as the why.items / offerings.items text
const STORECONNECT_WHY_ICONS = ['fa-users', 'fa-screwdriver-wrench', 'fa-certificate', 'fa-handshake', 'fa-bullseye', 'fa-clock'];
const STORECONNECT_OFFERING_ICONS = ['fa-chess-knight', 'fa-cloud', 'fa-right-left', 'fa-chalkboard-user', 'fa-plug', 'fa-life-ring'];

function StoreConnectContent({ t }) {
  const s = (key, opts) => t(`storeconnect.${key}`, opts);
  const whyItems = s('why.items', { returnObjects: true });
  const offeringItems = s('offerings.items', { returnObjects: true });

  const iconCards = (items, icons) => (Array.isArray(items) ? items : []).map((item, i) => (
    <div className="hv3-bw-card" key={item.title}>
      <div className="hv3-bw-card-head">
        <i className={`fa-solid ${icons[i]} hv3-bw-icon`} aria-hidden="true"></i>
        <h3>{item.title}</h3>
      </div>
      <p>{linkStoreConnect(item.text)}</p>
    </div>
  ));

  const getToWork = (
    <ScrollLink to="hv3-contact" className="hv3-btn hv3-btn-p hv3-btn-lg">
      <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
      {s('hero.cta')}
    </ScrollLink>
  );

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="hv3-hero">
        <div className="hv3-wrap hv3-hero-grid">
          <div>
            {/* StoreConnect logo + "Services", like the StoreConnect Bot tab's hero */}
            <div className="hv3-scb-brand">
              <span className="hv3-scb-logo"><img src={STORECONNECT_LOGO} alt="StoreConnect" /></span>
              <span className="hv3-lab">{s('hero.label')}</span>
            </div>
            <h1>
              {s('hero.titleLead')} <em>{s('hero.titleEm')}</em>
            </h1>
            <p className="hv3-hero-sub">{linkStoreConnect(s('hero.subtitle'))}</p>
            <div className="hv3-hero-cta hv3-indent">{getToWork}</div>
          </div>
          <div className="hv3-sc-callouts">
            {[1, 2].map((n) => (
              <div className="hv3-sc-callout" key={n}>
                <h3>{s(`hero.c${n}Title`)}</h3>
                <p>{linkStoreConnect(s(`hero.c${n}Text`))}</p>
                <p className="hv3-sc-callout-close">{s(`hero.c${n}Close`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Certifications (scrolling badges) ---------------- */}
      <section className="hv3-sec" id="hv3-sc-certs">
        <div className="hv3-wrap">
          <div className="hv3-sec-head hv3-sc-center">
            <h2>{s('certs.title')}</h2>
            <p>{linkStoreConnect(s('certs.intro'))}</p>
          </div>
        </div>
        <div className="hv3-sc-marquee">
          <div className="hv3-sc-track">
            {/* Listed twice so the scroll loops seamlessly; the copy is hidden from screen readers */}
            {[...STORECONNECT_BADGES, ...STORECONNECT_BADGES].map(({ key, src }, i) => {
              const duplicate = i >= STORECONNECT_BADGES.length;
              return (
                <img
                  key={`${key}-${i}`}
                  src={src}
                  alt={duplicate ? '' : s(`certs.badges.${key}`)}
                  aria-hidden={duplicate || undefined}
                  className="hv3-sc-badge"
                  loading="lazy"
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- Why us ---------------- */}
      <section className="hv3-sec hv3-pricing" id="hv3-sc-why">
        <div className="hv3-wrap">
          <div className="hv3-sec-head">
            <h2>{s('why.title')}</h2>
            <p>{linkStoreConnect(s('why.intro'))}</p>
          </div>
          <div className="hv3-bw-cards">{iconCards(whyItems, STORECONNECT_WHY_ICONS)}</div>
        </div>
      </section>

      {/* ---------------- Experience ---------------- */}
      <section className="hv3-sec">
        <div className="hv3-wrap">
          <div className="hv3-sec-head hv3-bc-record">
            <h2>{s('experience.title')}</h2>
            <p className="hv3-sc-lead">{linkStoreConnect(s('experience.lead'))}</p>
            <p>{linkStoreConnect(s('experience.text'))}</p>
          </div>
        </div>
      </section>

      {/* ---------------- Our offerings ---------------- */}
      <section className="hv3-sec hv3-pricing" id="hv3-sc-offerings">
        <div className="hv3-wrap">
          <div className="hv3-sec-head">
            <h2>{s('offerings.title')}</h2>
            <p>{linkStoreConnect(s('offerings.intro'))}</p>
          </div>
          <div className="hv3-bw-cards">{iconCards(offeringItems, STORECONNECT_OFFERING_ICONS)}</div>
          <div className="hv3-bw-cta">{getToWork}</div>
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------------------
// StoreConnect Bot tab: the StoreConnect Store Assistant (the "storeconnect"
// plan) as its own campaign. Text lives under `storeconnectBot`.
// ---------------------------------------------------------------------------
const STORECONNECT_BOT_FEATURES = [
  { key: 'catalog', icon: 'fa-boxes-stacked' },
  { key: 'website', icon: 'fa-globe' },
  { key: 'search', icon: 'fa-magnifying-glass' },
  { key: 'cart', icon: 'fa-cart-shopping' },
  { key: 'orders', icon: 'fa-truck-fast' },
  { key: 'bookings', icon: 'fa-calendar-check' },
  { key: 'deals', icon: 'fa-tags' },
  { key: 'locations', icon: 'fa-location-dot' },
  { key: 'channels', icon: 'fa-comments' },
];

function StoreConnectBotContent({ t }) {
  const s = (key, opts) => t(`storeconnectBot.${key}`, opts);
  const list = (key) => {
    const items = s(`${key}.items`, { returnObjects: true });
    return Array.isArray(items) ? items : [];
  };

  return (
    <>
      {/* ---------------- Hero: what it is + signup form ---------------- */}
      <section className="hv3-bw-hero">
        <div className="hv3-wrap hv3-bw-hero-grid">
          <div>
            <div className="hv3-scb-brand">
              <span className="hv3-scb-logo"><img src={STORECONNECT_LOGO} alt="StoreConnect" /></span>
              <span className="hv3-lab">{s('hero.label')}</span>
            </div>
            <h1>
              {s('hero.title')} <em>{s('hero.titleEm')}</em>
            </h1>
            <p className="hv3-hero-sub">{s('hero.intro')}</p>
            <ul className="hv3-sa-list hv3-scb-checks">
              {STORECONNECT_BOT_FEATURES.map(({ key }) => (
                <li key={key}>
                  <i className="fa-solid fa-check" aria-hidden="true"></i>
                  <span>{s(`features.items.${key}.title`)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* The live SignupForm, offering only the StoreConnect plan (the MLS
              agent page limits it the same way) */}
          <div className="hv3-bw-signup" id="hv3-signup">
            <SignupForm isOpen={true} onClose={() => {}} allowedLevels={['storeconnect']} title={s('hero.signupTitle')} />
          </div>
        </div>
      </section>

      {/* ---------------- What it does ---------------- */}
      <section className="hv3-sec" id="hv3-scb-features">
        <div className="hv3-wrap">
          <div className="hv3-sec-head">
            <h2>{s('features.title')}</h2>
          </div>
          <div className="hv3-bw-cards">
            {STORECONNECT_BOT_FEATURES.map(({ key, icon }) => (
              <div className="hv3-bw-card" key={key}>
                <div className="hv3-bw-card-head">
                  <i className={`fa-solid ${icon} hv3-bw-icon`} aria-hidden="true"></i>
                  <h3>{s(`features.items.${key}.title`)}</h3>
                </div>
                <p>{s(`features.items.${key}.description`)}</p>
              </div>
            ))}
            {/* Setup closes the grid, with the way in */}
            <div className="hv3-bw-card hv3-sa-setup">
              <div>
                <div className="hv3-bw-card-head">
                  <i className="fa-solid fa-plug hv3-bw-icon" aria-hidden="true"></i>
                  <h3>{s('features.items.setup.title')}</h3>
                </div>
                <p>{s('features.items.setup.description')}</p>
              </div>
              <ScrollLink to="hv3-signup" className="hv3-btn hv3-btn-p">{s('features.cta')}</ScrollLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- For your customers / it understands your store ---------------- */}
      <section className="hv3-sec hv3-pricing" id="hv3-scb-customers">
        <div className="hv3-wrap">
          <div className="hv3-sa-cols">
            {['customers', 'storeAware'].map((group) => (
              <div className="hv3-sa-panel" key={group}>
                <h3>{s(`${group}.title`)}</h3>
                <ul className="hv3-sa-list">
                  {list(group).map(({ title, text }) => (
                    <li key={title}>
                      <i className="fa-solid fa-check" aria-hidden="true"></i>
                      <span><strong>{title}</strong>{text && ` ${text}`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Not available yet: dashed and muted so it never reads as a current feature */}
          <div className="hv3-sa-soon">
            <h3><i className="fa-regular fa-clock" aria-hidden="true"></i>{s('comingSoon.label')}</h3>
            <ul>
              {list('comingSoon').map((text) => <li key={text}>{text}</li>)}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------------------
// Contact form, shared by all tabs: the live home page's form and endpoint.
// ---------------------------------------------------------------------------
const EMPTY_CONTACT = { name: "", email: "", phone: "", company: "", website: "", comments: "" };

function ContactSection({ t }) {
  const [contactForm, setContactForm] = useState(EMPTY_CONTACT);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

  const handleFormChange = (e) => {
    setContactForm({ ...contactForm, [e.target.name]: e.target.value });
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess(false);

    try {
      const apiUrl = `${getApiUrl()}/api/contact`;
      console.log("📡 Calling contact API:", apiUrl);

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Failed to send message");
        return;
      }

      setFormSuccess(true);
      setContactForm(EMPTY_CONTACT);
      setTimeout(() => setFormSuccess(false), 3000);
    } catch (err) {
      console.error("Contact form error:", err);
      setFormError(`❌ ${t('contact.error')}`);
    }
  };

  const field = (name, type, { required = false, textarea = false } = {}) => {
    const id = `hv3-contact-${name}`;
    const props = { id, name, required, value: contactForm[name], onChange: handleFormChange };
    return (
      <div className="hv3-cfield">
        <label htmlFor={id}>{t(`contact.form.${name}`)}:</label>
        {textarea ? <textarea {...props} /> : <input type={type} {...props} />}
      </div>
    );
  };

  return (
    <section className="hv3-contact" id="hv3-contact">
      <div className="hv3-wrap">
        <h2>{t('contact.title')}</h2>
        <form onSubmit={handleContactSubmit} className="hv3-cform">
          <div className="hv3-cform-row">
            {field('name', 'text', { required: true })}
            {field('email', 'email', { required: true })}
          </div>
          <div className="hv3-cform-row">
            {field('phone', 'tel')}
            {field('company', 'text')}
          </div>
          {field('website', 'url')}
          {field('comments', null, { required: true, textarea: true })}

          {formError && <p className="hv3-cform-msg hv3-cform-err" role="alert">{formError}</p>}
          {formSuccess && <p className="hv3-cform-msg hv3-cform-ok" role="status">✅ {t('contact.success')}</p>}

          <button type="submit" className="hv3-btn hv3-btn-p">
            <img src="/img/botwerx-icon.png" alt="" className="hv3-btn-icon" />
            {t('contact.form.submit')}
          </button>
        </form>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Footer: the V2 mock's layout (logo + blurb, three link columns, bottom bar)
// with working destinations — this tab's sections, the live app routes, and
// the live footer's legal pages.
// ---------------------------------------------------------------------------
function SiteFooter({ t, tab }) {
  const year = new Date().getFullYear();
  const link = ({ to, route, href, label, text }) => (
    <li key={to || route || href}>
      {href ? <a href={href}>{text}</a>
        : route ? <Link to={route}>{t(label)}</Link>
        : <ScrollLink to={to}>{t(label)}</ScrollLink>}
    </li>
  );
  const columns = [
    { title: 'footer.col1Title', links: [
      ...NAV_ITEMS[tab].filter(({ id }) => id !== 'hv3-top').map(({ id, label }) => ({ to: id, label })),
      { route: '/dashboard', label: 'footer.dashboard' },
    ] },
    { title: 'footer.col3Title', links: [
      { route: '/privacy', label: 'footer.privacy' },
      { route: '/terms-and-conditions', label: 'footer.terms' },
      { route: '/cookies', label: 'footer.cookies' },
      { route: '/data-deletion', label: 'footer.dataDeletion' },
      // Static pages (scripts/build-sms-pages.mjs), outside the React app: plain links.
      { href: '/sms-terms', text: t('footer.smsTerms') },
      { href: '/sms-privacy', text: t('footer.smsPrivacy') },
    ] },
    { title: 'footer.col2Title', links: [
      { to: 'hv3-contact', label: 'footer.contact' },
      { href: 'mailto:info@botwerx.ai', text: 'info@botwerx.ai' },
    ] },
  ];

  return (
    <footer className="hv3-footer">
      <div className="hv3-wrap">
        <div className="hv3-fgrid">
          <div>
            <span className="hv3-logo" role="img" aria-label="BotWerx"></span>
            <p className="hv3-fblurb hv3-faddr">{t('footer.address')}</p>
          </div>
          {columns.map(({ title, links }) => (
            <div key={title}>
              <h4>{t(title)}</h4>
              <ul>{links.map(link)}</ul>
            </div>
          ))}
        </div>
        <div className="hv3-fbot">
          <span>© {year}. {t('footer.allRightsReserved')}.</span>
          <span>
            {t('footer.poweredByPre')}{' '}
            <a href="https://www.anthropic.com" target="_blank" rel="noopener noreferrer">{t('footer.poweredByLink')}</a>.
          </span>
        </div>
      </div>
    </footer>
  );
}

// BotWerx's own chat assistant (agent 78 on the chat server): a closed bubble at
// the bottom right on every tab of this page. It explains BotWerx, BidConnect,
// the StoreConnect Bot and StoreConnect services, and books a 30-minute video
// call with Keith. Loaded once when the page mounts and removed completely when
// leaving it, so it doesn't follow to /login or /dashboard. The script is added
// on the next tick so StrictMode's mount-unmount-mount in dev loads it once.
const ASSISTANT_CLIENT_ID = 78;
const ASSISTANT_SCRIPT_ID = 'botwerx-site-assistant';

function useSiteAssistant() {
  useEffect(() => {
    let script = null;
    const timer = setTimeout(() => {
      if (document.getElementById(ASSISTANT_SCRIPT_ID)) return;
      script = document.createElement('script');
      script.id = ASSISTANT_SCRIPT_ID;
      script.src = `${getApiUrl()}/chatbot.js?id=${ASSISTANT_CLIENT_ID}`;
      script.async = true;
      document.body.appendChild(script);
    }, 0);
    return () => {
      clearTimeout(timer);
      if (!script) return;
      script.remove();
      document.getElementById('chatbot-container')?.remove();
      document.getElementById('chatbot-typing-styles')?.remove();
      document.querySelectorAll(`link[href*="/chatbot.css?id=${ASSISTANT_CLIENT_ID}"]`).forEach((el) => el.remove());
      window.botwerxChatReady = false;
    };
  }, []);
}

// Opens the assistant and sends `message` as the visitor's first line, which
// starts a booking. The widget queues a request that arrives before it's ready
// and fires 'botwerx:chat-ready' when it is; if it isn't ready within a few
// seconds (script blocked or down), go to the contact form instead.
function openSiteAssistant(message) {
  if (!window.botwerxChatReady) {
    const onReady = () => clearTimeout(fallback);
    const fallback = setTimeout(() => {
      window.removeEventListener('botwerx:chat-ready', onReady);
      document.getElementById('hv3-contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 4000);
    window.addEventListener('botwerx:chat-ready', onReady, { once: true });
  }
  window.dispatchEvent(new CustomEvent('botwerx:open-chat', { detail: { message } }));
}

export default function HomeV3() {
  const { t, i18n } = useTranslation('homev3');
  const lang = i18n.language?.split('-')[0] || 'en';
  useFavicon(FAVICON);
  useSiteAssistant();

  // Links like the login page's "Create Account" arrive as /?tab=botwerx#hv3-signup.
  // The browser doesn't scroll to a hash on client-side navigation, so do it once here.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // The active tab lives in ?tab= so a refresh or a shared link keeps it.
  // BidConnect is the default; anything unrecognised falls back to it. While the
  // StoreConnect Bot tab is hidden, its old links open BotWerx Agent, whose sign-up
  // form still offers the StoreConnect plan. An unlisted tab that is open joins the
  // bar at the end, so the open page always has a selected tab.
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') === 'storeconnect-bot' && !SHOW_STORECONNECT_BOT_TAB ? 'botwerx' : searchParams.get('tab');
  const tab = LINKABLE_TABS.includes(requestedTab) ? requestedTab : TABS[0];
  const barTabs = TABS.includes(tab) ? TABS : [...TABS, tab];
  const tabRefs = useRef({});

  const selectTab = (next) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set('tab', next);
      return params;
    }, { replace: true });
  };

  // Left/Right arrows move between tabs, per the WAI-ARIA tabs pattern.
  const onTabKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = barTabs[(barTabs.indexOf(tab) + step + barTabs.length) % barTabs.length];
    selectTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div id="hv3-top" className="hv3-page">
      <Helmet>
        <title>{t('meta.title')}</title>
        <meta name="description" content={t('meta.description')} />
      </Helmet>

      <SiteHeader t={t} i18n={i18n} lang={lang} tab={tab} />

      {/* ---------------- Product tabs ----------------
          Switches everything from the hero down to the FAQ. The contact form
          and footer below are shared by both tabs. */}
      <div className="hv3-tabbar">
        <div className="hv3-wrap">
          <p className="hv3-tabs-heading" id="hv3-tabs-heading">{t('tabs.heading')}</p>
          <div className="hv3-tabs" role="tablist" aria-labelledby="hv3-tabs-heading">
            {barTabs.map((id) => (
              <button
                key={id}
                ref={(el) => { tabRefs.current[id] = el; }}
                type="button"
                role="tab"
                id={`hv3-tab-${id}`}
                aria-selected={tab === id}
                aria-controls="hv3-tabpanel"
                tabIndex={tab === id ? 0 : -1}
                className="hv3-tab"
                onClick={() => selectTab(id)}
                onKeyDown={onTabKeyDown}
              >
                {t(`tabs.${id}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div id="hv3-tabpanel" role="tabpanel" aria-labelledby={`hv3-tab-${tab}`}>
        {tab === 'bidconnect' ? <BidConnectContent t={t} />
          : tab === 'storeconnect' ? <StoreConnectContent t={t} />
          : tab === 'storeconnect-bot' ? <StoreConnectBotContent t={t} />
          : <BotwerxBotContent t={t} onSelectTab={selectTab} />}
      </div>

      <ContactSection t={t} />
      <SiteFooter t={t} tab={tab} />
    </div>
  );
}
