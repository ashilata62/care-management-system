import React, { useState, useEffect } from 'react';
import {
  Pill, Search, AlertTriangle, Plus, X, FileUp, Download,
  Filter, ChevronRight, MoreHorizontal, User, Clock, Shield,
  ShieldAlert, Check, Ban, ChevronDown, ChevronUp, Syringe
} from 'lucide-react';

// ─── Resident Allergy & Medication Data ─────────────────────────────────────
const RESIDENT_PROFILES = [
  {
    id: 'r1',
    name: 'Margaret Smith',
    dob: '12/03/1948',
    room: '101',
    gp: 'Dr. A. Patel (Oakwood Surgery)',
    profilePic: 'https://i.pravatar.cc/150?img=47',
    allergies: [
      { substance: 'Penicillin',   reaction: 'Severe anaphylaxis — carries EpiPen', severity: 'Severe'   },
      { substance: 'Aspirin',      reaction: 'GI bleeding history',                  severity: 'Moderate' },
    ],
    medications: [
      { id: 'm1', name: 'Amlodipine 5mg',     route: 'Oral',    times: ['08:00'],         instructions: '1 tablet daily with food',         status: 'Active',   prn: false },
      { id: 'm2', name: 'Atorvastatin 20mg',  route: 'Oral',    times: ['21:00'],         instructions: '1 tablet at night',               status: 'Active',   prn: false },
      { id: 'm3', name: 'Paracetamol 500mg',  route: 'Oral',    times: ['08:00','14:00','21:00'], instructions: '2 tablets for pain — max 4g/day', status: 'Active', prn: true  },
    ],
  },
  {
    id: 'r2',
    name: 'Arthur Pendelton',
    dob: '06/11/1944',
    room: '104',
    gp: 'Dr. B. Harrison (Elmfield Practice)',
    profilePic: 'https://i.pravatar.cc/150?img=11',
    allergies: [
      { substance: 'Codeine',      reaction: 'Respiratory depression history',       severity: 'Severe'   },
      { substance: 'Latex',        reaction: 'Contact dermatitis — use latex-free gloves', severity: 'Moderate' },
    ],
    medications: [
      { id: 'm4', name: 'Metformin 500mg',    route: 'Oral',    times: ['08:00','13:00'],  instructions: '1 tablet with meals',             status: 'Active',   prn: false },
      { id: 'm5', name: 'Bisoprolol 2.5mg',   route: 'Oral',    times: ['08:00'],         instructions: '1 tablet each morning',           status: 'Active',   prn: false },
      { id: 'm6', name: 'GTN Spray',          route: 'Sublingual', times: [],             instructions: 'PRN — 1 spray for chest pain',    status: 'Active',   prn: true  },
    ],
  },
  {
    id: 'r3',
    name: 'Eleanor Vance',
    dob: '18/07/1942',
    room: '108',
    gp: 'Dr. C. Rees (Brookside Medical)',
    profilePic: 'https://i.pravatar.cc/150?img=9',
    allergies: [],
    medications: [
      { id: 'm7', name: 'Donepezil 10mg',     route: 'Oral',    times: ['21:00'],         instructions: '1 tablet at bedtime',             status: 'Active',   prn: false },
      { id: 'm8', name: 'Sertraline 50mg',    route: 'Oral',    times: ['08:00'],         instructions: '1 tablet in the morning with food', status: 'Active', prn: false },
    ],
  },
  {
    id: 'r4',
    name: 'John Miller',
    dob: '25/09/1938',
    room: '205',
    gp: 'Dr. A. Patel (Oakwood Surgery)',
    profilePic: 'https://i.pravatar.cc/150?img=33',
    allergies: [
      { substance: 'Ibuprofen',    reaction: 'Asthma exacerbation',                  severity: 'Severe'   },
      { substance: 'Sulfonamides', reaction: 'Rash and urticaria',                   severity: 'Moderate' },
      { substance: 'Shellfish (dietary)', reaction: 'Urticaria — notify kitchen',    severity: 'Mild'     },
    ],
    medications: [
      { id: 'm9',  name: 'Warfarin 3mg',      route: 'Oral',    times: ['18:00'],         instructions: 'As per INR result — check daily', status: 'Active',   prn: false },
      { id: 'm10', name: 'Furosemide 40mg',   route: 'Oral',    times: ['08:00'],         instructions: '1 tablet in the morning',         status: 'Active',   prn: false },
      { id: 'm11', name: 'Morphine 2.5mg',    route: 'Oral',    times: ['08:00','20:00'], instructions: 'For pain — double-sign required',  status: 'Active',   prn: false, controlled: true },
    ],
  },
  {
    id: 'r5',
    name: 'Margaret Atwood',
    dob: '03/02/1951',
    room: '202',
    gp: 'Dr. B. Harrison (Elmfield Practice)',
    profilePic: 'https://i.pravatar.cc/150?img=5',
    allergies: [
      { substance: 'Erythromycin', reaction: 'Nausea and vomiting',                  severity: 'Mild'     },
    ],
    medications: [
      { id: 'm12', name: 'Levothyroxine 50mcg', route: 'Oral', times: ['07:30'],     instructions: '30 min before breakfast — no milk',  status: 'Active',   prn: false },
      { id: 'm13', name: 'Calcium + Vit D3',    route: 'Oral', times: ['13:00'],     instructions: '1 tablet after lunch',               status: 'Active',   prn: false },
    ],
  },
];

