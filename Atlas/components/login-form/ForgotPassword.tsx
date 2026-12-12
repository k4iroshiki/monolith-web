"use client";

import { useActionState, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock, Mail,
} from "lucide-react";
import {
  requestResetCodeAction,
  verifyResetCodeAction,
  resetPasswordAction,
  type RequestCodeState,
  type VerifyCodeState,
  type ResetPasswordState,
} from "@/lib/password-reset";
import styles from "./LoginForm.module.css";

type Step = "request" | "verify" | "reset" | "done";

const RESEND_COOLDOWN_SECONDS = 60;

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

const HEADINGS: Record<Step, { title: string; subtitle: string }> = {
  request: { title: "Reset password", subtitle: "Enter your admin email to receive a verification code" },
  verify:  { title: "Check your email", subtitle: "Enter the 6-digit code we sent you" },
  reset:   { title: "New password", subtitle: "Choose a new password for your account" },
  done:    { title: "Password updated", subtitle: "You can now sign in with your new password" },
};

/* ─── Shared bits ───────────────────────────────────────────────────────── */

function Field({
  id, label, Icon, hasError, children,
}: { id: string; label: string; Icon: LucideIcon; hasError?: boolean; children: ReactNode }) {
  return (
    <div className={styles.fieldGroup}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <div className={cx(styles.inputWrapper, hasError && styles.inputWrapperError)}>
        <Icon size={16} className={styles.inputIcon} />
        {children}
      </div>
    </div>
  );
}

function FormError({ message }: { message?: string }) {
  return (
    <div className={cx(styles.errorArea, message && styles.errorAreaVisible)} role="alert">
      {message && (
        <>
          <AlertCircle size={14} />
          <span>{message}</span>
        </>
      )}
    </div>
  );
}

function SubmitButton({
  pending, pendingLabel, children,
}: { pending: boolean; pendingLabel: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cx(styles.submitButton, pending && styles.submitButtonLoading)}
    >
      {pending ? (
        <>
          <Loader2 size={18} className={styles.spinner} />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <>
          {children}
          <ArrowRight size={18} className={styles.arrowIcon} />
        </>
      )}
    </button>
  );
}

function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={styles.backButton} onClick={onClick}>
      <ArrowLeft size={14} />
      {children}
    </button>
  );
}

/* ─── Step 1: request code ──────────────────────────────────────────────── */

function RequestStep({
  defaultEmail, onSuccess, onError, onBack,
}: { defaultEmail: string; onSuccess: (email: string) => void; onError: () => void; onBack: () => void }) {
  const [state, action, pending] = useActionState(requestResetCodeAction, {} as RequestCodeState);

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => { if (state.ok && state.email) onSuccess(state.email); }, [state]);
  useEffect(() => { if (state.error) onError(); }, [state]);
  /* eslint-enable react-hooks/exhaustive-deps */

  return (
    <>
      <form action={action} className={styles.form} noValidate>
        <Field id="reset-email" label="Email" Icon={Mail} hasError={!!state.error}>
          <input
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            disabled={pending}
            defaultValue={state.email ?? defaultEmail}
            className={styles.input}
            placeholder="admin@kairoshi.dev"
          />
        </Field>
        <FormError message={state.error} />
        <SubmitButton pending={pending} pendingLabel="Sending code…">
          <span>Send Code</span>
        </SubmitButton>
      </form>
      <BackButton onClick={onBack}>Back to sign in</BackButton>
    </>
  );
}

/* ─── Step 2: verify code ───────────────────────────────────────────────── */

function VerifyStep({
  email, onSuccess, onError, onRestart,
}: { email: string; onSuccess: (token: string) => void; onError: () => void; onRestart: () => void }) {
  const [state, action, pending] = useActionState(verifyResetCodeAction, {} as VerifyCodeState);
  const [resendState, resendAction, resending] = useActionState(requestResetCodeAction, {} as RequestCodeState);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => { if (state.ok && state.resetToken) onSuccess(state.resetToken); }, [state]);
  useEffect(() => { if (state.error) onError(); }, [state]);
  /* eslint-enable react-hooks/exhaustive-deps */

  // Hitung mundur tombol "Resend"
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => { if (resendState.ok) setCooldown(RESEND_COOLDOWN_SECONDS); }, [resendState]);

  return (
    <>
      <form action={action} className={styles.form} noValidate>
        <input type="hidden" name="email" value={email} />
        <Field id="reset-code" label="Verification code" Icon={KeyRound} hasError={!!state.error}>
          <input
            id="reset-code"
            name="code"
            type="text"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            autoComplete="one-time-code"
            autoFocus
            disabled={pending}
            onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, ""); }}
            className={cx(styles.input, styles.codeInput)}
            placeholder="000000"
          />
        </Field>
        <p className={styles.helperText}>
          Sent to <strong>{email}</strong>. The code expires in 10 minutes. Check your spam folder if it does not arrive.
        </p>
        <FormError message={state.error} />
        <SubmitButton pending={pending} pendingLabel="Verifying…">
          <span>Verify Code</span>
        </SubmitButton>
      </form>

      {/* Form terpisah (bukan nested) untuk kirim ulang kode */}
      <form action={resendAction} className={styles.resendRow}>
        <input type="hidden" name="email" value={email} />
        <button type="submit" className={styles.linkButton} disabled={cooldown > 0 || resending}>
          {resending ? "Sending…" : cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
        </button>
        <button type="button" className={styles.linkButton} onClick={onRestart}>Use a different email</button>
      </form>
      {resendState.ok && <p className={styles.helperText} role="status">A new code was sent.</p>}
      {resendState.error && <p className={styles.helperError} role="alert">{resendState.error}</p>}
    </>
  );
}

