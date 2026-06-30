import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { ArrowLeft, Printer, CheckCircle, Save, Plus, Trash2, UserCheck } from 'lucide-react';
import logoImg from '../../../assets/logo.png';

const KITCHEN_QUESTIONS = [
  // Food Safety Management & HACCP (1-5)
  { id: 1, section: 'Food Safety & HACCP', question: 'Safer Food Better Business (SFBB) diary is completed and signed daily by the chef.' },
  { id: 2, section: 'Food Safety & HACCP', question: 'Food delivery logs are complete with temperature and packaging integrity checks recorded.' },
  { id: 3, section: 'Food Safety & HACCP', question: 'Dry food items are stored off the floor, in pest-proof containers, and stock is rotated (FIFO).' },
  { id: 4, section: 'Food Safety & HACCP', question: 'Allergen matrix is complete, up to date, and clearly visible for all current menus.' },
  { id: 5, section: 'Food Safety & HACCP', question: 'Pest control contractor records are up to date, and fly killers are clean and functional.' },

  // Temperature Controls (6-10)
  { id: 6, section: 'Temperature Controls', question: 'Refrigerators are operating and logged daily within the safe range of 1ºC to 5ºC.' },
  { id: 7, section: 'Temperature Controls', question: 'Freezers are operating and logged daily at -18ºC or below.' },
  { id: 8, section: 'Temperature Controls', question: 'High risk foods are probed and core cooking temperatures exceed 75ºC (80ºC in Scotland) / recorded on logs.' },
  { id: 9, section: 'Temperature Controls', question: 'Probe thermometer is calibrated monthly, sanitised before and after use, and calibration logs maintained.' },
  { id: 10, section: 'Temperature Controls', question: 'Cooling hot food is completed within 90 minutes before refrigeration, and blast chiller logs are maintained.' },

  // Cleaning & Structure (11-15)
  { id: 11, section: 'Cleaning & Maintenance', question: 'The kitchen is clean, tidy, free of grease build-up, and the cleaning schedule is signed off daily.' },
  { id: 12, section: 'Cleaning & Maintenance', question: 'Double-well sinks (for washing and rinsing) and dedicated hand wash basins are clean, clear, and functional.' },
  { id: 13, section: 'Cleaning & Maintenance', question: 'Hand wash basins are fully stocked with antibacterial liquid soap, warm running water, and single-use paper towels.' },
  { id: 14, section: 'Cleaning & Maintenance', question: 'Color-coded chopping boards (Red, Blue, Green, Yellow, Brown, White) are used correctly, clean, and stored on racks.' },
  { id: 15, section: 'Cleaning & Maintenance', question: 'Waste bins are foot-operated, clean, double-bagged, and lids remain closed when not in use.' },

  // Staff Hygiene (16-20)
  { id: 16, section: 'Personal Hygiene', question: 'All kitchen staff wear clean protective uniforms, aprons, hats/hairnets, and no outdoor clothing is present.' },
  { id: 17, section: 'Personal Hygiene', question: 'Kitchen staff are bare below the elbows, wear no jewellery (except plain wedding band), and have short, clean nails.' },
  { id: 18, section: 'Personal Hygiene', question: 'Staff display proper hand hygiene practices and sanitise hands before starting work and after handling raw meat.' },
  { id: 19, section: 'Personal Hygiene', question: 'There is a clear staff sickness policy and reporting log in place for diarrhoea and vomiting.' },
  { id: 20, section: 'Personal Hygiene', question: 'Current Food Hygiene Certificates (minimum Level 2) are on file for all staff handling food.' }
];

