"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { AtlasLogoFull } from "@kairoshi/ui";
import { loginAction, type LoginState } from "@/lib/actions";
import { DrawBorder } from "@/components/motion/DrawBorder";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { MOTION } from "@/components/motion/tokens";
import { ForgotPasswordFlow } from "./ForgotPassword";
import styles from "./LoginForm.module.css";

const initialState: LoginState = {};

type View = "login" | "forgot";

const SHOWCASE_CARDS = [
  {
    icon: FileText,
    title: "Publish & bilingual",
    desc: "Draft, edit, and ship ID/EN articles.",
  },
  {
    icon: Inbox,
    title: "Messages & reports",
    desc: "Triage contact inquiries and bug reports.",
  },
  {
    icon: BarChart3,
    title: "Daily visitors",
    desc: "Track estimated unique traffic across sites.",
  },
] as const;

function mapLoginError(rawError?: string): { message: string; isNetwork: boolean } {
  if (!rawError) return { message: "", isNetwork: false };
  const lower = rawError.toLowerCase();
  if (lower.includes("429") || lower.includes("too many") || lower.includes("rate")) {
    return { message: "Too many attempts, try again in a minute", isNetwork: false };
  }
  if (
    lower.includes("network") ||
    lower.includes("econnrefused") ||
    lower.includes("timeout") ||
    lower.includes("fetch") ||
    lower.includes("unavailable")
  ) {
    return {
      message: "Unable to reach the server. Check your connection and try again.",
      isNetwork: true,
    };
  }
  if (lower.includes("required")) {
    return { message: "Email and password are required.", isNetwork: false };
  }
  return { message: "Email or password is incorrect", isNetwork: false };
}

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [view, setView] = useState<View>("login");
  const [notice, setNotice] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view === "login") emailRef.current?.focus();
  }, [view]);

  const shake = useCallback(() => {
    const el = shellRef.current;
    if (!el) return;
    el.classList.remove(styles.shake);
    void el.offsetWidth;
    el.classList.add(styles.shake);
  }, []);

  useEffect(() => {
    if (state.error) shake();
  }, [state.error, shake]);

  const openForgot = () => {
    setNotice(null);
    setClientError(null);
    setView("forgot");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    setClientError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    if (!email || !password) {
      e.preventDefault();
      setClientError("Email and password are required.");
      shake();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      e.preventDefault();
      setClientError("Enter a valid email address.");
      shake();
    }
  };

  const handlePasswordKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(e.getModifierState("CapsLock"));
  };

  const mappedServerError = mapLoginError(state.error);
  const activeError = clientError ?? (mappedServerError.message || null);
  const showRetry = !clientError && mappedServerError.isNetwork;

  return (
    <div ref={shellRef} className={styles.shell}>
      <DrawBorder duration={0.45} delay={0} radius={16} />

      {/* ── Panel Kiri: Form ──────────────────────────────────────────────── */}
      <section className={styles.formPane} aria-label="Sign in form">
        <div className={styles.formInner}>
          <Reveal delay={0.05} duration={MOTION.duration.base} y={6}>
            <div className={styles.brand}>
              <AtlasLogoFull className={styles.brandLogo} aria-label="Atlas" />
            </div>
          </Reveal>

          {view === "forgot" ? (
            <ForgotPasswordFlow
              onBackToLogin={() => setView("login")}
              onFinished={() => {
                setNotice("Password updated. Sign in with your new password.");
                setView("login");
              }}
              onError={shake}
            />
          ) : (
            <>
              <div className={styles.headingArea}>
                <SplitText text="Sign in" as="h1" className={styles.title} delay={0.1} />
                <Reveal delay={0.2} duration={MOTION.duration.base} y={6}>
                  <p className={styles.subtitle}>
                    Administrator access for the Kairoshi ecosystem.
                  </p>
                </Reveal>
              </div>

              {notice && (
                <div className={styles.noticeArea} role="status">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}

              <form
                ref={formRef}
                action={formAction}
                onSubmit={handleSubmit}
                className={styles.form}
                noValidate
              >
                <Reveal delay={0.24} duration={MOTION.duration.base} y={8}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="email" className={styles.label}>
                      Email
                    </label>
                    <div
                      className={`${styles.inputWrapper} ${
                        focusedField === "email" ? styles.inputWrapperFocused : ""
                      } ${activeError ? styles.inputWrapperError : ""}`}
                    >
                      <Mail size={16} className={styles.inputIcon} aria-hidden="true" />
                      <input
                        ref={emailRef}
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        autoCapitalize="off"
                        spellCheck={false}
                        disabled={isPending}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() => setFocusedField(null)}
                        onChange={() => clientError && setClientError(null)}
                        className={styles.input}
                        placeholder="admin@kairoshi.dev"
                      />
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={0.3} duration={MOTION.duration.base} y={8}>
                  <div className={styles.fieldGroup}>
                    <div className={styles.labelRow}>
                      <label htmlFor="password" className={styles.label}>
                        Password
                      </label>
                      <button
                        type="button"
                        className={styles.forgotLink}
                        onClick={openForgot}
                        disabled={isPending}
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div
                      className={`${styles.inputWrapper} ${
                        focusedField === "password" ? styles.inputWrapperFocused : ""
                      } ${activeError ? styles.inputWrapperError : ""}`}
                    >
                      <Lock size={16} className={styles.inputIcon} aria-hidden="true" />
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        disabled={isPending}
                        onFocus={() => setFocusedField("password")}
                        onBlur={() => {
                          setFocusedField(null);
                          setCapsLockOn(false);
                        }}
                        onKeyUp={handlePasswordKey}
                        onKeyDown={handlePasswordKey}
                        onChange={() => clientError && setClientError(null)}
                        className={`${styles.input} ${styles.inputPassword}`}
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className={styles.eyeButton}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {capsLockOn && (
                      <p className={styles.capsHint} role="status">
                        Caps Lock is on
                      </p>
                    )}
                  </div>
                </Reveal>

                <div
                  className={`${styles.errorArea} ${activeError ? styles.errorAreaVisible : ""}`}
                  role="alert"
                  aria-live="polite"
                >
                  {activeError && (
                    <>
                      <AlertCircle size={14} aria-hidden="true" />
                      <span className={styles.errorText}>{activeError}</span>
                      {showRetry && (
                        <button
                          type="button"
                          className={styles.retryButton}
                          onClick={() => formRef.current?.requestSubmit()}
                          disabled={isPending}
                        >
                          Retry
                        </button>
                      )}
                    </>
                  )}
                </div>

                <Reveal delay={0.36} duration={MOTION.duration.base} y={8}>
                  <button
                    type="submit"
                    disabled={isPending}
                    className={`${styles.submitButton} ${
                      isPending ? styles.submitButtonLoading : ""
                    }`}
                    id="login-submit-btn"
                  >
                    {isPending ? (
                      <>
                        <Loader2 size={16} className={styles.spinner} aria-hidden="true" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign in</span>
                        <ArrowRight size={16} className={styles.arrowIcon} aria-hidden="true" />
                      </>
                    )}
                  </button>
                </Reveal>
              </form>
            </>
          )}
        </div>
      </section>

      {/* ── Panel Kanan: Showcase Aurora ─────────────────────────────────── */}
      <aside className={styles.showcasePane} aria-label="Atlas overview">
        <div aria-hidden="true" className={styles.showcaseAurora}>
          <span className={styles.blobPrimary} />
          <span className={styles.blobSecondary} />
          <span className={styles.blobAccent} />
        </div>
        <div aria-hidden="true" className={styles.showcaseNoise} />

        <div className={styles.showcaseContent}>
          <Reveal delay={0.14} duration={MOTION.duration.base} y={6}>
            <span className={styles.pill}>CONTROL CENTER</span>
          </Reveal>

          <div className={styles.showcaseHero}>
            <SplitText
              text="One workspace for everything you publish."
              as="h2"
              className={styles.showcaseTitle}
              delay={0.18}
            />
            <Reveal delay={0.32} duration={MOTION.duration.base} y={8}>
              <p className={styles.showcaseDesc}>
                Manage articles, series, incoming messages, and daily visitors from a single
                console.
              </p>
            </Reveal>
          </div>

          <ul className={styles.featureList} role="list">
            {SHOWCASE_CARDS.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className={styles.featureItem}>
                <Reveal delay={0.38 + i * 0.07} duration={MOTION.duration.base} y={8}>
                  <div className={styles.featureCard}>
                    <div className={styles.featureIcon}>
                      <Icon size={16} aria-hidden="true" />
                    </div>
                    <div className={styles.featureBody}>
                      <p className={styles.featureTitle}>{title}</p>
                      <p className={styles.featureDesc}>{desc}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
