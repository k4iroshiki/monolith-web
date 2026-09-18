import styles from './Newslatter.module.css';

export function Newslatter() {
  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <h2 className={`${styles.title} font-zzz`}>Join the Newsletter</h2>
        <p className={`${styles.description} font-body`}>
          Get updates on new articles, design resources, and development notes.
        </p>
        <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
          <input 
            type="email" 
            placeholder="Your email address" 
            className={`${styles.input} font-body`}
            required
          />
          <button type="submit" className={`${styles.button} font-mono`}>
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
