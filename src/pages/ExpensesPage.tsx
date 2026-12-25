import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TABLE_HEAD_ROW_CLASS } from '../components/ui/DataTable';
import {
  DrawerShell,
  ReadOnlyRoleBanner,
  SuccessBanner,
} from '../components/ui/PageChrome';
import { EmptyState, ErrorState } from '../components/ui/StateFeedback';
import { ListSkeleton } from '../components/ui/LoadingStates';
import { useAuth } from '../context/auth-context';
import { isBackendConfigured } from '../services/api';
import {
  createExpense,
  deleteExpense,
  fetchExpenses,
  updateExpense,
} from '../services/expenseService';
import {
  EXPENSE_CATEGORY_LABELS,
  type ExpenseCategory,
  type ExpensePayload,
  type ExpensePaymentMethod,
  type ExpenseRecord,
  type ExpenseSummary,
} from '../types/expense';
import { formatINR } from '../utils/formatters';

export function ExpensesPage() {
  const { effectiveRole } = useAuth();
  const canManage = effectiveRole === 'owner';

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary | null>(null);
  const [loading, setLoading] = useState(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [form, setForm] = useState<ExpensePayload>({
    title: '',
    category: 'rent',
    amount: 0,
    expenseDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'upi',
    payee: '',
    referenceNote: '',
  });
  const [amountText, setAmountText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ExpenseRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadExpenses = useCallback(async () => {
    if (!isBackendConfigured) {
      setExpenses([]);
      setSummary(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchExpenses();
      setExpenses(res.items);
      setSummary(res.summary);
    } catch (err) {
      setExpenses([]);
      setSummary(null);
      setError(err instanceof Error ? err.message : 'Unable to load expenses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        (e.payee?.toLowerCase().includes(q) ?? false) ||
        EXPENSE_CATEGORY_LABELS[e.category].toLowerCase().includes(q)
      );
    });
  }, [expenses, search, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      category: 'rent',
      amount: 0,
      expenseDate: new Date().toISOString().slice(0, 10),
      paymentMethod: 'upi',
      payee: '',
      referenceNote: '',
    });
    setAmountText('');
    setFormError(null);
    setDrawerOpen(true);
  };

  const openEdit = (row: ExpenseRecord) => {
    setEditing(row);
    setForm({
      title: row.title,
      category: row.category,
      amount: row.amount,
      expenseDate: row.expenseDate,
      paymentMethod: row.paymentMethod,
      payee: row.payee ?? '',
      referenceNote: row.referenceNote ?? '',
    });
    setAmountText(String(row.amount));
    setFormError(null);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const amountVal = Number(amountText);
    if (!form.title.trim()) return setFormError('Expense title is required.');
    if (Number.isNaN(amountVal) || amountVal <= 0) return setFormError('Enter an amount greater than 0.');
    if (!form.expenseDate) return setFormError('Select the expense date.');

    setSubmitting(true);
    const payload: ExpensePayload = {
      ...form,
      title: form.title.trim(),
      amount: amountVal,
      payee: form.payee?.trim() || undefined,
      referenceNote: form.referenceNote?.trim() || undefined,
    };

    try {
      if (editing) {
        const updated = await updateExpense(editing.id, payload);
        setExpenses((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
        setNotice(`Expense "${updated.title}" updated.`);
      } else {
        const created = await createExpense(payload);
        setExpenses((prev) => [created, ...prev]);
        setNotice(`Expense "${created.title}" recorded.`);
      }
      setDrawerOpen(false);
      void loadExpenses();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save expense.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteExpense(deleteTarget.id);
      setExpenses((prev) => prev.filter((row) => row.id !== deleteTarget.id));
      setNotice(`Expense "${deleteTarget.title}" removed.`);
      setDeleteTarget(null);
      void loadExpenses();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "We couldn't delete that expense. Please try again."
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.25] font-semibold text-[#7D2435] tracking-[-0.02em]">
            Expense Management
          </h1>
          <p className="text-[13px] text-[#6E5C60] mt-1">
            Track rent, electricity, staff wages, transport, packaging, and other daily operating costs.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button variant="secondary" size="sm" onClick={() => void loadExpenses()} loading={loading}>
            {!loading && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="primary" size="sm" disabled={!canManage} onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Expense
          </Button>
        </div>
      </div>

      {!canManage && (
        <ReadOnlyRoleBanner message="You can view expense summaries. Adding, editing, or deleting expenses requires Shop Owner permission." />
      )}

      {notice && <SuccessBanner message={notice} onDismiss={() => setNotice(null)} />}

      {deleteError && (
        <div
          role="alert"
          className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[8px] px-4 py-3 flex items-start justify-between gap-3 text-[13px] text-[#A62E37]"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {deleteError}
          </span>
          <button
            type="button"
            onClick={() => setDeleteError(null)}
            className="p-1 rounded-[4px] hover:bg-[#F3C6C9]/40 cursor-pointer"
            aria-label="Dismiss error message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <Card className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E8DDD0] overflow-hidden">
        {[
          { label: 'Total Expenses', value: summary ? formatINR(summary.totalExpenses, true) : '—', sub: 'Recorded operating spend' },
          { label: 'Expense Entries', value: summary ? String(summary.entryCount) : '—', sub: 'Bills & vouchers' },
          {
            label: 'Largest Category',
            value: summary?.topCategoryLabel ?? '—',
            sub: summary?.topCategoryAmount != null ? formatINR(summary.topCategoryAmount) : 'Calculated from live records',
          },
        ].map((m) => (
          <div key={m.label} className="p-4 sm:p-5">
            <div className="text-[12px] font-medium text-[#6E5C60]">{m.label}</div>
            <div className="text-[22px] font-semibold text-[#7D2435] tabular-nums mt-1.5 leading-tight">
              {m.value}
            </div>
            <div className="text-[11px] text-[#9A888C] mt-1.5">{m.sub}</div>
          </div>
        ))}
      </Card>

      {loading && !error && <ListSkeleton label="Loading expenses" rows={5} />}

      {error && (
        <ErrorState title="Unable to load expenses" description={error} onRetry={() => void loadExpenses()} />
      )}

      {!error && !loading && expenses.length === 0 && (
        <Card>
          <EmptyState
            title="No expenses recorded"
            description="Operating expenses factor directly into profit reports and loss-risk alerts."
            actionLabel={canManage ? 'Add Expense' : undefined}
            onAction={canManage ? openCreate : undefined}
          />
        </Card>
      )}

      {!error && !loading && expenses.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E8DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#6E5C60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, payee, or category"
                className="w-full h-9 pl-8 pr-8 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6E5C60] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | ExpenseCategory)}
              className="h-9 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            >
              <option value="all">All Categories</option>
              {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]).map((key) => (
                <option key={key} value={key}>
                  {EXPENSE_CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-2.5 px-4 sm:px-5 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Description</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Category</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Method</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Amount</th>
                  {canManage && <th className="py-2.5 px-4 sm:px-5 text-right whitespace-nowrap">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB] text-[13px]">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FBF7F1]">
                    <td className="py-3 px-4 sm:px-5 text-[#6E5C60] whitespace-nowrap">{row.expenseDate}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#7D2435]">{row.title}</div>
                      {row.payee && <div className="text-[11px] text-[#6E5C60]">{row.payee}</div>}
                    </td>
                    <td className="py-3 px-4 text-[#4A3B3F]">{EXPENSE_CATEGORY_LABELS[row.category]}</td>
                    <td className="py-3 px-4 text-[12px] text-[#6E5C60] uppercase">
                      {row.paymentMethod.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-right font-[var(--font-mono)] font-medium tabular-nums text-[#7D2435]">
                      {formatINR(row.amount, true)}
                    </td>
                    {canManage && (
                      <td className="py-3 px-4 sm:px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>
                            <Edit3 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(row)}
                            className="text-[#A62E37] hover:bg-[#FCEEEF]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <DrawerShell
        open={drawerOpen}
        title={editing ? 'Edit Expense' : 'Add Expense'}
        subtitle="Operating costs are stored in PostgreSQL via /api/expenses."
        onClose={() => !submitting && setDrawerOpen(false)}
        footer={
          <>
            <Button variant="secondary" size="sm" disabled={submitting} onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="expense-form" variant="primary" size="sm" loading={submitting}>
              {editing ? 'Save Changes' : 'Record Expense'}
            </Button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="bg-[#FCEEEF] border border-[#F3C6C9] rounded-[6px] px-3.5 py-2.5 flex items-start gap-2 text-[12px] text-[#A62E37]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="exp-title" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Description <span className="text-[#A62E37]">*</span>
            </label>
            <input
              id="exp-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Monthly electricity bill"
              className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="exp-cat" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Category
              </label>
              <select
                id="exp-cat"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as ExpenseCategory }))}
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              >
                {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {EXPENSE_CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="exp-amount" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Amount (₹) <span className="text-[#A62E37]">*</span>
              </label>
              <input
                id="exp-amount"
                type="number"
                min="0"
                step="0.01"
                value={amountText}
                onChange={(e) => setAmountText(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 px-3 text-[13px] font-[var(--font-mono)] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="exp-date" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Date <span className="text-[#A62E37]">*</span>
              </label>
              <input
                id="exp-date"
                type="date"
                value={form.expenseDate}
                onChange={(e) => setForm((p) => ({ ...p, expenseDate: e.target.value }))}
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="exp-method" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
                Payment method
              </label>
              <select
                id="exp-method"
                value={form.paymentMethod}
                onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value as ExpensePaymentMethod }))}
                className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
              >
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="exp-payee" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Vendor / Payee (optional)
            </label>
            <input
              id="exp-payee"
              type="text"
              value={form.payee ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, payee: e.target.value }))}
              placeholder="Who was paid"
              className="w-full h-10 px-3 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>

          <div>
            <label htmlFor="exp-note" className="block text-[13px] font-medium text-[#7D2435] mb-1.5">
              Receipt / Reference note (optional)
            </label>
            <textarea
              id="exp-note"
              rows={2}
              value={form.referenceNote ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, referenceNote: e.target.value }))}
              placeholder="Voucher or bill number"
              className="w-full px-3 py-2 text-[13px] bg-white border border-[#E8DDD0] rounded-[6px]"
            />
          </div>
        </form>
      </DrawerShell>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete expense?"
        description={
          <>
            Remove <strong className="text-[#7D2435]">{deleteTarget?.title}</strong>{' '}
            {deleteTarget ? `(${formatINR(deleteTarget.amount, true)})` : ''} from your expense ledger?
          </>
        }
        confirmLabel="Delete Expense"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
