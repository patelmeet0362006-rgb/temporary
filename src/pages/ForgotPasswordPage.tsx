import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Button } from '../components/ui/Button';
import { forgotPasswordRequest } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setFormError(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setFieldError('Enter the email address registered with your account.');
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setFieldError('Enter a valid email address.');
      return;
    }
    if (submitting) return;

    setSubmitting(true);
    try {
      const response = await forgotPasswordRequest(email.trim());
      setSuccessMessage(response.message || 'If the account exists, a reset link has been sent.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email and we will send password recovery instructions."
      footer={
        <Link to="/login" className="font-medium text-[#254E8A] hover:text-[#1C3D6E] hover:underline">
          &larr; Return to Sign in
        </Link>
      }
    >
      {formError && (
        <div
          role="alert"
          className="mb-5 bg-[#FEF3F2] border border-[#FECACA] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] text-[#B42318]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] text-[#166534]"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="reset-email" className="block text-[13px] font-medium text-[#161920] mb-1.5">
            Email address <span className="text-[#B42318]">*</span>
          </label>
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldError) setFieldError(null);
            }}
            placeholder="name@company.com"
            aria-invalid={Boolean(fieldError)}
            className={`w-full h-10 px-3 text-[13px] text-[#161920] placeholder:text-[#94A3B8] bg-white border rounded-[6px] transition-colors focus:outline-none focus:ring-[3px] ${
              fieldError
                ? 'border-[#B42318] focus:ring-[#B42318]/12'
                : 'border-[#E2E4E9] hover:border-[#CBCFD8] focus:border-[#254E8A] focus:ring-[#254E8A]/12'
            }`}
          />
          {fieldError && <p className="mt-1 text-[12px] text-[#B42318]">{fieldError}</p>}
        </div>

        <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
          Send Reset Instructions
        </Button>
      </form>
    </AuthLayout>
  );
}
