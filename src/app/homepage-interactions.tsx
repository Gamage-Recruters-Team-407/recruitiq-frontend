"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Check,
  ChevronDown,
  Factory,
  GraduationCap,
  HardHat,
  HeartPulse,
  Hotel,
  Lightbulb,
  Menu,
  Megaphone,
  Pause,
  Play,
  Truck,
  UsersRound,
  Wheat,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import styles from "./recruitiq-home.module.css";

const heroVideoUrl = "/videos/recruitiq-hero.mp4";
const subscribeToYear = () => () => {};
const getCurrentYear = () => new Date().getFullYear();
const getServerYear = () => null;

const industries: { name: string; icon: LucideIcon }[] = [
  { name: "IT", icon: Building2 },
  { name: "Banking & Finance", icon: Banknote },
  { name: "Healthcare", icon: HeartPulse },
  { name: "Engineering", icon: HardHat },
  { name: "Hospitality & Tourism", icon: Hotel },
  { name: "Education", icon: GraduationCap },
  { name: "Sales & Marketing", icon: Megaphone },
  { name: "Construction", icon: HardHat },
  { name: "Agriculture", icon: Wheat },
  { name: "Logistics & Transportation", icon: Truck },
  { name: "Manufacturing", icon: Factory },
  { name: "Human Resources", icon: UsersRound },
];

const examples = [
  {
    industry: "Banking & finance",
    role: "Accountant",
    skills: ["Financial reporting", "Reconciliation", "Excel"],
    missing: "Tax compliance",
    suggestion: "Take a short course on local tax filing and compliance.",
  },
  {
    industry: "Hospitality & tourism",
    role: "Hotel receptionist",
    skills: ["Guest service", "Reservations", "Front-desk communication"],
    missing: "Property-management software",
    suggestion: "Practice with a hotel booking-system demo or tutorial.",
  },
  {
    industry: "Sales & marketing",
    role: "Marketing executive",
    skills: ["Campaign planning", "Social media", "Copywriting"],
    missing: "Campaign analytics",
    suggestion: "Build a sample campaign report using a free analytics course.",
  },
  {
    industry: "IT",
    role: "Software engineer",
    skills: ["TypeScript", "React", "Git", "Testing"],
    missing: "Cloud deployment",
    suggestion: "Deploy a small project by following a beginner cloud lab.",
  },
  {
    industry: "Human resources",
    role: "HR executive",
    skills: ["Recruitment coordination", "HR records", "Interview scheduling"],
    missing: "Employment-law fundamentals",
    suggestion: "Study an introductory guide to Sri Lankan employment law.",
  },
  {
    industry: "Logistics & transportation",
    role: "Logistics coordinator",
    skills: ["Shipment tracking", "Inventory", "Excel"],
    missing: "Customs documentation",
    suggestion: "Take a practical introduction to import and export documents.",
  },
];

export function CurrentYear() {
  const year = useSyncExternalStore(
    subscribeToYear,
    getCurrentYear,
    getServerYear,
  );
  return <>{year ?? ""}</>;
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 24);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    firstMenuLinkRef.current?.focus();
    const handleMenuKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !menuRef.current) return;
      const focusable = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleMenuKey);
    return () => document.removeEventListener("keydown", handleMenuKey);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={styles.siteHeader}
      data-scrolled={scrolled}
      data-menu-open={menuOpen}
    >
      <nav className={styles.navBar} aria-label="Main navigation">
        <Link className={styles.brand} href="#top" aria-label="RecruitIQ home">
          <Image
            src="/recruitiq-logo-on-video.png"
            alt=""
            width={2172}
            height={724}
            loading="eager"
            sizes="154px"
            className={`${styles.brandLogo} ${styles.brandLogoVideo}`}
          />
          <Image
            src="/recruitiq-logo.png"
            alt=""
            width={2172}
            height={724}
            loading="eager"
            sizes="154px"
            className={`${styles.brandLogo} ${styles.brandLogoLight}`}
          />
        </Link>
        <div className={styles.desktopLinks}>
          <Link href="/jobs">Find jobs</Link>
          <Link href="#industries">Industries</Link>
          <Link href="#how">How it works</Link>
          <Link href="#employers">For employers</Link>
        </div>
        <div className={styles.desktopActions}>
          <Link className={styles.signInLink} href="/login">
            Sign in
          </Link>
          <Link className={styles.signUpButton} href="/register">
            Sign up
          </Link>
        </div>
        <button
          ref={menuButtonRef}
          className={styles.menuButton}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" size={23} /> : <Menu aria-hidden="true" size={23} />}
        </button>
      </nav>
      {menuOpen && (
        <nav
          className={styles.mobileMenu}
          id="mobile-navigation"
          aria-label="Mobile navigation"
          ref={menuRef}
        >
          <Link ref={firstMenuLinkRef} href="/jobs" onClick={closeMenu}>
            Find jobs
          </Link>
          <Link href="#industries" onClick={closeMenu}>
            Industries
          </Link>
          <Link href="#how" onClick={closeMenu}>
            How it works
          </Link>
          <Link href="#employers" onClick={closeMenu}>
            For employers
          </Link>
          <Link href="/login" onClick={closeMenu}>
            Sign in
          </Link>
          <Link className={styles.mobileSignUp} href="/register" onClick={closeMenu}>
            Sign up
          </Link>
        </nav>
      )}
    </header>
  );
}

