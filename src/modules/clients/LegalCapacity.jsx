import React, { useState, useEffect } from 'react';
import {
  Scale, Search, Plus, X, FileUp, Download, AlertTriangle,
  Bell, BellRing, Clock, Calendar, CheckCircle2, AlertCircle,
  ChevronDown, ChevronUp, User, Pencil, Trash2, Info, Shield
} from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const today = new Date();
today.setHours(0, 0, 0, 0);

const daysUntil = (dateStr) => {
  if (!dateStr || dateStr === 'Pending') return null;
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / (1000 * 60 * 60 * 24));
};

const formatDate = (dateStr) => {
  if (!dateStr || dateStr === 'Pending') return 'Pending';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getReminderStatus = (days) => {
  if (days === null)   return { label: 'Pending',  color: 'bg-slate-100 text-slate-600 border-slate-300', icon: 'pending',  urgent: false };
  if (days < 0)        return { label: 'EXPIRED',  color: 'bg-red-100 text-red-800 border-red-400 animate-pulse', icon: 'expired',  urgent: true  };
  if (days <= 30)      return { label: `Expires in ${days}d`, color: 'bg-red-50 text-red-700 border-red-300',  icon: 'urgent',   urgent: true  };
  if (days <= 60)      return { label: `Expires in ${days}d`, color: 'bg-amber-50 text-amber-700 border-amber-300', icon: 'warn', urgent: true  };
  return               { label: `Valid (${days}d left)`, color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'ok', urgent: false };
};

// ─── Seed Data ────────────────────────────────────────────────────────────────
const mkDate = (daysFromToday) => {
  const d = new Date(today);
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
};

// const SEED = [
//   { id: '1', client: 'Margaret Smith',    room: '101', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',  dateAuthorised: '2026-01-12', expiryDate: mkDate(210), status: 'Active',   authorisedBy: 'Dr. A. Patel',   reviewNotes: 'Annual review due Jan 2027. No capacity to consent.' },
//   { id: '2', client: 'John Miller',        room: '205', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',  dateAuthorised: '2025-12-01', expiryDate: mkDate(22),  status: 'Expiring', authorisedBy: 'Dr. B. Harrison', reviewNotes: 'Renewal application submitted 10 June 2026. Awaiting response.' },
//   { id: '3', client: 'Arthur Pendelton',  room: '104', assessmentType: 'DoLS Urgent',    supervisingBody: 'Local Authority',  dateAuthorised: '2026-05-01', expiryDate: mkDate(48),  status: 'Expiring', authorisedBy: 'Dr. C. Rees',     reviewNotes: 'Urgent auth in place — full assessment pending.' },
//   { id: '4', client: 'Eleanor Vance',     room: '108', assessmentType: 'MCA Form 3',     supervisingBody: 'Internal',         dateAuthorised: '2026-03-15', expiryDate: mkDate(-5),  status: 'Expired',  authorisedBy: 'Dr. A. Patel',   reviewNotes: 'EXPIRED — renewal overdue. Contact family and GP immediately.' },
//   { id: '5', client: 'Margaret Atwood',  room: '202', assessmentType: 'Consent Form',   supervisingBody: 'Internal',         dateAuthorised: '2026-06-01', expiryDate: mkDate(365), status: 'Active',   authorisedBy: 'Dr. B. Harrison', reviewNotes: 'Consent for treatment provided in writing. Next review: Jun 2027.' },
//   { id: '6', client: 'John Taylor',       room: '110', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',  dateAuthorised: 'Pending',    expiryDate: 'Pending',   status: 'Pending',  authorisedBy: '',                reviewNotes: 'Application submitted. Awaiting authorisation from LA.' },
// ];
const SEED = [
  { id: '1', resident: 'Margaret Smith',    room: '101', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',  dateAuthorised: '2026-01-12', expiryDate: mkDate(210), status: 'Active',   authorisedBy: 'Dr. A. Patel',   reviewNotes: 'Annual review due Jan 2027. No capacity to consent.' },
  { id: '2', resident: 'John Miller',        room: '205', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',  dateAuthorised: '2025-12-01', expiryDate: mkDate(22),  status: 'Expiring', authorisedBy: 'Dr. B. Harrison', reviewNotes: 'Renewal application submitted 10 June 2026. Awaiting response.' },
  { id: '3', resident: 'Arthur Pendelton',  room: '104', assessmentType: 'DoLS Urgent',    supervisingBody: 'Local Authority',  dateAuthorised: '2026-05-01', expiryDate: mkDate(48),  status: 'Expiring', authorisedBy: 'Dr. C. Rees',     reviewNotes: 'Urgent auth in place — full assessment pending.' },
  { id: '4', resident: 'Eleanor Vance',     room: '108', assessmentType: 'MCA Form 3',     supervisingBody: 'Internal',         dateAuthorised: '2026-03-15', expiryDate: mkDate(-5),  status: 'Expired',  authorisedBy: 'Dr. A. Patel',   reviewNotes: 'EXPIRED — renewal overdue. Contact family and GP immediately.' },
  { id: '5', resident: 'Margaret Atwood',  room: '202', assessmentType: 'Consent Form',   supervisingBody: 'Internal',         dateAuthorised: '2026-06-01', expiryDate: mkDate(365), status: 'Active',   authorisedBy: 'Dr. B. Harrison', reviewNotes: 'Consent for treatment provided in writing. Next review: Jun 2027.' },
  { id: '6', resident: 'John Taylor',       room: '110', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',  dateAuthorised: 'Pending',    expiryDate: 'Pending',   status: 'Pending',  authorisedBy: '',                reviewNotes: 'Application submitted. Awaiting authorisation from LA.' },
];

// ─── Component ────────────────────────────────────────────────────────────────
const LegalCapacity = () => {
  const [records, setRecords] = useState(() => {
    const saved = localStorage.getItem('legal_capacity_records');
    return saved ? JSON.parse(saved) : SEED;
  });

  const [searchQuery, setSearchQuery]   = useState('');
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [editRecord, setEditRecord]     = useState(null);
  const [expandedId, setExpandedId]     = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  // const [formData, setFormData] = useState({
  //   client: '', room: '', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',
  //   dateAuthorised: new Date().toISOString().split('T')[0],
  //   expiryDate: '', authorisedBy: '', reviewNotes: '', status: 'Active',
  // });
  const [formData, setFormData] = useState({
    resident: '', room: '', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority',
    dateAuthorised: new Date().toISOString().split('T')[0],
    expiryDate: '', authorisedBy: '', reviewNotes: '', status: 'Active',
  });

  useEffect(() => {
    localStorage.setItem('legal_capacity_records', JSON.stringify(records));
  }, [records]);

  // ── Computed alerts ─────────────────────────────────────────────────────────
  const expiredCount  = records.filter(r => daysUntil(r.expiryDate) !== null && daysUntil(r.expiryDate) < 0).length;
  const within30Count = records.filter(r => { const d = daysUntil(r.expiryDate); return d !== null && d >= 0 && d <= 30; }).length;
  const within60Count = records.filter(r => { const d = daysUntil(r.expiryDate); return d !== null && d > 30 && d <= 60; }).length;
  const activeCount   = records.filter(r => { const d = daysUntil(r.expiryDate); return d !== null && d > 60; }).length;
  const pendingCount  = records.filter(r => r.status === 'Pending').length;

  // ── Filter ──────────────────────────────────────────────────────────────────
  const filtered = records
    .filter(r =>
      // (r.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.resident?.toLowerCase().includes(searchQuery.toLowerCase()) ||
       r.assessmentType.toLowerCase().includes(searchQuery.toLowerCase()) ||
       r.room.includes(searchQuery)) &&
      (filterStatus === 'all' ||
       (filterStatus === 'urgent' && (daysUntil(r.expiryDate) !== null && daysUntil(r.expiryDate) <= 60)) ||
       (filterStatus === 'expired' && daysUntil(r.expiryDate) !== null && daysUntil(r.expiryDate) < 0) ||
       (filterStatus === 'pending' && r.status === 'Pending') ||
       (filterStatus === 'active'  && daysUntil(r.expiryDate) !== null && daysUntil(r.expiryDate) > 60))
    )
    .sort((a, b) => {
      const da = daysUntil(a.expiryDate);
      const db = daysUntil(b.expiryDate);
      if (da === null) return 1;
      if (db === null) return -1;
      return da - db;
    });

  // ── CRUD ────────────────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditRecord(null);
    // setFormData({ client: '', room: '', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority', dateAuthorised: new Date().toISOString().split('T')[0], expiryDate: '', authorisedBy: '', reviewNotes: '', status: 'Active' });
    setFormData({ resident: '', room: '', assessmentType: 'DoLS Standard', supervisingBody: 'Local Authority', dateAuthorised: new Date().toISOString().split('T')[0], expiryDate: '', authorisedBy: '', reviewNotes: '', status: 'Active' });
    setIsModalOpen(true);
  };

  const openEdit = (rec) => {
    setEditRecord(rec);
    setFormData({ ...rec });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editRecord) {
      setRecords(prev => prev.map(r => r.id === editRecord.id ? { ...r, ...formData } : r));
    } else {
      setRecords(prev => [{ id: Date.now().toString(), ...formData }, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    setRecords(prev => prev.filter(r => r.id !== id));
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-5 animate-fade-in text-xs text-slate-800 dark:text-slate-100">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="h-5 w-5 text-indigo-500" />
            MCA, Consent &amp; DoLS Register
          </h2>
          <p className="text-slate-500 text-[11px] mt-0.5">
            Mental Capacity Act assessments, DoLS authorisations with expiry reminders. Alerts at 2 months and 1 month.
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition-all">
          <Plus className="h-4 w-4" /> Add Record
        </button>
      </div>

      {/* ── EXPIRED ALERT BANNER ─────────────────────────────────────────── */}
      {expiredCount > 0 && (
        <div className="bg-red-600 text-white rounded-2xl p-4 flex items-start gap-3 shadow-lg shadow-red-500/20">
          <AlertCircle className="h-6 w-6 flex-shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="font-black text-sm">🚨 URGENT: {expiredCount} DoLS / MCA Record{expiredCount > 1 ? 's' : ''} EXPIRED</p>
            <p className="text-red-100 text-[11px] mt-0.5 font-medium">
              Expired authorisations must be renewed immediately. Failure to do so may constitute an unlawful deprivation of liberty.
              Contact the supervising authority, GP, and family immediately. Update the care plan and log all actions taken.
            </p>
          </div>
        </div>
      )}

      {/* ── 2-MONTH WARNING BANNER ─────────────────────────────────────── */}
      {within60Count > 0 && expiredCount === 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 dark:bg-amber-950/20 dark:border-amber-400 p-3.5 rounded-xl flex items-start gap-2.5">
          <BellRing className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-800 dark:text-amber-300">⏰ 2-Month Expiry Reminder — Action Required</p>
            <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5 font-medium">
              {within60Count} authorisation{within60Count > 1 ? 's' : ''} expiring within 60 days.
              Begin renewal process now. Contact local authority supervising body to avoid a lapse in authorisation.
            </p>
          </div>
        </div>
      )}

      {/* ── 1-MONTH URGENT BANNER ──────────────────────────────────────── */}
      {within30Count > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 dark:bg-red-950/20 dark:border-red-400 p-3.5 rounded-xl flex items-start gap-2.5">
          <Bell className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="font-bold text-red-800 dark:text-red-300">🔔 1-Month Urgent Reminder — Immediate Renewal Needed</p>
            <p className="text-[11px] text-red-700 dark:text-red-400 mt-0.5 font-medium">
              {within30Count} authorisation{within30Count > 1 ? 's' : ''} expiring within 30 days.
              Escalate to Manager and Nominated Individual immediately. Submit renewal application today.
            </p>
          </div>
        </div>
      )}

      {/* ── KPI Strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Active',     count: activeCount,   color: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-300', key: 'active'  },
          { label: 'Pending',    count: pendingCount,  color: 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300',            key: 'pending' },
          { label: '60-Day Warn', count: within60Count, color: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-800 dark:text-amber-300',       key: 'urgent'  },
          { label: '30-Day Urgent', count: within30Count, color: 'bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-950/20 dark:border-orange-800 dark:text-orange-300', key: 'urgent' },
          { label: 'EXPIRED',    count: expiredCount,  color: `bg-red-50 border-red-300 text-red-700 dark:bg-red-950/20 dark:border-red-800 dark:text-red-300 ${expiredCount > 0 ? 'animate-pulse' : ''}`, key: 'expired' },
        ].map((kpi, i) => (
          <button key={i} onClick={() => setFilterStatus(filterStatus === kpi.key ? 'all' : kpi.key)}
            className={`p-3 rounded-xl border text-center transition-all ${kpi.color} ${filterStatus === kpi.key ? 'ring-2 ring-indigo-400' : ''}`}>
            <p className="text-lg font-black">{kpi.count}</p>
            <p className="text-[9px] font-black uppercase tracking-widest">{kpi.label}</p>
          </button>
        ))}
      </div>

      {/* ── Search + Filter ── */}
      <div className="flex gap-3 flex-col sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input type="text" placeholder="Search by resident, type, room..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-indigo-400"
          />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs outline-none focus:border-indigo-400">
          <option value="all">All Records</option>
          <option value="urgent">Expiring Soon (60d)</option>
          <option value="expired">Expired Only</option>
          <option value="pending">Pending Only</option>
          <option value="active">Active Only</option>
        </select>
      </div>

      {/* ── Records List ── */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-10 text-slate-400">
            <Scale className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold">No records match your search.</p>
          </div>
        )}

        {filtered.map(rec => {
          const days = daysUntil(rec.expiryDate);
          const status = getReminderStatus(days);
          const isExpanded = expandedId === rec.id;

          return (
            <div key={rec.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all overflow-hidden ${
                days !== null && days < 0  ? 'border-red-400 dark:border-red-700 shadow-red-100 dark:shadow-red-900/20 shadow-md' :
                days !== null && days <= 30 ? 'border-red-300 dark:border-red-800' :
                days !== null && days <= 60 ? 'border-amber-300 dark:border-amber-800' :
                'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Expired/urgent top stripe */}
              {days !== null && days < 0 && (
                <div className="h-1 bg-red-500 animate-pulse" />
              )}
              {days !== null && days >= 0 && days <= 30 && (
                <div className="h-1 bg-red-400" />
              )}
              {days !== null && days > 30 && days <= 60 && (
                <div className="h-1 bg-amber-400" />
              )}

              {/* Main row */}
              <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                  {/* Resident */}
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Resident</p>
                    {/* <p className="font-black text-sm text-slate-900 dark:text-white">{rec.client}</p> */}
                    <p className="font-black text-sm text-slate-900 dark:text-white">{rec.resident}</p>
                    <p className="text-slate-400 text-[10px]">Room {rec.room}</p>
                  </div>
                  {/* Type */}
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Type</p>
                    <p className="font-bold text-slate-700 dark:text-slate-200">{rec.assessmentType}</p>
                    <p className="text-slate-400 text-[10px]">{rec.supervisingBody}</p>
                  </div>
                  {/* Dates */}
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Authorised → Expiry</p>
                    <p className="font-bold text-slate-700 dark:text-slate-200">{formatDate(rec.dateAuthorised)}</p>
                    <p className={`text-[10px] font-black ${days !== null && days < 0 ? 'text-red-600' : days !== null && days <= 30 ? 'text-red-500' : days !== null && days <= 60 ? 'text-amber-600' : 'text-slate-400'}`}>
                      → {formatDate(rec.expiryDate)}
                    </p>
                  </div>
                  {/* Status badge */}
                  <div className="flex items-center">
                    <span className={`px-3 py-1.5 rounded-xl border text-[10px] font-black whitespace-nowrap ${status.color}`}>
                      {days !== null && days < 0  ? '🚨 ' : days !== null && days <= 30 ? '🔔 ' : days !== null && days <= 60 ? '⏰ ' : days !== null ? '✅ ' : '⏳ '}
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                    className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-all">
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  <button onClick={() => openEdit(rec)}
                    className="h-8 w-8 rounded-lg border border-indigo-200 flex items-center justify-center text-indigo-500 hover:bg-indigo-50 transition-all">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {deleteConfirm === rec.id ? (
                    <>
                      <button onClick={() => handleDelete(rec.id)}
                        className="h-8 px-2 rounded-lg bg-red-500 text-white text-[10px] font-bold">Delete</button>
                      <button onClick={() => setDeleteConfirm(null)}
                        className="h-8 px-2 rounded-lg border text-slate-500 text-[10px] font-bold">Cancel</button>
                    </>
                  ) : (
                    <button onClick={() => setDeleteConfirm(rec.id)}
                      className="h-8 w-8 rounded-lg border border-red-100 flex items-center justify-center text-red-400 hover:bg-red-50 transition-all">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded review notes */}
              {isExpanded && (
                <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-950 space-y-2">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Authorised By</p>
                  <p className="font-bold text-slate-700 dark:text-slate-200">{rec.authorisedBy || '—'}</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-2">Review Notes</p>
                  <p className="text-slate-600 dark:text-slate-400 font-medium">{rec.reviewNotes || '—'}</p>

                  {/* Reminder timeline */}
                  {days !== null && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold ${days > 60 ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        <Bell className="h-3 w-3" /> 2-Month Reminder: {days > 60 ? `In ${days - 60} days` : days > 0 ? '⚠️ ACTIVE NOW' : 'PASSED'}
                      </div>
                      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold ${days > 30 ? 'bg-slate-100 text-slate-500 border-slate-200' : days >= 0 ? 'bg-red-50 text-red-700 border-red-200 animate-pulse' : 'bg-red-100 text-red-800 border-red-300'}`}>
                        <BellRing className="h-3 w-3" /> 1-Month Reminder: {days > 30 ? `In ${days - 30} days` : days >= 0 ? '🔔 ACTIVE NOW' : 'PASSED (EXPIRED)'}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Add / Edit Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200 dark:border-slate-700 my-8">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-5 rounded-t-2xl">
              <h3 className="text-white font-extrabold text-sm flex items-center gap-2">
                <Scale className="h-4 w-4" /> {editRecord ? 'Edit Record' : 'Add New MCA / DoLS Record'}
              </h3>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Resident Name</label>
                  {/* <input type="text" required placeholder="e.g. Margaret Smith" value={formData.client}
                    onChange={e => setFormData(f => ({ ...f, client: e.target.value }))} */}
                  <input type="text" required placeholder="e.g. Margaret Smith" value={formData.resident}
                    onChange={e => setFormData(f => ({ ...f, resident: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Room</label>
                  <input type="text" placeholder="e.g. 101" value={formData.room}
                    onChange={e => setFormData(f => ({ ...f, room: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Assessment Type</label>
                  <select value={formData.assessmentType} onChange={e => setFormData(f => ({ ...f, assessmentType: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs">
                    <option>DoLS Standard</option>
                    <option>DoLS Urgent</option>
                    <option>MCA Form 3</option>
                    <option>Consent Form</option>
                    <option>Court of Protection Order</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Supervising Body</label>
                  <select value={formData.supervisingBody} onChange={e => setFormData(f => ({ ...f, supervisingBody: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs">
                    <option>Local Authority</option>
                    <option>Internal</option>
                    <option>Court of Protection</option>
                    <option>CQC</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Date Authorised</label>
                  <input type="date" value={formData.dateAuthorised}
                    onChange={e => setFormData(f => ({ ...f, dateAuthorised: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px] flex items-center gap-1">
                    <Bell className="h-3 w-3 text-amber-500" /> Expiry Date <span className="text-red-500">*</span>
                  </label>
                  <input type="date" required value={formData.expiryDate}
                    onChange={e => setFormData(f => ({ ...f, expiryDate: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs"
                  />
                </div>
              </div>

              {/* Live expiry preview */}
              {formData.expiryDate && (() => {
                const d = daysUntil(formData.expiryDate);
                const s = getReminderStatus(d);
                return (
                  <div className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 ${s.color}`}>
                    <Info className="h-3.5 w-3.5" />
                    {d < 0 ? '⚠️ This date has already expired!' : `This authorisation will expire in ${d} days. ${d <= 60 ? '— Reminder will be triggered.' : ''}`}
                  </div>
                );
              })()}

              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px]">Authorised By (GP / BIA / LA)</label>
                <input type="text" placeholder="e.g. Dr. A. Patel / Best Interests Assessor" value={formData.authorisedBy}
                  onChange={e => setFormData(f => ({ ...f, authorisedBy: e.target.value }))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-indigo-400 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px]">Review Notes / Actions Taken</label>
                <textarea rows={3} placeholder="e.g. Annual review due. No concerns. Resident unable to consent to care..." value={formData.reviewNotes}
                  onChange={e => setFormData(f => ({ ...f, reviewNotes: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:border-indigo-400 text-xs resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-9 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5">
                  <Scale className="h-3.5 w-3.5" /> {editRecord ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalCapacity;
