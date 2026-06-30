import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { ArrowLeft, Printer, CheckCircle, Save, Plus, Trash2, UserCheck } from 'lucide-react';
import logoImg from '../../../assets/logo.png';

const MEALTIME_QUESTIONS = [
  // 1. Set up (1-12)
  { id: 1, section: 'Set up', question: 'The dining room is set up to look like a dining room.' },
  { id: 2, section: 'Set up', question: 'There are a variety of tables service users can sit at.' },
  { id: 3, section: 'Set up', question: 'Wheelchairs can be accommodated at some tables.' },
  { id: 4, section: 'Set up', question: 'Tables are set with cutlery and condiments etc.' },
  { id: 5, section: 'Set up', question: 'The tablecloths are clean.' },
  { id: 6, section: 'Set up', question: 'The menu is available to remind service users what is being served.' },
  { id: 7, section: 'Set up', question: 'There are a range of drinks available to service users to have with their meals.' },
  { id: 8, section: 'Set up', question: 'The service users have chosen the background music for their meal.' },
  { id: 9, section: 'Set up', question: 'The trays for service users not eating in the dining room are set up to look inviting.' },
  { id: 10, section: 'Set up', question: 'Staff ask permission to place aprons/clothes protectors for service users.' },
  { id: 11, section: 'Set up', question: 'The aprons/clothes protectors for service users are appropriate and dignified.' },
  { id: 12, section: 'Set up', question: 'Service users are consulted about /involved in creating, the menus.' },

  // 2. Before meal (13-19)
  { id: 13, section: 'Before meal', question: 'Service users are given choices about what they want to eat at each meal.' },
  { id: 14, section: 'Before meal', question: 'There is an alternative menu for service users who don’t want what is on offer on the main menu.' },
  { id: 15, section: 'Before meal', question: 'All service users are made aware it is a mealtime.' },
  { id: 16, section: 'Before meal', question: 'Service users are offered a choice as to where to take their meal.' },
  { id: 17, section: 'Before meal', question: 'Service users are assisted to wash their hands in preparation for the meal.' },
  { id: 18, section: 'Before meal', question: 'Service users are helped to get to the dining area if that is their wish.' },
  { id: 19, section: 'Before meal', question: 'Where service users need specialised cutlery etc. this is available to them.' },

  // 3. Mealtimes (20-28)
  { id: 20, section: 'Mealtimes', question: 'Staff wear aprons when serving food.' },
  { id: 21, section: 'Mealtimes', question: 'Staff don’t wear gloves unnecessarily when serving food.' },
  { id: 22, section: 'Mealtimes', question: 'Staff check the temperature of food on service.' },
  { id: 23, section: 'Mealtimes', question: 'Staff serve up portion sizes to suit the needs of individuals.' },
  { id: 24, section: 'Mealtimes', question: 'Staff serve tables of service users at the same time.' },
  { id: 25, section: 'Mealtimes', question: 'Staff offer a drink with each meal.' },
  { id: 26, section: 'Mealtimes', question: 'Staff engage service users when serving food.' },
  { id: 27, section: 'Mealtimes', question: 'Service users are offered additional food if they are still hungry.' },
  { id: 28, section: 'Mealtimes', question: 'Mealtimes are not interrupted to administer medications or undertake procedures which could wait.' },

  // 4. Supporting service users (29-36)
  { id: 29, section: 'Supporting service users', question: 'Food is available in a variety of consistencies for service users and is made to look appetising.' },
  { id: 30, section: 'Supporting service users', question: 'Staff supporting service users with feeding and drinking understand food and fluid consistency (e.g. IDDSI).' },
  { id: 31, section: 'Supporting service users', question: 'Staff supporting service users with feeding and drinking sit with one individual and give undivided attention.' },
  { id: 32, section: 'Supporting service users', question: 'Staff supporting service users with feeding and drinking understand their individual needs.' },
  { id: 33, section: 'Supporting service users', question: 'Service users are treated with respect and dignity when being supported with feeding and drinking.' },
  { id: 34, section: 'Supporting service users', question: 'Staff, including the chef, understand people’s dietary requirements including food allergies and intolerances.' },
  { id: 35, section: 'Supporting service users', question: 'Staff, including the chef, understand people’s food preferences.' },
  { id: 36, section: 'Supporting service users', question: 'Mealtimes, including for those supported to eat and drink, are not hurried.' },

  // 5. After meals (37-39)
  { id: 37, section: 'After meals', question: 'Staff record what people have eaten directly after the meal, when appropriate.' },
  { id: 38, section: 'After meals', question: 'Staff return service users to their chairs / rooms after the meal.' },
  { id: 39, section: 'After meals', question: 'Staff make notes in the comment book so the chef understands how people felt about their meal.' },

  // 6. General (40)
  { id: 40, section: 'General', question: 'There is food and drink available to service users at times other than mealtimes.' }
];

