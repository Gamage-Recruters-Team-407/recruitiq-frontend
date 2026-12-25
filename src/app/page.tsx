import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  Compass,
} from "lucide-react";
import {
  CurrentYear,
  HeroVideo,
  IndustryExplorer,
  ScrollIndicator,
  SiteHeader,
  SkillAnalysisDemo,
} from "./homepage-interactions";
import styles from "./recruitiq-home.module.css";

export const metadata: Metadata = {
  title: "RecruitIQ | Talent Meets Opportunity",
  description:
    "Discover opportunities and build your career with RecruitIQ, Sri Lanka's AI-powered recruitment platform.",
};

const steps = [
  {
    icon: BookOpenCheck,
    title: "Build your profile.",
    description: "Bring your experience and skills together.",
  },
  {
    icon: Compass,
    title: "Compare opportunities.",
    description: "See where your skills align with a role.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Apply or grow your skills.",
    description: "Choose your next step with confidence.",
  },
];

export default function Home() {
  return (
    <div className={styles.page} id="top">
      <SiteHeader />
      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <HeroVideo />
          <div className={styles.heroShade} aria-hidden="true" />
          <div className={styles.heroContent}>
            <h1 id="hero-title">Talent Meets Opportunity</h1>
            <p>Smarter hiring. Better careers. Powered by AI.</p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryButton} href="/jobs">
                Explore Jobs
                <ArrowUpRight aria-hidden="true" size={18} />
              </Link>
              <Link className={styles.secondaryButton} href="#employers">
                I’m Hiring
              </Link>
            </div>
          </div>
          <ScrollIndicator />
        </section>

        <section
          className={styles.industriesSection}
          id="industries"
          aria-labelledby="industries-title"
        >
          <div className={styles.sectionContainer}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.eyebrow}>Find your field</span>
                <h2 id="industries-title">Explore industries</h2>
              </div>
              <Link className={styles.textLink} href="/jobs">
                Browse all jobs <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </div>
            <IndustryExplorer />
          </div>
        </section>

        <section
          className={styles.stepsSection}
          id="how"
          aria-labelledby="steps-title"
        >
          <div className={styles.sectionContainer}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.eyebrow}>A clearer next step</span>
                <h2 id="steps-title">How it works</h2>
              </div>
            </div>
            <ol className={styles.stepsList}>
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li className={styles.stepCard} key={title}>
                  <span className={styles.stepNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.stepIcon}>
                    <Icon aria-hidden="true" size={25} strokeWidth={1.8} />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          className={styles.analysisSection}
          id="skill-analysis"
          aria-labelledby="analysis-title"
        >
          <div className={styles.sectionContainer}>
            <div className={styles.analysisIntro}>
              <span className={styles.eyebrow}>Skills, made visible</span>
              <h2 id="analysis-title">See your strengths. Find your next skill.</h2>
              <p>
                A simple way to explore how experience can connect to a role.
              </p>
            </div>
            <SkillAnalysisDemo />
          </div>
        </section>

        <section
          className={styles.pathwaysSection}
          id="employers"
          aria-label="For candidates and employers"
        >
          <div className={styles.sectionContainer}>
            <div className={styles.pathwayGrid}>
              <article className={`${styles.pathwayCard} ${styles.candidateCard}`}>
                <Image
                  src="/videos/recruitiq-hero.webp"
                  alt=""
                  fill
                  sizes="(max-width: 760px) 100vw, 50vw"
                  className={styles.pathwayPhoto}
                />
                <div className={styles.pathwayPhotoShade} aria-hidden="true" />
                <div className={styles.pathwayContent}>
                  <span className={styles.pathwayEyebrow}>For candidates</span>
                  <h2>Make your next move count.</h2>
                  <p>Find roles that fit where you want to go.</p>
                  <Link className={styles.pathwayButton} href="/register">
                    Create your profile
                    <ArrowUpRight aria-hidden="true" size={17} />
                  </Link>
                </div>
              </article>
              <article className={`${styles.pathwayCard} ${styles.employerCard}`}>
                <div className={styles.employerArtwork} aria-hidden="true">
                  <div className={styles.employerArtworkMark}>
                    <Building2 size={30} strokeWidth={1.7} />
                  </div>
                  <div className={styles.employerArtworkLine} />
                  <div className={styles.employerArtworkLine} />
                  <div className={styles.employerArtworkLine} />
                  <span className={styles.employerArtworkDot} />
                </div>
                <div className={styles.pathwayContent}>
                  <span className={styles.pathwayEyebrow}>For employers</span>
                  <h2>Meet people ready to grow.</h2>
                  <p>Bring the right skills closer to your team.</p>
                  <Link className={styles.pathwayButton} href="/company-registration">
                    Register your company
                    <ArrowUpRight aria-hidden="true" size={17} />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.finalCta} aria-labelledby="cta-title">
          <div className={styles.sectionContainer}>
            <div>
              <span className={styles.eyebrow}>Your next chapter</span>
              <h2 id="cta-title">Talent Meets Opportunity.</h2>
            </div>
            <Link className={styles.ctaButton} href="/jobs">
              Explore jobs <ArrowUpRight aria-hidden="true" size={18} />
            </Link>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link className={styles.footerBrand} href="#top" aria-label="RecruitIQ home">
            <Image
              src="/recruitiq-logo.png"
              alt=""
              width={2000}
              height={500}
              sizes="128px"
              className={styles.footerLogo}
            />
          </Link>
          <span className={styles.copyright}>
            © <CurrentYear /> RecruitIQ
          </span>
          <nav className={styles.footerLinks} aria-label="Footer">
            <Link href="/contact">Contact</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
