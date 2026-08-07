"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lock, User, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { loginAction, LoginState } from "@/lib/actions";
import styles from "./LoginForm.module.css";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<"username" | "password" | null>(null);
  const usernameRef = useRef<HTMLInputElement>(null);

  // Auto-focus username on mount
  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  // Shake card on error
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.error && cardRef.current) {
      cardRef.current.classList.remove(styles.shake);
      // Force reflow to restart animation
      void cardRef.current.offsetWidth;
      cardRef.current.classList.add(styles.shake);
    }
  }, [state.error]);

  return (
    <div ref={cardRef} className={styles.card}>
      {/* Logo */}
      <div className={styles.logoArea}>
        <div className={styles.logoIcon}>
          <span className={styles.logoLetter}>K</span>
        </div>
        <span className={styles.logoName}>Kairoshi</span>
      </div>

      {/* Heading */}
      <div className={styles.headingArea}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Administrator access only</p>
      </div>

      {/* Form */}
      <form action={formAction} className={styles.form} noValidate>

        {/* Username field */}
        <div className={styles.fieldGroup}>
          <label htmlFor="username" className={styles.label}>Username</label>
          <div className={`${styles.inputWrapper} ${focusedField === "username" ? styles.inputWrapperFocused : ""} ${state.error ? styles.inputWrapperError : ""}`}>
            <User size={16} className={styles.inputIcon} />
            <input
              ref={usernameRef}
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="off"
              spellCheck={false}
              disabled={isPending}
              onFocus={() => setFocusedField("username")}
              onBlur={() => setFocusedField(null)}
              className={styles.input}
              placeholder="admin username"
            />
          </div>
        </div>

        {/* Password field */}
        <div className={styles.fieldGroup}>
          <label htmlFor="password" className={styles.label}>Password</label>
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
        <div className={`${styles.errorArea} ${state.error ? styles.errorAreaVisible : ""}`}>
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

      {/* Footer note */}
      <p className={styles.footerNote}>
        <Lock size={12} />
        Private access — unauthorized entry is prohibited
      </p>
    </div>
  );
}
