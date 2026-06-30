import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Calendar, 
  Search, 
  Filter, 
  Clock, 
  Check, 
  CheckCircle, 
  AlertCircle, 
  Trash2, 
  User, 
  ClipboardList, 
  ListTodo, 
  X,
  FileSpreadsheet,
  AlertTriangle
} from 'lucide-react';
import { COMPLIANCE_FREQUENCIES, COMPLIANCE_SCHEDULE_ITEMS } from '../configs/complianceSchedule.config';

export default function ComplianceSchedule() {
  const { employees } = useApp();
  
  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFrequency, setSelectedFrequency] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // State for logs database stored in localStorage
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('kiaan_compliance_schedule_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Modal states
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  
  // Form states for logging completion
  const [conductedDate, setConductedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [conductedBy, setConductedBy] = useState('');
  const [score, setScore] = useState(100);
  const [outcome, setOutcome] = useState('Pass');
  const [notes, setNotes] = useState('');

  // Persist logs to localStorage
  useEffect(() => {
    localStorage.setItem('kiaan_compliance_schedule_logs', JSON.stringify(logs));
  }, [logs]);

  // Set default officer when modal opens
  useEffect(() => {
    if (employees && employees.length > 0 && !conductedBy) {
      setConductedBy(employees[0].id);
    }
  }, [employees, conductedBy]);

  // Get categories from configuration list
  const categories = ['All', ...new Set(COMPLIANCE_SCHEDULE_ITEMS.map(item => item.category))];

  // Helper: Get latest log for a schedule item
  const getLatestLog = (itemId) => {
    const itemLogs = logs
      .filter(log => log.itemId === itemId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    return itemLogs[0] || null;
  };

  // Helper: Calculate RAG status and remaining days
  const getStatus = (item) => {
    const latestLog = getLatestLog(item.id);
    if (!latestLog) {
      return { 
        label: 'Not Logged', 
        colorClass: 'bg-slate-100 text-slate-655 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
        dotClass: 'bg-slate-405 dark:bg-slate-500',
        rag: 'red'
      };
    }

    const frequencyDays = COMPLIANCE_FREQUENCIES[item.frequency].days;
    const lastDate = new Date(latestLog.date);
    const now = new Date();
    
    // Normalize dates to remove time parts
    lastDate.setHours(0,0,0,0);
    now.setHours(0,0,0,0);
    
    const diffTime = now.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // Warning threshholds (e.g. 2 days before weekly expiry, 5 days for monthly)
    const warningBuffer = frequencyDays <= 7 ? 2 : 5;
    
    if (diffDays >= frequencyDays) {
      return { 
        label: 'Overdue', 
        colorClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-800 animate-pulse',
        dotClass: 'bg-rose-500',
        rag: 'red',
        diffDays
      };
    } else if (diffDays >= frequencyDays - warningBuffer) {
      return { 
        label: 'Due Soon', 
        colorClass: 'bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-800',
        dotClass: 'bg-amber-500',
        rag: 'amber',
        diffDays
      };
    }
    
    return { 
      label: 'Active', 
      colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-800',
      dotClass: 'bg-emerald-500',
      rag: 'green',
      diffDays
    };
  };

  // Add Log submission
  const handleAddLog = (e) => {
    e.preventDefault();
    if (!conductedDate || !conductedBy || !activeItem) return;
    
    const newLog = {
      id: `LOG-${Date.now()}`,
      itemId: activeItem.id,
      itemName: activeItem.name,
      frequency: activeItem.frequency,
      date: conductedDate,
      officerId: conductedBy,
      score: Number(score),
      outcome,
      notes
    };
    
    setLogs(prev => [newLog, ...prev]);
    setLogModalOpen(false);
    
    // Reset form
    setConductedDate(new Date().toISOString().split('T')[0]);
    setScore(100);
    setOutcome('Pass');
    setNotes('');
  };

  // Delete Log entry
  const handleDeleteLog = (logId) => {
    if (window.confirm('Are you sure you want to delete this log entry?')) {
      setLogs(prev => prev.filter(l => l.id !== logId));
    }
  };

  // Filter compliance items
  const filteredItems = COMPLIANCE_SCHEDULE_ITEMS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFrequency = selectedFrequency === 'All' || item.frequency === selectedFrequency;
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    
    return matchesSearch && matchesFrequency && matchesCategory;
  });

  // Calculate high-level stats
  const totalItemsCount = COMPLIANCE_SCHEDULE_ITEMS.length;
  const itemStatuses = COMPLIANCE_SCHEDULE_ITEMS.map(item => getStatus(item));
  
  const activeCount = itemStatuses.filter(s => s.label === 'Active').length;
  const dueSoonCount = itemStatuses.filter(s => s.label === 'Due Soon').length;
  const overdueCount = itemStatuses.filter(s => s.label === 'Overdue' || s.label === 'Not Logged').length;
  const complianceRate = totalItemsCount > 0 ? Math.round((activeCount / totalItemsCount) * 100) : 100;

  return (
    <div className="space-y-6">
      
      {/* ─── METRIC CARDS OVERVIEW ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Compliance Rate Card */}
        <div className="glass-card rounded-2xl shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[105px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              Operational Compliance
            </span>
            <CheckCircle className="h-4 w-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-slate-800 dark:text-white leading-none">
              {complianceRate}%
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1 leading-none">
              {activeCount} of {totalItemsCount} checks up-to-date
            </div>
          </div>
        </div>

        {/* Up-to-date Checks Card */}
        <div className="glass-card rounded-2xl shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[105px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-emerald-555" />
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              Active / Scheduled
            </span>
            <ListTodo className="h-4 w-4 text-emerald-500 shrink-0" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 leading-none">
              {activeCount}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1 leading-none">
              Currently logged &amp; valid
            </div>
          </div>
        </div>

        {/* Due Soon Card */}
        <div className="glass-card rounded-2xl shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[105px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-amber-500" />
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              Due Soon (Warnings)
            </span>
            <Clock className="h-4 w-4 text-amber-500 shrink-0" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400 leading-none">
              {dueSoonCount}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1 leading-none">
              Expiring in less than buffer days
            </div>
          </div>
        </div>

        {/* Overdue / Missing Card */}
        <div className="glass-card rounded-2xl shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 relative overflow-hidden flex flex-col justify-between min-h-[105px]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-red-500" />
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">
              Overdue / Not Logged
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
          </div>
          <div className="mt-2.5">
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400 leading-none">
              {overdueCount}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1 leading-none">
              Requires immediate action
            </div>
          </div>
        </div>

      </div>

      {/* ─── FILTERS & CONTROLS TOOLBAR ─── */}
      <div className="glass-card rounded-2xl shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        
        {/* Search and Category select Row */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search compliance tasks, audits, templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full pl-9 pr-4 rounded-xl border border-slate-200 dark:border-slate-805 bg-slate-50 dark:bg-slate-950 outline-none text-xs font-semibold focus:border-[#2e6559] dark:focus:border-[#3a8273] transition-all text-slate-800 dark:text-slate-100"
            />
          </div>
          
          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-semibold outline-none text-slate-850 dark:text-slate-100 focus:border-[#2e6559] min-w-[140px]"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? 'All Departments' : cat}</option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Frequency Tab pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0 mr-1">Frequency:</span>
          {['All', 'Weekly', 'Fortnightly', 'Monthly', 'Quarterly', 'Six Monthly', 'Annually'].map(freq => (
            <button
              key={freq}
              onClick={() => setSelectedFrequency(freq)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border shrink-0 ${
                selectedFrequency === freq 
                  ? 'bg-[#2e6559] text-white border-[#2e6559] dark:bg-[#3a8273] dark:border-[#3a8273] shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              {freq}
            </button>
          ))}
        </div>

      </div>

      {/* ─── COMPLIANCE CHECKS CHECKLIST GRID ─── */}
      <div className="glass-card rounded-2xl shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/20 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Compliance Schedule Register</h3>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">Showing {filteredItems.length} compliance checklist items matching criteria.</p>
          </div>
          <FileSpreadsheet className="h-4 w-4 text-slate-400" />
        </div>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 dark:bg-slate-950 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider text-[9px] sm:text-[10px]">
                <th className="p-3.5 pl-6">Audit Task / Compliance Check</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5 text-center">Frequency</th>
                <th className="p-3.5">Last Logged Date</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-350">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-405 font-bold">
                    No compliance items matches your filters or search query.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const latestLog = getLatestLog(item.id);
                  const status = getStatus(item);
                  
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-950/10 transition-colors">
                      
                      {/* Name */}
                      <td className="p-3.5 pl-6 font-bold text-slate-900 dark:text-slate-100">
                        {item.name}
                      </td>
                      
                      {/* Category */}
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {item.category}
                        </span>
                      </td>
                      
                      {/* Frequency */}
                      <td className="p-3.5 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.frequency === 'Weekly' ? 'bg-indigo-50/50 border-indigo-200 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-900' :
                          item.frequency === 'Fortnightly' ? 'bg-violet-50/50 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-900' :
                          item.frequency === 'Monthly' ? 'bg-teal-50/50 border-teal-200 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-900' :
                          item.frequency === 'Quarterly' ? 'bg-amber-50/50 border-amber-200 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-900' :
                          'bg-sky-50/50 border-sky-200 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-900'
                        }`}>
                          {item.frequency}
                        </span>
                      </td>
                      
                      {/* Date */}
                      <td className="p-3.5 font-mono text-slate-500 dark:text-slate-400">
                        {latestLog ? (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{latestLog.date}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Never Conducted</span>
                        )}
                      </td>
                      
                      {/* Status */}
                      <td className="p-3.5 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold uppercase shrink-0 ${status.colorClass}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                          <span>{status.label}</span>
                        </span>
                      </td>
                      
                      {/* Actions */}
                      <td className="p-3.5 text-right pr-6">
                        <div className="inline-flex gap-2">
                          {/* Log Completion button */}
                          <button
                            onClick={() => {
                              setActiveItem(item);
                              setLogModalOpen(true);
                            }}
                            className="h-8 px-2.5 bg-[#2e6559]/10 hover:bg-[#2e6559]/20 text-[#2e6559] dark:bg-[#3a8273]/10 dark:hover:bg-[#3a8273]/20 dark:text-[#3a8273] rounded-lg font-bold transition-all flex items-center gap-1 active:scale-[0.97]"
                            title="Log new completion"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Log Test</span>
                          </button>
                          
                          {/* History button */}
                          <button
                            onClick={() => {
                              setActiveItem(item);
                              setHistoryModalOpen(true);
                            }}
                            disabled={!latestLog}
                            className="h-8 w-8 bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 disabled:hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-350 rounded-lg flex items-center justify-center transition-all active:scale-[0.97]"
                            title="View log history"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── MODAL 1: LOG COMPLETION DIALOG ─── */}
      {logModalOpen && activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/30">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-[#2e6559]/15 flex items-center justify-center text-[#2e6559] dark:text-[#3a8273]">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-850 dark:text-white text-sm">Log Completion</h4>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">Recording audit/check activity index.</p>
                </div>
              </div>
              <button 
                onClick={() => setLogModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Form body */}
            <form onSubmit={handleAddLog} className="p-5 space-y-4 text-xs">
              <div className="bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200/50 dark:border-slate-850 rounded-xl space-y-1">
                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest leading-none block">
                  Checklist Task
                </span>
                <span className="text-xs font-black text-slate-800 dark:text-white block">
                  {activeItem.name}
                </span>
                <div className="flex gap-2 mt-1">
                  <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[9px] font-bold">
                    {activeItem.category}
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#2e6559]/10 text-[#2e6559] dark:text-[#3a8273] rounded text-[9px] font-bold">
                    {activeItem.frequency}
                  </span>
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-widest text-[9px]">
                  Conducted Date
                </label>
                <input
                  type="date"
                  required
                  value={conductedDate}
                  onChange={(e) => setConductedDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 outline-none text-slate-850 dark:text-slate-100 font-semibold focus:border-[#2e6559]"
                />
              </div>

              {/* Conducted By dropdown */}
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-widest text-[9px]">
                  Officer Responsible
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <select
                    value={conductedBy}
                    onChange={(e) => setConductedBy(e.target.value)}
                    className="h-10 w-full pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 outline-none text-slate-850 dark:text-slate-100 font-semibold focus:border-[#2e6559]"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.title})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Outcome status and Score */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-widest text-[9px]">
                    Outcome Status
                  </label>
                  <select
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 outline-none text-slate-850 dark:text-slate-100 font-semibold focus:border-[#2e6559]"
                  >
                    <option value="Pass">Pass / Compliant</option>
                    <option value="Action Required">Action Required</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-widest text-[9px]">
                    Compliance Score (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 outline-none text-slate-850 dark:text-slate-100 font-semibold focus:border-[#2e6559]"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-widest text-[9px]">
                  Log Remarks / Action Plans
                </label>
                <textarea
                  placeholder="Describe test results, deficiencies found, or resolutions implemented..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="3"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 outline-none text-slate-850 dark:text-slate-100 font-semibold focus:border-[#2e6559]"
                />
              </div>

              {/* Buttons */}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 font-bold transition-all text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#2e6559] to-[#3a8273] text-white font-extrabold shadow-md transition-all active:scale-[0.98]"
                >
                  Submit Log Entry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: LOG HISTORY TIMELINE ─── */}
      {historyModalOpen && activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/30">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-850 dark:text-white text-sm">Completion History</h4>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">Timeline of all recorded logs for this check.</p>
                </div>
              </div>
              <button 
                onClick={() => setHistoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* History timeline body */}
            <div className="p-5 max-h-[400px] overflow-y-auto custom-scrollbar space-y-4">
              
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl text-xs flex justify-between items-center border dark:border-slate-850">
                <div>
                  <span className="font-black text-slate-800 dark:text-white block">{activeItem.name}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{activeItem.category} · {activeItem.frequency}</span>
                </div>
                <span className="text-[10px] bg-[#2e6559]/10 text-[#2e6559] dark:text-[#3a8273] font-bold px-2 py-0.5 rounded">
                  {logs.filter(l => l.itemId === activeItem.id).length} Log Entries
                </span>
              </div>

              {/* Timeline list */}
              <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 ml-3 space-y-5 py-2">
                {logs.filter(l => l.itemId === activeItem.id).length === 0 ? (
                  <p className="text-slate-400 text-xs italic pl-2">No logs found for this item.</p>
                ) : (
                  logs
                    .filter(l => l.itemId === activeItem.id)
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map((log, idx) => {
                      const auditor = employees.find(e => e.id === log.officerId)?.name || 'Admin User';
                      
                      return (
                        <div key={log.id} className="relative text-xs">
                          {/* Dot accent */}
                          <div className={`absolute -left-[30px] top-1 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 ${
                            log.outcome === 'Pass' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`} />
                          
                          <div className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-xl p-3.5 space-y-2 hover:border-slate-200 transition-all">
                            <div className="flex justify-between items-start flex-wrap gap-1">
                              <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                <span>{log.date}</span>
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                  log.outcome === 'Pass' 
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400' 
                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-450'
                                }`}>
                                  {log.outcome} ({log.score}%)
                                </span>
                                
                                <button
                                  onClick={() => handleDeleteLog(log.id)}
                                  className="text-slate-400 hover:text-rose-500 p-0.5 rounded transition-colors"
                                  title="Delete log entry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 leading-none">
                              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>Conducted by: <strong>{auditor}</strong></span>
                            </div>

                            {log.notes && (
                              <p className="text-[11px] bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-100 dark:border-slate-850 text-slate-600 dark:text-slate-400 font-medium leading-relaxed mt-1">
                                {log.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/20">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="h-9 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all text-xs"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
