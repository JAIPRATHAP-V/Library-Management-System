import React, { useState, useEffect } from 'react';
import { settingApi } from '../../api/services';
import { LibrarySetting } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import {
  Settings,
  Save,
  Clock,
  DollarSign,
  Users,
  ShieldCheck,
  RefreshCw,
  Mail,
  HelpCircle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [settings, setSettings] = useState<LibrarySetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [values, setValues] = useState<{ [key: string]: string }>({});

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await settingApi.getAll();
      setSettings(res.data.data);
      const map: { [key: string]: string } = {};
      res.data.data.forEach((s) => {
        map[s.settingKey] = s.settingValue;
      });
      setValues(map);
    } catch (e: any) {
      showError('Failed to load library settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleUpdate = async (key: string) => {
    setSavingKey(key);
    try {
      await settingApi.update(key, values[key]);
      showSuccess(`Setting '${key}' updated successfully`);
      fetchSettings();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to update setting');
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAll = async () => {
    setSavingKey('ALL');
    try {
      for (const s of settings) {
        if (values[s.settingKey] !== s.settingValue) {
          await settingApi.update(s.settingKey, values[s.settingKey]);
        }
      }
      showSuccess('All library policies updated successfully');
      fetchSettings();
    } catch (e: any) {
      showError('Failed to save some settings');
    } finally {
      setSavingKey(null);
    }
  };

  const categories = [
    {
      title: 'Circulation & Borrowing Rules',
      icon: Clock,
      keys: ['DEFAULT_LOAN_PERIOD_DAYS', 'MAX_BOOKS_STUDENT', 'MAX_BOOKS_FACULTY', 'MAX_RENEWALS_ALLOWED'],
    },
    {
      title: 'Fine Penalties & Currency',
      icon: DollarSign,
      keys: ['FINE_PER_DAY', 'MAX_FINE_AMOUNT', 'ALLOW_RENEWAL_IF_OVERDUE', 'CURRENCY_SYMBOL'],
    },
    {
      title: 'Holds, Reservations & Communications',
      icon: Mail,
      keys: ['RESERVATION_EXPIRY_DAYS', 'CONTACT_EMAIL'],
    },
  ];

  const getLabel = (key: string) => {
    switch (key) {
      case 'DEFAULT_LOAN_PERIOD_DAYS':
        return 'Standard Loan Period (Days)';
      case 'MAX_BOOKS_STUDENT':
        return 'Max Borrow Limit (Students)';
      case 'MAX_BOOKS_FACULTY':
        return 'Max Borrow Limit (Faculty / Staff)';
      case 'MAX_RENEWALS_ALLOWED':
        return 'Max Consecutive Renewals Allowed';
      case 'FINE_PER_DAY':
        return 'Overdue Fine Rate (Per Day)';
      case 'MAX_FINE_AMOUNT':
        return 'Fine Ceiling Cap (Per Book)';
      case 'ALLOW_RENEWAL_IF_OVERDUE':
        return 'Permit Renewals on Overdue Items (true/false)';
      case 'CURRENCY_SYMBOL':
        return 'Display Currency Symbol';
      case 'RESERVATION_EXPIRY_DAYS':
        return 'Hold Shelf Pickup Window (Days)';
      case 'CONTACT_EMAIL':
        return 'Official Desk Contact Email';
      default:
        return key.replace(/_/g, ' ');
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <LoadingSpinner message="Loading system configuration..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">System Settings & Policies</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure automated circulation periods, fine matrices, and checkout quotas without recompiling
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchSettings}
            className="p-2.5 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleSaveAll}
            disabled={savingKey !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm shadow-md shadow-teal-600/20 active:scale-95 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {savingKey === 'ALL' ? 'Saving All...' : 'Save All Changes'}
          </button>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          const sectionSettings = settings.filter((s) => cat.keys.includes(s.settingKey));
          if (sectionSettings.length === 0) return null;

          return (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-slate-50/75 border-b border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm tracking-tight">{cat.title}</h3>
              </div>

              <div className="divide-y divide-slate-100 p-6 space-y-5">
                {sectionSettings.map((s) => (
                  <div
                    key={s.settingKey}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 first:pt-0"
                  >
                    <div className="max-w-md">
                      <label className="block text-sm font-semibold text-slate-800">
                        {getLabel(s.settingKey)}
                      </label>
                      <span className="text-xs text-slate-500 font-mono block mt-0.5">
                        {s.settingKey}
                      </span>
                      {s.description && (
                        <p className="text-xs text-slate-400 mt-1">{s.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {s.settingKey === 'ALLOW_RENEWAL_IF_OVERDUE' ? (
                        <select
                          value={values[s.settingKey] || 'false'}
                          onChange={(e) =>
                            setValues({ ...values, [s.settingKey]: e.target.value })
                          }
                          className="px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                        >
                          <option value="true">Allowed (true)</option>
                          <option value="false">Disallowed (false)</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={values[s.settingKey] || ''}
                          onChange={(e) =>
                            setValues({ ...values, [s.settingKey]: e.target.value })
                          }
                          className="w-48 px-3 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                        />
                      )}

                      <button
                        onClick={() => handleUpdate(s.settingKey)}
                        disabled={savingKey === s.settingKey}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        {savingKey === s.settingKey ? 'Saving...' : 'Apply'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
