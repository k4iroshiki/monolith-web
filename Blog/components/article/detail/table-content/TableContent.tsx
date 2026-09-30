'use client';

import { useEffect, useState } from 'react';
import styles from './TableContent.module.css';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableContentProps {
  items: TocItem[];
}

export function TableContent({ items }: TableContentProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '0px 0px -80% 0px' }
    );

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav className={styles.toc} aria-label="Table of contents">
      <h4 className={`${styles.title} font-zzz`}>On this page</h4>
      <ul className={styles.list}>
        {items.map((item) => (
          <li 
            key={item.id} 
            className={styles.listItem}
            style={{ paddingLeft: `${(item.level - 2) * 1}rem` }}
          >
            <a
              href={`#${item.id}`}
              className={`${styles.link} ${activeId === item.id ? styles.active : ''} font-body`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
