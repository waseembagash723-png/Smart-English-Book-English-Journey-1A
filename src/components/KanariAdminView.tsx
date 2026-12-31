import { useEffect, useState } from 'react';
import { QrCode, Users, ShieldCheck, Check } from 'lucide-react';
import type { Lang, QrLink, StudentRecord } from '../types';
import {
  fetchAllStudentsAdmin,
  fetchQrScansCountAdmin,
  saveQrLinkAdmin,
  updateStudentSubscriptionAdmin,
} from '../lib/firebase';
import { JOURNEY_1A } from '../data/journey1A';

interface KanariAdminViewProps {
  lang: Lang;
  adminUid: string;
  isAdmin: boolean;
  qrLinks: QrLink[];
  onQrUpdated: (link: QrLink) => void;
}

export default function KanariAdminView({
  lang,
  adminUid,
  isAdmin,
  qrLinks,
  onQrUpdated,
}: KanariAdminViewProps) {
  const isAr = lang === 'ar';
  const units = JOURNEY_1A.units;
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [scanCounts, setScanCounts] = useState<Record<string, number>>({});
  const [selectedSlug, setSelectedSlug] = useState(qrLinks[0]?.slug || 'ej1a-u01-conv-01');
  const [targetUnitId, setTargetUnitId] = useState(units[0].id);
  const [label, setLabel] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    fetchAllStudentsAdmin().then(setStudents).catch(() => {});
    fetchQrScansCountAdmin().then(setScanCounts).catch(() => {});
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#071A38] border border-[#C89B2B]/60 flex items-center justify-center">
          <ShieldCheck className="w-8 h-8 text-[#ECD078]" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#071A38]">
          {isAr ? 'لوحة الإدارة مخصّصة للمالك فقط' : 'Admin Access Required'}
        </h1>
        <p className="text-sm text-slate-600">
          {isAr
            ? 'يرجى تسجيل الدخول بحساب المسؤول المعتمد لإدارة رموز QR والطلاب.'
            : 'Sign in with the verified administrator account to manage dynamic QR mappings and students.'}
        </p>
      </div>
    );
  }

  const handleSaveQr = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    setErrorMsg('');
    const cleanSlug = selectedSlug.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
    if (!cleanSlug) {
      setErrorMsg(isAr ? 'يرجى إدخال رمز QR صالح.' : 'Please enter a valid QR slug.');
      return;
    }
    const unit = units.find((u) => u.id === targetUnitId) || units[0];
    const link: QrLink = {
      slug: cleanSlug,
      bookId: JOURNEY_1A.id,
      unitId: unit.id,
      section: 'conversation',
      label: label.trim() || `Unit ${unit.number}: ${unit.title}`,
      labelAr: `الوحدة ${unit.number}: ${unit.titleAr}`,
      pageNumber: unit.number,
    };
    try {
      await saveQrLinkAdmin(link, adminUid);
      onQrUpdated(link);
      setSavedMsg(isAr ? 'تم تحديث رابط QR بنجاح.' : 'Dynamic QR target updated in Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save QR link.');
    }
  };

  const handlePlanChange = async (
    uid: string,
    plan: 'free' | 'student' | 'institute',
    status: 'active' | 'paused' | 'expired'
  ) => {
    setErrorMsg('');
    try {
      await updateStudentSubscriptionAdmin(uid, plan, status);
      setStudents((prev) =>
        prev.map((s) =>
          s.uid === uid ? { ...s, subscriptionPlan: plan, subscriptionStatus: status } : s
        )
      );
    } catch {
      setErrorMsg('Could not update subscription.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-[#CBD5E1]">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7214]">
          English Journey 1A · Admin Console
        </p>
        <h1 className="font-display text-3xl font-extrabold text-[#071A38] mt-1">
          {isAr ? 'إدارة الكتاب ورموز QR والطلاب' : 'Manage Dynamic QR Codes & Students'}
        </h1>
      </div>

      {/* Dynamic QR Remapper */}
      <form
        onSubmit={handleSaveQr}
        className="bg-white border border-[#CBD5E1] rounded-xl p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-[#071A38]" />
          <h2 className="text-lg font-bold text-[#071A38]">
            {isAr ? 'تحديث وجهة رمز QR دون تغيير الطباعة' : 'Remap a Permanent QR Code'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">QR Slug</label>
            <input
              type="text"
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              placeholder="ej1a-u01-conv-01"
              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-mono text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              {isAr ? 'الوحدة المستهدفة' : 'Target Unit'}
            </label>
            <select
              value={targetUnitId}
              onChange={(e) => setTargetUnitId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.number}: {u.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              {isAr ? 'عنوان اختياري' : 'Optional Label'}
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Custom display label"
              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#ECD078] bg-[#071A38] hover:bg-[#0F2D5E] rounded-lg cursor-pointer transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            {isAr ? 'حفظ التحديث' : 'Save QR Target'}
          </button>
          {savedMsg && <span className="text-xs text-emerald-700 font-semibold">{savedMsg}</span>}
          {errorMsg && <span className="text-xs text-rose-700 font-medium">{errorMsg}</span>}
        </div>

        {Object.keys(scanCounts).length > 0 && (
          <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-3 text-xs font-mono">
            {Object.entries(scanCounts).map(([slug, count]) => (
              <span
                key={slug}
                className="px-2.5 py-1 bg-[#F1F5FB] border border-[#CBD5E1] rounded-md text-[#071A38]"
              >
                {slug}: <strong>{count}</strong> scans
              </span>
            ))}
          </div>
        )}
      </form>

      {/* Students Table */}
      <div className="bg-white border border-[#CBD5E1] rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#071A38]" />
          <h2 className="text-lg font-bold text-[#071A38]">
            {isAr ? `الطلاب المسجّلون (${students.length})` : `Students (${students.length})`}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F1F5FB] text-xs text-[#334155] font-semibold uppercase tracking-wider">
              <tr>
                <th className="text-start px-6 py-3">Name</th>
                <th className="text-start px-6 py-3">Email</th>
                <th className="text-start px-6 py-3">Plan</th>
                <th className="text-start px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-xs text-slate-500">
                    {isAr ? 'لا توجد سجلات طلاب بعد.' : 'No student records loaded yet.'}
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.uid} className="hover:bg-[#F8FAFC]">
                    <td className="px-6 py-3 font-semibold text-[#0F172A]">{st.displayName}</td>
                    <td className="px-6 py-3 text-xs font-mono text-slate-600">{st.email}</td>
                    <td className="px-6 py-3">
                      <select
                        value={st.subscriptionPlan}
                        onChange={(e) =>
                          handlePlanChange(
                            st.uid,
                            e.target.value as 'free' | 'student' | 'institute',
                            st.subscriptionStatus
                          )
                        }
                        className="px-2 py-1 text-xs border border-[#CBD5E1] rounded bg-white text-[#0F172A]"
                      >
                        <option value="free">free</option>
                        <option value="student">student</option>
                        <option value="institute">institute</option>
                      </select>
                    </td>
                    <td className="px-6 py-3">
                      <select
                        value={st.subscriptionStatus}
                        onChange={(e) =>
                          handlePlanChange(
                            st.uid,
                            st.subscriptionPlan,
                            e.target.value as 'active' | 'paused' | 'expired'
                          )
                        }
                        className="px-2 py-1 text-xs border border-[#CBD5E1] rounded bg-white text-[#0F172A]"
                      >
                        <option value="active">active</option>
                        <option value="paused">paused</option>
                        <option value="expired">expired</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
