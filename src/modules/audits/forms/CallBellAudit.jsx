import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { ArrowLeft, Printer, CheckCircle, Save, Plus, Trash2, Clock, AlertTriangle, UserCheck } from 'lucide-react';
import logoImg from '../../../assets/logo.png';

const VISUAL_STANDARDS = [
  { id: 'v1', criteria: 'Is call bell clean and free from contamination?' },
  { id: 'v2', criteria: 'Is call bell within reach of the resident?' },
  { id: 'v3', criteria: 'Is call bell functional (audible/visible signal)?' },
  { id: 'v4', criteria: 'Is call bell lead secure and not damaged?' }
];

const CallBellAudit = ({ selectedAudit, submitAuditResult, setSelectedAudit, isEditMode }) => {
  const { employees } = useApp();
  const isReadOnly = selectedAudit.status === 'Completed' && !isEditMode;
  const assignedOfficer = employees.find(e => e.id === selectedAudit.officerId) || employees[0];

  // Core Metadata States
  const [completedBy, setCompletedBy] = useState('');
  const [dateCompleted, setDateCompleted] = useState('');
  const [staffOnDuty, setStaffOnDuty] = useState(4);
  const [adultsInService, setAdultsInService] = useState(15);

  // Visual Inspections
  const [visualChecks, setVisualChecks] = useState({
    v1: { answer: 'Yes', comments: '' },
    v2: { answer: 'Yes', comments: '' },
    v3: { answer: 'Yes', comments: '' },
    v4: { answer: 'Yes', comments: '' }
  });

  // Random Testing (5 rooms defaults)
  const [roomTests, setRoomTests] = useState([
    { id: 1, roomNumber: '101', responseTime: 25, comments: 'Fast response, audible bell working.' },
    { id: 2, roomNumber: '104', responseTime: 40, comments: 'Answered immediately by Lead HCA.' },
    { id: 3, roomNumber: '105', responseTime: 120, comments: 'Delay due to morning medication round handover.' },
    { id: 4, roomNumber: '106', responseTime: 15, comments: 'Instant check.' },
    { id: 5, roomNumber: '108', responseTime: 30, comments: 'Resident bed call cord tested.' }
  ]);

  const [serviceExpectation, setServiceExpectation] = useState(180); // default 180 seconds (3 mins)
  const [actionsIdentified, setActionsIdentified] = useState('No');

  // Resident Feedbacks
  const [feedbacks, setFeedbacks] = useState([
    { id: 1, initials: 'MS', knowsPurpose: 'Yes', knowsUsage: 'Yes', comments: 'Uses it regularly for assistance.' },
    { id: 2, knowsPurpose: 'Yes', knowsUsage: 'Yes', comments: 'Comfortable using it.' },
    { id: 3, knowsPurpose: 'Yes', knowsUsage: 'Yes', comments: 'Knows where it is.' }
  ]);

  // Action Plan
  const [actionPlans, setActionPlans] = useState([]);

  // Signatures
  const [assessorName, setAssessorName] = useState('');
  const [assessorRole, setAssessorRole] = useState('');
  const [assessorSigned, setAssessorSigned] = useState(false);
  const [assessorSignDate, setAssessorSignDate] = useState('');

  const [managerComments, setManagerComments] = useState('');
  const [managerName, setManagerName] = useState('');
  const [managerSigned, setManagerSigned] = useState(false);
  const [managerSignDate, setManagerSignDate] = useState('');

  // Load existing details if completed
  useEffect(() => {
    if (selectedAudit.status === 'Completed' && selectedAudit.details) {
      const d = selectedAudit.details;
      setCompletedBy(d.metadata?.completedBy || '');
      setDateCompleted(selectedAudit.lastCompleted || d.metadata?.dateCompleted || '');
      setStaffOnDuty(d.metadata?.staffOnDuty || 4);
      setAdultsInService(d.metadata?.adultsInService || 15);
      
      setVisualChecks(d.visualChecks || {
        v1: { answer: 'Yes', comments: '' },
        v2: { answer: 'Yes', comments: '' },
        v3: { answer: 'Yes', comments: '' },
        v4: { answer: 'Yes', comments: '' }
      });
      setRoomTests(d.roomTests || []);
      setServiceExpectation(d.serviceExpectation || 180);
      setActionsIdentified(d.actionsIdentified || 'No');
      setFeedbacks(d.feedbacks || []);
      setActionPlans(d.actionPlans || []);

      setAssessorName(d.signatures?.assessorName || '');
      setAssessorRole(d.signatures?.assessorRole || '');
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
      setAssessorRole(assignedOfficer?.title || 'Compliance Lead');
    }
  }, [selectedAudit, assignedOfficer]);

  // Calculate scores
  const getAverageResponseTime = () => {
    const list = roomTests.filter(t => parseInt(t.responseTime) >= 0);
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, curr) => acc + parseInt(curr.responseTime || 0), 0);
    return Math.round(sum / list.length);
  };

  const calculateScore = () => {
    let positive = 0;
    let total = 0;

    // 1. Visual Checks (4 checks)
    Object.keys(visualChecks).forEach(k => {
      total++;
      if (visualChecks[k].answer === 'Yes') positive++;
    });

    // 2. Random testing (5 rooms)
    roomTests.forEach(t => {
      total++;
      if (parseInt(t.responseTime || 0) <= serviceExpectation) {
        positive++;
      }
    });

    // 3. Resident feedbacks (3 residents, 2 answers each)
    feedbacks.forEach(f => {
      total += 2;
      if (f.knowsPurpose === 'Yes') positive++;
      if (f.knowsUsage === 'Yes') positive++;
    });

    if (total === 0) return 100;
    return Math.round((positive / total) * 100);
  };

  // Checkbox toggle standard check
  const handleVisualCheck = (id, ans) => {
    setVisualChecks(prev => ({
      ...prev,
      [id]: { ...prev[id], answer: ans }
    }));
  };

  const handleVisualComment = (id, comment) => {
    setVisualChecks(prev => ({
      ...prev,
      [id]: { ...prev[id], comments: comment }
    }));
  };

  // Add random testing room
  const addRoomTest = () => {
    setRoomTests(prev => [
      ...prev,
      { id: Date.now(), roomNumber: '', responseTime: 0, comments: '' }
    ]);
  };

  // Delete random testing room
  const deleteRoomTest = (id) => {
    setRoomTests(prev => prev.filter(t => t.id !== id));
  };

  const handleRoomTestChange = (id, key, val) => {
    setRoomTests(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, [key]: val };
      }
      return t;
    }));
  };

  // Resident feedback changes
  const handleFeedbackChange = (id, key, val) => {
    setFeedbacks(prev => prev.map(f => {
      if (f.id === id) {
        return { ...f, [key]: val };
      }
      return f;
    }));
  };

  // Action plan changes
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

  // Submitting form
  const handleFormSubmit = () => {
    const finalScore = calculateScore();
    const detailsData = {
      metadata: {
        completedBy,
        dateCompleted,
        staffOnDuty,
        adultsInService
      },
      visualChecks,
      roomTests,
      serviceExpectation,
      actionsIdentified,
      feedbacks,
      actionPlans,
      signatures: {
        assessorName,
        assessorRole,
        assessorSigned,
        assessorSignDate,
        managerComments,
        managerName,
        managerSigned,
        managerSignDate
      }
    };

    submitAuditResult(selectedAudit.id, {
      score: finalScore,
      details: detailsData
    });
    setSelectedAudit(null);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
      
      {/* Printable Area Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-audit, #print-audit * {
            visibility: visible;
          }
          #print-audit {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
          }
          .no-print-btn {
            display: none !important;
          }
        }
      `}</style>

      {/* Audit Banner Actions */}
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

      {/* Main Form container */}
      <div id="print-audit" className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm font-sans">
        
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4">
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Call Bell Audit</h1>
            <p className="text-xs font-semibold text-slate-500 mt-1">CQC Quality & Safety Auditing Protocol • Swan Care Home</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <span className="text-[10px] font-black text-slate-400 block uppercase">Audit Score</span>
              <span className="text-sm font-extrabold text-[#7ac143]">{calculateScore()}% Compliance</span>
            </div>
            <img src={logoImg} alt="AS Care" className="h-10 w-auto filter dark:brightness-125" />
          </div>
        </div>

        {/* 1. Metadata Table (Light blue template style) */}
        <div className="border border-slate-300 dark:border-slate-750 rounded-xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300 dark:divide-slate-750">
            <div className="p-3 bg-[#d9e1f2] dark:bg-slate-800/40 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-700 dark:text-slate-300 w-32 uppercase text-[10px]">Completed By:</span>
                <input 
                  type="text" 
                  value={completedBy}
                  disabled={isReadOnly}
                  onChange={(e) => setCompletedBy(e.target.value)}
                  className="flex-1 px-2.5 py-1 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg text-xs outline-none font-bold"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-700 dark:text-slate-300 w-32 uppercase text-[10px]">Date Completed:</span>
                <input 
                  type="date" 
                  value={dateCompleted}
                  disabled={isReadOnly}
                  onChange={(e) => setDateCompleted(e.target.value)}
                  className="flex-1 px-2.5 py-1 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg text-xs outline-none font-bold"
                />
              </div>
            </div>

            <div className="p-3 bg-[#d9e1f2] dark:bg-slate-800/40 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-700 dark:text-slate-300 w-36 uppercase text-[10px]">Staff on Duty Count:</span>
                <input 
                  type="number" 
                  value={staffOnDuty}
                  disabled={isReadOnly}
                  onChange={(e) => setStaffOnDuty(parseInt(e.target.value) || 0)}
                  className="flex-1 px-2.5 py-1 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg text-xs outline-none font-bold"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-700 dark:text-slate-300 w-36 uppercase text-[10px]">Adults in Service:</span>
                <input 
                  type="number" 
                  value={adultsInService}
                  disabled={isReadOnly}
                  onChange={(e) => setAdultsInService(parseInt(e.target.value) || 0)}
                  className="flex-1 px-2.5 py-1 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg text-xs outline-none font-bold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Visual Inspection of Call Bells */}
        <div className="space-y-3">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Visual Inspection of Call Bells</h2>
          
          <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-[10px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-1/2">Standard / Audit Criteria</th>
                  <th className="px-4 py-3 text-center w-24">Compliance (Yes/No)</th>
                  <th className="px-4 py-3">Findings / Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {VISUAL_STANDARDS.map(s => {
                  const check = visualChecks[s.id] || { answer: 'Yes', comments: '' };
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">{s.criteria}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="inline-flex rounded-lg overflow-hidden border dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950">
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => handleVisualCheck(s.id, 'Yes')}
                            className={`px-3 py-1 text-[10px] font-black uppercase rounded ${
                              check.answer === 'Yes' ? 'bg-[#7ac143] text-white' : 'text-slate-400'
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => handleVisualCheck(s.id, 'No')}
                            className={`px-3 py-1 text-[10px] font-black uppercase rounded ${
                              check.answer === 'No' ? 'bg-red-500 text-white' : 'text-slate-400'
                            }`}
                          >
                            No
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={check.comments}
                          disabled={isReadOnly}
                          onChange={(e) => handleVisualComment(s.id, e.target.value)}
                          placeholder="Log compliance findings..."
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

        {/* 3. Random Testing Table */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Random Testing Log</h2>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addRoomTest}
                className="px-2.5 py-1 text-[10px] font-black bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg flex items-center gap-1 uppercase"
              >
                <Plus className="w-3.5 h-3.5" /> Add Room Test
              </button>
            )}
          </div>

          <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-[10px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-1/4">Room number</th>
                  <th className="px-4 py-3 w-1/4">Response Time (seconds)</th>
                  <th className="px-4 py-3">Comments / Observations</th>
                  {!isReadOnly && <th className="px-4 py-3 text-center w-12">Delete</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {roomTests.map(test => (
                  <tr key={test.id}>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <input
                        type="text"
                        value={test.roomNumber}
                        disabled={isReadOnly}
                        onChange={(e) => handleRoomTestChange(test.id, 'roomNumber', e.target.value)}
                        placeholder="e.g. Room 102"
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs font-bold outline-none text-center"
                      />
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <input
                        type="number"
                        value={test.responseTime}
                        disabled={isReadOnly}
                        onChange={(e) => handleRoomTestChange(test.id, 'responseTime', parseInt(e.target.value) || 0)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs font-bold outline-none text-center"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={test.comments}
                        disabled={isReadOnly}
                        onChange={(e) => handleRoomTestChange(test.id, 'comments', e.target.value)}
                        placeholder="e.g. HCA on shift answered, normal alert."
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                      />
                    </td>
                    {!isReadOnly && (
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => deleteRoomTest(test.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Response metrics panel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-905 p-4 rounded-xl border dark:border-slate-850 text-xs">
            <div className="flex justify-between items-center border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800 pb-2 sm:pb-0 sm:pr-4">
              <span className="font-extrabold text-slate-500 uppercase text-[10px]">Average Response Time:</span>
              <span className="font-black text-slate-800 dark:text-white">{getAverageResponseTime()} seconds</span>
            </div>
            
            <div className="flex justify-between items-center border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800 pb-2 sm:pb-0 sm:pr-4">
              <span className="font-extrabold text-slate-500 uppercase text-[10px]">Expectation Limit:</span>
              <div className="flex items-center gap-1">
                <input 
                  type="number"
                  value={serviceExpectation}
                  disabled={isReadOnly}
                  onChange={(e) => setServiceExpectation(parseInt(e.target.value) || 180)}
                  className="w-16 px-2 py-0.5 text-center bg-white dark:bg-slate-900 border dark:border-slate-800 rounded font-black text-xs"
                />
                <span className="text-[10px] text-slate-400">secs</span>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-extrabold text-slate-500 uppercase text-[10px]">Actions Identified?</span>
              <div className="flex gap-2">
                <label className="flex items-center gap-1 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="actionsIdentified"
                    value="Yes"
                    disabled={isReadOnly}
                    checked={actionsIdentified === 'Yes'}
                    onChange={() => setActionsIdentified('Yes')}
                    className="text-[#7ac143] focus:ring-[#7ac143]"
                  />
                  <span>Yes</span>
                </label>
                <label className="flex items-center gap-1 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="actionsIdentified"
                    value="No"
                    disabled={isReadOnly}
                    checked={actionsIdentified === 'No'}
                    onChange={() => setActionsIdentified('No')}
                    className="text-[#7ac143] focus:ring-[#7ac143]"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Resident Feedback Panel */}
        <div className="space-y-3">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Call Bell feedback from Residents</h2>
          
          <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-[10px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-1/6">Adult</th>
                  <th className="px-4 py-3 w-20 text-center">Initials</th>
                  <th className="px-4 py-3 text-center w-36">Knows call bell purpose?</th>
                  <th className="px-4 py-3 text-center w-36">Knows how to use it?</th>
                  <th className="px-4 py-3">Resident Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {feedbacks.map((f, i) => (
                  <tr key={f.id}>
                    <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">Adult {i+1}</td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <input
                        type="text"
                        maxLength={4}
                        value={f.initials || ''}
                        disabled={isReadOnly}
                        onChange={(e) => handleFeedbackChange(f.id, 'initials', e.target.value.toUpperCase())}
                        placeholder="Initials"
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs font-bold outline-none text-center"
                      />
                    </td>
                    <td className="px-4 py-3 text-center border-r dark:border-slate-800">
                      <div className="inline-flex rounded-lg overflow-hidden border dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950">
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleFeedbackChange(f.id, 'knowsPurpose', 'Yes')}
                          className={`px-3 py-1 text-[10px] font-black uppercase rounded ${
                            f.knowsPurpose === 'Yes' ? 'bg-[#7ac143] text-white' : 'text-slate-400'
                          }`}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleFeedbackChange(f.id, 'knowsPurpose', 'No')}
                          className={`px-3 py-1 text-[10px] font-black uppercase rounded ${
                            f.knowsPurpose === 'No' ? 'bg-red-500 text-white' : 'text-slate-400'
                          }`}
                        >
                          No
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center border-r dark:border-slate-800">
                      <div className="inline-flex rounded-lg overflow-hidden border dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950">
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleFeedbackChange(f.id, 'knowsUsage', 'Yes')}
                          className={`px-3 py-1 text-[10px] font-black uppercase rounded ${
                            f.knowsUsage === 'Yes' ? 'bg-[#7ac143] text-white' : 'text-slate-400'
                          }`}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleFeedbackChange(f.id, 'knowsUsage', 'No')}
                          className={`px-3 py-1 text-[10px] font-black uppercase rounded ${
                            f.knowsUsage === 'No' ? 'bg-red-500 text-white' : 'text-slate-400'
                          }`}
                        >
                          No
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={f.comments || ''}
                        disabled={isReadOnly}
                        onChange={(e) => handleFeedbackChange(f.id, 'comments', e.target.value)}
                        placeholder="Log feedback comments..."
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5. Action Plan Grid */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <span>🛠️</span> Audit Action Plan
            </h2>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addActionPlan}
                className="px-2.5 py-1 text-[10px] font-black bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg flex items-center gap-1 uppercase"
              >
                <Plus className="w-3.5 h-3.5" /> Add Action Row
              </button>
            )}
          </div>

          <div className="overflow-x-auto border dark:border-slate-800 rounded-xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-[10px] font-black text-slate-450 uppercase border-b dark:border-slate-800">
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
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                      />
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <textarea
                        rows={1}
                        value={plan.actionRequired}
                        disabled={isReadOnly}
                        onChange={(e) => handleActionPlanChange(plan.id, 'actionRequired', e.target.value)}
                        placeholder="Action to rectify..."
                        className="w-full p-2 bg-slate-50 dark:bg-slate-955 border dark:border-slate-850 rounded-xl text-xs outline-none focus:bg-white font-semibold"
                      />
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <select
                        value={plan.responsiblePerson}
                        disabled={isReadOnly}
                        onChange={(e) => handleActionPlanChange(plan.id, 'responsiblePerson', e.target.value)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-950 border dark:border-slate-850 rounded-xl text-xs font-bold outline-none focus:bg-white"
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
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {actionPlans.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-slate-400 italic">No non-compliance issues identified. Visual checks & response times meet standards.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 6. Double Signatures */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Assessor E-Sign */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Assessor Verification</h3>
              
              {!assessorSigned ? (
                <div className="space-y-3">
                  <div className="flex gap-2 text-xs">
                    <div className="flex-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Assessor Name</label>
                      <input
                        type="text"
                        value={assessorName}
                        onChange={(e) => setAssessorName(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-lg text-xs"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Role/Title</label>
                      <input
                        type="text"
                        value={assessorRole}
                        onChange={(e) => setAssessorRole(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAssessorSigned(true);
                      setAssessorSignDate(new Date().toLocaleString('en-GB'));
                    }}
                    className="w-full py-1.5 bg-[#7ac143] text-white font-black text-xs rounded-xl"
                  >
                    Confirm Digital Signature
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-250 dark:border-emerald-805 space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400 text-xs font-bold">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Signed: {assessorName} ({assessorRole})</span>
                  </div>
                  <div className="text-[10px] text-emerald-600 font-mono">Timestamp: {assessorSignDate}</div>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => setAssessorSigned(false)}
                      className="text-[10px] font-black text-rose-600 uppercase hover:underline no-print-btn"
                    >
                      Remove signature
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Manager Approval */}
            <div className="p-4 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-xl space-y-3">
              <h3 className="text-xs font-black text-slate-450 uppercase tracking-wider border-b dark:border-slate-800 pb-1.5">Manager Review & Sign-Off</h3>
              
              {!managerSigned ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Manager Review Comments</label>
                    <textarea
                      rows={1}
                      value={managerComments}
                      onChange={(e) => setManagerComments(e.target.value)}
                      placeholder="Enter verification comments..."
                      className="w-full p-2 bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-lg text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type Manager Name"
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
                  <p className="text-xs italic text-slate-600 dark:text-slate-400 font-semibold">"{managerComments || 'No review comments entered.'}"</p>
                  <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400 text-xs font-bold pt-1">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Approved & Locked by: {managerName}</span>
                  </div>
                  <div className="text-[10px] text-emerald-605 font-mono">Timestamp: {managerSignDate}</div>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => setManagerSigned(false)}
                      className="text-[10px] font-black text-rose-600 uppercase hover:underline no-print-btn"
                    >
                      Unlock & Edit comments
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

export default CallBellAudit;
