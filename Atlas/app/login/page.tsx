import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form/LoginForm";
import { AtlasBackground } from "@/components/background-effect/AtlasBackground";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sign In · Atlas",
  description: "Administrator login for Atlas control center.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className={styles.page}>
      <AtlasBackground />
      <main className={styles.main}>
        <LoginForm />
      </main>
    </div>
  );
}
