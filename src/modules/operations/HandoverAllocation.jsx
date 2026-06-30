import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Users, 
  Calendar, 
  Clock, 
  ShieldAlert, 
  CheckCircle, 
  Save, 
  Printer, 
  Plus, 
  Trash2, 
  UserCheck, 
  AlertTriangle,
  ClipboardList,
  Pill,
  Coffee,
  Heart
} from 'lucide-react';
import logoImg from '../../assets/logo.png';

const MOCK_RESIDENTS = [
  { id: 'r1', name: 'Margaret Smith',   room: '101' },
  { id: 'r2', name: 'Arthur Pendelton', room: '104' },
  { id: 'r3', name: 'Mary Green',       room: '105' },
  { id: 'r4', name: 'Eleanor Vance',    room: '106' },
  { id: 'r5', name: 'William Brown',    room: '108' }
];

const HandoverAllocation = () => {
  const { employees, handoverLogs, saveHandoverLog } = useApp();

  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedShift, setSelectedShift] = useState('Day'); // 'Day' | 'Night'
  const [isSaved, setIsSaved] = useState(false);

  // Core Form State
  const [allocation, setAllocation] = useState({
    teamLeadId: '',
    nurseId: '',
    northWingCarers: [],
    southWingCarers: [],
    breakfastSupervisorId: '',
    lunchSupervisorId: '',
    teaSupervisorId: '',
    dinnerSupervisorId: '',
    laundryStaffId: '',
    domesticStaffId: '',
    
    // Safety & Audits check
    controlledDrugsVerified: false,
    prnMedsReviewed: false,
    safetyWalkCompleted: false,
    accidentReviewChecked: false,
    additionalTaskNotes: '',

    // Residents Handover Notes
    residents: MOCK_RESIDENTS.map(r => ({
      residentId: r.id,
      name: r.name,
      room: r.room,
      personalCare: '',
      dietHydration: '',
      clinicalAlerts: '',
      generalNotes: ''
    })),

    // Signatures
    outgoingLeadSignName: '',
    outgoingLeadSigned: false,
    outgoingLeadSignDate: '',
    incomingLeadSignName: '',
    incomingLeadSigned: false,
    incomingLeadSignDate: ''
  });

  // Load saved data when date or shift changes
  const logKey = `${selectedDate}_${selectedShift}`;

  useEffect(() => {
    if (handoverLogs && handoverLogs[logKey]) {
      setAllocation(JSON.parse(JSON.stringify(handoverLogs[logKey])));
    } else {
      // Set empty/default form
      setAllocation({
        teamLeadId: '',
        nurseId: '',
        northWingCarers: [],
        southWingCarers: [],
        breakfastSupervisorId: '',
        lunchSupervisorId: '',
        teaSupervisorId: '',
        dinnerSupervisorId: '',
        laundryStaffId: '',
        domesticStaffId: '',
        controlledDrugsVerified: false,
        prnMedsReviewed: false,
        safetyWalkCompleted: false,
        accidentReviewChecked: false,
        additionalTaskNotes: '',
        residents: MOCK_RESIDENTS.map(r => ({
          residentId: r.id,
          name: r.name,
          room: r.room,
          personalCare: '',
          dietHydration: '',
          clinicalAlerts: '',
          generalNotes: ''
        })),
        outgoingLeadSignName: '',
        outgoingLeadSigned: false,
        outgoingLeadSignDate: '',
        incomingLeadSignName: '',
        incomingLeadSigned: false,
        incomingLeadSignDate: ''
      });
    }
    setIsSaved(false);
  }, [selectedDate, selectedShift, handoverLogs]);

  // Handle single selector changes
  const handleFieldChange = (field, value) => {
    setAllocation(prev => ({
      ...prev,
      [field]: value
    }));
    setIsSaved(false);
  };

  // Carer checkbox array toggling
  const handleCarerToggle = (wing, carerId) => {
    setAllocation(prev => {
      const list = [...prev[wing]];
      const index = list.indexOf(carerId);
      if (index > -1) {
        list.splice(index, 1);
      } else {
        list.push(carerId);
      }
      return {
        ...prev,
        [wing]: list
      };
    });
    setIsSaved(false);
  };

  // Resident notes text input changing
  const handleResidentChange = (resId, key, value) => {
    setAllocation(prev => {
      const updated = prev.residents.map(r => {
        if (r.residentId === resId) {
          return { ...r, [key]: value };
        }
        return r;
      });
      return { ...prev, residents: updated };
    });
    setIsSaved(false);
  };

  // E-Sign outgoing lead
  const signOutgoingLead = () => {
    if (!allocation.outgoingLeadSignName.trim()) return;
    setAllocation(prev => ({
      ...prev,
      outgoingLeadSigned: true,
      outgoingLeadSignDate: new Date().toLocaleString('en-GB')
    }));
    setIsSaved(false);
  };

  // Clear outgoing lead signature
  const clearOutgoingLead = () => {
    setAllocation(prev => ({
      ...prev,
      outgoingLeadSigned: false,
      outgoingLeadSignDate: ''
    }));
    setIsSaved(false);
  };

  // E-Sign incoming lead
  const signIncomingLead = () => {
    if (!allocation.incomingLeadSignName.trim()) return;
    setAllocation(prev => ({
      ...prev,
      incomingLeadSigned: true,
      incomingLeadSignDate: new Date().toLocaleString('en-GB')
    }));
    setIsSaved(false);
  };

  // Clear incoming lead signature
  const clearIncomingLead = () => {
    setAllocation(prev => ({
      ...prev,
      incomingLeadSigned: false,
      incomingLeadSignDate: ''
    }));
    setIsSaved(false);
  };

  // Save changes to context
  const handleSave = () => {
    saveHandoverLog(logKey, allocation);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  // Trigger browser print
  const handlePrint = () => {
    window.print();
  };

  // Safety staffing count checks
  const totalCarers = allocation.northWingCarers.length + allocation.southWingCarers.length;
  const showStaffingWarning = totalCarers < 3;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-fade-in text-slate-800 dark:text-slate-100 font-sans">
      
      {/* Printable CSS Helper Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Control Actions (No-print) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-500" />
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 rounded-xl outline-none"
            />
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border dark:border-slate-850">
            <button
              onClick={() => setSelectedShift('Day')}
              className={`px-3 py-1 text-xs font-black rounded-lg transition-all flex items-center gap-1 ${
                selectedShift === 'Day' 
                  ? 'bg-white text-slate-900 dark:bg-slate-800 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Day Shift (08:00 - 20:00)
            </button>
            <button
              onClick={() => setSelectedShift('Night')}
              className={`px-3 py-1 text-xs font-black rounded-lg transition-all flex items-center gap-1 ${
                selectedShift === 'Night' 
                  ? 'bg-white text-slate-900 dark:bg-slate-800 dark:text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-indigo-400" /> Night Shift (20:00 - 08:00)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-355 rounded-xl font-bold text-xs border dark:border-slate-800 transition-all"
          >
            <Printer className="w-4 h-4" /> Print / PDF
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 bg-[#7ac143] hover:bg-[#68a837] text-white rounded-xl font-black text-xs shadow-sm transition-all"
          >
            <Save className="w-4 h-4" /> Save Handover
          </button>
        </div>
      </div>

      {/* Verification success alert */}
      {isSaved && (
        <div className="p-4 bg-emerald-50 border border-emerald-250 dark:bg-emerald-950/20 dark:border-emerald-800 rounded-2xl flex items-center gap-3 text-emerald-850 dark:text-emerald-400 animate-pulse no-print">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-bold">Shift Handover & Staff Allocation Sheet saved and synchronized to compliance storage!</span>
        </div>
      )}

      {/* Main Print Area Container */}
      <div id="print-area" className="bg-white dark:bg-slate-905 border border-slate-250 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-150 dark:border-slate-800 pb-5 gap-4">
          <div className="space-y-1.5">
            <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-2">
              <span>📋</span> SWAN CARE HOME - SHIFT HANDOVER & STAFF ALLOCATION
            </h1>
            <p className="text-xs font-bold text-slate-505 flex items-center gap-4">
              <span><strong>Date:</strong> {new Date(selectedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <strong>Shift:</strong> {selectedShift === 'Day' ? '☀️ DAY SHIFT (12 hours)' : '🌙 NIGHT SHIFT (12 hours)'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <span className="text-[10px] font-black text-slate-400 block uppercase">Operational Registry</span>
              <span className="text-xs font-bold text-[#7ac143]">CQC Quality Audit</span>
            </div>
            <img src={logoImg} alt="AS Care Home" className="h-10 w-auto filter dark:brightness-125" />
          </div>
        </div>

        {/* Staffing level warning alert */}
        {showStaffingWarning && (
          <div className="p-3.5 bg-amber-50 border-l-4 border-amber-500 dark:bg-amber-950/20 text-amber-900 dark:text-amber-400 rounded-xl flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-xs font-black">Staffing Level Warning Alert</p>
              <p className="text-[11px] font-semibold opacity-90">Only {totalCarers} carers allocated. CQC guidelines recommend at least 3 HCAs for a 12-hour wing rotation.</p>
            </div>
          </div>
        )}

        {/* Section 1: Staff Duty Allocation */}
        <div className="space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b dark:border-slate-850 pb-2">
            <Users className="w-4 h-4 text-brand-500" /> 1. Staff Duty Allocations
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Leadership Dropdowns */}
            <div className="space-y-4 bg-slate-50 dark:bg-slate-905 p-5 rounded-2xl border dark:border-slate-850">
              <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Shift Leaders</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-450 uppercase block mb-1.5">Team Leader / Senior HCA</label>
                  <select
                    value={allocation.teamLeadId}
                    onChange={(e) => handleFieldChange('teamLeadId', e.target.value)}
                    disabled={allocation.outgoingLeadSigned}
                    className="w-full p-2.5 text-xs font-bold bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">-- Unassigned --</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.title})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-455 uppercase block mb-1.5">Registered Nurse on Duty</label>
                  <select
                    value={allocation.nurseId}
                    onChange={(e) => handleFieldChange('nurseId', e.target.value)}
                    disabled={allocation.outgoingLeadSigned}
                    className="w-full p-2.5 text-xs font-bold bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">-- Unassigned --</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.title})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Domestic Allocations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-[10px] font-black text-slate-450 uppercase block mb-1.5">Laundry Assistant</label>
                  <select
                    value={allocation.laundryStaffId}
                    onChange={(e) => handleFieldChange('laundryStaffId', e.target.value)}
                    disabled={allocation.outgoingLeadSigned}
                    className="w-full p-2.5 text-xs font-bold bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">-- Unassigned --</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.title})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-450 uppercase block mb-1.5">Domestic/Housekeeper</label>
                  <select
                    value={allocation.domesticStaffId}
                    onChange={(e) => handleFieldChange('domesticStaffId', e.target.value)}
                    disabled={allocation.outgoingLeadSigned}
                    className="w-full p-2.5 text-xs font-bold bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">-- Unassigned --</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.title})</option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            {/* Wing Care Assistants Allocation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* North Wing Allocation */}
              <div className="bg-slate-50 dark:bg-slate-905 p-4 rounded-2xl border dark:border-slate-850 flex flex-col">
                <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-2 border-b dark:border-slate-800 pb-1.5 flex items-center justify-between">
                  <span>North Wing HCAs</span>
                  <span className="text-[10px] font-black bg-blue-105 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded">
                    {allocation.northWingCarers.length} allocated
                  </span>
                </h3>
                <div className="overflow-y-auto max-h-40 space-y-2 custom-scrollbar">
                  {employees.filter(e => e.title !== 'Housekeeping' && e.title !== 'Domestic').map(carer => {
                    const isChecked = allocation.northWingCarers.includes(carer.id);
                    const disabled = allocation.southWingCarers.includes(carer.id) || allocation.outgoingLeadSigned;
                    return (
                      <label 
                        key={carer.id} 
                        className={`flex items-center gap-2 text-xs font-semibold p-1.5 rounded-lg border transition-all ${
                          isChecked 
                            ? 'bg-blue-50/50 dark:bg-blue-950/15 border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-300' 
                            : disabled 
                              ? 'opacity-40 cursor-not-allowed border-transparent' 
                              : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={disabled}
                          onChange={() => handleCarerToggle('northWingCarers', carer.id)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>{carer.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* South Wing Allocation */}
              <div className="bg-slate-50 dark:bg-slate-905 p-4 rounded-2xl border dark:border-slate-850 flex flex-col">
                <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-2 border-b dark:border-slate-800 pb-1.5 flex items-center justify-between">
                  <span>South Wing HCAs</span>
                  <span className="text-[10px] font-black bg-purple-105 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded">
                    {allocation.southWingCarers.length} allocated
                  </span>
                </h3>
                <div className="overflow-y-auto max-h-40 space-y-2 custom-scrollbar">
                  {employees.filter(e => e.title !== 'Housekeeping' && e.title !== 'Domestic').map(carer => {
                    const isChecked = allocation.southWingCarers.includes(carer.id);
                    const disabled = allocation.northWingCarers.includes(carer.id) || allocation.outgoingLeadSigned;
                    return (
                      <label 
                        key={carer.id} 
                        className={`flex items-center gap-2 text-xs font-semibold p-1.5 rounded-lg border transition-all ${
                          isChecked 
                            ? 'bg-purple-50/50 dark:bg-purple-950/15 border-purple-200 dark:border-purple-900/50 text-purple-900 dark:text-purple-300' 
                            : disabled 
                              ? 'opacity-40 cursor-not-allowed border-transparent' 
                              : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={disabled}
                          onChange={() => handleCarerToggle('southWingCarers', carer.id)}
                          className="rounded border-slate-305 text-purple-600 focus:ring-purple-500"
                        />
                        <span>{carer.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Section 2: Task Coverage & Mealtime Supervisor */}
        <div className="space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b dark:border-slate-855 pb-2">
            <Coffee className="w-4 h-4 text-brand-500" /> 2. Mealtime & Special Task Allocations
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] font-black text-slate-450 uppercase block mb-1.5">Breakfast Supervisor</label>
              <select
                value={allocation.breakfastSupervisorId}
                onChange={(e) => handleFieldChange('breakfastSupervisorId', e.target.value)}
                disabled={allocation.outgoingLeadSigned}
                className="w-full p-2.5 text-xs font-bold bg-slate-50 dark:bg-slate-905 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Unassigned --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-450 uppercase block mb-1.5">Lunch Supervisor</label>
              <select
                value={allocation.lunchSupervisorId}
                onChange={(e) => handleFieldChange('lunchSupervisorId', e.target.value)}
                disabled={allocation.outgoingLeadSigned}
                className="w-full p-2.5 text-xs font-bold bg-slate-50 dark:bg-slate-905 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Unassigned --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-455 uppercase block mb-1.5">Tea/Dinner Supervisor</label>
              <select
                value={allocation.teaSupervisorId}
                onChange={(e) => handleFieldChange('teaSupervisorId', e.target.value)}
                disabled={allocation.outgoingLeadSigned}
                className="w-full p-2.5 text-xs font-bold bg-slate-50 dark:bg-slate-905 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Unassigned --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-450 uppercase block mb-1.5">Late Supper Supervisor</label>
              <select
                value={allocation.dinnerSupervisorId}
                onChange={(e) => handleFieldChange('dinnerSupervisorId', e.target.value)}
                disabled={allocation.outgoingLeadSigned}
                className="w-full p-2.5 text-xs font-bold bg-slate-50 dark:bg-slate-905 border dark:border-slate-850 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Unassigned --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Safety Audit Checks */}
        <div className="space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b dark:border-slate-850 pb-2">
            <Pill className="w-4 h-4 text-brand-505" /> 3. Controlled Drugs & Safety Walk Audits
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-905 rounded-xl border dark:border-slate-850 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allocation.controlledDrugsVerified}
                disabled={allocation.outgoingLeadSigned}
                onChange={(e) => handleFieldChange('controlledDrugsVerified', e.target.checked)}
                className="rounded border-slate-350 text-[#7ac143] focus:ring-[#7ac143] w-4.5 h-4.5"
              />
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Controlled Drugs Verified</span>
                <span className="text-[9px] text-slate-400 uppercase font-black">Stock Matches Register</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-905 rounded-xl border dark:border-slate-850 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allocation.prnMedsReviewed}
                disabled={allocation.outgoingLeadSigned}
                onChange={(e) => handleFieldChange('prnMedsReviewed', e.target.checked)}
                className="rounded border-slate-350 text-[#7ac143] focus:ring-[#7ac143] w-4.5 h-4.5"
              />
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">PRN Decisions Signed Off</span>
                <span className="text-[9px] text-slate-400 uppercase font-black">All PRN logs verified</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-905 rounded-xl border dark:border-slate-850 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allocation.safetyWalkCompleted}
                disabled={allocation.outgoingLeadSigned}
                onChange={(e) => handleFieldChange('safetyWalkCompleted', e.target.checked)}
                className="rounded border-slate-355 text-[#7ac143] focus:ring-[#7ac143] w-4.5 h-4.5"
              />
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Safety & Fire Walks Complete</span>
                <span className="text-[9px] text-slate-400 uppercase font-black">Checked exits and alarms</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-905 rounded-xl border dark:border-slate-850 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allocation.accidentReviewChecked}
                disabled={allocation.outgoingLeadSigned}
                onChange={(e) => handleFieldChange('accidentReviewChecked', e.target.checked)}
                className="rounded border-slate-350 text-[#7ac143] focus:ring-[#7ac143] w-4.5 h-4.5"
              />
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Accidents & Falls Logged</span>
                <span className="text-[9px] text-slate-400 uppercase font-black">All incident files completed</span>
              </div>
            </label>

          </div>
        </div>

        {/* Section 4: Resident Care Handover Notes */}
        <div className="space-y-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b dark:border-slate-850 pb-2">
            <Heart className="w-4 h-4 text-brand-500" /> 4. Resident Status Handover Notes
          </h2>

          <div className="overflow-x-auto border dark:border-slate-800 rounded-2xl">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50 dark:bg-slate-905 text-slate-450 uppercase text-[10px] font-black border-b dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 w-1/5">Resident / Room</th>
                  <th className="px-4 py-3 w-1/4">Personal Care & Mobility</th>
                  <th className="px-4 py-3 w-1/4">Nutrition & Hydration</th>
                  <th className="px-4 py-3 w-1/4">Clinical Alerts & Handover notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {allocation.residents.map(res => (
                  <tr key={res.residentId} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/10">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white border-r dark:border-slate-800">
                      <div>{res.name}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider mt-0.5">Room {res.room}</div>
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <textarea
                        rows={2}
                        value={res.personalCare}
                        disabled={allocation.outgoingLeadSigned}
                        onChange={(e) => handleResidentChange(res.residentId, 'personalCare', e.target.value)}
                        placeholder="e.g. Assisted by 2 HCAs. Clean skin, repositioned every 4 hours..."
                        className="w-full p-2 text-xs border dark:border-slate-850 bg-slate-50/50 dark:bg-slate-905 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-brand-500 font-semibold"
                      />
                    </td>
                    <td className="px-3 py-2 border-r dark:border-slate-800">
                      <textarea
                        rows={2}
                        value={res.dietHydration}
                        disabled={allocation.outgoingLeadSigned}
                        onChange={(e) => handleResidentChange(res.residentId, 'dietHydration', e.target.value)}
                        placeholder="e.g. Total fluid: 1450ml. Had soft diet. Offered snacks at 15:00..."
                        className="w-full p-2 text-xs border dark:border-slate-855 bg-slate-50/50 dark:bg-slate-905 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-brand-500 font-semibold"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <textarea
                        rows={2}
                        value={res.clinicalAlerts}
                        disabled={allocation.outgoingLeadSigned}
                        onChange={(e) => handleResidentChange(res.residentId, 'clinicalAlerts', e.target.value)}
                        placeholder="e.g. Complained of back pain. Gave PRN Paracetamol at 14:30. Settled..."
                        className="w-full p-2 text-xs border dark:border-slate-850 bg-slate-50/50 dark:bg-slate-905 rounded-xl outline-none focus:bg-white focus:ring-1 focus:ring-brand-500 font-semibold"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 5: Additional handover tasks / instructions */}
        <div className="space-y-3">
          <label className="text-xs font-black text-slate-450 uppercase tracking-widest block">5. Special Task Notes & General Handover Instructions</label>
          <textarea
            rows={3}
            value={allocation.additionalTaskNotes}
            disabled={allocation.outgoingLeadSigned}
            onChange={(e) => handleFieldChange('additionalTaskNotes', e.target.value)}
            placeholder="Log general handover updates for the incoming team, maintenance notes, pharmacy orders due on night shift, GP contact alerts, etc..."
            className="w-full p-3.5 text-xs font-semibold border dark:border-slate-800 bg-slate-50 dark:bg-slate-905 rounded-2xl outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Section 6: Double Sign-off Signatures */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Outgoing Shift Leader E-Sign */}
            <div className="p-5 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-2xl space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider border-b dark:border-slate-800 pb-2">
                Outgoing Shift Leader Sign-Off
              </h3>

              {!allocation.outgoingLeadSigned ? (
                <div className="space-y-3">
                  <div className="text-xs text-slate-500">I declare that all staff duty allocations and resident status updates for this shift are accurately logged:</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type Full Name to sign off"
                      value={allocation.outgoingLeadSignName}
                      onChange={(e) => handleFieldChange('outgoingLeadSignName', e.target.value)}
                      className="flex-1 p-2.5 text-xs bg-white dark:bg-slate-900 border dark:border-slate-850 rounded-xl outline-none"
                    />
                    <button
                      onClick={signOutgoingLead}
                      disabled={!allocation.outgoingLeadSignName.trim()}
                      className="px-4 py-2 text-xs font-black bg-[#7ac143] hover:bg-[#68a837] text-white rounded-xl transition-all disabled:opacity-50"
                    >
                      Sign Off
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400 text-xs font-bold">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Signed and Sealed by: {allocation.outgoingLeadSignName}</span>
                  </div>
                  <div className="text-[10px] text-emerald-605 font-mono">Date signed: {allocation.outgoingLeadSignDate}</div>
                  <button
                    onClick={clearOutgoingLead}
                    className="text-[10px] font-black text-rose-600 dark:text-rose-450 hover:underline uppercase block no-print"
                  >
                    Clear signature &amp; unlock
                  </button>
                </div>
              )}
            </div>

            {/* Incoming Shift Leader E-Sign */}
            <div className="p-5 border dark:border-slate-800 bg-slate-50/50 dark:bg-slate-905 rounded-2xl space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider border-b dark:border-slate-800 pb-2">
                Incoming Shift Leader Acceptance
              </h3>

              {!allocation.incomingLeadSigned ? (
                <div className="space-y-3">
                  <div className="text-xs text-slate-500">I confirm that I have verified the handover, checked the controlled drugs stock, and accepted the allocations:</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type Full Name to accept"
                      value={allocation.incomingLeadSignName}
                      onChange={(e) => handleFieldChange('incomingLeadSignName', e.target.value)}
                      className="flex-1 p-2.5 text-xs bg-white dark:bg-slate-900 border dark:border-slate-855 rounded-xl outline-none"
                    />
                    <button
                      onClick={signIncomingLead}
                      disabled={!allocation.incomingLeadSignName.trim()}
                      className="px-4 py-2 text-xs font-black bg-[#7ac143] hover:bg-[#68a837] text-white rounded-xl transition-all disabled:opacity-50"
                    >
                      Accept Handover
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-850 dark:text-emerald-400 text-xs font-bold">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>Signed and Sealed by: {allocation.incomingLeadSignName}</span>
                  </div>
                  <div className="text-[10px] text-emerald-600 font-mono">Date accepted: {allocation.incomingLeadSignDate}</div>
                  <button
                    onClick={clearIncomingLead}
                    className="text-[10px] font-black text-rose-600 dark:text-rose-455 hover:underline uppercase block no-print"
                  >
                    Clear signature &amp; unlock
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default HandoverAllocation;
