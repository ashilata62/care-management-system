/*
// ORIGINAL CODE COMMENTED OUT AS PER INSTRUCTION
import React, { useState } from 'react';
import { GraduationCap, Search, Filter, Download, Plus, ChevronRight, MoreHorizontal, X, FileUp } from 'lucide-react';

const TrainingMatrix = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ "employee": "", "course": "", "completionDate": "", "expiryDate": "", "certificate": "", status: 'Active' });

  const kpis = [
  {
    "label": "Total Compliance",
    "val": "88%",
    "color": "from-emerald-500 to-teal-600"
  },
  {
    "label": "Expired Courses",
    "val": "24",
    "color": "from-rose-500 to-red-600"
  },
  {
    "label": "Booked Training",
    "val": "45",
    "color": "from-blue-500 to-indigo-600"
  }
];
  const schema = [
  {
    "id": "employee",
    "label": "Employee",
    "type": "select",
    "options": [
      "Sarah Jenkins",
      "David Chen",
      "Emma Wilson"
    ]
  },
  {
    "id": "course",
    "label": "Course Name",
    "type": "select",
    "options": [
      "Fire Safety",
      "First Aid",
      "Manual Handling",
      "Safeguarding"
    ]
  },
  {
    "id": "completionDate",
    "label": "Completion Date",
    "type": "date"
  },
  {
    "id": "expiryDate",
    "label": "Expiry Date",
    "type": "date"
  },
  {
    "id": "certificate",
    "label": "Upload Certificate",
    "type": "file"
  }
];
  const columns = schema.slice(0, 4).map(f => f.label);
  const dataKeys = schema.slice(0, 4).map(f => f.id);
  const [tableData, setTableData] = useState([
  {
    "id": "1",
    "employee": "Sarah Jenkins",
    "course": "Fire Safety",
    "completionDate": "2025-05-10",
    "expiryDate": "2026-05-10",
    "status": "Expiring"
  },
  {
    "id": "2",
    "employee": "David Chen",
    "course": "Manual Handling",
    "completionDate": "2024-01-15",
    "expiryDate": "2025-01-15",
    "status": "Expired"
  },
  {
    "id": "3",
    "employee": "Emma Wilson",
    "course": "First Aid",
    "completionDate": "2026-02-20",
    "expiryDate": "2027-02-20",
    "status": "Valid"
  }
]);

  const handleAddRecord = () => {
    const newRecord = {
      id: Date.now().toString(),
      ...formData
    };
    setTableData([newRecord, ...tableData]);
    setIsModalOpen(false);
    setFormData({ "employee": "", "course": "", "completionDate": "", "expiryDate": "", "certificate": "", status: 'Active' });
  };

  const filteredData = tableData.filter(row => 
    String(row[dataKeys[0]] || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
    String(row[dataKeys[1]] || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in p-2">
      ...
    </div>
  );
};
export default TrainingMatrix;
*/

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  GraduationCap, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  ChevronRight, 
  X, 
  Grid, 
  List, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  HelpCircle,
  Calendar,
  User,
  BookOpen
} from 'lucide-react';

