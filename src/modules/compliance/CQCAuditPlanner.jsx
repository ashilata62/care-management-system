import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ClipboardCheck, 
  User, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Search, 
  Edit, 
  Lock, 
  FileSignature, 
  Info,
  ChevronRight,
  X,
  AlertCircle
} from 'lucide-react';

const AUDITS_LIST = {
  weekly: [
    "Fire alarm test", "Emergency lighting function test", "Water temperature checks", 
    "Mattress checks", "Wheelchairs/hoists visual checks", "Medication audit", 
    "Infection control audit", "Care plan audit", "Kitchen audit", "Cleaning audit", 
    "Accidents review", "Falls review", "Safeguarding review", "Governance meeting", 
    "Occupancy review", "Staffing review", "Dependency tool", "Resident meetings", 
    "Activities review", "Maintenance inspection"
  ],
  fortnightly: [
    "Supervisions", "Competency observations", "Spot checks", "Night visits", 
    "Resident weight review", "Fluid/nutrition audit", "Pressure care audit", 
    "Documentation audit", "Family communication review"
  ],
  monthly: [
    "Fire drill", "Evacuation equipment checks", "Emergency lighting inspection", 
    "Fire door inspection", "Health & safety audit", "Governance audit", 
    "Provider/Nominated Individual visit", "KPI dashboard", "Training compliance review", 
    "Appraisal tracker review", "Complaints audit", "Compliments audit", 
    "Safeguarding audit", "Incidents audit", "Medication audit", "Environmental audit", 
    "Infection prevention audit", "Laundry audit", "Catering audit", "Maintenance audit", 
    "Equipment register review", "Resident finance audit", "Petty cash audit", 
    "Valuables audit", "Social media review", "Website review", 
    "Occupancy and enquiry review", "Business continuity review"
  ],
  quarterly: [
    "Mock CQC inspection", "Full governance review", "Policy review programme", 
    "Quality assurance report", "Resident survey", "Relative survey", "Staff survey", 
    "Business risk review", "Service improvement plan review", "Emergency preparedness exercise", 
    "Contractor review", "Health & safety meeting", "Medicines competency assessments", 
    "Moving & handling competency", "Safeguarding competency", "Fire competency"
  ],
  sixMonthly: [
    "Appraisals (if not annual)", "Full care plan review", "Dependency review", 
    "Equipment servicing review", "COSHH review", "Legionella review", 
    "Business continuity test", "Infection prevention deep audit", "Recruitment file audit", 
    "Personnel file audit", "HR compliance audit"
  ],
  annually: [
    "Fire Risk Assessment review", "Health & Safety review", "Statement of Purpose review", 
    "Annual Quality Report", "Annual Governance Report", "Insurance renewal", 
    "Gas Safety Certificate", "Electrical Installation Condition Report", "LOLER", 
    "PAT programme", "Water Risk Assessment review", "Asbestos review", 
    "Policy review", "Staff declarations", "DBS monitoring", "Business Continuity Plan review", 
    "Data Protection review", "GDPR audit", "CQC PIR (when requested)", 
    "Training needs analysis", "Budget review", "Strategic business plan review"
  ]
};

const FREQUENCY_LABELS = {
  weekly: "Weekly",
  fortnightly: "Fortnightly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  sixMonthly: "6 Monthly",
  annually: "Annually"
};

