import { X, Filter } from 'lucide-react';
import { useState, useEffect } from 'react';
import styles from './FilterDrawer.module.css';

interface FilterDrawerProps {
  children: React.ReactNode;
}

export function FilterDrawer({ children }: FilterDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Prevent scrolling when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      <button 
        className={styles.trigger}
        onClick={() => setIsOpen(true)}
      >
        <Filter size={16} />
        <span>Filters</span>
      </button>

      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)}>
          <div 
            className={styles.drawer} 
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.header}>
              <h2 className={`${styles.title} font-zzz`}>Filters</h2>
              <button 
                className={styles.closeBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Close filters"
              >
                <X size={24} />
              </button>
            </div>
            <div className={styles.content}>
              {children}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
