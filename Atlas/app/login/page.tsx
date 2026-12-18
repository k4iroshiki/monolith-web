import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form/LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sign In · Atlas",
  description: "Administrator login for Atlas control center.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={styles.aurora}>
        <span className={styles.auroraA} />
        <span className={styles.auroraB} />
      </div>
      <main className={styles.main}>
        <LoginForm />
      </main>
    </div>
  );
}
