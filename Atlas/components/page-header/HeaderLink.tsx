import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './PageHeader.module.css';

interface HeaderLinkProps {
  href: string;
  children: ReactNode;
  'aria-label'?: string;
}

/** Aksi utama halaman di dalam PageHeader (navigasi, jadi Link, bukan button). */
export function HeaderLink({ href, children, ...rest }: HeaderLinkProps) {
  return (
    <Link href={href} className={styles.actionLink} {...rest}>
      {children}
    </Link>
  );
}
