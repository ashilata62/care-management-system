import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { ArrowLeft, Printer, CheckCircle, Save, AlertTriangle, UserCheck } from 'lucide-react';
import logoImg from '../../../assets/logo.png';

const DIGNITY_QUESTIONS = [
  // General (1-10)
  { id: 1, section: 'General', type: 'O', question: 'Do staff treat people with respect at all times?' },
  { id: 2, section: 'General', type: 'O', question: 'Are staff always polite?' },
  { id: 3, section: 'General', type: 'O', question: 'Do staff always adopt an appropriate tone of voice?' },
  { id: 4, section: 'General', type: 'O', question: 'Are staff approachable at all times?' },
  { id: 5, section: 'General', type: 'O', question: 'Do staff explain what they are doing to Service Users?' },
  { id: 6, section: 'General', type: 'Q', question: 'Do staff address people by their preferred name?' },
  { id: 7, section: 'General', type: 'O', question: 'Do staff knock on room doors and wait?' },
  { id: 8, section: 'General', type: 'Q', question: 'Do staff ask consent from Service Users before providing care etc.?' },
  { id: 9, section: 'General', type: 'O', question: 'Do staff demonstrate cultural, religious and sexual identity awareness when interacting with Service Users?' },
  { id: 10, section: 'General', type: 'O', question: 'Do staff interact with each other politely?' },

  // Policy, Practice & Training (11-27)
  { id: 11, section: 'Policy, Practice & Training', type: 'D', question: 'Does the service have a dignity policy?' },
  { id: 12, section: 'Policy, Practice & Training', type: 'D', question: 'Does the service have a dignity champion?' },
  { id: 13, section: 'Policy, Practice & Training', type: 'D', question: 'Is there a poster identifying the dignity champion?' },
  { id: 14, section: 'Policy, Practice & Training', type: 'D', question: 'Does the service have a Service User forum?' },
  { id: 15, section: 'Policy, Practice & Training', type: 'D', question: 'Does the service undertake Service User surveys and act on the results?' },
  { id: 16, section: 'Policy, Practice & Training', type: 'D', question: 'Is there a compliments and complaints box where Service Users / visitors can access it?' },
  { id: 17, section: 'Policy, Practice & Training', type: 'D', question: 'Does the Service have a safeguarding policy which is in date and reflects local policy and practice?' },
  { id: 18, section: 'Policy, Practice & Training', type: 'D', question: 'Does the Service have a safeguarding lead?' },
  { id: 19, section: 'Policy, Practice & Training', type: 'D', question: 'Is there a poster identifying the safeguarding lead?' },
  { id: 20, section: 'Policy, Practice & Training', type: 'D', question: 'Are the staff trained to understand dignity and safeguarding?' },
  { id: 21, section: 'Policy, Practice & Training', type: 'Q', question: 'Can staff members identify what is meant by a person at risk?' },
  { id: 22, section: 'Policy, Practice & Training', type: 'Q', question: 'Can staff talk about how human rights apply to all Service Users regardless of capacity, physical or mental health?' },
  { id: 23, section: 'Policy, Practice & Training', type: 'D', question: 'Are staff competencies with relation to dignity and safeguarding checked at least annually?' },
  { id: 24, section: 'Policy, Practice & Training', type: 'D', question: 'Are dignity and safeguarding discussed in supervisions and is there evidence to prove this?' },
  { id: 25, section: 'Policy, Practice & Training', type: 'O', question: 'Do staff promote the quality of life of all Service Users equally regardless of their abilities?' },
  { id: 26, section: 'Policy, Practice & Training', type: 'Q', question: 'Can staff talk about the Whistleblowing policy and how it applies?' },
  { id: 27, section: 'Policy, Practice & Training', type: 'D', question: 'Are Service Users involved in staff recruitment?' },

  // Visitors (28-33)
  { id: 28, section: 'Visitors', type: 'O', question: 'Are staff polite to visitors?' },
  { id: 29, section: 'Visitors', type: 'O', question: 'Do staff respect the privacy of Service Users and visitors?' },
  { id: 30, section: 'Visitors', type: 'Q', question: 'Do staff gain consent before sharing information with visitors?' },
  { id: 31, section: 'Visitors', type: 'D', question: 'Are family and friends invited to undertake a satisfaction survey at least annually?' },
  { id: 32, section: 'Visitors', type: 'Q', question: 'Are visitors invited and enabled to be involved in care if the Service User wants them to be?' },
  { id: 33, section: 'Visitors', type: 'Q', question: 'Do staff ensure they establish the identity of professional visitors and callers before sharing information with them?' },

  // Special Circumstances (34-38)
  { id: 34, section: 'Special Circumstances', type: 'O', question: 'Do staff remain polite even when stressed?' },
  { id: 35, section: 'Special Circumstances', type: 'O', question: 'Do staff avoid displaying anger or frustration when faced with challenges?' },
  { id: 36, section: 'Special Circumstances', type: 'O', question: 'Do staff talk to residents with respect when dealing with behaviours which are challenging?' },
  { id: 37, section: 'Special Circumstances', type: 'Q', question: 'Do staff avoid using medication as a means of controlling people in order to have a quiet time?' },
  { id: 38, section: 'Special Circumstances', type: 'O', question: 'Do staff challenge behaviours from others which are non-inclusive, rude or undignified?' },

  // Positive Actions (39-50)
  { id: 39, section: 'Positive Actions', type: 'O', question: 'Do staff support Service Users to spend time with friends and family?' },
  { id: 40, section: 'Positive Actions', type: 'O', question: 'Do staff make time to sit and talk with service users?' },
  { id: 41, section: 'Positive Actions', type: 'O', question: 'Do staff give people the time to be able to do things for themselves when this is what they want?' },
  { id: 42, section: 'Positive Actions', type: 'O', question: 'Do staff enable Service Users to make choices?' },
  { id: 43, section: 'Positive Actions', type: 'O', question: 'Are staff careful to protect Service Users’ modesty and privacy when undertaking care or other procedures?' },
  { id: 44, section: 'Positive Actions', type: 'O', question: 'Do staff demonstrate respect for people’s possessions?' },
  { id: 45, section: 'Positive Actions', type: 'O', question: 'Do staff talk politely and engagingly even when caring for people who show no response or are unconscious?' },
  { id: 46, section: 'Positive Actions', type: 'Q', question: 'Can staff talk about the preferences of individuals in their care?' },
  { id: 47, section: 'Positive Actions', type: 'O', question: 'Do staff take time and interact sociably with the Service User when supporting feeding?' },
  { id: 48, section: 'Positive Actions', type: 'O', question: 'Do staff support Service Users positively when they are feeling anxious?' },
  { id: 49, section: 'Positive Actions', type: 'O', question: 'Do staff respect people’s right to be alone?' },
  { id: 50, section: 'Positive Actions', type: 'O', question: 'Do staff deal quickly and politely with complaints?' }
];

