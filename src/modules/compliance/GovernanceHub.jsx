import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Building2, Search, Filter, Download, Plus, ChevronRight, MoreHorizontal, X, FileUp, Mail, CheckCircle2, ArrowRight } from 'lucide-react';

const GovernanceHub = () => {
  const { employees, supervisionMatrix, audits, sendEmail, setCurrentView } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ "domain": "", "metric": "", "score": "", "trend": "", "actionPlan": "", status: 'Active' });
  const [reportSent, setReportSent] = useState(false);

  const handleSendComplianceReport = () => {
    // 1. Staff supervision stats
    const totalStaff = employees ? employees.length : 14;
    let supervisionDone = 0;
    if (supervisionMatrix) {
      supervisionMatrix.forEach(row => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const hasActual = months.some(m => row[m] && row[m].actual);
        if (hasActual) supervisionDone++;
      });
    } else {
      supervisionDone = 9;
    }

    // 2. Weekly MAR Sign-offs stats
    const savedMar = localStorage.getItem('weekly_mar_sheets');
    const marList = savedMar ? JSON.parse(savedMar) : [
      { status: "Fully Approved" },
      { status: "Pending Owner Signature" },
      { status: "Awaiting Audits" }
    ];
    const fullyApprovedMar = marList.filter(s => s.status === 'Fully Approved').length;
    const totalMarSheets = marList.length;

    // 3. Weight Monitor Compliance
    const savedWeights = localStorage.getItem('weight_monitor_logs');
    let weightDone = 0;
    let criticalWeightAlerts = 0;
    const residentList = [
      { id: 'r1', name: 'Margaret Smith' },
      { id: 'r2', name: 'Arthur Pendelton' },
      { id: 'r3', name: 'Margaret Atwood' },
      { id: 'r4', name: 'John Miller' },
      { id: 'r5', name: 'Eleanor Vance' }
    ];
    if (savedWeights) {
      const logs = JSON.parse(savedWeights);
      residentList.forEach(res => {
        const resLogs = logs[res.id] || [];
        const sorted = resLogs.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
        const hasJune = sorted.some(l => l.date && l.date.includes('-06'));
        if (hasJune) weightDone++;
        
        if (sorted.length >= 2) {
          const last = sorted[sorted.length - 1].weight;
          const prev = sorted[sorted.length - 2].weight;
          const drop = ((prev - last) / prev) * 100;
          if (drop >= 5) {
            criticalWeightAlerts++;
          }
        }
      });
    } else {
      weightDone = 4;
      criticalWeightAlerts = 1;
    }

    // 4. Fluid intake
    let fluidCompliant = 0;
    let fluidAlerts = 0;
    residentList.forEach(res => {
      const savedFluids = localStorage.getItem(`fluid_logs_${res.name}`);
      if (savedFluids) {
        const logs = JSON.parse(savedFluids);
        const todayStr = new Date().toLocaleDateString('en-GB');
        const todayLogs = logs.filter(l => l.date === todayStr);
        const totalActual = todayLogs.reduce((sum, l) => sum + Number(l.actual || 0), 0);
        if (totalActual >= 1500) {
          fluidCompliant++;
        } else {
          fluidAlerts++;
        }
      } else {
        if (res.name === 'Eleanor Vance' || res.name === 'John Miller') {
          fluidAlerts++;
        } else {
          fluidCompliant++;
        }
      }
    });

    const reportBody = `Dear Nominated Individual (Director of Care),

Below is the automated CQC Governance and Compliance Summary report generated on ${new Date().toLocaleDateString('en-GB')}.

=== CQC GOVERNANCE SCORECARD ===
1. Staff Supervisions
   - Completion Rate: ${supervisionDone}/${totalStaff} Staff members have completed supervisions this term.
   - Compliance Signal: ${supervisionDone === totalStaff ? '🟢 EXCELLENT' : '🟡 ATTENTION REQUIRED'}

2. Weekly MAR Sign-offs
   - Approved sheets: ${fullyApprovedMar}/${totalMarSheets} weeks fully signed-off.
   - Pending sheets: ${totalMarSheets - fullyApprovedMar} weeks requiring signature.
   - Compliance Signal: ${fullyApprovedMar === totalMarSheets ? '🟢 EXCELLENT' : '🟡 ACTION NEEDED'}

3. Monthly Weight Monitoring
   - Complete this Month: ${weightDone}/${residentList.length} Residents weighed.
   - Critical Drop Alerts (>=5% MoM): ${criticalWeightAlerts} Resident(s) flagged.
   - Compliance Signal: ${criticalWeightAlerts > 0 ? '🔴 URGENT REVIEW REQUIRED' : '🟢 EXCELLENT'}

4. Daily Fluid Monitoring (Today)
   - Compliant Residents (>=1,500ml): ${fluidCompliant}/${residentList.length} Residents.
   - Malnutrition/Dehydration Alerts (<1,500ml): ${fluidAlerts} Resident(s) below target.
   - Compliance Signal: ${fluidAlerts > 0 ? '🔴 ATTENTION REQUIRED (Hydration monitoring active)' : '🟢 EXCELLENT'}

=== AUDITS AND OUTCOMES ===
- Completed Audits: ${audits ? audits.length : 12}
- Action Plans Active: Yes (Review panel active)

Please review the full audit log and consent files in the Governance dashboard.

Kind Regards,
Sarah Jenkins
General Manager, Care World Systems`;

    sendEmail({
      to: 'ni.director@careworldsystems.co.uk',
      toName: 'Director of Care (Nominated Individual)',
      subject: `CQC Governance & Compliance Summary Report - ${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`,
      service: 'CQC Compliance Audits',
      resident: 'All Residents',
      attachment: 'CQC_Monthly_Compliance_Report_June26.pdf',
      bodyText: reportBody
    });

    setReportSent(true);
  };

  const kpis = [
  {
    "label": "Overall Quality Score",
    "val": "92%",
    "color": "from-emerald-500 to-teal-600"
  },
  {
    "label": "Open Risks",
    "val": "5",
    "color": "from-amber-500 to-orange-600"
  },
  {
    "label": "CQC Alerts",
    "val": "0",
    "color": "from-brand-500 to-brand-600"
  }
];
  const schema = [
  {
    "id": "domain",
    "label": "CQC Domain",
    "type": "select",
    "options": [
      "Safe",
      "Effective",
      "Caring",
      "Responsive",
      "Well-Led"
    ]
  },
  {
    "id": "metric",
    "label": "Metric Name",
    "type": "text"
  },
  {
    "id": "score",
    "label": "Current Score",
    "type": "text"
  },
  {
    "id": "trend",
    "label": "Trend",
    "type": "select",
    "options": [
      "Improving",
      "Stable",
      "Declining"
    ]
  },
  {
    "id": "actionPlan",
    "label": "Action Plan",
    "type": "textarea"
  }
];
  const columns = schema.slice(0, 4).map(f => f.label);
  const dataKeys = schema.slice(0, 4).map(f => f.id);
  const [tableData, setTableData] = useState([
  {
    "id": "1",
    "domain": "Safe",
    "metric": "Incident Rate",
    "score": "Low (1.2%)",
    "trend": "Improving",
    "status": "Good"
  },
  {
    "id": "2",
    "domain": "Effective",
    "metric": "Care Plan Reviews",
    "score": "85%",
    "trend": "Declining",
    "status": "Requires Improvement"
  },
  {
    "id": "3",
    "domain": "Well-Led",
    "metric": "Staff Turnover",
    "score": "8%",
    "trend": "Stable",
    "status": "Outstanding"
  }
]);

  const handleAddRecord = () => {
    const newRecord = {
      id: Date.now().toString(),
      ...formData
    };
    setTableData([newRecord, ...tableData]);
    setIsModalOpen(false);
    setFormData({ "domain": "", "metric": "", "score": "", "trend": "", "actionPlan": "", status: 'Active' });
  };

  const filteredData = tableData.filter(row => 
    String(row[dataKeys[0]] || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
    String(row[dataKeys[1]] || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in p-2">
      {/* Success Notification Alert */}
      {reportSent && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-100 animate-slide-in">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-emerald-300">CQC Compliance & Governance Report sent successfully!</p>
              <p className="text-xs text-slate-500 dark:text-emerald-400/90 font-medium">Dispatched to ni.director@careworldsystems.co.uk. Queued in SMTP Outbox.</p>
            </div>
          </div>
          <button 
            onClick={() => setCurrentView('email-sandbox')} 
            className="flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-white bg-white dark:bg-emerald-500/20 px-3.5 py-2 rounded-xl border border-emerald-500/20 dark:border-emerald-500/30 shadow-sm transition-all"
          >
            <span>View SMTP Outbox</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-3xl bg-gradient-to-r from-brand-800 to-brand-600 p-6 md:p-8 text-white shadow-lg shadow-brand-900/10">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans flex items-center gap-3">
            <Building2 className="w-8 h-8" />
            Governance Hub
          </h1>
          <p className="mt-1 text-sm md:text-base text-brand-100 font-medium">
            High-level KPI oversight and CQC quality signals.
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button 
            onClick={handleSendComplianceReport}
            className="h-10 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-4 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 hover:scale-[1.02]"
          >
            <Mail className="h-4 w-4" />
            <span>Send Report to NI</span>
          </button>
          <button className="h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 text-xs font-bold text-white transition-all flex items-center gap-1.5 backdrop-blur-sm">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="h-10 rounded-xl bg-white px-4 text-xs font-bold text-brand-800 hover:bg-slate-50 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add New</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="glass-card glass-card-hover rounded-2xl p-5 flex items-center justify-between border border-slate-200/60 dark:border-slate-800/80">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</span>
              <p className="text-2xl font-black text-slate-800 dark:text-slate-100">{kpi.val}</p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr ${kpi.color} text-white shadow-md`}>
              <Building2 className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Data Table */}
      <div className="glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Records</h3>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search records..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-all w-full sm:w-64"
              />
            </div>
            <button className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors">
              <Filter className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">
              <tr>
                {columns.map((col, i) => (
                  <th key={i} className="px-6 py-4 font-bold">{col}</th>
                ))}
                <th className="px-6 py-4 font-bold text-right">Status & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredData.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors group cursor-pointer">
                  <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">{row[dataKeys[0]]}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{row[dataKeys[1]]}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{row[dataKeys[2]]}</td>
                  {columns.length > 3 && <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{row[dataKeys[3]]}</td>}
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-block
                      ${row.status.includes('Active') || row.status.includes('Completed') || row.status.includes('Valid') || row.status.includes('Green') || row.status.includes('Paid') || row.status.includes('Good') || row.status.includes('Given') || row.status.includes('Normal') || row.status.includes('0')
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : row.status.includes('Alert') || row.status.includes('Red') || row.status.includes('Overdue') || row.status.includes('Escalate') || row.status.includes('Missing') || row.status.includes('Upheld') || row.status.includes('5')
                        ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400'
                      }`}>
                      {row.status}
                    </span>
                    <button className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 text-center">
          <button className="text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400 flex items-center justify-center gap-1 w-full">
            View All Records <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Add New Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 w-full max-w-lg animate-fade-in border border-slate-200 dark:border-slate-800 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Add New Record</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-full p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {schema.map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{field.label}</label>
                  
                  {field.type === 'select' ? (
                    <select
                      value={formData[field.id]}
                      onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      <option value="">Select...</option>
                      {field.options.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      rows="4"
                      value={formData[field.id]}
                      onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium text-slate-800 dark:text-slate-200 resize-none"
                    />
                  ) : field.type === 'file' ? (
                    <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
                       <FileUp className="w-6 h-6 mb-2 text-brand-500" />
                       <span className="text-xs font-semibold">Click to upload document</span>
                    </div>
                  ) : (
                    <input 
                      type={field.type} 
                      value={formData[field.id]}
                      onChange={(e) => setFormData({...formData, [field.id]: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium text-slate-800 dark:text-slate-200" 
                    />
                  )}
                </div>
              ))}

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                <select 
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  <option>Active</option>
                  <option>Completed</option>
                  <option>Pending</option>
                  <option>Alert</option>
                  <option>Normal</option>
                  <option>Valid</option>
                </select>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={handleAddRecord}
                className="w-full py-3 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white rounded-xl font-bold transition-all shadow-md shadow-brand-500/20 active:scale-[0.98]"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GovernanceHub;
