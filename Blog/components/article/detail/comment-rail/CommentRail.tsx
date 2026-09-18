import { MessageSquare } from 'lucide-react';
import styles from './CommentRail.module.css';

interface CommentRailProps {
  count: number;
  onOpen: () => void;
}

export function CommentRail({ count, onOpen }: CommentRailProps) {
  return (
    <button className={styles.rail} onClick={onOpen} aria-label="Open comments">
      <div className={styles.content}>
        <MessageSquare size={20} className={styles.icon} />
        <span className={`${styles.count} font-mono`}>{count}</span>
      </div>
    </button>
  );
}