export function ScrollIndicator() {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const industriesSection = document.getElementById("industries");
    if (!industriesSection) return;

    event.preventDefault();
    window.history.replaceState(window.history.state, "", "#industries");
    industriesSection.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };

  return (
    <Link
      className={styles.scrollIndicator}
      href="#industries"
      aria-label="Scroll to explore industries"
      onClick={handleClick}
    >
      <span>Scroll to explore</span>
      <ChevronDown aria-hidden="true" size={18} strokeWidth={2} />
    </Link>
  );
}

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const manualPause = useRef(false);
  const resumeOnReturn = useRef(false);
  const loadedVideo = useRef(false);
  const [canAutoplay, setCanAutoplay] = useState(false);
  const [requested, setRequested] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const shouldLoadVideo = (canAutoplay || requested) && !failed;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrowPortrait = window.matchMedia(
      "(max-width: 560px) and (orientation: portrait)",
    );
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const updatePlaybackPreference = () => {
      setCanAutoplay(
        !reducedMotion.matches &&
          !narrowPortrait.matches &&
          !connection?.saveData,
      );
    };

    updatePlaybackPreference();
    reducedMotion.addEventListener("change", updatePlaybackPreference);
    narrowPortrait.addEventListener("change", updatePlaybackPreference);
    window.addEventListener("resize", updatePlaybackPreference);
    return () => {
      reducedMotion.removeEventListener("change", updatePlaybackPreference);
      narrowPortrait.removeEventListener("change", updatePlaybackPreference);
      window.removeEventListener("resize", updatePlaybackPreference);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldLoadVideo) {
      if (loadedVideo.current) {
        video.pause();
        video.removeAttribute("src");
        video.load();
        loadedVideo.current = false;
      }
      return;
    }

    loadedVideo.current = true;
    const playback = video.play();
    playback?.catch(() => {
      setFailed(true);
      setPlaying(false);
    });
  }, [shouldLoadVideo]);

  useEffect(() => {
    const handleVisibility = () => {
      const video = videoRef.current;
      if (!video) return;
      if (document.hidden) {
        resumeOnReturn.current = !video.paused && !manualPause.current;
        if (!video.paused) video.pause();
      } else if (resumeOnReturn.current && !manualPause.current) {
        resumeOnReturn.current = false;
        video.play().catch(() => {
          setFailed(true);
          setPlaying(false);
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (video && !video.paused) {
      manualPause.current = true;
      resumeOnReturn.current = false;
      video.pause();
      return;
    }

    manualPause.current = false;
    setFailed(false);
    setRequested(true);
    if (video && !video.getAttribute("src")) {
      video.src = heroVideoUrl;
      loadedVideo.current = true;
      video.load();
    }
    video?.play().catch(() => {
      setFailed(true);
      setPlaying(false);
    });
  };

  return (
    <>
      <div className={styles.heroMedia} aria-hidden="true">
        <Image
          src="/videos/recruitiq-hero.webp"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className={styles.heroPoster}
        />
        <video
          ref={videoRef}
          className={styles.heroVideo}
          src={shouldLoadVideo ? heroVideoUrl : undefined}
          poster="/videos/recruitiq-hero.webp"
          autoPlay
          muted
          loop
          playsInline
          preload={shouldLoadVideo ? "auto" : "none"}
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEmptied={() => setPlaying(false)}
          onError={() => {
            if (!videoRef.current?.getAttribute("src")) return;
            setFailed(true);
            setPlaying(false);
          }}
        />
      </div>
      <button
        className={styles.videoToggle}
        type="button"
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={togglePlayback}
      >
        {playing ? (
          <Pause aria-hidden="true" size={17} />
        ) : (
          <Play aria-hidden="true" size={17} />
        )}
      </button>
    </>
  );
}

export function IndustryExplorer() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);

  const scrollTrack = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.78, 260),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  const handleTrackKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollTrack(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollTrack(1);
    }
  };

  return (
    <div className={styles.industryExplorer}>
      <div className={styles.carouselControls}>
        {!expanded && (
          <>
            <button
              className={styles.carouselArrow}
              type="button"
              aria-label="Scroll to previous industries"
              onClick={() => scrollTrack(-1)}
            >
              <ArrowLeft aria-hidden="true" size={19} />
            </button>
            <button
              className={styles.carouselArrow}
              type="button"
              aria-label="Scroll to next industries"
              onClick={() => scrollTrack(1)}
            >
              <ArrowRight aria-hidden="true" size={19} />
            </button>
          </>
        )}
        <button
          className={styles.viewAllButton}
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Show carousel" : "View all industries"}
        </button>
      </div>
      <div
        className={`${styles.industryTrack} ${expanded ? styles.industryGrid : ""}`}
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Explore industries. Use the left and right arrow keys to scroll."
        onKeyDown={handleTrackKey}
      >
        {industries.map(({ name, icon: Icon }, index) => (
          <article
            className={styles.industryCard}
            data-tone={index % 4}
            key={name}
          >
            <div className={styles.industryVisual} aria-hidden="true">
              <span className={styles.industryIcon}>
                <Icon size={34} strokeWidth={1.6} />
              </span>
              <span className={styles.industryName}>{name}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function SkillAnalysisDemo() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const demoRef = useRef<HTMLElement>(null);
  const example = examples[index]!;
  const matchPercentage = Math.round(
    (example.skills.length / (example.skills.length + 1)) * 100,
  );
  const isPaused =
    pausedByUser || hovering || focused || !visible || reducedMotion;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const node = demoRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry?.isIntersecting ?? false),
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const intervalId = window.setInterval(() => {
      setIndex((current) => (current + 1) % examples.length);
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  const moveExample = useCallback((direction: -1 | 1) => {
    setIndex((current) => (current + direction + examples.length) % examples.length);
  }, []);

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  return (
    <section
      className={styles.analysisCard}
      aria-label="Illustrative skill coverage example"
      ref={demoRef}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
    >
      <div className={styles.analysisCardHeader}>
        <div>
          <span className={styles.exampleLabel}>Illustrative example</span>
          <p>Skill coverage is the share of listed role skills shown as a match.</p>
        </div>
        <span className={styles.exampleCounter}>
          {String(index + 1).padStart(2, "0")} / {String(examples.length).padStart(2, "0")}
        </span>
      </div>
      <div className={styles.analysisBody} key={example.role}>
        <div className={styles.roleSummary}>
          <span className={styles.roleIndustry}>{example.industry}</span>
          <h3>{example.role}</h3>
          <div className={styles.skillList}>
            {example.skills.map((skill) => (
              <span className={styles.matchedSkill} key={skill}>
                <Check aria-hidden="true" size={14} />
                {skill}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.coverageSummary}>
          <div
            className={styles.coverageRing}
            role="img"
            aria-label={`${matchPercentage}% illustrative skill coverage`}
            style={{ "--coverage": `${matchPercentage}%` } as CSSProperties}
          >
            <span>{matchPercentage}%</span>
          </div>
          <span className={styles.coverageLabel}>Skill coverage</span>
          <span className={styles.coverageCount}>
            {example.skills.length} of {example.skills.length + 1} listed skills
          </span>
        </div>
      </div>
      <div className={styles.nextSkill}>
        <div className={styles.nextSkillTitle}>
          <Lightbulb aria-hidden="true" size={18} />
          <span>One skill to explore</span>
        </div>
        <strong>{example.missing}</strong>
        <p>{example.suggestion}</p>
      </div>
      <p className={styles.exampleDisclaimer}>
        Examples only. This illustrates skill coverage; it uses no applicant data
        and does not make hiring decisions.
      </p>
      <div className={styles.analysisControls} aria-label="Example controls">
        <button
          type="button"
          className={styles.carouselArrow}
          aria-label="Previous example"
          onClick={() => moveExample(-1)}
        >
          <ArrowLeft aria-hidden="true" size={18} />
        </button>
        <button
          type="button"
          className={styles.pauseButton}
          aria-pressed={pausedByUser}
          aria-label={
            pausedByUser ? "Resume automatic examples" : "Pause automatic examples"
          }
          onClick={() => setPausedByUser((value) => !value)}
        >
          {pausedByUser ? (
            <Play aria-hidden="true" size={15} />
          ) : (
            <Pause aria-hidden="true" size={15} />
          )}
          {pausedByUser ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          className={styles.carouselArrow}
          aria-label="Next example"
          onClick={() => moveExample(1)}
        >
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </section>
  );
}