const MealTimeAudit = ({ selectedAudit, submitAuditResult, setSelectedAudit, isEditMode }) => {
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
    MEALTIME_QUESTIONS.forEach(q => {
      initial[q.id] = { status: 'Yes', comments: '' };
    });
    return initial;
  });

  // Action Plan
  const [actionPlans, setActionPlans] = useState([]);

  // Continuous Improvement Check
  const [continuousImprovementChecked, setContinuousImprovementChecked] = useState('No');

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
      setContinuousImprovementChecked(d.continuousImprovementChecked || 'No');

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
    if (score >= 90) return { label: 'OUTSTANDING', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-205' };
    if (score >= 75) return { label: 'GOOD', color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/20 border-blue-200' };
    if (score >= 55) return { label: 'REQUIRES IMPROVEMENT', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200' };
    return { label: 'INADEQUATE (REQUIRES URGENT ATTENTION)', color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20 border-rose-200' };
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
      continuousImprovementChecked,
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
  MEALTIME_QUESTIONS.forEach(q => {
    if (!sectionsMap[q.section]) {
      sectionsMap[q.section] = [];
    }
    sectionsMap[q.section].push(q);
  });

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

      {/* Main Audit Form */}
      <div id="print-audit" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm font-sans">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4">
          <div>
            <h1 className="text-sm sm:text-base font-black text-slate-900 dark:text-white uppercase">
              Mealtime Experience &amp; Dignity Audit
            </h1>
            <p className="text-xs font-bold text-slate-500 mt-0.5">CQC Compliance Regulations • Swan Care Home</p>
          </div>
          <img src={logoImg} alt="AS Care Logo" className="h-9 w-auto filter dark:brightness-125" />
        </div>

        {/* Scoring Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-905 text-xs">
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">Audit Score</span>
            <span className="text-xl font-extrabold text-[#7ac143]">{score}% Compliance</span>
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">Performance Rating</span>
            <span className={`inline-block px-2.5 py-0.5 rounded font-black text-[10px] border ${rating.color} mt-1`}>
              {rating.label}
            </span>
          </div>
          <div className="text-[10px] text-slate-550 font-semibold space-y-0.5">
            <div>Score Guideline:</div>
            <div>• 36+ (90%+) = Outstanding</div>
            <div>• 30+ (75%+) = Good</div>
            <div>• 22+ (55%+) = Requires Improvement</div>
          </div>
        </div>

        {/* Metadata Details Table */}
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
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded text-xs font-bold"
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
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded text-xs font-bold"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Categories Section Tables */}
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
                      <th className="px-4 py-2.5 w-1/2">Question</th>
                      <th className="px-4 py-2.5 text-center w-24">Compliance</th>
                      <th className="px-4 py-2.5">Comments &amp; Observations</th>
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
                                  check.status === 'Yes' ? 'bg-[#7ac143] text-white' : 'text-slate-405'
                                }`}
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                disabled={isReadOnly}
                                onClick={() => handleStatusChange(q.id, 'No')}
                                className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                                  check.status === 'No' ? 'bg-red-500 text-white' : 'text-slate-405'
                                }`}
                              >
                                No
                              </button>
                              <button
                                type="button"
                                disabled={isReadOnly}
                                onClick={() => handleStatusChange(q.id, 'NA')}
                                className={`px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                                  check.status === 'NA' ? 'bg-slate-500 text-white' : 'text-slate-405'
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
                              className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs outline-none focus:bg-white font-semibold"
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

        {/* Section Score & Continuous Improvement Plan check */}
        <div className="space-y-4 pt-4 border-t dark:border-slate-800">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50 dark:bg-slate-905 border dark:border-slate-850 rounded-xl gap-4">
            <div>
              <span className="text-xs font-black text-slate-700 dark:text-slate-300 block">Continuous Improvement Plan Check</span>
              <span className="text-[10px] text-slate-405 font-semibold">Have all actions been added to the Continuous Improvement Plan?</span>
            </div>
            <div className="flex gap-2">
              <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer select-none">
                <input
                  type="radio"
                  name="continuousImprovementChecked"
                  value="Yes"
                  disabled={isReadOnly}
                  checked={continuousImprovementChecked === 'Yes'}
                  onChange={() => setContinuousImprovementChecked('Yes')}
                  className="text-[#7ac143] focus:ring-[#7ac143]"
                />
                <span>Yes</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer select-none">
                <input
                  type="radio"
                  name="continuousImprovementChecked"
                  value="No"
                  disabled={isReadOnly}
                  checked={continuousImprovementChecked === 'No'}
                  onChange={() => setContinuousImprovementChecked('No')}
                  className="text-[#7ac143] focus:ring-[#7ac143]"
                />
                <span>No</span>
              </label>
            </div>
          </div>
        </div>

        {/* Double signatures assessor and manager */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Assessor Signature */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Assessor Verification</h3>
              
              {!assessorSigned ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Assessor Name</label>
                    <input
                      type="text"
                      value={assessorName}
                      onChange={(e) => setAssessorName(e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-lg text-xs font-bold"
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
                  <div className="text-[10px] text-emerald-606 font-mono">Timestamp: {assessorSignDate}</div>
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

            {/* Manager Approval */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Manager Verification &amp; Review</h3>
              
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
                  <div className="text-[10px] text-emerald-600 font-mono">Timestamp: {managerSignDate}</div>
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

export default MealTimeAudit;
