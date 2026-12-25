import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/auth-context';
import { isApiError } from '../types/api';
import type { UserRole } from '../types/dashboard';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignUpErrors {
  fullName?: string;
  shopName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function SignUpPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const passwordRules = useMemo(
    () => [
      { label: 'At least 8 characters', met: password.length >= 8 },
      { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
      { label: 'One number', met: /\d/.test(password) },
    ],
    [password]
  );

  const validate = () => {
    const next: SignUpErrors = {};
    if (fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (shopName.trim().length < 2) next.shopName = 'Enter your shop or business name.';
    if (!email.trim()) {
      next.email = 'Enter your email address.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!passwordRules.every((rule) => rule.met)) {
      next.password = 'Meet all password requirements below.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        shopName: shopName.trim(),
        email: email.trim(),
        password,
        role,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (isApiError(err) && err.fieldErrors) {
        setErrors((prev) => ({
          ...prev,
          fullName: err.fieldErrors?.fullName ?? prev.fullName,
          shopName: err.fieldErrors?.shopName ?? prev.shopName,
          email: err.fieldErrors?.email ?? prev.email,
          password: err.fieldErrors?.password ?? prev.password,
        }));
      }
      setFormError(err instanceof Error ? err.message : 'Account creation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const clearError = (field: keyof SignUpErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your RetailIQ workspace for billing, stock, and reporting."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#7D2435] hover:text-[#641B2A] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {formError && (
        <div
          role="alert"
          className="mb-5 bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] text-[#A62E37]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
          <span className="leading-relaxed">{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="signup-name" className="block text-[13px] font-medium text-[#7D2435] mb-1">
              Full name <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                clearError('fullName');
              }}
              placeholder="Full name"
              className={`w-full h-10 px-3 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                errors.fullName
                  ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                  : 'border-[#E8DDD0] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            {errors.fullName && <p className="mt-1 text-[11px] text-[#A62E37]">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="signup-shop" className="block text-[13px] font-medium text-[#7D2435] mb-1">
              Business name <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="signup-shop"
              type="text"
              value={shopName}
              onChange={(event) => {
                setShopName(event.target.value);
                clearError('shopName');
              }}
              placeholder="Store or business name"
              className={`w-full h-10 px-3 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                errors.shopName
                  ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                  : 'border-[#E8DDD0] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
              }`}
            />
            {errors.shopName && <p className="mt-1 text-[11px] text-[#A62E37]">{errors.shopName}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-[13px] font-medium text-[#7D2435] mb-1">
            Work email <span className="text-[#A62E37]">*</span>
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError('email');
            }}
            placeholder="name@company.com"
            className={`w-full h-10 px-3 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
              errors.email
                ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                : 'border-[#E8DDD0] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
            }`}
          />
          {errors.email && <p className="mt-1 text-[11px] text-[#A62E37]">{errors.email}</p>}
        </div>

        <div>
          <span className="block text-[13px] font-medium text-[#7D2435] mb-1.5">Account role</span>
          <div className="grid grid-cols-2 p-0.5 bg-[#F0E7DB] border border-[#E8DDD0] rounded-[6px]">
            {([
              { key: 'owner', label: 'Shop Owner' },
              { key: 'cashier', label: 'Cashier' },
            ] as const).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRole(item.key)}
                aria-pressed={role === item.key}
                className={`h-8 text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer ${
                  role === item.key
                    ? 'bg-white text-[#7D2435] shadow-[0_1px_2px_rgba(86,22,34,0.06)]'
                    : 'text-[#6E5C60] hover:text-[#7D2435]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-[13px] font-medium text-[#7D2435] mb-1">
            Password <span className="text-[#A62E37]">*</span>
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError('password');
              }}
              placeholder="Create a strong password"
              className={`w-full h-10 pl-3 pr-10 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
                errors.password
                  ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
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
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
            {passwordRules.map((rule) => (
              <li
                key={rule.label}
                className={`inline-flex items-center gap-1 ${
                  rule.met ? 'text-[#1F6B4A]' : 'text-[#6E5C60]'
                }`}
              >
                <Check className={`w-3 h-3 ${rule.met ? 'opacity-100' : 'opacity-30'}`} aria-hidden="true" />
                {rule.label}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <label htmlFor="signup-confirm" className="block text-[13px] font-medium text-[#7D2435] mb-1">
            Confirm password <span className="text-[#A62E37]">*</span>
          </label>
          <input
            id="signup-confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              clearError('confirmPassword');
            }}
            placeholder="Re-enter password"
            className={`w-full h-10 px-3 text-[13px] text-[#7D2435] placeholder:text-[#A69497] bg-white border rounded-[6px] focus:outline-none focus:ring-[3px] ${
              errors.confirmPassword
                ? 'border-[#A62E37] focus:ring-[#A62E37]/12'
                : 'border-[#E8DDD0] hover:border-[#D8C7AE] focus:border-[#7D2435] focus:ring-[#7D2435]/12'
            }`}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-[11px] text-[#A62E37]">{errors.confirmPassword}</p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full mt-1">
          Create Account
        </Button>
      </form>
    </AuthLayout>
  );
}
