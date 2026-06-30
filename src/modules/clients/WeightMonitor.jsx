import React, { useState, useEffect } from 'react';
import {
  Scale, TrendingDown, TrendingUp, Minus, Plus, AlertTriangle,
  ChevronDown, Calendar, User, MessageSquare, Trash2, CheckCircle2,
  Activity, BarChart2, Clock
} from 'lucide-react';
import LiveClock from '../shared/LiveClock';

const RESIDENTS = [
  { id: 'r1', name: 'Margaret Smith',   room: '101', age: 78, profilePic: 'https://i.pravatar.cc/150?img=47' },
  { id: 'r2', name: 'Arthur Pendelton', room: '104', age: 82, profilePic: 'https://i.pravatar.cc/150?img=11' },
  { id: 'r3', name: 'Margaret Atwood',  room: '202', age: 75, profilePic: 'https://i.pravatar.cc/150?img=5'  },
  { id: 'r4', name: 'John Miller',       room: '205', age: 88, profilePic: 'https://i.pravatar.cc/150?img=33' },
  { id: 'r5', name: 'Eleanor Vance',    room: '108', age: 84, profilePic: 'https://i.pravatar.cc/150?img=9'  },
];

const SEED_DATA = {
  r1: [
    { id: 'w-r1-1', date: '2026-01-05', weight: 62.4, bmi: 23.1, comments: 'Stable. Good appetite this month.',          loggedBy: 'James Carter (Nurse)',    loggedAt: '05/01/2026, 09:15:00' },
    { id: 'w-r1-2', date: '2026-02-03', weight: 61.8, bmi: 22.9, comments: 'Slight drop — monitoring dietary intake.',   loggedBy: 'James Carter (Nurse)',    loggedAt: '03/02/2026, 09:10:00' },
    { id: 'w-r1-3', date: '2026-03-04', weight: 61.2, bmi: 22.7, comments: 'Continued downward trend. GP notified.',     loggedBy: 'John (Senior Carer)',     loggedAt: '04/03/2026, 09:20:00' },
    { id: 'w-r1-4', date: '2026-04-07', weight: 62.0, bmi: 23.0, comments: 'Recovery after dietary supplement added.',   loggedBy: 'James Carter (Nurse)',    loggedAt: '07/04/2026, 09:05:00' },
    { id: 'w-r1-5', date: '2026-05-06', weight: 62.5, bmi: 23.2, comments: 'Stable. Supplement drink continued.',        loggedBy: 'John (Senior Carer)',     loggedAt: '06/05/2026, 09:30:00' },
    { id: 'w-r1-6', date: '2026-06-04', weight: 62.3, bmi: 23.1, comments: 'Maintains stable weight. Review next month.',loggedBy: 'James Carter (Nurse)',    loggedAt: '04/06/2026, 09:00:00' },
  ],
  r2: [
    { id: 'w-r2-1', date: '2026-03-10', weight: 74.1, bmi: 25.4, comments: 'Baseline recorded on admission.',            loggedBy: 'John (Senior Carer)',     loggedAt: '10/03/2026, 10:00:00' },
    { id: 'w-r2-2', date: '2026-04-08', weight: 73.5, bmi: 25.2, comments: 'Small dip — appetite variable.',             loggedBy: 'James Carter (Nurse)',    loggedAt: '08/04/2026, 09:45:00' },
    { id: 'w-r2-3', date: '2026-05-06', weight: 72.0, bmi: 24.7, comments: '2% drop. MUST score reviewed. Diet plan updated.', loggedBy: 'James Carter (Nurse)', loggedAt: '06/05/2026, 09:15:00' },
    { id: 'w-r2-4', date: '2026-06-05', weight: 71.2, bmi: 24.4, comments: 'Continuous decline. Family informed. Dietitian referral made.', loggedBy: 'James Carter (Nurse)', loggedAt: '05/06/2026, 09:00:00' },
  ],
  r3: [
    { id: 'w-r3-1', date: '2026-04-12', weight: 58.0, bmi: 22.3, comments: 'Stable and eating well.',                    loggedBy: 'Amira Patel (Care Support)', loggedAt: '12/04/2026, 10:30:00' },
    { id: 'w-r3-2', date: '2026-05-10', weight: 58.5, bmi: 22.5, comments: 'Slight increase — positive.',                loggedBy: 'John (Senior Carer)',     loggedAt: '10/05/2026, 09:50:00' },
    { id: 'w-r3-3', date: '2026-06-09', weight: 58.3, bmi: 22.4, comments: 'Maintained. No concerns.',                   loggedBy: 'Amira Patel (Care Support)', loggedAt: '09/06/2026, 09:20:00' },
  ],
  r4: [],
  r5: [
    { id: 'w-r5-1', date: '2026-05-15', weight: 55.0, bmi: 21.5, comments: 'Admission baseline weight.',                 loggedBy: 'James Carter (Nurse)',    loggedAt: '15/05/2026, 11:00:00' },
    { id: 'w-r5-2', date: '2026-06-12', weight: 52.8, bmi: 20.6, comments: 'Drop of 4% — MUST score reviewed. High risk flag raised. GP informed.', loggedBy: 'James Carter (Nurse)', loggedAt: '12/06/2026, 09:30:00' },
  ],
};