const TODAY_HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'];

const SEVERITY_STYLE = {
  Severe:   'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800',
  Moderate: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  Mild:     'bg-yellow-50 text-yellow-700 border-yellow-300 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800',
};

// ─── Component ───────────────────────────────────────────────────────────────
const MARChart = () => {
  const [selectedResident, setSelectedResident] = useState(RESIDENT_PROFILES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandAllergies, setExpandAllergies] = useState(true);
  const [activeTab, setActiveTab] = useState('mar'); // 'mar' | 'prn'

  // Administration log keyed by residentId → medId → hour → status
  const [adminLog, setAdminLog] = useState(() => {
    const saved = localStorage.getItem('mar_admin_log');
    return saved ? JSON.parse(saved) : {};
  });

  const [newMed, setNewMed] = useState({
    name: '', route: 'Oral', times: '', instructions: '', prn: false, controlled: false,
    allergyNote: '',
  });

  useEffect(() => {
    localStorage.setItem('mar_admin_log', JSON.stringify(adminLog));
  }, [adminLog]);

  const resident = selectedResident;
  const residentProfile = RESIDENT_PROFILES.find(r => r.id === resident.id) || RESIDENT_PROFILES[0];

  const handleAdminAction = (medId, hour, action) => {
    const key = `${resident.id}__${medId}__${hour}`;
    setAdminLog(prev => ({
      ...prev,
      [key]: {
        status: action,
        signedBy: 'James Carter (Nurse)',
        signedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    }));
  };

  const getAdminStatus = (medId, hour) => {
    const key = `${resident.id}__${medId}__${hour}`;
    return adminLog[key] || null;
  };

  const scheduledMeds = residentProfile.medications.filter(m => !m.prn && m.times.length > 0);
  const prnMeds       = residentProfile.medications.filter(m => m.prn);
  const hasSevereAllergy = residentProfile.allergies.some(a => a.severity === 'Severe');

  const filteredResidents = RESIDENT_PROFILES.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.room.includes(searchQuery)
  );

  const handleAddMed = (e) => {
    e.preventDefault();
    // In a real app, this would persist. Here we just close.
    setIsModalOpen(false);
    setNewMed({ name: '', route: 'Oral', times: '', instructions: '', prn: false, controlled: false, allergyNote: '' });
  };

  return (
    <div className="space-y-4 animate-fade-in text-xs text-slate-800 dark:text-slate-100">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Pill className="h-5 w-5 text-rose-500" />
            MAR Chart — Medication Administration Record
          </h2>
          <p className="text-slate-500 text-[11px] mt-0.5">
            Per-resident medication schedule with allergy safety checks.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-sm transition-all"
        >
          <Plus className="h-4 w-4" /> Add Medication
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">

        {/* ── Resident Sidebar ── */}
        <div className="lg:col-span-1 space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search resident..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-rose-400"
            />
          </div>
          {filteredResidents.map(r => {
            const hasSevere = r.allergies.some(a => a.severity === 'Severe');
            return (
              <button
                key={r.id}
                onClick={() => setSelectedResident(r)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                  selectedResident.id === r.id
                    ? 'bg-rose-50 border-rose-300 dark:bg-rose-950/20 dark:border-rose-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-rose-200'
                }`}
              >
                <img src={r.profilePic} alt={r.name} className="h-9 w-9 rounded-full object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate text-[11px]">{r.name}</p>
                  <p className="text-slate-400 text-[10px]">Room {r.room} · {r.medications.length} meds</p>
                </div>
                {hasSevere && <ShieldAlert className="h-4 w-4 text-red-500 flex-shrink-0" />}
                {!hasSevere && r.allergies.length > 0 && <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />}
                {r.allergies.length === 0 && <Shield className="h-4 w-4 text-emerald-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* ── Main Panel ── */}
        <div className="lg:col-span-3 space-y-4">

          {/* Resident info card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <img src={residentProfile.profilePic} alt={residentProfile.name} className="h-14 w-14 rounded-full object-cover border-2 border-rose-200" />
            <div className="flex-1">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{residentProfile.name}</h3>
              <p className="text-slate-400 text-[10px]">DOB: {residentProfile.dob} · Room {residentProfile.room} · GP: {residentProfile.gp}</p>
            </div>
            <div className="flex gap-2 text-[10px] font-bold">
              <span className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                {residentProfile.medications.length} Medications
              </span>
              <span className={`px-2 py-1 rounded-lg border ${
                residentProfile.allergies.length === 0
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : hasSevereAllergy
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {residentProfile.allergies.length === 0 ? '✓ No Known Allergies' : `⚠ ${residentProfile.allergies.length} Allerg${residentProfile.allergies.length > 1 ? 'ies' : 'y'}`}
              </span>
            </div>
          </div>

          {/* ══ ALLERGY SECTION ════════════════════════════════════════════════ */}
          {residentProfile.allergies.length > 0 && (
            <div className={`rounded-2xl border-2 overflow-hidden ${
              hasSevereAllergy ? 'border-red-400 dark:border-red-700' : 'border-amber-300 dark:border-amber-700'
            }`}>
              {/* Allergy header bar */}
              <button
                onClick={() => setExpandAllergies(e => !e)}
                className={`w-full flex items-center justify-between px-4 py-3 font-black text-xs ${
                  hasSevereAllergy
                    ? 'bg-red-600 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  ⚠️ ALLERGY ALERT — {residentProfile.name.toUpperCase()}
                  {hasSevereAllergy && (
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[9px] font-black animate-pulse border border-white/40">
                      SEVERE ALLERGY PRESENT
                    </span>
                  )}
                </div>
                {expandAllergies ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {expandAllergies && (
                <div className={`p-4 space-y-2 ${
                  hasSevereAllergy ? 'bg-red-50 dark:bg-red-950/20' : 'bg-amber-50 dark:bg-amber-950/20'
                }`}>
                  <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2">
                    Known Allergies &amp; Adverse Reactions
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {residentProfile.allergies.map((allergy, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3 ${SEVERITY_STYLE[allergy.severity]}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-black text-xs">{allergy.substance}</p>
                            <p className="text-[11px] mt-0.5 opacity-80">{allergy.reaction}</p>
                          </div>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border whitespace-nowrap ${SEVERITY_STYLE[allergy.severity]}`}>
                            {allergy.severity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-semibold border-t border-current/10 pt-2">
                    ⚕️ Verify all medications against this allergy list before administration. Do not administer any medication containing these substances. Report any new reactions to the nurse immediately.
                  </p>
                </div>
              )}
            </div>
          )}

          {residentProfile.allergies.length === 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-800">
              <Shield className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">No Known Allergies on Record for {residentProfile.name}</span>
            </div>
          )}

          {/* ══ TAB SWITCH ══════════════════════════════════════════════════════ */}
          <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border dark:border-slate-800 w-fit gap-0.5">
            <button
              onClick={() => setActiveTab('mar')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'mar' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
            >
              📋 Scheduled MAR
            </button>
            <button
              onClick={() => setActiveTab('prn')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'prn' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
            >
              💊 PRN Medications
            </button>
          </div>

          {/* ══ SCHEDULED MAR GRID ══════════════════════════════════════════════ */}
          {activeTab === 'mar' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="font-black text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <Pill className="h-4 w-4 text-rose-500" />
                  Today's Scheduled Medications
                </span>
                <span className="text-[10px] text-slate-400">
                  {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                </span>
              </div>

              {scheduledMeds.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No scheduled medications.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-[9px] uppercase font-black border-b border-slate-100 dark:border-slate-800">
                        <th className="p-3 min-w-[180px]">Medication</th>
                        <th className="p-3">Route</th>
                        <th className="p-3">Instructions</th>
                        {scheduledMeds.some(m => m.controlled) && <th className="p-3 text-center text-red-500">CD</th>}
                        {TODAY_HOURS.filter(h => scheduledMeds.some(m => m.times.includes(h))).map(h => (
                          <th key={h} className="p-3 text-center min-w-[60px]">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {scheduledMeds.map(med => {
                        const relevantHours = TODAY_HOURS.filter(h => scheduledMeds.some(m => m.times.includes(h)));
                        return (
                          <tr key={med.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-850/20 ${med.controlled ? 'bg-rose-50/20 dark:bg-rose-950/10' : ''}`}>
                            <td className="p-3">
                              <p className="font-black text-slate-900 dark:text-white">{med.name}</p>
                              {med.controlled && (
                                <span className="text-[9px] font-black text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-full">
                                  CONTROLLED DRUG — Double Sign
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-slate-500 font-semibold">{med.route}</td>
                            <td className="p-3 text-slate-500 max-w-[160px]">{med.instructions}</td>
                            {scheduledMeds.some(m => m.controlled) && (
                              <td className="p-3 text-center">
                                {med.controlled && <span className="text-red-500 font-black">✕✕</span>}
                              </td>
                            )}
                            {relevantHours.map(h => {
                              const isDue = med.times.includes(h);
                              const log = isDue ? getAdminStatus(med.id, h) : null;
                              return (
                                <td key={h} className="p-2 text-center">
                                  {isDue ? (
                                    log ? (
                                      <div className="flex flex-col items-center gap-0.5">
                                        <span className={`h-7 w-7 rounded-full flex items-center justify-center text-white text-[10px] font-black ${
                                          log.status === 'Given' ? 'bg-emerald-500' : 'bg-red-400'
                                        }`}>
                                          {log.status === 'Given' ? <Check className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                                        </span>
                                        <span className="text-[8px] text-slate-400">{log.signedAt}</span>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-center gap-1">
                                        <button
                                          onClick={() => handleAdminAction(med.id, h, 'Given')}
                                          className="h-7 w-7 rounded-full bg-slate-100 hover:bg-emerald-100 border border-slate-300 hover:border-emerald-400 flex items-center justify-center text-slate-400 hover:text-emerald-600 transition-all"
                                          title="Mark as Given"
                                        >
                                          <Check className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          onClick={() => handleAdminAction(med.id, h, 'Refused')}
                                          className="text-[8px] text-slate-400 hover:text-red-500 font-bold"
                                          title="Mark as Refused"
                                        >
                                          Ref
                                        </button>
                                      </div>
                                    )
                                  ) : (
                                    <span className="text-slate-200 dark:text-slate-700 text-lg">·</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Legend */}
              <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex gap-4 text-[10px] text-slate-500 font-semibold">
                <span className="flex items-center gap-1"><span className="h-4 w-4 rounded-full bg-emerald-500 inline-flex items-center justify-center"><Check className="h-2.5 w-2.5 text-white" /></span> Given</span>
                <span className="flex items-center gap-1"><span className="h-4 w-4 rounded-full bg-red-400 inline-flex items-center justify-center"><Ban className="h-2.5 w-2.5 text-white" /></span> Refused</span>
                <span className="flex items-center gap-1"><span className="h-4 w-4 rounded-full bg-slate-200 border border-slate-300"></span> Pending</span>
                <span className="text-slate-300">·</span>
                <span>Not scheduled at this time</span>
              </div>
            </div>
          )}

          {/* ══ PRN MEDICATIONS ═════════════════════════════════════════════════ */}
          {activeTab === 'prn' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-black text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <Syringe className="h-4 w-4 text-indigo-500" />
                  PRN (As Required) Medications
                </span>
                <p className="text-[10px] text-slate-400 mt-0.5">Log each administration with time and reason.</p>
              </div>

              {prnMeds.length === 0 ? (
                <div className="p-8 text-center text-slate-400">No PRN medications on record.</div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {prnMeds.map(med => (
                    <div key={med.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="flex-1">
                        <p className="font-black text-slate-900 dark:text-white">{med.name}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{med.instructions}</p>
                        <p className="text-[10px] text-slate-400">Route: {med.route}</p>
                      </div>
                      <button
                        onClick={() => handleAdminAction(med.id, new Date().getHours() + ':00', 'Given')}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition-all whitespace-nowrap"
                      >
                        <Syringe className="h-3.5 w-3.5" /> Log Administration
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ══ ADD MEDICATION MODAL ════════════════════════════════════════════════ */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-rose-600 to-rose-700 p-5">
              <h3 className="text-white font-extrabold text-sm flex items-center gap-2">
                <Pill className="h-4 w-4" /> Add Medication
              </h3>
              <p className="text-rose-200 text-[11px] mt-1">For: <strong className="text-white">{residentProfile.name}</strong></p>
            </div>

            {hasSevereAllergy && (
              <div className="bg-red-50 border-b border-red-200 dark:bg-red-950/20 px-4 py-2.5 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-red-600" />
                <p className="text-red-700 dark:text-red-300 text-[11px] font-bold">
                  Severe allergy present! Cross-check before adding any medication.
                </p>
              </div>
            )}

            <form onSubmit={handleAddMed} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px]">Medication Name &amp; Dose</label>
                <input type="text" required placeholder="e.g. Amlodipine 5mg"
                  value={newMed.name} onChange={e => setNewMed(m => ({ ...m, name: e.target.value }))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-rose-400 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Route</label>
                  <select value={newMed.route} onChange={e => setNewMed(m => ({ ...m, route: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-rose-400 text-xs">
                    <option>Oral</option><option>Topical</option><option>Injection</option>
                    <option>Inhaler</option><option>Sublingual</option><option>IV</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Times (comma-sep)</label>
                  <input type="text" placeholder="08:00, 21:00"
                    value={newMed.times} onChange={e => setNewMed(m => ({ ...m, times: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none focus:border-rose-400 text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px]">Clinical Instructions</label>
                <textarea rows={2} required placeholder="e.g. Take 1 tablet daily with food"
                  value={newMed.instructions} onChange={e => setNewMed(m => ({ ...m, instructions: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:border-rose-400 text-xs resize-none"
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newMed.prn} onChange={e => setNewMed(m => ({ ...m, prn: e.target.checked }))}
                    className="rounded accent-rose-500" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">PRN (As Required)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newMed.controlled} onChange={e => setNewMed(m => ({ ...m, controlled: e.target.checked }))}
                    className="rounded accent-red-500" />
                  <span className="text-xs font-bold text-red-600">Controlled Drug</span>
                </label>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px] flex items-center gap-1">
                  <ShieldAlert className="h-3 w-3 text-amber-500" /> Allergy Cross-Check Note
                </label>
                <textarea rows={2} placeholder="Confirm checked against allergy list. e.g. Confirmed: no penicillin group."
                  value={newMed.allergyNote} onChange={e => setNewMed(m => ({ ...m, allergyNote: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:border-rose-400 text-xs resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-9 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 h-9 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5">
                  <Pill className="h-3.5 w-3.5" /> Save Medication
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MARChart;
