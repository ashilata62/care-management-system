import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { ArrowLeft, Printer, CheckCircle, Save, Plus, Trash2, UserCheck } from 'lucide-react';
import logoImg from '../../../assets/logo.png';

const HS_QUESTIONS = [
  // Fire Safety (1-15)
  { id: 1, section: 'Fire Safety', question: 'Is the Fire risk assessment within its annual review period?' },
  { id: 2, section: 'Fire Safety', question: 'Are fire extinguishers of correct type, wall mounted, signed, and serviced?' },
  { id: 3, section: 'Fire Safety', question: 'Are all fire doors unobstructed and exit routes clear?' },
  { id: 4, section: 'Fire Safety', question: 'Are emergency exits identified and signage in line with HSE requirements?' },
  { id: 5, section: 'Fire Safety', question: 'Do fire doors close properly on activation when linked to the system?' },
  { id: 6, section: 'Fire Safety', question: 'Are emergency lights functional with routine inspections recorded?' },
  { id: 7, section: 'Fire Safety', question: 'Is there evidence of weekly fire system tests (alarm, panel, breakglass)?' },
  { id: 8, section: 'Fire Safety', question: 'Is No Smoking signage displayed and is the policy adhered to?' },
  { id: 9, section: 'Fire Safety', question: 'Is there suitable provision of evacuation equipment (chairs/sheets)?' },
  { id: 10, section: 'Fire Safety', question: 'Are stairwells free from obstacles and storage?' },
  { id: 11, section: 'Fire Safety', question: 'Is there evidence of fire drills and mock evacuations within the required periods?' },
  { id: 12, section: 'Fire Safety', question: 'Are flammable items (e.g. paints, petrol) stored safely and locked away?' },
  { id: 13, section: 'Fire Safety', question: 'Is the Emergency Box/Bag present and checked weekly?' },
  { id: 14, section: 'Fire Safety', question: 'Does the home have an up-to-date Business Contingency plan in hard copy?' },
  { id: 15, section: 'Fire Safety', question: 'If oxygen is used, is it stored safely with warning signs displayed?' },

  // Maintenance and Servicing (16-41)
  { id: 16, section: 'Maintenance & Servicing', question: 'Have all maintenance concerns impacting H&S from previous audits been addressed?' },
  { id: 17, section: 'Maintenance & Servicing', question: 'Are all portable appliances tested (PAT) at least annually?' },
  { id: 18, section: 'Maintenance & Servicing', question: 'Do contractors report to reception and follow site safety policies?' },
  { id: 19, section: 'Maintenance & Servicing', question: 'Are contractor risk assessments held at the home?' },
  { id: 20, section: 'Maintenance & Servicing', question: 'Are call bell checks completed and recorded monthly?' },
  { id: 21, section: 'Maintenance & Servicing', question: 'Are hot water outlet temperatures monitored and logged monthly (<44°C)?' },
  { id: 22, section: 'Maintenance & Servicing', question: 'Are all window restrictors checked and logs maintained monthly?' },
  { id: 23, section: 'Maintenance & Servicing', question: 'Is there a maintenance reporting book and is it kept up to date?' },
  { id: 24, section: 'Maintenance & Servicing', question: 'Are hot water outlets fitted with thermostatic mixing valves (TMVs)?' },
  { id: 25, section: 'Maintenance & Servicing', question: 'Are radiators thermostatically controlled or guarded appropriately?' },
  { id: 26, section: 'Maintenance & Servicing', question: 'Are room temperatures regularly monitored and comfortable?' },
  { id: 27, section: 'Maintenance & Servicing', question: 'Are free-standing heaters risk-assessed, guarded, and placed safely?' },
  { id: 28, section: 'Maintenance & Servicing', question: 'Are all pipe works to/from hot water outlets covered?' },
  { id: 29, section: 'Maintenance & Servicing', question: 'Is shower head cleaning and descaling maintained and logged regularly?' },
  { id: 30, section: 'Maintenance & Servicing', question: 'Have all wheelchairs been checked and serviced as fit for use?' },
  { id: 31, section: 'Maintenance & Servicing', question: 'Is there an inventory for hoist slings detailing type and weight limit?' },
  { id: 32, section: 'Maintenance & Servicing', question: 'Are hoist slings fit for purpose, seams intact, and free from fraying?' },
  { id: 33, section: 'Maintenance & Servicing', question: 'Are step ladders fit for use with heights risk assessments completed?' },
  { id: 34, section: 'Maintenance & Servicing', question: 'Have mattress, cushion and pillow audits been carried out monthly?' },
  { id: 35, section: 'Maintenance & Servicing', question: 'Are key staff aware of the locations of mains water stop cocks and trip switches?' },
  { id: 36, section: 'Maintenance & Servicing', question: 'Are gas and electrical installations certificates valid and available?' },
  { id: 37, section: 'Maintenance & Servicing', question: 'Has the passenger lift been serviced and inspected within the last 6 months?' },
  { id: 38, section: 'Maintenance & Servicing', question: 'Have all LOLER hoist examinations been completed within the last 6 months?' },
  { id: 39, section: 'Maintenance & Servicing', question: 'Are reporting systems active for defective plant and equipment?' },
  { id: 40, section: 'Maintenance & Servicing', question: 'Is the Legionella risk assessment up to date with action items resolved?' },
  { id: 41, section: 'Maintenance & Servicing', question: 'Are active pest control management measures in place?' },

  // Training (42-44)
  { id: 42, section: 'Training', question: 'Have all staff read and signed the H&S policy?' },
  { id: 43, section: 'Training', question: 'Have staff completed required health & safety training?' },
  { id: 44, section: 'Training', question: 'Have staff undergone H&S induction and are they aware of responsibilities?' },

  // Staff & Occupational Health (45-59)
  { id: 45, section: 'Staff & Occ Health', question: 'Is there a health & safety poster displayed containing current information?' },
  { id: 46, section: 'Staff & Occ Health', question: 'Is there evidence of quarterly health & safety committee meetings?' },
  { id: 47, section: 'Staff & Occ Health', question: 'Is appropriate PPE available and used correctly by staff?' },
  { id: 48, section: 'Staff & Occ Health', question: 'Is infection control training compliant (green status)?' },
  { id: 49, section: 'Staff & Occ Health', question: 'Are measures in place to prevent cross infection (hand gels, waste disposal)?' },
  { id: 50, section: 'Staff & Occ Health', question: 'Are first aid boxes stocked, in-date, and checked monthly?' },
  { id: 51, section: 'Staff & Occ Health', question: 'Are Display Screen Equipment (DSE) risk assessments updated annually?' },
  { id: 52, section: 'Staff & Occ Health', question: 'Are staff wearing uniform and appropriate footwear?' },
  { id: 53, section: 'Staff & Occ Health', question: 'Where company vehicles are used, is usage in line with policy?' },
  { id: 54, section: 'Staff & Occ Health', question: 'Have health and safety manual amendments been communicated to staff?' },
  { id: 55, section: 'Staff & Occ Health', question: 'Are risk assessments completed for young persons or pregnant employees?' },
  { id: 56, section: 'Staff & Occ Health', question: 'Are pre-employment medical questionnaires completed?' },
  { id: 57, section: 'Staff & Occ Health', question: 'Are first aid facilities checked monthly and sterile items in date?' },
  { id: 58, section: 'Staff & Occ Health', question: 'Does the home consult with staff over health and safety matters?' },
  { id: 59, section: 'Staff & Occ Health', question: 'Is there a dedicated health and safety notice board in place?' },

  // Environment (60-80)
  { id: 60, section: 'Environment', question: 'Is all freestanding furniture (wardrobes, drawers) attached securely to the wall?' },
  { id: 61, section: 'Environment', question: 'Is the company H&S policy statement signed, in-date, and displayed?' },
  { id: 62, section: 'Environment', question: 'Are COSHH risk assessments and chemical safety sheets available?' },
  { id: 63, section: 'Environment', question: 'Is COSHH signage present wherever hazardous chemicals are stored?' },
  { id: 64, section: 'Environment', question: 'Are sluices, COSHH cupboards, and linen stores kept locked at all times?' },
  { id: 65, section: 'Environment', question: 'Is the sluice room tidy, odour-free, with hand hygiene and waste facilities?' },
  { id: 66, section: 'Environment', question: 'Is there an appropriate system in place for RIDDOR reporting?' },
  { id: 67, section: 'Environment', question: 'Is the Employer Liability Insurance certificate in date and displayed?' },
  { id: 68, section: 'Environment', question: 'Are floor coverings safe and free from trip/slip hazards?' },
  { id: 69, section: 'Environment', question: 'Is the external approach, pathways, and car parking area safe and lit?' },
  { id: 70, section: 'Environment', question: 'Are moving and handling risk assessments evaluated per department?' },
  { id: 71, section: 'Environment', question: 'Are appropriately color-coded sharps containers in use?' },
  { id: 72, section: 'Environment', question: 'Is lighting appropriate for all individual areas of the home?' },
  { id: 73, section: 'Environment', question: 'Is there appropriate ventilation in laundry and kitchen areas?' },
  { id: 74, section: 'Environment', question: 'Are specific risk assessments completed (Manual handling, height, DSE)?' },
  { id: 75, section: 'Environment', question: 'Are treatment rooms locked and controlled drugs kept secure?' },
  { id: 76, section: 'Environment', question: 'Are unwanted medications disposed of in line with hazardous waste guidelines?' },
  { id: 77, section: 'Environment', question: 'Is the boundary fence in good repair and secure?' },
  { id: 78, section: 'Environment', question: 'Are bin stores kept locked, tidy, rubbish-free, and lids closed?' },
  { id: 79, section: 'Environment', question: 'Are ladders secured and stored away from buildings?' },
  { id: 80, section: 'Environment', question: 'Are security procedures and checks completed at shift change?' }
];

