"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lock, User, AlertCircle, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { loginAction, LoginState } from "@/lib/actions";
import { ForgotPasswordFlow } from "./ForgotPassword";
import styles from "./LoginForm.module.css";

const initialState: LoginState = {};

type View = "login" | "forgot";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [view, setView] = useState<View>("login");
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Auto-focus email setiap kali form login tampil (mount & kembali dari forgot-password)
  useEffect(() => {
    if (view === "login") emailRef.current?.focus();
  }, [view]);

  // Shake card — dipakai login form maupun alur forgot-password
  const shake = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove(styles.shake);
    void el.offsetWidth; // force reflow agar animasi bisa diulang
    el.classList.add(styles.shake);
  }, []);

  useEffect(() => {
    if (state.error) shake();
  }, [state, shake]);

  const openForgot = () => {
    setNotice(null);
    setView("forgot");
  };

  return (
    <div ref={cardRef} className={styles.card}>
      {/* Logo */}
      <div className={styles.logoArea}>
        <div className={styles.logoIcon}>
          <span className={styles.logoLetter}>K</span>
        </div>
        <span className={styles.logoName}>Kairoshi</span>
      </div>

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
          {/* Heading */}
          <div className={styles.headingArea}>
            <h1 className={styles.title}>Welcome back</h1>
            <p className={styles.subtitle}>Administrator access only</p>
          </div>

          {notice && (
            <div className={styles.noticeArea} role="status">
              <CheckCircle2 size={14} />
              <span>{notice}</span>
            </div>
          )}

          {/* Form */}
          <form action={formAction} className={styles.form} noValidate>

            {/* Email field */}
            <div className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.label}>Email</label>
              <div className={`${styles.inputWrapper} ${focusedField === "email" ? styles.inputWrapperFocused : ""} ${state.error ? styles.inputWrapperError : ""}`}>
                <User size={16} className={styles.inputIcon} />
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
                  className={styles.input}
                  placeholder="admin@kairoshi.dev"
                />
              </div>
            </div>

            {/* Password field */}
            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="password" className={styles.label}>Password</label>
                <button
                  type="button"
                  className={styles.forgotLink}
                  onClick={openForgot}
                  disabled={isPending}
                >
                  Forgot password?
                </button>
              </div>
              <div className={`${styles.inputWrapper} ${focusedField === "password" ? styles.inputWrapperFocused : ""} ${state.error ? styles.inputWrapperError : ""}`}>
                <Lock size={16} className={styles.inputIcon} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  disabled={isPending}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  className={`${styles.input} ${styles.inputPassword}`}
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className={styles.eyeButton}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error message */}
            <div className={`${styles.errorArea} ${state.error ? styles.errorAreaVisible : ""}`} role="alert">
              {state.error && (
                <>
                  <AlertCircle size={14} />
                  <span>{state.error}</span>
                </>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isPending}
              className={`${styles.submitButton} ${isPending ? styles.submitButtonLoading : ""}`}
              id="login-submit-btn"
            >
              {isPending ? (
                <>
                  <Loader2 size={18} className={styles.spinner} />
                  <span>Authenticating…</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} className={styles.arrowIcon} />
                </>
              )}
            </button>
          </form>
        </>
      )}

      {/* Footer note */}
      <p className={styles.footerNote}>
        <Lock size={12} />
        Private access — unauthorized entry is prohibited
      </p>
    </div>
  );
}