const KitchenAudit = ({ selectedAudit, submitAuditResult, setSelectedAudit, isEditMode }) => {
  const { employees } = useApp();
  const isReadOnly = selectedAudit.status === 'Completed' && !isEditMode;
  const assignedOfficer = employees.find(e => e.id === selectedAudit.officerId) || employees[0];

  // Core Metadata States
  const [completedBy, setCompletedBy] = useState('');
  const [dateCompleted, setDateCompleted] = useState('');
  const [unitName, setUnitName] = useState('Main Kitchen');

  // Answers State
  const [answers, setAnswers] = useState(() => {
    const initial = {};
    KITCHEN_QUESTIONS.forEach(q => {
      initial[q.id] = { status: 'Yes', comments: '' };
    });
    return initial;
  });

  // Action Plan
  const [actionPlans, setActionPlans] = useState([]);

  // Signatures
  const [assessorName, setAssessorName] = useState('');
  const [assessorSigned, setAssessorSigned] = useState(false);
  const [assessorSignDate, setAssessorSignDate] = useState('');

  const [managerComments, setManagerComments] = useState('');
  const [managerName, setManagerName] = useState('');
  const [managerSigned, setManagerSigned] = useState(false);
  const [managerSignDate, setManagerSignDate] = useState('');

  // Load existing details
  useEffect(() => {
    if (selectedAudit.status === 'Completed' && selectedAudit.details) {
      const d = selectedAudit.details;
      setCompletedBy(d.metadata?.completedBy || '');
      setDateCompleted(selectedAudit.lastCompleted || d.metadata?.dateCompleted || '');
      setUnitName(d.metadata?.unitName || 'Main Kitchen');
      setAnswers(d.answers || {});
      setActionPlans(d.actionPlans || []);

      setAssessorName(d.signatures?.assessorName || '');
      setAssessorSigned(d.signatures?.assessorSigned || false);
      setAssessorSignDate(d.signatures?.assessorSignDate || '');

      setManagerComments(d.signatures?.managerComments || '');
      setManagerName(d.signatures?.managerName || '');
      setManagerSigned(d.signatures?.managerSigned || false);
      setManagerSignDate(d.signatures?.managerSignDate || '');
    } else {
      setCompletedBy(assignedOfficer?.name || '');
      setDateCompleted(selectedAudit.scheduledDate || new Date().toISOString().split('T')[0]);
      setAssessorName(assignedOfficer?.name || '');
    }
  }, [selectedAudit, assignedOfficer]);

  const handleStatusChange = (qId, val) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], status: val }
    }));
  };

  const handleCommentChange = (qId, val) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], comments: val }
    }));
  };

  const calculateScore = () => {
    let yesCount = 0;
    let noCount = 0;
    Object.values(answers).forEach(a => {
      if (a.status === 'Yes') yesCount++;
      if (a.status === 'No') noCount++;
    });
    const total = yesCount + noCount;
    if (total === 0) return 100;
    return Math.round((yesCount / total) * 100);
  };

  const getRating = (score) => {
    if (score >= 95) return { label: '5 STAR / OUTSTANDING', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-205' };
    if (score >= 85) return { label: 'GOOD', color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/20 border-blue-200' };
    if (score >= 70) return { label: 'REQUIRES IMPROVEMENT', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200' };
    return { label: 'UNSATISFACTORY / CRITICAL ACTION REQUIRED', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200' };
  };

  const handleFormSubmit = () => {
    const scoreVal = calculateScore();
    const detailsData = {
      metadata: {
        completedBy,
        dateCompleted,
        unitName
      },
      answers,
      actionPlans,
      signatures: {
        assessorName,
        assessorSigned,
        assessorSignDate,
        managerComments,
        managerName,
        managerSigned,
        managerSignDate
      }
    };

    submitAuditResult(selectedAudit.id, {
      score: scoreVal,
      details: detailsData
    });
    setSelectedAudit(null);
  };

  const score = calculateScore();
  const rating = getRating(score);

  // Group questions by section
  const sectionsMap = {};
  KITCHEN_QUESTIONS.forEach(q => {
    if (!sectionsMap[q.section]) {
      sectionsMap[q.section] = [];
    }
    sectionsMap[q.section].push(q);
  });

  // Action plan helpers
  const addActionPlan = () => {
    setActionPlans(prev => [
      ...prev,
      { id: Date.now(), finding: '', actionRequired: '', responsiblePerson: '', dateCompleted: '', signed: false }
    ]);
  };

  const deleteActionPlan = (id) => {
    setActionPlans(prev => prev.filter(p => p.id !== id));
  };

  const handleActionPlanChange = (id, key, val) => {
    setActionPlans(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, [key]: val };
      }
      return p;
    }));
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-955 p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
      
      {/* Control Actions */}
      <div className="flex justify-between items-center no-print-btn">
        <button
          onClick={() => setSelectedAudit(null)}
          className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs border dark:border-slate-800 transition-all"
          >
            <Printer className="w-4 h-4" /> Print / PDF
          </button>
          {!isReadOnly && (
            <button
              onClick={handleFormSubmit}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#7ac143] hover:bg-[#68a837] text-white rounded-xl font-black text-xs shadow-sm transition-all"
            >
              <Save className="w-4 h-4" /> Submit Audit
            </button>
          )}
        </div>
      </div>

      {/* Main Form */}
      <div id="print-audit" className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm font-sans">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4">
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
              Catering &amp; Kitchen Safety Audit
            </h1>
            <p className="text-xs font-semibold text-slate-550 mt-1">EHO &amp; Food Standards Agency (FSA) compliance checks • Swan Care Home</p>
          </div>
          <img src={logoImg} alt="AS Care Logo" className="h-10 w-auto filter dark:brightness-125" />
        </div>

        {/* Scoring & Rating Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-905 text-xs">
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">FSA Compliance Score</span>
            <span className="text-xl font-extrabold text-[#7ac143]">{score}% Compliance</span>
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">Rating Status</span>
            <span className={`inline-block px-2.5 py-0.5 rounded font-black text-[10px] border ${rating.color} mt-1`}>
              {rating.label}
            </span>
          </div>
          <div className="text-[10px] text-slate-550 font-semibold space-y-0.5">
            <div>FSA Guidelines Note:</div>
            <div>• Refrigerator temps must be strictly 1ºC to 5ºC.</div>
            <div>• Freezers must be -18ºC or below.</div>
          </div>
        </div>

        {/* Metadata Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
              <tr className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800">
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-550 uppercase text-[9px] w-28">Kitchen Area:</span>
                  <input
                    type="text"
                    value={unitName}
                    disabled={isReadOnly}
                    onChange={(e) => setUnitName(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border dark:border-slate-855 rounded text-xs font-bold"
                  />
                </td>
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-555 uppercase text-[9px] w-28">Date of Audit:</span>
                  <input
                    type="date"
                    value={dateCompleted}
                    disabled={isReadOnly}
                    onChange={(e) => setDateCompleted(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-955 border dark:border-slate-850 rounded text-xs font-bold"
                  />
                </td>
              </tr>
              <tr className="grid grid-cols-1">
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-555 uppercase text-[9px] w-28">Auditing Officer:</span>
                  <input
                    type="text"
                    value={completedBy}
                    disabled={isReadOnly}
                    onChange={(e) => setCompletedBy(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-955 border dark:border-slate-850 rounded text-xs font-bold"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Questions Checklist */}
        {Object.keys(sectionsMap).map((sectionName, sIdx) => {
          const qs = sectionsMap[sectionName];
          return (
            <div key={sectionName} className="space-y-3">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                {sIdx + 1}. {sectionName} Checklist
              </h3>
              
              <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
                  <thead className="bg-slate-50 dark:bg-slate-905 text-[9px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
                    <tr>
                      <th className="px-3 py-2.5 text-center w-12">No.</th>
                      <th className="px-4 py-2.5 w-1/2">Audit Question</th>
                      <th className="px-4 py-2.5 text-center w-24">Compliance</th>
                      <th className="px-4 py-2.5">Action Needed &amp; Comments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {qs.map(q => {
                      const check = answers[q.id] || { status: 'Yes', comments: '' };
                      return (
                        <tr key={q.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                          <td className="px-3 py-2.5 text-center text-slate-400 font-bold border-r dark:border-slate-800">{q.id}</td>
                          <td className="px-4 py-2.5 font-bold text-slate-800 dark:text-slate-200 border-r dark:border-slate-800">
                            {q.question}
                          </td>
                          <td className="px-4 py-2.5 text-center border-r dark:border-slate-800">
                            <div className="inline-flex rounded-lg overflow-hidden border dark:border-slate-850 p-0.5 bg-slate-50 dark:bg-slate-950">
                              <button
                                type="button"
                                disabled={isReadOnly}
                                onClick={() => handleStatusChange(q.id, 'Yes')}
                                className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                                  check.status === 'Yes' ? 'bg-[#7ac143] text-white' : 'text-slate-400'
                                }`}
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                disabled={isReadOnly}
                                onClick={() => handleStatusChange(q.id, 'No')}
                                className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                                  check.status === 'No' ? 'bg-red-500 text-white' : 'text-slate-400'
                                }`}
                              >
                                No
                              </button>
                              <button
                                type="button"
                                disabled={isReadOnly}
                                onClick={() => handleStatusChange(q.id, 'NA')}
                                className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                                  check.status === 'NA' ? 'bg-slate-550 text-white' : 'text-slate-400'
                                }`}
                              >
                                N/A
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={check.comments}
                              disabled={isReadOnly}
                              onChange={(e) => handleCommentChange(q.id, e.target.value)}
                              placeholder="Record comments..."
                              className="w-full p-2 bg-slate-50 dark:bg-slate-955 border dark:border-slate-855 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {/* Action Plan Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <span>🛠️</span> Audit Action Plan
            </h2>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addActionPlan}
                className="px-2.5 py-1 text-[10px] font-black bg-slate-100 hover:bg-slate-205 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg flex items-center gap-1 uppercase"
              >
                <Plus className="w-3.5 h-3.5" /> Add Action Row
              </button>
            )}
          </div>

          <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-[10px] font-black text-slate-455 uppercase border-b dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-1/4">Finding / Non-Compliance</th>
                  <th className="px-4 py-3 w-1/4">Action Required</th>
                  <th className="px-4 py-3 w-1/5">Responsible Person</th>
                  <th className="px-4 py-3 w-28">Target Date</th>
                  {!isReadOnly && <th className="px-4 py-3 text-center w-12">Delete</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {actionPlans.map(plan => (
                  <tr key={plan.id}>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <textarea
                        rows={1}
                        value={plan.finding}
                        disabled={isReadOnly}
                        onChange={(e) => handleActionPlanChange(plan.id, 'finding', e.target.value)}
                        placeholder="Gap found during inspection..."
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-855 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                      />
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <textarea
                        rows={1}
                        value={plan.actionRequired}
                        disabled={isReadOnly}
                        onChange={(e) => handleActionPlanChange(plan.id, 'actionRequired', e.target.value)}
                        placeholder="Action to rectify..."
                        className="w-full p-2 bg-slate-50 dark:bg-slate-955 border dark:border-slate-855 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                      />
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <select
                        value={plan.responsiblePerson}
                        disabled={isReadOnly}
                        onChange={(e) => handleActionPlanChange(plan.id, 'responsiblePerson', e.target.value)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-955 border dark:border-slate-850 rounded-xl text-xs font-bold outline-none focus:bg-white"
                      >
                        <option value="">-- Assign Staff --</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.name}>{emp.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <input
                        type="date"
                        value={plan.dateCompleted}
                        disabled={isReadOnly}
                        onChange={(e) => handleActionPlanChange(plan.id, 'dateCompleted', e.target.value)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-955 border dark:border-slate-850 rounded-xl text-xs outline-none focus:bg-white font-bold text-center"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => deleteActionPlan(plan.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-955/20 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {actionPlans.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-slate-400 italic font-semibold">No food safety concerns or EHO/HACCP non-compliances identified. Kitchen environment and temperature logs comply fully.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Signatures */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Assessor Sign */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-455 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Assessor Verification</h3>
              
              {!assessorSigned ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Assessor Name</label>
                    <input
                      type="text"
                      value={assessorName}
                      onChange={(e) => setAssessorName(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-855 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAssessorSigned(true);
                      setAssessorSignDate(new Date().toLocaleString('en-GB'));
                    }}
                    className="w-full py-1.5 bg-[#7ac143] text-white font-black text-xs rounded-xl"
                  >
                    E-Sign Audit
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-250 dark:border-emerald-805 space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400 text-xs font-bold">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Signed and Audited by: {assessorName}</span>
                  </div>
                  <div className="text-[10px] text-emerald-600 font-mono">Timestamp: {assessorSignDate}</div>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => setAssessorSigned(false)}
                      className="text-[10px] font-black text-rose-600 uppercase hover:underline no-print-btn"
                    >
                      Clear Assessor E-Sign
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Manager Review */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-455 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Manager Verification &amp; Review</h3>
              
              {!managerSigned ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Verification Comments</label>
                    <textarea
                      rows={1}
                      value={managerComments}
                      onChange={(e) => setManagerComments(e.target.value)}
                      placeholder="Add compliance notes..."
                      className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-855 rounded-lg text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Manager Name"
                      value={managerName}
                      onChange={(e) => setManagerName(e.target.value)}
                      className="flex-1 p-2 bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setManagerSigned(true);
                        setManagerSignDate(new Date().toLocaleString('en-GB'));
                      }}
                      className="px-4 bg-[#7ac143] text-white font-black text-xs rounded-xl"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-250 dark:border-emerald-805 space-y-1.5">
                  <p className="text-xs italic text-slate-600 dark:text-slate-400 font-semibold">"{managerComments || 'Verified compliance.'}"</p>
                  <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400 text-xs font-bold pt-1">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Approved &amp; Locked by: {managerName}</span>
                  </div>
                  <div className="text-[10px] text-emerald-606 font-mono">Timestamp: {managerSignDate}</div>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => setManagerSigned(false)}
                      className="text-[10px] font-black text-rose-600 uppercase hover:underline no-print-btn"
                    >
                      Unlock comments
                    </button>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default KitchenAudit;