const HealthSafetyAudit = ({ selectedAudit, submitAuditResult, setSelectedAudit, isEditMode }) => {
  const { employees } = useApp();
  const isReadOnly = selectedAudit.status === 'Completed' && !isEditMode;
  const assignedOfficer = employees.find(e => e.id === selectedAudit.officerId) || employees[0];

  // Core Metadata States
  const [completedBy, setCompletedBy] = useState('');
  const [dateCompleted, setDateCompleted] = useState('');
  const [unitName, setUnitName] = useState('Swan');

  // Answers State
  const [answers, setAnswers] = useState(() => {
    const initial = {};
    HS_QUESTIONS.forEach(q => {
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
      setUnitName(d.metadata?.unitName || 'Swan');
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
    if (score >= 81) return { label: 'GREEN (COMPLIANT)', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200' };
    if (score >= 51) return { label: 'AMBER (RISK IDENTIFIED)', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200' };
    return { label: 'RED (NON-COMPLIANT / IMMEDIATE ACTIONS NEEDED)', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-205' };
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
  HS_QUESTIONS.forEach(q => {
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
              Health &amp; Safety (H&amp;S) master Audit
            </h1>
            <p className="text-xs font-semibold text-slate-500 mt-1">CQC Workplace Safety Compliance Review • Swan Care Home</p>
          </div>
          <img src={logoImg} alt="AS Care Logo" className="h-10 w-auto filter dark:brightness-125" />
        </div>

        {/* Scoring & Rating Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-905 text-xs">
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">H&amp;S Compliance Score</span>
            <span className="text-xl font-extrabold text-[#7ac143]">{score}%</span>
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">Audit Rating Status</span>
            <span className={`inline-block px-2.5 py-0.5 rounded font-black text-[10px] border ${rating.color} mt-1`}>
              {rating.label}
            </span>
          </div>
          <div className="text-[10px] text-slate-550 font-semibold space-y-0.5">
            <div>Score Guideline:</div>
            <div>• Green: 81%+ (Compliant)</div>
            <div>• Amber: 51% - 80% (Action Needed)</div>
            <div>• Red: 0% - 50% (Urgent Intervention)</div>
          </div>
        </div>

        {/* Metadata Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
              <tr className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800">
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-550 uppercase text-[9px] w-28">Unit Name:</span>
                  <input
                    type="text"
                    value={unitName}
                    disabled={isReadOnly}
                    onChange={(e) => setUnitName(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded text-xs font-bold"
                  />
                </td>
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-550 uppercase text-[9px] w-28">Date of Audit:</span>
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
                  <span className="font-extrabold text-slate-550 uppercase text-[9px] w-28">Auditing Officer:</span>
                  <input
                    type="text"
                    value={completedBy}
                    disabled={isReadOnly}
                    onChange={(e) => setCompletedBy(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border dark:border-slate-855 rounded text-xs font-bold"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Sections loop */}
        {Object.keys(sectionsMap).map((sectionName, sIdx) => {
          const qs = sectionsMap[sectionName];
          return (
            <div key={sectionName} className="space-y-3">
              <h3 className="text-xs font-black text-slate-505 uppercase tracking-wider">
                {sIdx + 1}. {sectionName} Checklist
              </h3>
              
              <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
                  <thead className="bg-slate-50 dark:bg-slate-905 text-[9px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
                    <tr>
                      <th className="px-3 py-2.5 text-center w-12">No.</th>
                      <th className="px-4 py-2.5 w-1/2">Audit Question</th>
                      <th className="px-4 py-2.5 text-center w-24">Compliance</th>
                      <th className="px-4 py-2.5">Findings &amp; Comments</th>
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
                    <td colSpan={5} className="px-4 py-4 text-center text-slate-400 italic font-semibold">No health and safety concerns identified. Environment, training, and maintenance servicing checked and fully compliant.</td>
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

            {/* Manager Sign */}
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
                      className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-lg text-xs"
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

export default HealthSafetyAudit;