const CQCAuditPlanner = () => {
  const { employees } = useApp();
  const [activeFrequency, setActiveFrequency] = useState('weekly');
  const [schedules, setSchedules] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Assign modal state
  const [selectedAuditToAssign, setSelectedAuditToAssign] = useState(null);
  const [assignedEmployee, setAssignedEmployee] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Signoff modal state
  const [selectedAuditToSign, setSelectedAuditToSign] = useState(null);
  const [signerName, setSignerName] = useState('');
  const [comments, setComments] = useState('');
  const [signatureText, setSignatureText] = useState('');
  
  // Details view modal state
  const [selectedAuditForDetails, setSelectedAuditForDetails] = useState(null);

  // Initialize and load schedules
  useEffect(() => {
    const saved = localStorage.getItem('kiaan_cqc_audit_planner_schedules');
    if (saved) {
      try {
        setSchedules(JSON.parse(saved));
        return;
      } catch (e) {
        console.error(e);
      }
    }

    // Default initialization
    const list = [];
    Object.keys(AUDITS_LIST).forEach(freq => {
      AUDITS_LIST[freq].forEach(auditName => {
        list.push({
          id: `${freq}-${auditName.replace(/\s+/g, '-').toLowerCase()}`,
          name: auditName,
          frequency: freq,
          assignedTo: '',
          dueDate: '',
          status: 'Not Assigned', // 'Not Assigned' | 'Pending Signature' | 'Completed'
          signerName: '',
          signedDate: '',
          comments: '',
          signatureText: ''
        });
      });
    });
    setSchedules(list);
    localStorage.setItem('kiaan_cqc_audit_planner_schedules', JSON.stringify(list));
  }, []);

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    if (!selectedAuditToAssign || !assignedEmployee || !dueDate) return;

    const updated = schedules.map(item => {
      if (item.id === selectedAuditToAssign.id) {
        return {
          ...item,
          assignedTo: assignedEmployee,
          dueDate: dueDate,
          status: 'Pending Signature'
        };
      }
      return item;
    });

    setSchedules(updated);
    localStorage.setItem('kiaan_cqc_audit_planner_schedules', JSON.stringify(updated));
    setSelectedAuditToAssign(null);
    setAssignedEmployee('');
    setDueDate('');
  };

  const handleSignoffSubmit = (e) => {
    e.preventDefault();
    if (!selectedAuditToSign || !signerName || !signatureText) return;

    const updated = schedules.map(item => {
      if (item.id === selectedAuditToSign.id) {
        return {
          ...item,
          status: 'Completed',
          signerName: signerName,
          signedDate: new Date().toLocaleDateString('en-GB'),
          comments: comments,
          signatureText: signatureText
        };
      }
      return item;
    });

    setSchedules(updated);
    localStorage.setItem('kiaan_cqc_audit_planner_schedules', JSON.stringify(updated));
    setSelectedAuditToSign(null);
    setSignerName('');
    setComments('');
    setSignatureText('');
  };

  const getStats = () => {
    const total = schedules.length;
    const completed = schedules.filter(s => s.status === 'Completed').length;
    const pending = schedules.filter(s => s.status === 'Pending Signature').length;
    const unassigned = schedules.filter(s => s.status === 'Not Assigned').length;

    return { total, completed, pending, unassigned };
  };

  const stats = getStats();

  return (
    <div className="space-y-6 text-slate-800 dark:text-slate-100 p-1">
      
      {/* ─── HEADER BANNER ─── */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white/10 rounded-2xl shrink-0">
            <ClipboardCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wide">CQC Compliance Audit & Planner Hub</h1>
            <p className="text-xs text-white/80 font-semibold mt-1 max-w-2xl leading-relaxed">
              Plan, schedule, assign, and sign off compliance checks across different intervals. Ensure all regulatory checks are fully assigned to staff and electronically signed for inspection readiness.
            </p>
          </div>
        </div>
      </div>

      {/* ─── STATS PANEL ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Total Audits</span>
            <h3 className="text-xl font-black mt-0.5">{stats.total}</h3>
          </div>
          <div className="p-2 bg-slate-100 dark:bg-slate-950 text-slate-450 rounded-xl shrink-0">
            <ClipboardCheck className="w-4.5 h-4.5" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Completed</span>
            <h3 className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{stats.completed}</h3>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-xl shrink-0">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Pending Signoff</span>
            <h3 className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">{stats.pending}</h3>
          </div>
          <div className="p-2 bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 rounded-xl shrink-0">
            <Clock className="w-4.5 h-4.5" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Unassigned</span>
            <h3 className="text-xl font-black text-slate-500 mt-0.5">{stats.unassigned}</h3>
          </div>
          <div className="p-2 bg-slate-100 dark:bg-slate-950 text-slate-400 rounded-xl shrink-0">
            <User className="w-4.5 h-4.5" />
          </div>
        </div>
      </div>

      {/* ─── FILTERS & CONTROLS ─── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search audits by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-250 dark:border-slate-750 bg-slate-50 dark:bg-slate-950 outline-none text-xs font-semibold focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto whitespace-nowrap">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider mr-1">Status:</span>
          {['All', 'Not Assigned', 'Pending Signature', 'Completed'].map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`h-8 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all ${
                statusFilter === filter
                  ? 'bg-slate-800 dark:bg-slate-100 border-slate-800 dark:border-slate-100 text-white dark:text-slate-900 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* ─── FREQUENCY TABS ─── */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-nowrap scrollbar-thin">
        {Object.keys(FREQUENCY_LABELS).map((freq) => {
          const count = schedules.filter(s => s.frequency === freq).length;
          const isActive = activeFrequency === freq;
          return (
            <button
              key={freq}
              onClick={() => setActiveFrequency(freq)}
              className={`h-11 px-4 text-xs font-black uppercase tracking-wider relative transition-all flex items-center gap-2 ${
                isActive
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-450 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <span>{FREQUENCY_LABELS[freq]}</span>
              <span className={`px-1.5 py-0.2 rounded-md text-[9px] ${
                isActive
                  ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-950 text-slate-450'
              }`}>
                {count}
              </span>
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* ─── AUDIT LIST TABLE ─── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-450 font-black uppercase tracking-widest">
                <th className="p-3 pl-6 w-2/5">Audit Details</th>
                <th className="p-3 w-1/5">Due Date</th>
                <th className="p-3 w-1/4">Status & Ownership</th>
                <th className="p-3 pr-6 text-right w-1/5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-350">
              {schedules
                .filter(item => item.frequency === activeFrequency)
                .filter(item => {
                  if (statusFilter === 'All') return true;
                  return item.status === statusFilter;
                })
                .filter(item => {
                  if (!searchQuery) return true;
                  return item.name.toLowerCase().includes(searchQuery.toLowerCase());
                })
                .map(item => {
                  const assignedEmp = employees.find(e => e.id === item.assignedTo);
                  
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      
                      {/* Column 1: Details */}
                      <td className="p-3 pl-6">
                        <div className="font-bold text-slate-900 dark:text-white text-xs">{item.name}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5 capitalize">{FREQUENCY_LABELS[item.frequency]} Check</div>
                      </td>

                      {/* Column 2: Due Date */}
                      <td className="p-3 text-slate-500 dark:text-slate-400">
                        {item.dueDate ? (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                            {new Date(item.dueDate).toLocaleDateString('en-GB')}
                          </span>
                        ) : (
                          <span className="text-slate-350">—</span>
                        )}
                      </td>

                      {/* Column 3: Status & Ownership */}
                      <td className="p-3">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                            item.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800'
                              : item.status === 'Pending Signature'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800'
                              : 'bg-slate-50 text-slate-500 border border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
                          }`}>
                            {item.status}
                          </span>
                          
                          {/* Owner Name Under Badge */}
                          {item.status === 'Completed' && (
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                              Signed: {item.signerName} ({item.signedDate})
                            </span>
                          )}
                          {item.status === 'Pending Signature' && assignedEmp && (
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                              Assigned: {assignedEmp.name}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Column 4: Actions */}
                      <td className="p-3 pr-6 text-right">
                        {item.status === 'Not Assigned' && (
                          <button
                            onClick={() => {
                              setSelectedAuditToAssign(item);
                              setDueDate(new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0]); // 7 days default
                            }}
                            className="h-8 px-3 rounded-lg text-[10px] font-black uppercase bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                          >
                            Assign
                          </button>
                        )}
                        {item.status === 'Pending Signature' && (
                          <button
                            onClick={() => {
                              setSelectedAuditToSign(item);
                              setSignerName(employees.find(e => e.id === item.assignedTo)?.name || '');
                            }}
                            className="h-8 px-3 rounded-lg text-[10px] font-black uppercase bg-amber-500 hover:bg-amber-600 text-white shadow-xs inline-flex items-center gap-1"
                          >
                            <FileSignature className="w-3 h-3" /> Sign
                          </button>
                        )}
                        {item.status === 'Completed' && (
                          <button
                            onClick={() => setSelectedAuditForDetails(item)}
                            className="h-8 px-2.5 rounded-lg text-[10px] font-black uppercase border border-slate-250 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-600 dark:text-slate-350"
                          >
                            Details
                          </button>
                        )}
                      </td>

                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── MODAL: ASSIGN AUDIT ─── */}
      {selectedAuditToAssign && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedAuditToAssign(null); }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-white tracking-wide">Assign CQC Audit</h3>
              <button onClick={() => setSelectedAuditToAssign(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs font-bold text-slate-600 dark:text-slate-350">
              <div>
                <label className="block mb-1.5">Audit Name</label>
                <input
                  type="text"
                  value={selectedAuditToAssign.name}
                  disabled
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block mb-1.5">Assign Officer</label>
                <select
                  value={assignedEmployee}
                  onChange={(e) => setAssignedEmployee(e.target.value)}
                  required
                  className="w-full h-10 px-3 rounded-xl border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 outline-none text-xs font-semibold focus:border-emerald-500 transition-all"
                >
                  <option value="">Select Employee...</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1.5">Target Completion Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                  className="w-full h-10 px-3 rounded-xl border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 outline-none text-xs font-semibold focus:border-emerald-500 transition-all"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAuditToAssign(null)}
                  className="flex-1 h-10 rounded-xl border border-slate-250 dark:border-slate-750 text-[10px] font-black uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-950"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider shadow-xs"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: SIGN OFF AUDIT ─── */}
      {selectedAuditToSign && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedAuditToSign(null); }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-white tracking-wide">Audit electronic sign-off</h3>
              <button onClick={() => setSelectedAuditToSign(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSignoffSubmit} className="space-y-4 text-xs font-bold text-slate-600 dark:text-slate-350">
              <div>
                <label className="block mb-1.5">Signing Officer Name</label>
                <input
                  type="text"
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  required
                  placeholder="Enter full name..."
                  className="w-full h-10 px-3 rounded-xl border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 outline-none text-xs font-semibold focus:border-emerald-500 transition-all"
                />
              </div>

              <div>
                <label className="block mb-1.5">Review Remarks / Audit Findings</label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows="3"
                  placeholder="Write comments or compliance status notes..."
                  className="w-full p-3 rounded-xl border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 outline-none text-xs font-semibold focus:border-emerald-500 transition-all resize-none"
                />
              </div>

              <div>
                <label className="block mb-1.5">Digital Signature Signature</label>
                <input
                  type="text"
                  value={signatureText}
                  onChange={(e) => setSignatureText(e.target.value)}
                  required
                  placeholder="Type your name to digitally sign off..."
                  className="w-full h-10 px-3 rounded-xl border border-slate-250 dark:border-slate-750 bg-white dark:bg-slate-950 outline-none text-xs font-semibold focus:border-emerald-500 transition-all italic font-serif"
                />
                <span className="text-[9px] font-semibold text-slate-400 mt-1 block">
                  By typing your name above, you verify that this compliance audit has been verified.
                </span>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAuditToSign(null)}
                  className="flex-1 h-10 rounded-xl border border-slate-250 dark:border-slate-750 text-[10px] font-black uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-950"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-10 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider shadow-xs"
                >
                  Sign & Complete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: COMPLETED DETAILS VIEW ─── */}
      {selectedAuditForDetails && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedAuditForDetails(null); }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-white tracking-wide">Audit completion report</h3>
              <button onClick={() => setSelectedAuditForDetails(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-350">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-[10px] font-black text-slate-400 uppercase block">Audit Name</span>
                <span className="font-bold text-slate-900 dark:text-white text-xs">{selectedAuditForDetails.name}</span>
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Assigned Officer</span>
                <span className="font-bold">{employees.find(e=>e.id === selectedAuditForDetails.assignedTo)?.name || 'N/A'}</span>
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Due Date</span>
                <span className="font-bold">{selectedAuditForDetails.dueDate ? new Date(selectedAuditForDetails.dueDate).toLocaleDateString('en-GB') : 'N/A'}</span>
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Status</span>
                <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-455 dark:border-emerald-800 font-extrabold uppercase text-[9px]">
                  {selectedAuditForDetails.status}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Review Remarks</span>
                <p className="bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800 rounded-xl leading-relaxed mt-1 font-semibold">
                  {selectedAuditForDetails.comments || 'No remarks provided.'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase block">Digitally Signed By</span>
                  <span className="font-serif italic font-black text-slate-800 dark:text-slate-200 text-sm mt-0.5 block">
                    {selectedAuditForDetails.signatureText}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black text-slate-400 uppercase block">Signoff Date</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">{selectedAuditForDetails.signedDate}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedAuditForDetails(null)}
              className="w-full h-10 mt-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 text-[10px] font-black uppercase tracking-wider transition-all"
            >
              Close Report
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default CQCAuditPlanner;
