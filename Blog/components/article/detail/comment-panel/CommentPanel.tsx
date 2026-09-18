import { X, MessageSquare } from 'lucide-react';
import styles from './CommentPanel.module.css';
import { useState } from 'react';

interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

interface CommentPanelProps {
  isOpen: boolean;
  onClose: () => void;
  comments: Comment[];
  isLoggedIn?: boolean;
}

export function CommentPanel({ isOpen, onClose, comments, isLoggedIn = false }: CommentPanelProps) {
  const [newComment, setNewComment] = useState('');

  return (
    <>
      {/* Overlay for mobile/closing */}
      {isOpen && <div className={styles.overlay} onClick={onClose} />}

      {/* Panel */}
      <div className={styles.panel} data-open={isOpen}>
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <MessageSquare size={18} />
            <h3 className={`${styles.title} font-zzz`}>Comments ({comments.length})</h3>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close panel">
            <X size={20} />
          </button>
        </div>

        <div className={styles.content}>
          {isLoggedIn ? (
            <div className={styles.formArea}>
              <textarea
                className={`${styles.textarea} font-body`}
                placeholder="Leave a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
              />
              <button className={`${styles.submitBtn} font-mono`} disabled={!newComment.trim()}>
                Submit
              </button>
            </div>
          ) : (
            <div className={styles.loginPrompt}>
              <p className="font-body">Login to join the discussion</p>
              <button className={`${styles.loginBtn} font-mono`}>Login</button>
            </div>
          )}

          <div className={styles.commentList}>
            {comments.map((comment) => (
              <div key={comment.id} className={styles.commentItem}>
                <div className={styles.commentHeader}>
                  <div className={styles.avatar} />
                  <span className={`${styles.author} font-zzz`}>{comment.author}</span>
                  <span className={`${styles.time} font-mono`}>{comment.createdAt}</span>
                </div>
                <p className={`${styles.commentText} font-body`}>{comment.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