const getDropPercent = (current, previous) => {
  if (!previous) return null;
  return (((previous - current) / previous) * 100).toFixed(1);
};

const getTrend = (logs) => {
  if (logs.length < 2) return 'no-data';
  const last = logs[logs.length - 1].weight;
  const prev = logs[logs.length - 2].weight;
  if (last < prev) return 'down';
  if (last > prev) return 'up';
  return 'stable';
};

const getLatestDrop = (logs) => {
  if (logs.length < 2) return null;
  const last = logs[logs.length - 1].weight;
  const prev = logs[logs.length - 2].weight;
  return getDropPercent(last, prev);
};

const WeightMonitor = () => {
  const [selectedResident, setSelectedResident] = useState(RESIDENTS[0]);
  const [weightLogs, setWeightLogs] = useState(() => {
    const saved = localStorage.getItem('weight_monitor_logs');
    if (saved) return JSON.parse(saved);
    return SEED_DATA;
  });

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '1.65',
    comments: '',
    loggedBy: 'James Carter (Nurse)',
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    localStorage.setItem('weight_monitor_logs', JSON.stringify(weightLogs));
  }, [weightLogs]);

  const residentLogs = (weightLogs[selectedResident.id] || []).slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  const trend = getTrend(residentLogs);
  const latestDrop = getLatestDrop(residentLogs);
  const isCriticalDrop = latestDrop !== null && parseFloat(latestDrop) >= 5;
  const latestWeight = residentLogs.length > 0 ? residentLogs[residentLogs.length - 1].weight : null;
  const prevWeight = residentLogs.length > 1 ? residentLogs[residentLogs.length - 2].weight : null;
  const weightChange = latestWeight && prevWeight ? (latestWeight - prevWeight).toFixed(1) : null;

  const calcBMI = (weight, height) => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (!h || !w) return 0;
    return (w / (h * h)).toFixed(1);
  };

  const handleAddWeight = (e) => {
    e.preventDefault();
    const now = new Date();
    const bmi = calcBMI(formData.weight, formData.height);
    const newEntry = {
      id: `w-${selectedResident.id}-${Date.now()}`,
      date: formData.date,
      weight: parseFloat(formData.weight),
      bmi: parseFloat(bmi),
      comments: formData.comments || '—',
      loggedBy: formData.loggedBy,
      loggedAt: now.toLocaleString('en-GB'),
    };

    setWeightLogs(prev => ({
      ...prev,
      [selectedResident.id]: [...(prev[selectedResident.id] || []), newEntry]
    }));

    setFormData(f => ({ ...f, weight: '', comments: '' }));
    setIsModalOpen(false);
  };

  const handleDelete = (entryId) => {
    setWeightLogs(prev => ({
      ...prev,
      [selectedResident.id]: prev[selectedResident.id].filter(e => e.id !== entryId)
    }));
    setDeleteConfirm(null);
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getMonthLabel = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (bmi < 25)   return { label: 'Normal',      color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    if (bmi < 30)   return { label: 'Overweight',  color: 'text-orange-600 bg-orange-50 border-orange-200' };
    return              { label: 'Obese',        color: 'text-red-600 bg-red-50 border-red-200' };
  };

  // Simple sparkline as SVG bar chart
  const renderSparkline = () => {
    if (residentLogs.length < 2) return null;
    const weights = residentLogs.map(l => l.weight);
    const minW = Math.min(...weights) - 1;
    const maxW = Math.max(...weights) + 1;
    const svgW = 220;
    const svgH = 48;
    const pts = weights.map((w, i) => {
      const x = (i / (weights.length - 1)) * svgW;
      const y = svgH - ((w - minW) / (maxW - minW)) * svgH;
      return `${x},${y}`;
    });
    const polyline = pts.join(' ');
    const lastPt = pts[pts.length - 1].split(',');
    return (
      <svg width={svgW} height={svgH} className="overflow-visible">
        <polyline
          points={polyline}
          fill="none"
          stroke={trend === 'down' ? '#ef4444' : trend === 'up' ? '#10b981' : '#6366f1'}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {weights.map((w, i) => {
          const [x, y] = pts[i].split(',');
          return <circle key={i} cx={x} cy={y} r="3" fill={trend === 'down' ? '#ef4444' : '#10b981'} />;
        })}
        <circle cx={lastPt[0]} cy={lastPt[1]} r="5" fill={trend === 'down' ? '#ef4444' : '#10b981'} opacity="0.3" />
      </svg>
    );
  };

  return (
    <div className="space-y-5 animate-fade-in text-xs text-slate-800 dark:text-slate-100">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="h-5 w-5 text-indigo-500" />
            Monthly Weight Monitoring
          </h2>
          <p className="text-slate-500 text-[11px] mt-0.5">
            CQC-compliant monthly weight records — all residents. Alerts on ≥5% drop.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition-all"
        >
          <Plus className="h-4 w-4" />
          Log Weight Entry
        </button>
      </div>

      {/* Critical drop alert */}
      {isCriticalDrop && (
        <div className="bg-red-50 border-l-4 border-red-500 dark:bg-red-950/20 dark:border-red-400 p-3.5 rounded-xl flex items-start gap-2.5 shadow-sm">
          <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-800 dark:text-red-300">⚠️ Critical Weight Loss Alert — {selectedResident.name}</p>
            <p className="text-[11px] text-red-700 dark:text-red-400 mt-0.5 font-medium">
              A drop of <strong>{latestDrop}%</strong> has been recorded since the last measurement.
              This exceeds the 5% threshold. GP review and MUST assessment are recommended immediately.
              Notify Manager, Deputy, and update care plan.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">

        {/* Resident Selector */}
        <div className="lg:col-span-1 space-y-2">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Resident</p>
          {RESIDENTS.map(r => {
            const logs = (weightLogs[r.id] || []).slice().sort((a, b) => new Date(a.date) - new Date(b.date));
            const rTrend = getTrend(logs);
            const rDrop = getLatestDrop(logs);
            const rAlert = rDrop !== null && parseFloat(rDrop) >= 5;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedResident(r)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                  selectedResident.id === r.id
                    ? 'bg-indigo-50 border-indigo-300 dark:bg-indigo-950/20 dark:border-indigo-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-200'
                }`}
              >
                <img src={r.profilePic} alt={r.name} className="h-9 w-9 rounded-full object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate text-[11px]">{r.name}</p>
                  <p className="text-slate-400 text-[10px]">Room {r.room} · {logs.length} records</p>
                </div>
                {rAlert && <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />}
                {!rAlert && rTrend === 'down' && <TrendingDown className="h-4 w-4 text-amber-500 flex-shrink-0" />}
                {!rAlert && rTrend === 'up' && <TrendingUp className="h-4 w-4 text-emerald-500 flex-shrink-0" />}
                {!rAlert && rTrend === 'stable' && <Minus className="h-4 w-4 text-slate-400 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4">

          {/* KPI strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl text-center">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Current</span>
              <span className="text-lg font-black text-slate-800 dark:text-white">
                {latestWeight ? `${latestWeight} kg` : '—'}
              </span>
            </div>
            <div className={`p-3 rounded-xl text-center border ${
              weightChange === null ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800' :
              parseFloat(weightChange) < 0
                ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900/40'
                : 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40'
            }`}>
              <span className="text-[9px] font-black uppercase tracking-widest block text-slate-400">Change</span>
              <span className={`text-lg font-black ${
                weightChange === null ? 'text-slate-400' :
                parseFloat(weightChange) < 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {weightChange !== null ? `${parseFloat(weightChange) > 0 ? '+' : ''}${weightChange} kg` : '—'}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl text-center">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">BMI</span>
              {latestWeight && residentLogs.length > 0 ? (() => {
                const bmiVal = residentLogs[residentLogs.length - 1].bmi;
                const cat = getBMICategory(bmiVal);
                return (
                  <div>
                    <span className="text-lg font-black text-slate-800 dark:text-white">{bmiVal}</span>
                    <span className={`text-[9px] font-black ml-1 px-1.5 py-0.5 rounded-full border ${cat.color}`}>{cat.label}</span>
                  </div>
                );
              })() : <span className="text-lg font-black text-slate-400">—</span>}
            </div>
            <div className={`p-3 rounded-xl text-center border ${
              isCriticalDrop
                ? 'bg-red-50 border-red-300 dark:bg-red-950/20 dark:border-red-800'
                : trend === 'up'
                  ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}>
              <span className="text-[9px] font-black uppercase tracking-widest block text-slate-400">Trend</span>
              <div className="flex items-center justify-center gap-1 mt-1">
                {trend === 'down' && <TrendingDown className={`h-5 w-5 ${isCriticalDrop ? 'text-red-600' : 'text-amber-500'}`} />}
                {trend === 'up' && <TrendingUp className="h-5 w-5 text-emerald-600" />}
                {trend === 'stable' && <Minus className="h-5 w-5 text-slate-400" />}
                {trend === 'no-data' && <span className="text-slate-400 text-[10px]">No data</span>}
                <span className={`text-[10px] font-black ${
                  isCriticalDrop ? 'text-red-600' :
                  trend === 'up' ? 'text-emerald-600' :
                  trend === 'down' ? 'text-amber-600' : 'text-slate-400'
                }`}>
                  {trend === 'no-data' ? '' : trend === 'up' ? 'Gaining' : trend === 'down' ? 'Losing' : 'Stable'}
                </span>
              </div>
            </div>
          </div>

          {/* Sparkline */}
          {residentLogs.length > 1 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Weight Trend Chart — {selectedResident.name}</p>
              <div className="flex items-end justify-between">
                <div className="flex-1">{renderSparkline()}</div>
                <div className="text-right ml-4">
                  <p className="text-[10px] text-slate-400">{residentLogs.length} records</p>
                  <p className="text-[10px] text-slate-400">{formatDate(residentLogs[0].date)} →</p>
                  <p className="text-[10px] text-slate-400">→ {formatDate(residentLogs[residentLogs.length - 1].date)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Records Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="font-black text-slate-700 dark:text-slate-200 text-xs flex items-center gap-2">
                <Activity className="h-4 w-4 text-indigo-500" />
                Monthly Weight Records — {selectedResident.name}
              </span>
              <span className="text-[10px] text-slate-400">{residentLogs.length} entries</span>
            </div>

            {residentLogs.length === 0 ? (
              <div className="p-8 text-center">
                <Scale className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 font-semibold">No weight records yet.</p>
                <p className="text-slate-300 text-[11px] mt-1">Click "Log Weight Entry" to add the first monthly record.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-[10px] uppercase font-black border-b border-slate-100 dark:border-slate-800">
                    <th className="p-3">Month</th>
                    <th className="p-3 text-center">Weight</th>
                    <th className="p-3 text-center">BMI</th>
                    <th className="p-3 text-center">Change</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3">Comments</th>
                    <th className="p-3">Logged By</th>
                    <th className="p-3 text-center">Logged At</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[...residentLogs].reverse().map((entry, idx, arr) => {
                    const prev = arr[idx + 1];
                    const diff = prev ? (entry.weight - prev.weight).toFixed(1) : null;
                    const dropPct = prev ? getDropPercent(entry.weight, prev.weight) : null;
                    const isBigDrop = dropPct !== null && parseFloat(dropPct) >= 5;
                    const bmiCat = getBMICategory(entry.bmi);
                    return (
                      <tr key={entry.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-850/20 ${isBigDrop ? 'bg-red-50/40 dark:bg-red-950/10' : ''}`}>
                        <td className="p-3 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-slate-400" />
                            {formatDate(entry.date)}
                          </div>
                        </td>
                        <td className="p-3 text-center font-black text-indigo-600 dark:text-indigo-400">{entry.weight} kg</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${bmiCat.color}`}>
                            {entry.bmi} — {bmiCat.label}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          {diff !== null ? (
                            <span className={`font-black flex items-center justify-center gap-0.5 ${
                              parseFloat(diff) < 0 ? 'text-red-600' : parseFloat(diff) > 0 ? 'text-emerald-600' : 'text-slate-400'
                            }`}>
                              {parseFloat(diff) < 0 ? <TrendingDown className="h-3 w-3" /> : parseFloat(diff) > 0 ? <TrendingUp className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                              {parseFloat(diff) > 0 ? '+' : ''}{diff} kg
                              {dropPct && parseFloat(dropPct) > 0 && (
                                <span className="text-[9px] text-red-400 ml-0.5">({dropPct}%↓)</span>
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[10px]">Baseline</span>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          {isBigDrop ? (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap animate-pulse">
                              ⚠️ Critical Drop
                            </span>
                          ) : parseFloat(diff) < 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                              Monitor
                            </span>
                          ) : diff === null ? (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
                              Baseline
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                              <CheckCircle2 className="h-2.5 w-2.5 inline mr-0.5" />Stable
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-500 max-w-[160px] truncate" title={entry.comments}>
                          <div className="flex items-start gap-1">
                            <MessageSquare className="h-3 w-3 text-slate-300 mt-0.5 flex-shrink-0" />
                            <span>{entry.comments}</span>
                          </div>
                        </td>
                        <td className="p-3 text-slate-400 font-semibold text-[10px] whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3 text-slate-300" />
                            {entry.loggedBy}
                          </div>
                        </td>
                        <td className="p-3 text-slate-400 text-[10px] whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-300" />
                            {entry.loggedAt}
                          </div>
                        </td>
                        <td className="p-3">
                          {deleteConfirm === entry.id ? (
                            <div className="flex gap-1">
                              <button onClick={() => handleDelete(entry.id)}
                                className="h-6 px-2 rounded-md bg-red-500 text-white text-[9px] font-bold">Yes</button>
                              <button onClick={() => setDeleteConfirm(null)}
                                className="h-6 px-2 rounded-md border border-slate-200 text-slate-500 text-[9px] font-bold">No</button>
                            </div>
                          ) : (
                            <button onClick={() => setDeleteConfirm(entry.id)}
                              className="h-6 w-6 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Log Weight Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-5">
              <h3 className="text-white font-extrabold text-sm flex items-center gap-2">
                <Scale className="h-4 w-4" /> Log Monthly Weight
              </h3>
              <p className="text-indigo-200 text-[11px] mt-1">Recording for: <strong className="text-white">{selectedResident.name}</strong></p>
            </div>

            <form onSubmit={handleAddWeight} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Date of Weighing</label>
                  <input type="date" required value={formData.date}
                    onChange={e => setFormData(f => ({ ...f, date: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none font-semibold focus:border-indigo-400 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Weight (kg)</label>
                  <input type="number" step="0.1" min="20" max="200" required placeholder="e.g. 62.5"
                    value={formData.weight}
                    onChange={e => setFormData(f => ({ ...f, weight: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none font-semibold focus:border-indigo-400 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Height (m) for BMI</label>
                  <input type="number" step="0.01" min="1" max="2.5" value={formData.height}
                    onChange={e => setFormData(f => ({ ...f, height: e.target.value }))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none font-semibold focus:border-indigo-400 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 text-[11px]">Calculated BMI</label>
                  <div className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 flex items-center font-black text-indigo-600 text-xs">
                    {formData.weight && formData.height ? calcBMI(formData.weight, formData.height) : '—'}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px]">Logged By</label>
                <select value={formData.loggedBy}
                  onChange={e => setFormData(f => ({ ...f, loggedBy: e.target.value }))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 outline-none font-semibold focus:border-indigo-400 text-xs">
                  <option>James Carter (Nurse)</option>
                  <option>John (Senior Carer)</option>
                  <option>Amira Patel (Care Support)</option>
                  <option>Manager</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 text-[11px] flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" /> Comments / Clinical Notes
                </label>
                <textarea rows={3} required
                  placeholder="e.g. Stable weight. Good appetite. MUST score 0. No concerns at present..."
                  value={formData.comments}
                  onChange={e => setFormData(f => ({ ...f, comments: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:border-indigo-400 text-xs resize-none"
                />
              </div>

              {/* BMI Alert */}
              {formData.weight && formData.height && parseFloat(calcBMI(formData.weight, formData.height)) < 18.5 && (
                <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg text-[11px] text-amber-700 font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  BMI below 18.5 — Underweight. Consider dietitian referral and MUST assessment.
                </div>
              )}

              <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <LiveClock />
                <div className="flex gap-2 w-full md:w-auto">
                  <button type="button" onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 h-9 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-50 transition-all text-xs">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 px-4 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-sm text-xs flex items-center justify-center gap-2">
                    <Scale className="h-3.5 w-3.5" /> Save Weight Record
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeightMonitor;