const DignityAudit = ({ selectedAudit, submitAuditResult, setSelectedAudit, isEditMode }) => {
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
    DIGNITY_QUESTIONS.forEach(q => {
      initial[q.id] = { status: 'Yes', comments: '', method: q.type, action: '' };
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

  const handleTextChange = (qId, key, val) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], [key]: val }
    }));
  };

  const calculateYesCount = () => {
    return Object.values(answers).filter(a => a.status === 'Yes').length;
  };

  const calculateNoCount = () => {
    return Object.values(answers).filter(a => a.status === 'No').length;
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
    if (score >= 90) return { label: 'OUTSTANDING', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200' };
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

      {/* Main Audit Area */}
      <div id="print-audit" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm font-sans">
        
        {/* Branding Title Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4">
          <div>
            <h1 className="text-sm sm:text-base font-black text-slate-900 dark:text-white uppercase">
              Quality &amp; Compliance – Swan Care Home
            </h1>
            <h2 className="text-xs font-bold text-slate-550 mt-0.5">Dignity Audit for Manager/Service Managers</h2>
          </div>
          <img src={logoImg} alt="AS Care Logo" className="h-9 w-auto filter dark:brightness-125" />
        </div>

        {/* Scoring Matrix Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-905 text-xs">
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">Compliant Score</span>
            <span className="text-xl font-extrabold text-[#7ac143]">{score}%</span>
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 block uppercase">Rating Status</span>
            <span className={`inline-block px-2.5 py-0.5 rounded font-black text-[10px] border ${rating.color} mt-1`}>
              {rating.label}
            </span>
          </div>
          <div className="text-[10px] text-slate-500 font-semibold space-y-0.5">
            <div>Score Guideline:</div>
            <div>• 45+ (90%+) = Outstanding</div>
            <div>• 38+ (75%+) = Good</div>
            <div>• 27+ (55%+) = Requires Improvement</div>
          </div>
        </div>

        {/* 3-Row Metadata Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
              <tr className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800">
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-500 uppercase text-[9px] w-28">Unit Name:</span>
                  <input
                    type="text"
                    value={unitName}
                    disabled={isReadOnly}
                    onChange={(e) => setUnitName(e.target.value)}
                    className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded text-xs font-bold"
                  />
                </td>
                <td className="p-2.5 flex items-center gap-2">
                  <span className="font-extrabold text-slate-500 uppercase text-[9px] w-28">Date of Audit:</span>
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
                  <span className="font-extrabold text-slate-500 uppercase text-[9px] w-28">Auditing Manager:</span>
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

        {/* 6-Column Checklist Table */}
        <div className="space-y-3">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Dignity Checklist Indicators</h2>
          
          <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-[10px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
                <tr>
                  <th className="px-3 py-3 text-center w-12">No.</th>
                  <th className="px-4 py-3 w-2/5">Audit Question</th>
                  <th className="px-3 py-3 text-center w-16" title="Method: Documentation (D), Observation (O), Questioning (Q)">Method</th>
                  <th className="px-4 py-3 text-center w-24">Compliance</th>
                  <th className="px-4 py-3">Findings &amp; Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {DIGNITY_QUESTIONS.map(q => {
                  const check = answers[q.id] || { status: 'Yes', comments: '', method: q.type };
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                      <td className="px-3 py-3 text-center text-slate-400 font-bold border-r dark:border-slate-800">{q.id}</td>
                      <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200 border-r dark:border-slate-800">
                        {q.question}
                      </td>
                      <td className="px-3 py-3 text-center border-r dark:border-slate-800">
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md font-mono font-black" title={q.type === 'D' ? 'Documentation' : q.type === 'O' ? 'Observation' : 'Questioning'}>
                          {q.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center border-r dark:border-slate-800">
                        <div className="inline-flex rounded-lg overflow-hidden border dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950">
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => handleStatusChange(q.id, 'Yes')}
                            className={`px-2 py-0.5 text-[9px] font-black uppercase rounded ${
                              check.status === 'Yes' ? 'bg-[#7ac143] text-white' : 'text-slate-400'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => handleStatusChange(q.id, 'No')}
                            className={`px-2 py-0.5 text-[9px] font-black uppercase rounded ${
                              check.status === 'No' ? 'bg-red-500 text-white' : 'text-slate-400'
                            }`}
                          >
                            No
                          </button>
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => handleStatusChange(q.id, 'NA')}
                            className={`px-2 py-0.5 text-[9px] font-black uppercase rounded ${
                              check.status === 'NA' ? 'bg-slate-500 text-white' : 'text-slate-400'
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
                          onChange={(e) => handleTextChange(q.id, 'comments', e.target.value)}
                          placeholder="Log notes / Actions if non-compliant..."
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

        {/* Assessor & Manager Sign-offs */}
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

            {/* Manager Approval */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Manager Verification & Review</h3>
              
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
                    <span>Approved & Locked by: {managerName}</span>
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

export default DignityAudit;