const TrainingMatrix = () => {
  const { 
    trainingMatrix = {}, 
    updateTrainingDate, 
    TRAINING_COURSES = [], 
    employees = [] 
  } = useApp();

  const [activeTab, setActiveTab] = useState('matrix'); // 'matrix' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Cell clicking and editing modal state
  const [editingCell, setEditingCell] = useState(null); // { employeeId, employeeName, courseId, courseName, currentDate }
  const [inputDate, setInputDate] = useState('');

  // 1-Year Expiry calculation helper
  const getStatusForCell = (dateStr) => {
    if (!dateStr) {
      return { 
        label: 'Pending', 
        bg: 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700', 
        dot: 'bg-slate-350' 
      };
    }
    const refDate = new Date('2026-06-15'); // Reference current system date
    const compDate = new Date(dateStr);
    const expiryDate = new Date(compDate);
    expiryDate.setFullYear(compDate.getFullYear() + 1);
    
    const diffTime = expiryDate - refDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) {
      return { 
        label: 'Expired', 
        bg: 'bg-rose-50 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/30 text-rose-700 dark:text-rose-400', 
        dot: 'bg-rose-500' 
      };
    } else if (diffDays <= 30) {
      return { 
        label: 'Expiring', 
        bg: 'bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/30 text-amber-700 dark:text-amber-400', 
        dot: 'bg-amber-500' 
      };
    } else {
      return { 
        label: 'Completed', 
        bg: 'bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400', 
        dot: 'bg-emerald-500' 
      };
    }
  };

  // Build dynamic dynamic list for standard view & search filters
  const dynamicList = [];
  Object.entries(trainingMatrix || {}).forEach(([empId, courses]) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    Object.entries(courses || {}).forEach(([courseId, dateVal]) => {
      const course = TRAINING_COURSES.find(c => c.id === courseId);
      const courseName = course ? course.name : courseId;
      
      const statusObj = getStatusForCell(dateVal);
      
      // Calculate expiry date if date exists
      let expiryStr = 'N/A';
      if (dateVal) {
        const compDate = new Date(dateVal);
        const expiryDate = new Date(compDate);
        expiryDate.setFullYear(compDate.getFullYear() + 1);
        expiryStr = expiryDate.toISOString().split('T')[0];
      }

      dynamicList.push({
        id: `${empId}-${courseId}`,
        employeeId: empId,
        employee: emp.name,
        title: emp.title,
        courseId,
        course: courseName,
        completionDate: dateVal || 'Pending Completion',
        expiryDate: expiryStr,
        status: statusObj.label,
        statusObj
      });
    });
  });

  // Calculate dynamic KPIs
  let totalCompleted = 0;
  let totalExpired = 0;
  let totalExpiring = 0;
  let totalPending = 0;
  const totalRequired = employees.length * TRAINING_COURSES.length;

  employees.forEach(emp => {
    TRAINING_COURSES.forEach(course => {
      const dateVal = trainingMatrix[emp.id]?.[course.id];
      const cellStatus = getStatusForCell(dateVal);
      if (cellStatus.label === 'Completed') totalCompleted++;
      else if (cellStatus.label === 'Expired') totalExpired++;
      else if (cellStatus.label === 'Expiring') totalExpiring++;
      else totalPending++;
    });
  });

  const complianceRate = totalRequired > 0 ? Math.round(((totalCompleted + totalExpiring) / totalRequired) * 100) : 0;

  // Filter list
  const filteredList = dynamicList.filter(row => {
    const matchesSearch = row.employee.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          row.course.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = courseFilter === 'All' || row.courseId === courseFilter;
    const matchesStatus = statusFilter === 'All' || row.status === statusFilter;
    return matchesSearch && matchesCourse && matchesStatus;
  });

  const handleCellClick = (empId, empName, courseId, courseName, currentDate) => {
    setEditingCell({ employeeId: empId, employeeName: empName, courseId, courseName, currentDate });
    setInputDate(currentDate || '');
  };

  const handleSaveDate = () => {
    if (editingCell) {
      updateTrainingDate(editingCell.employeeId, editingCell.courseId, inputDate);
      setEditingCell(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* Banner */}
      {/* Original banner: from-brand-850 to-brand-650 — those custom colors were undefined, causing transparent background */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-3xl bg-gradient-to-r from-slate-800 to-slate-600 p-6 text-white shadow-md">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight font-sans flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-emerald-400" />
            Workforce Training Matrix Grid
          </h1>
          <p className="mt-0.5 text-xs text-slate-300 font-medium">
            Dynamic compliance tracker for all 14 care staffs across 14 mandatory training modules. Click cells to update completion records.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 p-1 rounded-xl border border-white/20 backdrop-blur-sm self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('matrix')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'matrix' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-white hover:bg-white/10'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Grid Matrix
          </button>
          <button 
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'list' 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-white hover:bg-white/10'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Detailed List
          </button>
        </div>
      </div>

      {/* Dynamic Compliance KPIs */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Compliance</span>
            <p className="text-xl font-black text-slate-850 dark:text-slate-100">{complianceRate}%</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 shadow-sm border border-emerald-500/20">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed / Valid</span>
            <p className="text-xl font-black text-emerald-650 dark:text-emerald-455">{totalCompleted}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 shadow-sm border border-emerald-500/20">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expiring / Expired</span>
            <p className="text-xl font-black text-rose-600 dark:text-rose-400">{totalExpired} <span className="text-xs text-amber-500 font-bold">({totalExpiring} pending)</span></p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-650 dark:text-rose-400 shadow-sm border border-rose-500/20">
            <AlertTriangle className="h-4.5 w-4.5" />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Bookings</span>
            <p className="text-xl font-black text-slate-655 dark:text-slate-350">{totalPending}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-400 shadow-sm border border-slate-500/20">
            <Clock className="h-4.5 w-4.5" />
          </div>
        </div>
      </div>

      {/* Render Active View */}
      {activeTab === 'matrix' ? (
        /* Matrix Grid Layout */
        <div className="glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Grid className="w-4 h-4 text-emerald-600" />
                Workforce Training Completion Grid
              </h2>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-medium">Rows represent employees, columns represent modules. Valid for 1 year from Completion Date.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-250 dark:bg-emerald-500/10 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Completed
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-250 dark:bg-amber-500/10 dark:text-amber-400">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Expiring (&lt;30 days)
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-250 dark:bg-rose-500/10 dark:text-rose-400">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Expired
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Pending / None
              </span>
            </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 sticky left-0 bg-white dark:bg-slate-950 z-20 border-r dark:border-slate-850 min-w-[160px]">Employee / Designation</th>
                  {TRAINING_COURSES.map(course => (
                    <th key={course.id} className="px-3 py-3 text-center min-w-[120px] font-semibold text-[10px] font-sans">
                      {course.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                    <td className="px-4 py-2.5 sticky left-0 bg-white dark:bg-slate-950 z-20 border-r dark:border-slate-850 flex items-center gap-2">
                      <img src={emp.photo} alt={emp.name} className="w-7 h-7 rounded-full object-cover shrink-0" />
                      <div className="truncate">
                        <p className="font-bold text-slate-850 dark:text-slate-200 leading-tight">{emp.name}</p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-semibold leading-tight">{emp.title}</p>
                      </div>
                    </td>
                    {TRAINING_COURSES.map(course => {
                      const dateVal = trainingMatrix[emp.id]?.[course.id] || '';
                      const cellStatus = getStatusForCell(dateVal);
                      
                      return (
                        <td 
                          key={course.id} 
                          onClick={() => handleCellClick(emp.id, emp.name, course.id, course.name, dateVal)}
                          className="px-2.5 py-2 text-center"
                        >
                          <button className={`w-full py-1.5 px-2 rounded-xl text-[10px] font-bold transition-all border flex flex-col items-center justify-center gap-0.5 hover:scale-[1.03] ${cellStatus.bg}`}>
                            <span>{dateVal ? new Date(dateVal).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }) : 'Pending'}</span>
                            <span className="text-[8px] opacity-75 uppercase tracking-wide font-black">{cellStatus.label}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Detailed List View Layout */
        <div className="glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <List className="w-4 h-4 text-emerald-600" />
                Training Records Registry Ledger
              </h2>
              <p className="text-[10px] text-slate-450 dark:text-slate-400 font-semibold">Search and filter logs dynamically.</p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search staff or course..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-4 h-9 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-semibold w-48 sm:w-56"
                />
              </div>

              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="px-2 h-9 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold"
              >
                <option value="All">All Courses</option>
                {TRAINING_COURSES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2 h-9 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-bold"
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Expiring">Expiring</option>
                <option value="Expired">Expired</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-6 py-3">Employee</th>
                  <th className="px-6 py-3">Training Course</th>
                  <th className="px-6 py-3">Completion Date</th>
                  <th className="px-6 py-3">Expiry Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {filteredList.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {row.employee.charAt(0)}
                        </span>
                        <div>
                          <p className="font-bold text-slate-850 dark:text-slate-200">{row.employee}</p>
                          <p className="text-[9px] text-slate-400">{row.title}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 font-bold text-emerald-700 dark:text-emerald-400">{row.course}</td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400 font-mono font-semibold">
                      {row.completionDate !== 'Pending Completion' 
                        ? new Date(row.completionDate).toLocaleDateString('en-GB') 
                        : 'Pending Completion'}
                    </td>
                    <td className="px-6 py-3 text-slate-500 dark:text-slate-450 font-mono font-semibold">{row.expiryDate}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${row.statusObj.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${row.statusObj.dot}`}></span>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button 
                        onClick={() => handleCellClick(row.employeeId, row.employee, row.courseId, row.course, row.completionDate === 'Pending Completion' ? '' : row.completionDate)}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                      >
                        Edit Date
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredList.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-slate-400 font-bold">
                      No matching training records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Custom Edit Date Modal */}
      {editingCell && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-500/10 text-emerald-600 rounded-xl">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-850 dark:text-slate-100 uppercase tracking-wider">Update Training Record</h2>
                  <p className="text-[10px] text-slate-400 font-semibold">Change course completion dates.</p>
                </div>
              </div>
              <button 
                onClick={() => setEditingCell(null)} 
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-full p-1.5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4 py-2 text-xs">
              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-450 font-bold">Employee:</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{editingCell.employeeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450 font-bold">Course Module:</span>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-400">{editingCell.courseName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-450 font-bold">Current Logged Date:</span>
                  <span className="font-semibold text-slate-600 dark:text-slate-400">{editingCell.currentDate ? new Date(editingCell.currentDate).toLocaleDateString('en-GB') : 'No Date Logged (Pending)'}</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Completion Date</label>
                <input 
                  type="date" 
                  value={inputDate}
                  onChange={(e) => setInputDate(e.target.value)}
                  className="w-full h-11 px-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-200 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                />
                <p className="text-[9px] text-slate-400 mt-1 font-semibold">Setting a completion date will automatically calculate a 1-year compliance validity period.</p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-850 flex gap-2">
              <button 
                onClick={() => setEditingCell(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl font-bold transition-all text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveDate}
                className="flex-1 py-2.5 bg-[#2e6559] hover:bg-emerald-700 text-white rounded-xl font-bold transition-all text-xs shadow-md shadow-emerald-500/10"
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

export default TrainingMatrix;
