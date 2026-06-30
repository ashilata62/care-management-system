import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  ClipboardCheck, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  AlertTriangle, 
  Clock, 
  Calendar, 
  User, 
  UserCheck, 
  MessageSquare, 
  AlertOctagon, 
  Heart,
  TrendingUp,
  Award
} from 'lucide-react';

const CarerTaskScheduler = () => {
  const { 
    currentRole, 
    employees, 
    taskPatterns, 
    taskExecutionLogs, 
    addTaskPattern, 
    deleteTaskPattern, 
    toggleTaskPatternActive, 
    logTaskExecution 
  } = useApp();

  const isManagement = ['Admin', 'Manager', 'Compliance Officer', 'HR'].includes(currentRole);
  const [activeTab, setActiveTab] = useState(isManagement ? 'allocator' : 'checklist'); // 'checklist' | 'allocator' | 'history'

  // Form states for scheduler
  const [formResident, setFormResident] = useState('Arthur Pendelton');
  const [formTaskType, setFormTaskType] = useState('Pad Check');
  const [formCustomTitle, setFormCustomTitle] = useState('');
  const [formFrequency, setFormFrequency] = useState('Every 2 Hours');
  const [formCarer, setFormCarer] = useState('All');
  const [formStartTime, setFormStartTime] = useState('08:00');
  const [formEndTime, setFormEndTime] = useState('22:00');

  // Check-off modal states
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCheckoffOpen, setIsCheckoffOpen] = useState(false);
  const [checkoffStatus, setCheckoffStatus] = useState('Completed'); // 'Completed' | 'Refused'
  const [checkoffNotes, setCheckoffNotes] = useState('');
  const [checkoffCarer, setCheckoffCarer] = useState('John (Senior Carer)');

  // Preset residents
  const residentsList = [
    'Arthur Pendelton',
    'Eleanor Vance',
    'Margaret Smith',
    'John Miller',
    'Margaret Atwood'
  ];

  // Preset task types
  const taskTypes = [
    { type: 'Pad Check', label: 'Pad Check' },
    { type: 'Turn Check', label: 'Reposition Turn Check' },
    { type: 'Hydration', label: 'Hydration / Fluid Intake Offer' },
    { type: 'Medication', label: 'Medication Checklist' },
    { type: 'General Check', label: 'General Welfare Check' }
  ];

  // Helper: check if a task instance was logged today for a specific due time
  const isInstanceLogged = (patternId, dueTime) => {
    return taskExecutionLogs.some(
      log => log.patternId === patternId && log.timeDue === dueTime
    );
  };

  // Generate today's schedule slots based on active patterns
  const generateTodaySlots = () => {
    const slots = [];
    taskPatterns.filter(p => p.active).forEach(p => {
      const startHour = parseInt(p.startTime.split(':')[0]);
      const endHour = parseInt(p.endTime.split(':')[0]);
      let interval = 2; // Default for Every 2 Hours

      if (p.frequency === 'Every Hour') interval = 1;
      if (p.frequency === 'Every 4 Hours') interval = 4;
      if (p.frequency === 'Daily') {
        const timeStr = formatHourString(startHour);
        const logged = isInstanceLogged(p.id, timeStr);
        const logDetail = taskExecutionLogs.find(l => l.patternId === p.id && l.timeDue === timeStr);
        slots.push({
          ...p,
          timeDue: timeStr,
          rawHour: startHour,
          status: logged ? logDetail.status : 'Pending',
          logDetail: logDetail || null
        });
        return;
      }

      for (let h = startHour; h <= endHour; h += interval) {
        const timeStr = formatHourString(h);
        const logged = isInstanceLogged(p.id, timeStr);
        const logDetail = taskExecutionLogs.find(l => l.patternId === p.id && l.timeDue === timeStr);
        
        slots.push({
          ...p,
          timeDue: timeStr,
          rawHour: h,
          status: logged ? logDetail.status : 'Pending',
          logDetail: logDetail || null
        });
      }
    });

    // Sort slots by time due
    return slots.sort((a, b) => a.rawHour - b.rawHour);
  };

  const formatHourString = (h) => {
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    return `${displayHour.toString().padStart(2, '0')}:00 ${ampm}`;
  };

  const handleAddPattern = (e) => {
    e.preventDefault();
    const taskTitle = formTaskType === 'Custom' 
      ? formCustomTitle || 'Special Care Check' 
      : taskTypes.find(t => t.type === formTaskType)?.label || formTaskType;

    const carerName = formCarer === 'All' 
      ? 'All Carers' 
      : employees.find(emp => emp.id === formCarer)?.name || 'Care Support';

    addTaskPattern({
      residentName: formResident,
      title: taskTitle,
      frequency: formFrequency,
      carerId: formCarer,
      carerName: carerName,
      startTime: formStartTime,
      endTime: formEndTime,
      type: formTaskType
    });

    // Reset inputs
    setFormCustomTitle('');
    alert('Task schedule successfully created and dispatched!');
  };

  const handleCheckoffClick = (slot) => {
    setSelectedTask(slot);
    setCheckoffStatus('Completed');
    setCheckoffNotes('');
    setCheckoffCarer(employees.filter(emp => emp.role === 'Employee')[0]?.name || 'John (Senior Carer)');
    setIsCheckoffOpen(true);
  };

  const handleCheckoffSubmit = (e) => {
    e.preventDefault();
    logTaskExecution({
      patternId: selectedTask.id,
      residentName: selectedTask.residentName,
      title: selectedTask.title,
      timeDue: selectedTask.timeDue,
      carer: checkoffCarer,
      status: checkoffStatus,
      notes: checkoffNotes || 'Checked. Routine compliance achieved.'
    });

    setIsCheckoffOpen(false);
    setSelectedTask(null);
  };

  // Determine current status class
  const getStatusBadge = (slot) => {
    if (slot.status === 'Completed') {
      return (
        <span className="px-2 py-0.5 rounded-full border border-emerald-250 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 text-[10px] font-bold flex items-center gap-1">
          <Check className="w-3 h-3" /> Completed
        </span>
      );
    }
    if (slot.status === 'Refused') {
      return (
        <span className="px-2 py-0.5 rounded-full border border-rose-250 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 text-[10px] font-bold flex items-center gap-1 animate-pulse">
          <X className="w-3 h-3" /> Refused Care
        </span>
      );
    }

    // Check if task is overdue (current hour > rawHour)
    const currentHour = new Date().getHours();
    const timeDueHour = slot.rawHour;
    if (currentHour > timeDueHour) {
      return (
        <span className="px-2 py-0.5 rounded-full border border-red-300 bg-red-100/60 dark:bg-red-950/40 text-red-750 dark:text-red-400 text-[10px] font-black flex items-center gap-1 animate-pulse tracking-wide">
          <AlertOctagon className="w-3 h-3 text-red-650" /> OVERDUE
        </span>
      );
    }

    return (
      <span className="px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 dark:bg-slate-900 text-slate-500 text-[10px] font-bold flex items-center gap-1">
        <Clock className="w-3 h-3" /> Pending
      </span>
    );
  };

  const todaySlots = generateTodaySlots();

  return (
    <div className="space-y-6 animate-fade-in p-2 text-slate-800 dark:text-slate-100">
      
      {/* Visual Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-3xl bg-gradient-to-r from-brand-800 to-indigo-700 p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-[0.12]">
          <ClipboardCheck className="h-32 w-32" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans flex items-center gap-3">
            <ClipboardCheck className="w-8 h-8" />
            Resident Carer Duty Task Scheduler
          </h1>
          <p className="mt-1 text-sm md:text-base text-brand-100 font-semibold">
            Track and sign off hourly or 2-hourly pad checks, turning logs, and routine care checklists.
          </p>
        </div>
      </div>

      {/* Tabs list */}
      <div className="bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border dark:border-slate-800 flex overflow-x-auto gap-1">
        {isManagement && (
          <button
            onClick={() => setActiveTab('allocator')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'allocator' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-850 dark:text-white' : 'text-slate-555 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Manager Task Allocator
          </button>
        )}
        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'checklist' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-850 dark:text-white' : 'text-slate-555 hover:text-slate-905 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          Carer Shift Duties Checklist
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'history' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-850 dark:text-white' : 'text-slate-555 hover:text-slate-905 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          Duty Execution Audit Logs
        </button>
      </div>

      {/* TAB CONTENT: ALLOCATOR */}
      {activeTab === 'allocator' && isManagement && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Scheduling Form */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-950 p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-905 dark:text-white border-b pb-2 flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand-650" /> Schedule Care Routine Duty
            </h3>
            
            <form onSubmit={handleAddPattern} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Select Resident</label>
                <select 
                  value={formResident} 
                  onChange={(e) => setFormResident(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                >
                  {residentsList.map(res => (
                    <option key={res} value={res}>{res}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Duty Type</label>
                <select 
                  value={formTaskType} 
                  onChange={(e) => setFormTaskType(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                >
                  {taskTypes.map(t => (
                    <option key={t.type} value={t.type}>{t.label}</option>
                  ))}
                  <option value="Custom">Custom Care Request...</option>
                </select>
              </div>

              {formTaskType === 'Custom' && (
                <div className="space-y-1 animate-fade-in">
                  <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Custom Task Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 3-Hourly Egress Assistance"
                    value={formCustomTitle}
                    onChange={(e) => setFormCustomTitle(e.target.value)}
                    required
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Frequency</label>
                  <select 
                    value={formFrequency} 
                    onChange={(e) => setFormFrequency(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                  >
                    <option value="Every Hour">Every Hour</option>
                    <option value="Every 2 Hours">Every 2 Hours</option>
                    <option value="Every 4 Hours">Every 4 Hours</option>
                    <option value="Daily">Daily Once</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Assigned Carer</label>
                  <select 
                    value={formCarer} 
                    onChange={(e) => setFormCarer(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                  >
                    <option value="All">All Carers</option>
                    {employees.filter(emp => emp.role === 'Employee').map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Active Start Time</label>
                  <input 
                    type="time" 
                    value={formStartTime}
                    onChange={(e) => setFormStartTime(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Active End Time</label>
                  <input 
                    type="time" 
                    value={formEndTime}
                    onChange={(e) => setFormEndTime(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-extrabold text-xs transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
              >
                <span>Schedule Care Routine</span>
              </button>
            </form>
          </div>

          {/* Active Patterns List */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-950 p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white border-b pb-2 flex justify-between items-center">
              <span>Active Scheduled Check Routines ({taskPatterns.length})</span>
            </h3>

            <div className="overflow-x-auto border dark:border-slate-850 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase">
                    <th className="p-3 pl-4">Resident</th>
                    <th className="p-3">Task Routine</th>
                    <th className="p-3">Frequency</th>
                    <th className="p-3">Active Hours</th>
                    <th className="p-3">Assigned Carer</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-right pr-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {taskPatterns.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 italic">No scheduled care routines configured.</td>
                    </tr>
                  ) : (
                    taskPatterns.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors font-medium">
                        <td className="p-3 pl-4 font-bold text-slate-900 dark:text-white">{p.residentName}</td>
                        <td className="p-3 text-slate-700 dark:text-slate-300 font-semibold">{p.title}</td>
                        <td className="p-3 font-semibold text-brand-605 dark:text-brand-400">{p.frequency}</td>
                        <td className="p-3 text-slate-500 font-mono text-[10px]">{p.startTime} - {p.endTime}</td>
                        <td className="p-3 text-slate-500 font-semibold">{p.carerName}</td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => toggleTaskPatternActive(p.id)}
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border transition-all ${
                              p.active 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-555 border-slate-200 hover:bg-slate-205 dark:bg-slate-800'
                            }`}
                          >
                            {p.active ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="p-3 text-right pr-4">
                          <button
                            onClick={() => deleteTaskPattern(p.id)}
                            className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all dark:bg-rose-950/20"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CARER CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="bg-white dark:bg-slate-950 p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Carer Duty Checklist (Today's Operations)</h3>
              <p className="text-xs text-slate-400 mt-0.5">Please check off resident duties at their corresponding scheduled hours.</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-400">Evaluation Window:</span>
              <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 font-extrabold font-mono text-brand-650">Today</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {todaySlots.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3 text-center py-10 text-slate-400 italic font-semibold">
                No active care tasks are scheduled for today. Allocate tasks in the manager tab.
              </div>
            ) : (
              todaySlots.map((slot, idx) => {
                const isLogged = slot.status === 'Completed' || slot.status === 'Refused';
                return (
                  <div 
                    key={`${slot.id}-${slot.timeDue}-${idx}`}
                    className={`rounded-2xl border p-4.5 flex flex-col justify-between space-y-4 transition-all relative overflow-hidden bg-slate-50/50 dark:bg-slate-900/30 hover:scale-[1.01]
                      ${slot.status === 'Completed' ? 'border-emerald-300 bg-emerald-50/10 dark:border-emerald-800/40' : ''}
                      ${slot.status === 'Refused' ? 'border-rose-300 bg-rose-50/10 dark:border-rose-800/40' : ''}
                    `}
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] font-black uppercase text-indigo-650 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-150">
                          {slot.timeDue}
                        </span>
                        {getStatusBadge(slot)}
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-sm font-black text-slate-850 dark:text-white flex items-center gap-1.5">
                          <User className="w-4 h-4 text-slate-400" /> {slot.residentName}
                        </h4>
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-350">{slot.title}</p>
                      </div>

                      <div className="text-[10px] text-slate-400 font-semibold space-y-0.5">
                        <p>Frequency: <span className="text-slate-655 dark:text-slate-205">{slot.frequency}</span></p>
                        <p>Scope: <span className="text-slate-655 dark:text-slate-205">{slot.carerName}</span></p>
                      </div>
                    </div>

                    {!isLogged ? (
                      <button
                        onClick={() => handleCheckoffClick(slot)}
                        className="w-full h-8.5 rounded-xl bg-brand-600 hover:bg-brand-550 text-white font-extrabold text-xs transition-all shadow-sm flex items-center justify-center gap-1"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" /> Sign-off Check
                      </button>
                    ) : (
                      <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/50 text-[10px] space-y-1">
                        <p className="font-semibold text-slate-500">
                          Logged by: <span className="font-bold text-slate-700 dark:text-slate-200">{slot.logDetail?.carer}</span>
                        </p>
                        <p className="text-slate-400 italic leading-snug">
                          Notes: "{slot.logDetail?.notes}"
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-950 p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white border-b pb-2">Duty Execution Audit Trails</h3>

          <div className="overflow-x-auto border dark:border-slate-850 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase">
                  <th className="p-3 pl-4">Resident</th>
                  <th className="p-3">Care Duty</th>
                  <th className="p-3">Schedule Slot</th>
                  <th className="p-3">Logged Time</th>
                  <th className="p-3">Signer Carer</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 pr-4">Clinical Notes/Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                {taskExecutionLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">No execution logs registered.</td>
                  </tr>
                ) : (
                  taskExecutionLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="p-3 pl-4 font-bold text-slate-900 dark:text-white">{log.residentName}</td>
                      <td className="p-3 text-slate-700 dark:text-slate-350 font-semibold">{log.title}</td>
                      <td className="p-3 text-slate-400 font-semibold">{log.timeDue}</td>
                      <td className="p-3 text-slate-500 font-semibold">{log.timeLogged}</td>
                      <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">{log.carer}</td>
                      <td className="p-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${
                          log.status === 'Completed' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20' 
                            : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="p-3 pr-4 text-slate-400 italic text-[11px] leading-relaxed">"{log.notes}"</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CHECK-OFF MODAL DRAWOR */}
      {isCheckoffOpen && selectedTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-start overflow-y-auto p-4 sm:items-center animate-fade-in">
          <div className="bg-white dark:bg-slate-950 max-w-md w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative my-auto animate-scale-up">
            <button 
              onClick={() => { setIsCheckoffOpen(false); setSelectedTask(null); }}
              className="absolute right-4 top-4 h-7 w-7 text-slate-400 hover:text-slate-650 flex items-center justify-center rounded-full hover:bg-slate-105 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm border-b pb-3 mb-4 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-brand-650" />
              <span>Duty Audit Verification Sign-off</span>
            </h3>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border dark:border-slate-800 mb-4 text-xs font-semibold text-slate-600 dark:text-slate-300 space-y-1">
              <p>Resident: <span className="font-bold text-slate-905 dark:text-white">{selectedTask.residentName}</span></p>
              <p>Task: <span className="font-bold text-slate-905 dark:text-white">{selectedTask.title}</span></p>
              <p>Schedule Slot: <span className="font-bold text-brand-650 dark:text-brand-400">{selectedTask.timeDue}</span></p>
            </div>

            <form onSubmit={handleCheckoffSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">Operational Status</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCheckoffStatus('Completed')}
                    className={`h-10 rounded-xl font-extrabold text-xs border flex items-center justify-center gap-1.5 transition-all ${
                      checkoffStatus === 'Completed'
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm shadow-emerald-500/10'
                        : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-305'
                    }`}
                  >
                    <Check className="w-4 h-4" /> Completed
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoffStatus('Refused')}
                    className={`h-10 rounded-xl font-extrabold text-xs border flex items-center justify-center gap-1.5 transition-all ${
                      checkoffStatus === 'Refused'
                        ? 'bg-rose-600 border-rose-500 text-white shadow-sm shadow-rose-500/10'
                        : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-305'
                    }`}
                  >
                    <X className="w-4 h-4" /> Refused Care
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">Carer E-Signature</label>
                <select 
                  value={checkoffCarer} 
                  onChange={(e) => setCheckoffCarer(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-8 font-semibold outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500"
                >
                  {employees.filter(emp => emp.role === 'Employee').map(emp => (
                    <option key={emp.id} value={emp.name}>{emp.name}</option>
                  ))}
                  <option value="John (Senior Carer)">John (Senior Carer)</option>
                  <option value="James Carter (Registered Nurse)">James Carter (Registered Nurse)</option>
                  <option value="Amira Patel (Care Support)">Amira Patel (Care Support)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">Clinical Notes & Comments</label>
                <textarea 
                  required={checkoffStatus === 'Refused'}
                  placeholder={checkoffStatus === 'Refused' ? 'Mandatory: Reason why resident refused care (e.g. agitated, sleeping)...' : 'e.g. Pad dry. Skin checked and healthy. Repositioned as requested.'}
                  rows={3}
                  value={checkoffNotes}
                  onChange={(e) => setCheckoffNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white focus:border-brand-500 font-semibold"
                />
              </div>

              <div className="flex gap-3 justify-end border-t border-slate-105 dark:border-slate-800 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => { setIsCheckoffOpen(false); setSelectedTask(null); }}
                  className="h-9 px-4 rounded-xl border font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-extrabold transition-all shadow-md"
                >
                  Confirm Sign-off
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CarerTaskScheduler;
