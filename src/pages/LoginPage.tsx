import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/auth-context';
import { consumeAuthNotice, isBackendConfigured } from '../services/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();
  const { login, enterPreviewSession } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [authNotice] = useState<string | null>(() => consumeAuthNotice());

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'Enter your email address.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Enter your password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Sign in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDashboard = () => {
    enterPreviewSession();
    navigate('/dashboard', { replace: true });
  };

  return (
    <AuthLayout
      title="Sign in to RetailIQ"
      subtitle="Enter your account credentials to access your retail workspace."
      footer={
        <>
          Don&rsquo;t have an account?{' '}
          <Link to="/signup" className="font-medium text-[#7D2435] hover:text-[#641B2A] hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {authNotice && (
        <div
          role="status"
          className="mb-5 bg-[#FBF5EA] border border-[#E2D1B2] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] text-[#57421A]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span className="leading-relaxed">{authNotice}</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mb-5 bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] text-[#A62E37]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span className="leading-relaxed">{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
            Email address <span className="text-[#A62E37]">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="name@company.com"
            aria-invalid={Boolean(fieldErrors.email)}
            className={`w-full h-10 px-3 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] transition-colors focus:outline-none focus:ring-[3px] ${
              fieldErrors.email
                ? 'border-[#A62E37] focus:border-[#A62E37] focus:ring-[#A62E37]/12'
                : 'border-[#E8DDD0] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="text-[13px] font-medium text-[#7D2435]">
              Password <span className="text-[#A62E37]">*</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-[12px] font-medium text-[#7D2435] hover:text-[#641B2A] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Enter your password"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full h-10 pl-3 pr-10 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] transition-colors focus:outline-none focus:ring-[3px] ${
                fieldErrors.password
                  ? 'border-[#A62E37] focus:border-[#A62E37] focus:ring-[#A62E37]/12'
                  : 'border-[#E8DDD0] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-[4px] text-[#6E5C60] hover:text-[#7D2435] hover:bg-[#F4EEE4] cursor-pointer transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-[12px] text-[#A62E37]">{fieldErrors.password}</p>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-[13px] text-[#4A3B3F] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="w-4 h-4 rounded-[3px] border-[#D8C7AE] accent-[#7D2435]"
          />
          Keep me signed in on this device
        </label>

        <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
          Sign In
        </Button>
      </form>

      {!isBackendConfigured && (
        <div className="mt-5 pt-5 border-t border-[#E8DDD0]">
          <Button variant="secondary" size="md" onClick={handleOpenDashboard} className="w-full">
            Open Dashboard Preview
          </Button>
        </div>
      )}
    </AuthLayout>
  );
}
