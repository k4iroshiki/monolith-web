"use client";

import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import homeStyles from "../Home.module.css";
import styles from "./error.module.css";

export default function AboutError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useOracleTranslation();
  const e = t.aboutPage.error;

  return (
    <div className={homeStyles.homeShell}>
      <div className={homeStyles.contentColumn}>
        <section className={styles.wrapper} role="alert">
          <span className={`${styles.eyebrow} font-mono`}>ERROR</span>
          <h1 className={`${styles.title} font-display`}>{e.title}</h1>
          <p className={styles.message}>{e.message}</p>
          <button type="button" onClick={reset} className={styles.retryBtn}>
            {e.retry}
          </button>
        </section>
      </div>
    </div>
  );
}
