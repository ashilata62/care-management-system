import React, { useState, useEffect } from 'react';
import { HelpCircle, AlertTriangle, ShieldCheck, Clipboard, FileText, Send, Trash2, Clock, CheckCircle2 } from 'lucide-react';

const CarePlanningClarification = () => {
  const [reports, setReports] = useState([]);
  const [submittedBy, setSubmittedBy] = useState('John (Senior Carer)');
  const [issueDetails, setIssueDetails] = useState('');
  const [categories, setCategories] = useState({
    uiIssue: false,
    dataSaving: false,
    carePlanGeneration: false,
    riskAssessmentMapping: false,
    other: false
  });
  const [successMsg, setSuccessMsg] = useState(false);

  // Load reports from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('care_planning_clarifications');
    if (saved) {
      try {
        setReports(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Default initial mock reports to make the UI look rich
      const initialReports = [
        {
          id: 1,
          date: '2026-06-25 10:12:00',
          submittedBy: 'Sarah (Care Manager)',
          categories: { uiIssue: true, dataSaving: false, carePlanGeneration: true, riskAssessmentMapping: false, other: false },
          details: 'The MUST score doesn\'t update automatically when clinical weight logs are submitted. It should auto-calculate the risk value.',
          status: 'Investigating'
        },
        {
          id: 2,
          date: '2026-06-25 14:30:00',
          submittedBy: 'John (Senior Carer)',
          categories: { uiIssue: false, dataSaving: true, carePlanGeneration: false, riskAssessmentMapping: true, other: false },
          details: 'Waterlow risk score maps correctly, but the skin integrity emollient creams field changes do not persist when refreshing the client record.',
          status: 'Resolved'
        }
      ];
      setReports(initialReports);
      localStorage.setItem('care_planning_clarifications', JSON.stringify(initialReports));
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!issueDetails.trim()) return;

    const newReport = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      submittedBy: submittedBy || 'Anonymous',
      categories: { ...categories },
      details: issueDetails,
      status: 'Pending Review'
    };

    const updated = [newReport, ...reports];
    setReports(updated);
    localStorage.setItem('care_planning_clarifications', JSON.stringify(updated));

    // Reset Form
    setIssueDetails('');
    setCategories({
      uiIssue: false,
      dataSaving: false,
      carePlanGeneration: false,
      riskAssessmentMapping: false,
      other: false
    });
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const handleDelete = (id) => {
    const updated = reports.filter(r => r.id !== id);
    setReports(updated);
    localStorage.setItem('care_planning_clarifications', JSON.stringify(updated));
  };

  const toggleCategory = (key) => {
    setCategories(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getCategoryLabels = (cats) => {
    const labels = [];
    if (cats.uiIssue) labels.push('UI Issue');
    if (cats.dataSaving) labels.push('Data Saving Issue');
    if (cats.carePlanGeneration) labels.push('Care Plan Generation');
    if (cats.riskAssessmentMapping) labels.push('Risk Assessment Mapping');
    if (cats.other) labels.push('Other Issue');
    return labels;
  };

  return (
    <div className="space-y-6">
      
      {/* Introduction Card */}
      <div className="bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-transparent border border-amber-200 dark:border-amber-900/50 p-6 rounded-2xl shadow-sm">
        <div className="flex gap-4 items-start">
          <div className="p-3 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-xl">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Care Planning Clarification Portal</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Because <strong>Care Planning</strong> is the most critical module in the system, we need precise details from the client to fix any discrepancies. Use this portal to flag exactly what is incorrect so we can implement the exact expected behavior.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Submission Form */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Clipboard className="w-4 h-4 text-emerald-500" />
              File Clarification Report
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Flag specific issues and provide reproduction comments.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Category Checks */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Select What is Incorrect:</label>
              
              <div className="space-y-1.5">
                {[
                  { key: 'uiIssue', label: 'UI / Layout Issue', desc: 'Broken layouts, overlapping texts, alignment errors' },
                  { key: 'dataSaving', label: 'Data Saving / Persistence', desc: 'Data not saving to database or local storage' },
                  { key: 'carePlanGeneration', label: 'Care Plan Generation', desc: 'Missing care plan templates or empty sections' },
                  { key: 'riskAssessmentMapping', label: 'Risk Assessment Mapping', desc: 'MUST, Waterlow or Falls risk mapping errors' },
                  { key: 'other', label: 'Other / General Bugs', desc: 'Any other business logic or workflow issues' }
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleCategory(item.key)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-start gap-2.5 ${
                      categories[item.key]
                        ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-300 font-bold'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-350 text-slate-700 dark:bg-slate-950 dark:border-slate-850 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={categories[item.key]}
                      onChange={() => {}} // toggled via button click
                      className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <div>
                      <span className="block font-bold">{item.label}</span>
                      <span className="block text-[10px] opacity-75 font-normal mt-0.5">{item.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Submitter Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Submitted By:</label>
              <input
                type="text"
                value={submittedBy}
                onChange={(e) => setSubmittedBy(e.target.value)}
                placeholder="e.g. John (Manager)"
                className="w-full p-2.5 text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 font-bold text-slate-800 dark:text-slate-200"
              />
            </div>

            {/* Details */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Detailed Explanation:</label>
              <textarea
                required
                rows={4}
                value={issueDetails}
                onChange={(e) => setIssueDetails(e.target.value)}
                placeholder="Explain what exactly is incorrect, what the client expects to see, and how to replicate it."
                className="w-full p-3 text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 font-semibold text-slate-800 dark:text-slate-200"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Report</span>
            </button>

            {successMsg && (
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 text-center animate-pulse mt-2 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Report submitted and saved locally!
              </p>
            )}
          </form>
        </div>

        {/* Saved/Submitted Ledgers List */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-500" />
              Clarification Reports & Issue Log ({reports.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">List of items submitted for alignment reviews.</p>
          </div>

          {reports.length === 0 ? (
            <div className="text-center py-12 text-slate-450 text-xs italic">
              No reports submitted yet. Flag an issue above to start.
            </div>
          ) : (
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex justify-between items-start gap-4 mb-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {getCategoryLabels(report.categories).map((label, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                        >
                          {label}
                        </span>
                      ))}
                      {getCategoryLabels(report.categories).length === 0 && (
                        <span className="text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-350">
                          Uncategorized
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        report.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-450'
                          : report.status === 'Investigating'
                          ? 'bg-blue-105 text-blue-800 dark:bg-blue-950 dark:text-blue-400'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                      }`}>
                        {report.status}
                      </span>

                      <button
                        onClick={() => handleDelete(report.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-850"
                        title="Delete Report"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold leading-relaxed mb-3 whitespace-pre-wrap">
                    {report.details}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-450 font-bold border-t border-slate-100 dark:border-slate-850 pt-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {report.date}
                    </span>
                    <span>
                      Reported by: <strong className="text-slate-600 dark:text-slate-350">{report.submittedBy}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default CarePlanningClarification;
