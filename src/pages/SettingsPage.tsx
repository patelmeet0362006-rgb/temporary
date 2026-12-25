import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Lock,
  Save,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { InlineLoading } from '../components/ui/LoadingStates';
import { Card } from '../components/ui/Card';
import { TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import {
  ReadOnlyRoleBanner,
  SuccessBanner,
} from '../components/ui/PageChrome';
import { useAuth } from '../context/auth-context';
import { isBackendConfigured } from '../services/api';
import { fetchSettings, updateSettings } from '../services/settingsService';
import { DEFAULT_LOCAL_SETTINGS, type StoreSettings } from '../types/settings';

const PERMISSIONS_MATRIX = [
  { capability: 'Dashboard & Reports', owner: true, cashier: true },
  { capability: 'POS Billing & Guest Checkout', owner: true, cashier: true },
  { capability: 'Sales Returns (Sellable / Damaged)', owner: true, cashier: true },
  { capability: 'Customer Search & Create', owner: true, cashier: true },
  { capability: 'Delete Customers / Products / Suppliers', owner: true, cashier: false },
  { capability: 'Add / Edit Products & Manual Stock Adjustments', owner: true, cashier: false },
  { capability: 'Record Supplier Purchases & Purchase Returns', owner: true, cashier: false },
  { capability: 'Manage Operating Expenses', owner: true, cashier: false },
  { capability: 'Approve / Reject AI Price, Combo & Purchase Suggestions', owner: true, cashier: false },
  { capability: 'Modify Store Settings', owner: true, cashier: false },
];

interface SettingsFieldErrors {
  storeName?: string;
  invoicePrefix?: string;
  defaultTaxRatePercent?: string;
}

export function SettingsPage() {
  const { effectiveRole } = useAuth();
  const isOwner = effectiveRole === 'owner';

  const [form, setForm] = useState<StoreSettings>(DEFAULT_LOCAL_SETTINGS);
  const [fieldErrors, setFieldErrors] = useState<SettingsFieldErrors>({});
  const [loading, setLoading] = useState(isBackendConfigured);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    if (!isBackendConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSettings();
      setForm(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load store settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const validate = (): SettingsFieldErrors => {
    const next: SettingsFieldErrors = {};
    if (form.storeName.trim().length < 2) {
      next.storeName = 'Enter your store name (at least 2 characters).';
    }
    if (!/^[A-Z0-9]{2,8}$/.test(form.invoicePrefix.trim().toUpperCase())) {
      next.invoicePrefix = 'Use 2–8 letters or digits, for example RIQ.';
    }
    if (
      !Number.isFinite(form.defaultTaxRatePercent) ||
      form.defaultTaxRatePercent < 0 ||
      form.defaultTaxRatePercent > 100
    ) {
      next.defaultTaxRatePercent = 'Enter a tax rate between 0 and 100.';
    }
    return next;
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isOwner || saving) return;
    setError(null);
    const nextErrors = validate();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      const updated = await updateSettings({
        ...form,
        storeName: form.storeName.trim(),
        ownerName: form.ownerName.trim(),
        phone: form.phone.trim(),
        gstNumber: form.gstNumber.trim().toUpperCase(),
        address: form.address.trim(),
        invoicePrefix: form.invoicePrefix.trim().toUpperCase(),
        invoiceFooterNote: form.invoiceFooterNote.trim(),
      });
      setForm(updated);
      setFieldErrors({});
      setNotice('Store settings saved successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
          Settings
        </h1>
        <p className="text-[13px] text-[#6E5C60] mt-1">
          Configure store profile, invoice formatting, barcode scanner defaults, and review role permissions.
        </p>
      </div>

      {!isOwner && (
        <ReadOnlyRoleBanner message="You can view store configuration and role permissions. Saving changes requires Shop Owner permission." />
      )}

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      {error && (
        <div role="alert" className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[8px] px-4 py-3 flex items-start gap-2.5 text-[13px] text-[#A62E37]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading && <InlineLoading label="Loading store settings..." />}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Store Profile */}
        <Card className="p-5 space-y-4">
          <div className="border-b border-[#E8DDD0] pb-3">
            <h2 className="text-[15px] font-semibold text-[#7D2435]">Store Profile</h2>
            <p className="text-[12px] text-[#6E5C60] mt-0.5">
              Displayed on printed and PDF invoices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-store" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Store name
              </label>
              <input
                id="set-store"
                type="text"
                disabled={!isOwner || loading}
                value={form.storeName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, storeName: e.target.value }));
                  if (fieldErrors.storeName) setFieldErrors((p) => ({ ...p, storeName: undefined }));
                }}
                placeholder="Enter your business name"
                aria-invalid={Boolean(fieldErrors.storeName)}
                aria-describedby={fieldErrors.storeName ? 'set-store-error' : undefined}
                className={`w-full h-10 px-3 text-[13px] bg-white border rounded-[6px] disabled:bg-[#F4EEE4] ${
                  fieldErrors.storeName ? 'border-[#A62E37]' : 'border-[#E8DDD0]'
                }`}
              />
              {fieldErrors.storeName && (
                <p id="set-store-error" role="alert" className="mt-1 text-[12px] text-[#A62E37]">
                  {fieldErrors.storeName}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="set-owner" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Owner name
              </label>
              <input
                id="set-owner"
                type="text"
                disabled={!isOwner || loading}
                value={form.ownerName}
                onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))}
                placeholder="Enter owner full name"
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] disabled:bg-[#F4EEE4]"
              />
            </div>
            <div>
              <label htmlFor="set-phone" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Store phone
              </label>
              <input
                id="set-phone"
                type="tel"
                disabled={!isOwner || loading}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Business contact number"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px] disabled:bg-[#F4EEE4]"
              />
            </div>
            <div>
              <label htmlFor="set-gst" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                GSTIN / Tax Registration
              </label>
              <input
                id="set-gst"
                type="text"
                disabled={!isOwner || loading}
                value={form.gstNumber}
                onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))}
                placeholder="Optional tax identifier"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px] disabled:bg-[#F4EEE4]"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="set-address" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Store address
              </label>
              <textarea
                id="set-address"
                rows={2}
                disabled={!isOwner || loading}
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Shop address displayed on invoices"
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] disabled:bg-[#F4EEE4]"
              />
            </div>
          </div>
        </Card>

        {/* Invoice & Scanner */}
        <Card className="p-5 space-y-4">
          <div className="border-b border-[#E8DDD0] pb-3">
            <h2 className="text-[15px] font-semibold text-[#7D2435]">Invoice, Billing &amp; Scanner</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="set-prefix" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Invoice prefix
              </label>
              <input
                id="set-prefix"
                type="text"
                maxLength={8}
                disabled={!isOwner || loading}
                value={form.invoicePrefix}
                onChange={(e) => {
                  setForm((p) => ({ ...p, invoicePrefix: e.target.value.toUpperCase() }));
                  if (fieldErrors.invoicePrefix) {
                    setFieldErrors((p) => ({ ...p, invoicePrefix: undefined }));
                  }
                }}
                placeholder="RIQ"
                aria-invalid={Boolean(fieldErrors.invoicePrefix)}
                aria-describedby={fieldErrors.invoicePrefix ? 'set-prefix-error' : undefined}
                className={`w-full h-10 px-3 text-[13px] font-[var(--font-mono)] uppercase bg-white border rounded-[6px] disabled:bg-[#F4EEE4] ${
                  fieldErrors.invoicePrefix ? 'border-[#A62E37]' : 'border-[#E8DDD0]'
                }`}
              />
              {fieldErrors.invoicePrefix && (
                <p id="set-prefix-error" role="alert" className="mt-1 text-[12px] text-[#A62E37]">
                  {fieldErrors.invoicePrefix}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="set-tax" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Default GST / Tax (%)
              </label>
              <input
                id="set-tax"
                type="number"
                min="0"
                max="100"
                step="0.1"
                disabled={!isOwner || loading}
                value={form.defaultTaxRatePercent}
                onChange={(e) => {
                  setForm((p) => ({ ...p, defaultTaxRatePercent: Number(e.target.value) || 0 }));
                  if (fieldErrors.defaultTaxRatePercent) {
                    setFieldErrors((p) => ({ ...p, defaultTaxRatePercent: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.defaultTaxRatePercent)}
                aria-describedby={fieldErrors.defaultTaxRatePercent ? 'set-tax-error' : undefined}
                className={`w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border rounded-[6px] disabled:bg-[#F4EEE4] ${
                  fieldErrors.defaultTaxRatePercent ? 'border-[#A62E37]' : 'border-[#E8DDD0]'
                }`}
              />
              {fieldErrors.defaultTaxRatePercent && (
                <p id="set-tax-error" role="alert" className="mt-1 text-[12px] text-[#A62E37]">
                  {fieldErrors.defaultTaxRatePercent}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="set-currency" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Currency
              </label>
              <input
                id="set-currency"
                type="text"
                readOnly
                value="INR (₹)"
                className="w-full h-10 px-3 text-[13px] bg-[#F4EEE4] border border-[#E8DDD0] rounded-[6px] text-[#6E5C60]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="set-footer" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              PDF invoice footer note
            </label>
            <input
              id="set-footer"
              type="text"
              disabled={!isOwner || loading}
              value={form.invoiceFooterNote}
              onChange={(e) => setForm((p) => ({ ...p, invoiceFooterNote: e.target.value }))}
              placeholder="Optional return policy or thank-you note"
              className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px] disabled:bg-[#F4EEE4]"
            />
          </div>

          <div className="pt-2 space-y-2.5 text-[13px] text-[#4A3B3F]">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={!isOwner || loading}
                checked={form.allowGuestBilling}
                onChange={(e) => setForm((p) => ({ ...p, allowGuestBilling: e.target.checked }))}
                className="w-4 h-4 accent-[#7D2435]"
              />
              Allow Guest billing without creating a customer profile
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                disabled={!isOwner || loading}
                checked={form.autoIncrementDuplicateScan}
                onChange={(e) => setForm((p) => ({ ...p, autoIncrementDuplicateScan: e.target.checked }))}
                className="w-4 h-4 accent-[#7D2435]"
              />
              Increment cart quantity when the same barcode is scanned again
            </label>
            <div className="flex items-center gap-2 text-[12px] text-[#1F6B4A] pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Duplicate bill protection (Idempotency-Key) is permanently enabled on POS Billing.
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8DDD0] flex justify-end">
            <Button type="submit" variant="primary" size="md" disabled={!isOwner} loading={saving}>
              <Save className="w-4 h-4" aria-hidden="true" />
              Save Settings
            </Button>
          </div>
        </Card>
      </form>

      {/* Role Permissions Matrix */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E8DDD0] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-[#7D2435]">Role Permissions Matrix</h2>
            <p className="text-[12px] text-[#6E5C60] mt-0.5">
              Access controls applied across Shop Owner and Cashier accounts.
            </p>
          </div>
          <Lock className="w-4 h-4 text-[#6E5C60]" aria-hidden="true" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={TABLE_HEAD_ROW_CLASS}>
                <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Capability</th>
                <th className="py-2.5 px-4 text-center whitespace-nowrap">Shop Owner</th>
                <th className="py-2.5 px-4 sm:px-5 text-center whitespace-nowrap">Cashier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
              {PERMISSIONS_MATRIX.map((row) => (
                <tr key={row.capability}>
                  <td className="py-3 px-4 sm:px-5 text-[#7D2435]">{row.capability}</td>
                  <td className="py-3 px-4 text-center">
                    {row.owner ? (
                      <Check className="w-4 h-4 text-[#1F6B4A] mx-auto" aria-label="Allowed" />
                    ) : (
                      <X className="w-4 h-4 text-[#A69497] mx-auto" aria-label="Denied" />
                    )}
                  </td>
                  <td className="py-3 px-4 sm:px-5 text-center">
                    {row.cashier ? (
                      <Check className="w-4 h-4 text-[#1F6B4A] mx-auto" aria-label="Allowed" />
                    ) : (
                      <X className="w-4 h-4 text-[#A69497] mx-auto" aria-label="Denied" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
