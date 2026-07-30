import { ArrowDown } from "lucide-react";
import frameImg from "@/assets/images/backgrounds/Frame.png";
import styles from "./Hero.module.css";

/**
 * Hero Section — Visual structure matching the home page hero design mockup.
 * Uses CSS modules (Hero.module.css) for layout structure, custom dimensions, top & bottom film frames, and subtle gradient masks.
 * Uses Tailwind CSS for color tokens, text sizes, and typography consistency.
 * Exactly three title lines: KAIROSHI + GitHub badge, DESIGN ENGINEER, CREATIVE DEVELOPER.
 */
export function Hero() {
  return (
    <section className={`${styles.heroSection} bg-[#111216]`}>
      {/* Top Decorative Background Frame — Structured with dual images side-by-side and a thin black-to-transparent gradient */}
      <div aria-hidden="true" className={styles.frameContainerTop}>
        <div className={styles.gradientOverlayTop} />
        <div className={styles.frameTrackExtra}>
          <img
            src={frameImg.src}
            alt=""
            className={styles.frameImageTop}
          />
          <img
            src={frameImg.src}
            alt=""
            className={styles.frameImageTop}
          />
        </div>
        <div className={styles.frameTrack}>
          <img
            src={frameImg.src}
            alt=""
            className={styles.frameImageTop}
          />
          <img
            src={frameImg.src}
            alt=""
            className={styles.frameImageTop}
          />
        </div>
      </div>

      {/* Main Hero Content */}
      <div className={styles.contentWrapper}>
        {/* Title Block — Exactly 3 lines with refined letter spacing & clear vertical gap */}
        <div className={styles.titleBlock}>
          {/* Line 1: KAIROSHI + GitHub Circle Icon */}
          <div className={styles.titleLine1}>
            <span className="font-heading font-black text-[3.5rem] sm:text-[5.5rem] md:text-[7rem] lg:text-[8.5rem] xl:text-[9.25rem] leading-none tracking-tight uppercase text-white">
              KAIROSHI
            </span>
            <span
              aria-label="GitHub"
              className={`${styles.githubBadge} bg-white text-[#111216]`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className={styles.githubIcon}
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </span>
          </div>

          {/* Line 2: DESIGN ENGINEER */}
          <div className="font-heading font-black text-[3.5rem] sm:text-[5.5rem] md:text-[7rem] lg:text-[8.5rem] xl:text-[9.25rem] leading-none tracking-tight uppercase text-white">
            DESIGN ENGINEER
          </div>

          {/* Line 3: CREATIVE DEVELOPER */}
          <div
  className={`${styles.titleLineCreative} font-heading font-black leading-none tracking-tight uppercase text-white`}>
            CREATIVE DEVELOPER
          </div>
        </div>

        {/* Bottom Description & Actions Block */}
        <div className={styles.bottomBlock}>
          {/* Left Description Text */}
          <div className={styles.descriptionContainer}>
            <p className="font-body text-lg sm:text-xl md:text-2xl lg:text-[1.75rem] font-semibold leading-snug text-white">
              Building tactical digital systems
              <br />
              through precision, motion,
              <br />
              and purposeful interaction.
            </p>
          </div>

          {/* Right Action Buttons */}
          <div className={styles.actionsContainer}>
            <button
              type="button"
              className={`${styles.viewProjectBtn} font-body text-sm sm:text-base font-bold uppercase tracking-widest text-white`}
            >
              VIEW PROJECT
            </button>
            <button
              type="button"
              aria-label="Scroll down"
              className={`${styles.scrollDownBtn} bg-[#F97316] text-white`}
            >
              <ArrowDown className={styles.scrollDownIcon} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className={styles.frameContainerBottom}>
        <div className={styles.frameTrack}>
          <img
            src={frameImg.src}
            alt=""
            className={styles.frameImageBottom}
          />
          <img
            src={frameImg.src}
            alt=""
            className={styles.frameImageBottom}
          />
        </div>
      </div>
    </section>
  );
}
