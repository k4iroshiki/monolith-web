import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.iconBox}>
        <Compass size={28} />
      </div>

      <span className={`${styles.code} font-mono`}>404</span>

      <h1 className={`${styles.title} font-zzz`}>This entry doesn&apos;t exist.</h1>

      <p className={`${styles.subtitle} font-body`}>
        The page you&apos;re looking for was moved, renamed, or never published.
        Check the URL, or head back to the journal.
      </p>

      <div className={styles.ctaRow}>
        <Link href="/" className={styles.ctaPrimary}>
          <ArrowLeft size={18} />
          <span>Back to Home</span>
        </Link>
        <Link href="/articles" className={styles.ctaSecondary}>
          <span>Browse all entries</span>
        </Link>
      </div>
    </div>
  );
}