/* ─── Step 3: set new password ──────────────────────────────────────────── */

function ResetStep({
  resetToken, onSuccess, onExpired, onError,
}: { resetToken: string; onSuccess: () => void; onExpired: () => void; onError: () => void }) {
  const [state, action, pending] = useActionState(resetPasswordAction, {} as ResetPasswordState);
  const [show, setShow] = useState(false);

  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => { if (state.ok) onSuccess(); }, [state]);
  useEffect(() => { if (state.expired) onExpired(); }, [state]);
  useEffect(() => { if (state.error) onError(); }, [state]);
  /* eslint-enable react-hooks/exhaustive-deps */

  const type = show ? "text" : "password";

  return (
    <form action={action} className={styles.form} noValidate>
      <input type="hidden" name="resetToken" value={resetToken} />

      <Field id="new-password" label="New password" Icon={Lock} hasError={!!state.error}>
        <input
          id="new-password"
          name="password"
          type={type}
          autoComplete="new-password"
          autoFocus
          disabled={pending}
          className={cx(styles.input, styles.inputPassword)}
          placeholder="At least 12 characters"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className={styles.eyeButton}
          aria-label={show ? "Hide passwords" : "Show passwords"}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </Field>

      <Field id="confirm-password" label="Confirm password" Icon={Lock} hasError={!!state.error}>
        <input
          id="confirm-password"
          name="confirm"
          type={type}
          autoComplete="new-password"
          disabled={pending}
          className={styles.input}
          placeholder="Repeat the password"
        />
      </Field>

      <FormError message={state.error} />
      <SubmitButton pending={pending} pendingLabel="Updating…">
        <span>Update Password</span>
      </SubmitButton>
    </form>
  );
}

/* ─── Flow container ────────────────────────────────────────────────────── */

interface ForgotPasswordFlowProps {
  /** Kembali ke form login tanpa pesan */
  onBackToLogin: () => void;
  /** Selesai reset → kembali ke login dengan notice sukses */
  onFinished: () => void;
  /** Dipanggil saat ada error, dipakai parent untuk animasi shake */
  onError: () => void;
}

export function ForgotPasswordFlow({ onBackToLogin, onFinished, onError }: ForgotPasswordFlowProps) {
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");

  const heading = HEADINGS[step];

  const restart = () => {
    setResetToken("");
    setStep("request");
  };

  return (
    <>
      <div className={styles.headingArea}>
        <h1 className={styles.title}>{heading.title}</h1>
        <p className={styles.subtitle}>{heading.subtitle}</p>
      </div>

      {step === "request" && (
        <RequestStep
          defaultEmail={email}
          onSuccess={(e) => { setEmail(e); setStep("verify"); }}
          onError={onError}
          onBack={onBackToLogin}
        />
      )}

      {step === "verify" && (
        <VerifyStep
          email={email}
          onSuccess={(token) => { setResetToken(token); setStep("reset"); }}
          onError={onError}
          onRestart={restart}
        />
      )}

      {step === "reset" && (
        <ResetStep
          resetToken={resetToken}
          onSuccess={() => { setResetToken(""); setStep("done"); }}
          onExpired={restart}
          onError={onError}
        />
      )}

      {step === "done" && (
        <div className={styles.successBox} role="status">
          <CheckCircle2 size={40} className={styles.successIcon} />
          <button type="button" className={styles.submitButton} onClick={onFinished}>
            <span>Back to Sign In</span>
            <ArrowRight size={18} className={styles.arrowIcon} />
          </button>
        </div>
      )}
    </>
  );
}