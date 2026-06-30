import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Search, 
  Edit3, 
  Save, 
  RefreshCw, 
  Check, 
  FileDown,
  Layers,
  ChevronRight,
  Info,
  Calendar,
  Grid,
  Maximize2,
  AlertCircle,
  ArrowLeft,
  Lock,
  Unlock,
  HelpCircle,
  BookOpen,
  Plus
} from 'lucide-react';

const FILES = [
  { 
    id: 'new-resident-tracker', 
    label: 'New Resident Tracker 2026', 
    filename: 'New_Resident_tracker_2026.xlsx.json', 
    type: 'xlsx', 
    originalName: 'New Resident tracker 2026.xlsx',
    description: 'Track resident admission dates, pre-admission assessments, LPA details, GP registrations, and onboarding checklists.' 
  },
  { 
    id: 'compliance-calendar', 
    label: 'Compliance Calendar', 
    filename: 'Compliance_Calendar.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Compliance Calendar.xlsx',
    description: 'Central calendar scheduling and monitoring all CQC compliance audits, fire safety checks, and service records.' 
  },
  { 
    id: 'cleaning-schedule', 
    label: 'Cleaning Schedule', 
    filename: 'Cleaning_Schedule.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Cleaning Schedule.xlsx',
    description: 'Daily, weekly, and monthly cleaning logbooks for kitchens, corridors, lounges, toilets, and medication rooms.' 
  },
  { 
    id: 'fire-compliance-book', 
    label: 'Fire & Compliance Book', 
    filename: 'Fire_and_Compliance_book.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Fire and Compliance book.xlsx',
    description: 'Safety logbooks tracking fire drills, weekly alarm testing, emergency lighting checks, and fire safety systems.' 
  },
  { 
    id: 'handover-allocation', 
    label: 'Handover & Allocation Sheet', 
    filename: 'Handover_and_allocation_sheet.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Handover and allocation sheet.xlsx',
    description: 'Shift rosters mapping out HCA allocations, wing supervisors, clinical alerts, and resident handover notes.' 
  },
  { 
    id: 'master-action-plan', 
    label: 'Master Action Plan', 
    filename: 'Master_Action_Plan.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Master Action Plan.xlsx',
    description: 'Track quality assurance audit actions, CQC regulations mapped, target deadlines, and completed sign-offs.' 
  },
  { 
    id: 'personnel-files', 
    label: 'Personnel Files & Training', 
    filename: 'Personnel_Files_including_training.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Personnel Files including training.xlsx',
    description: 'HR files summary tracking staff mandatory care training courses, certificates, expiries, and dossier compliance.' 
  },
  { 
    id: 'dependency-tool', 
    label: 'Dependency Tool & Peeps', 
    filename: 'Dependency_tool_with_Peeps_and_First_Aid_audit.xlsx.json', 
    type: 'xlsx', 
    originalName: 'Dependency tool with Peeps and First Aid audit.xlsx',
    description: 'Evaluate resident dependency levels, first aid audits, and Personal Emergency Evacuation Plans (PEEPs).' 
  },
  { 
    id: '1st-set-audit', 
    label: '1st Set of Audits (Final)', 
    filename: '1st_Set_of_audit_Final_version.xlsx.json', 
    type: 'xlsx', 
    originalName: '1st Set of audit Final version.xlsx',
    description: 'Annual evidence workbook covering equipment maintenance, water safety, infection surveillance, and dignity audits.' 
  },
  { 
    id: '2nd-set-audit', 
    label: '2nd Set of Audits (Final)', 
    filename: '2nd_set_of_Audits_Final_Version.xlsx.json', 
    type: 'xlsx', 
    originalName: '2nd set of Audits Final Version.xlsx',
    description: 'Annual evidence workbook covering safe custody controlled drugs registers, medication fridges, and homely remedies.' 
  },
  { 
    id: 'resident-admission-pack', 
    label: 'Resident Admission Pack', 
    filename: 'Resident_admission_pack.docx.json', 
    type: 'docx', 
    originalName: 'Resident admission pack.docx',
    description: 'Word document template checklist for bedroom property inventories, consents, and resident agreements.' 
  }
];

// Helper to generate spreadsheet column headers (A, B, C ... Z, AA, AB ...)
const getColumnLabel = (index) => {
  let label = '';
  let temp = index;
  while (temp >= 0) {
    label = String.fromCharCode((temp % 26) + 65) + label;
    temp = Math.floor(temp / 26) - 1;
  }
  return label;
};

const EmbeddedDocuments = () => {
  const [selectedFile, setSelectedFile] = useState(null); // Defaults to null to show visual catalog landing page
  const [loading, setLoading] = useState(false);
  const [docData, setDocData] = useState(null);
  const [activeTab, setActiveTab] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditable, setIsEditable] = useState(false);
  const [editingCell, setEditingCell] = useState(null); // { rowIdx, colIdx, value }
  const [editedSheets, setEditedSheets] = useState({}); // { [fileId]: { [sheetName]: rows } }

  // Load saved edit data in localStorage on mount or change
  useEffect(() => {
    const savedEdits = localStorage.getItem('kiaan_embedded_sheets_edits');
    if (savedEdits) {
      try { setEditedSheets(JSON.parse(savedEdits)); } catch (e) { console.error(e); }
    }
  }, []);

  // Fetch selected document details
  useEffect(() => {
    if (!selectedFile) {
      setDocData(null);
      return;
    }
    setLoading(true);
    setDocData(null);
    setActiveTab('');
    setEditingCell(null);

    fetch(`/data/${selectedFile.filename}`)
      .then(res => res.json())
      .then(data => {
        setDocData(data);
        if (data.type === 'xlsx' && data.sheetNames && data.sheetNames.length > 0) {
          setActiveTab(data.sheetNames[0]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load embedded document data:', err);
        setLoading(false);
      });
  }, [selectedFile]);

  // Handle cell edit save
  const handleSaveCell = (rowIdx, colIdx, val) => {
    if (!docData || docData.type !== 'xlsx') return;
    
    const updatedEdits = JSON.parse(JSON.stringify(editedSheets));
    if (!updatedEdits[selectedFile.id]) {
      updatedEdits[selectedFile.id] = {};
    }
    
    // Resolve current sheet rows
    let currentRows = [];
    if (updatedEdits[selectedFile.id][activeTab]) {
      currentRows = updatedEdits[selectedFile.id][activeTab];
    } else if (docData.data && docData.data[activeTab]) {
      currentRows = JSON.parse(JSON.stringify(docData.data[activeTab]));
    }
    
    if (currentRows[rowIdx]) {
      currentRows[rowIdx][colIdx] = val;
    }
    
    updatedEdits[selectedFile.id][activeTab] = currentRows;
    setEditedSheets(updatedEdits);
    localStorage.setItem('kiaan_embedded_sheets_edits', JSON.stringify(updatedEdits));
    setEditingCell(null);
  };

  // Get active rows (with edits factored in)
  const getActiveRows = () => {
    if (!docData || !activeTab) return [];
    if (editedSheets[selectedFile.id] && editedSheets[selectedFile.id][activeTab]) {
      return editedSheets[selectedFile.id][activeTab];
    }
    return docData.data[activeTab] || [];
  };

  // Reset all edits for the active file
  const handleResetEdits = () => {
    if (window.confirm(`Are you sure you want to reset all modifications for "${selectedFile.label}"?`)) {
      const updatedEdits = JSON.parse(JSON.stringify(editedSheets));
      delete updatedEdits[selectedFile.id];
      setEditedSheets(updatedEdits);
      localStorage.setItem('kiaan_embedded_sheets_edits', JSON.stringify(updatedEdits));
    }
  };

  // Add new blank row at the bottom of the active sheet
  const handleAddRow = () => {
    if (!docData || docData.type !== 'xlsx' || !activeTab) return;
    
    const updatedEdits = JSON.parse(JSON.stringify(editedSheets));
    if (!updatedEdits[selectedFile.id]) {
      updatedEdits[selectedFile.id] = {};
    }
    
    let currentRows = [];
    if (updatedEdits[selectedFile.id][activeTab]) {
      currentRows = updatedEdits[selectedFile.id][activeTab];
    } else if (docData.data && docData.data[activeTab]) {
      currentRows = JSON.parse(JSON.stringify(docData.data[activeTab]));
    }
    
    let newRowIndex = 0;
    if (currentRows.length > 0) {
      const colCount = currentRows[0].length;
      const newRow = Array(colCount).fill('');
      currentRows.push(newRow);
      newRowIndex = currentRows.length - 1;
    } else {
      currentRows.push(['']);
      newRowIndex = 0;
    }
    
    updatedEdits[selectedFile.id][activeTab] = currentRows;
    setEditedSheets(updatedEdits);
    localStorage.setItem('kiaan_embedded_sheets_edits', JSON.stringify(updatedEdits));
    
    // Auto-enter editing mode for the first cell of the new row
    setIsEditable(true);
    setEditingCell({ rowIdx: newRowIndex, colIdx: 0, value: '' });

    // Smooth scroll to the newly added row
    setTimeout(() => {
      const rows = document.querySelectorAll('tbody tr');
      if (rows && rows.length > 0) {
        const lastRow = rows[rows.length - 1];
        lastRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
  };

  // RAG highlighting helper for cells
  const getCellRAGStyle = (val) => {
    if (!val) return '';
    const clean = val.toLowerCase().trim();
    
    if (['pass', 'compliant', 'outstanding', 'yes', 'valid', 'active', 'green'].includes(clean)) {
      return 'bg-emerald-50 text-emerald-800 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-800 font-bold';
    }
    if (['fail', 'expired', 'red', 'no', 'non-compliant', 'inadequate', 'unacceptable'].includes(clean)) {
      return 'bg-rose-50 text-rose-800 border-rose-250 dark:bg-rose-950/20 dark:text-rose-300 dark:border-rose-800 font-bold';
    }
    if (['amber', 'action required', 'expiring', 'requires improvement', 'warning'].includes(clean)) {
      return 'bg-amber-50 text-amber-800 border-amber-250 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-800 font-bold';
    }
    return '';
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] p-1 text-slate-800 dark:text-slate-100 flex flex-col">
      
      {/* ─── CATALOG HOME VIEW (LANDING PAGE) ─── */}
      {!selectedFile ? (
        <div className="space-y-6 flex-1 flex flex-col">
          {/* How it works info card */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-900 dark:to-slate-950 border border-emerald-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-500 text-white rounded-2xl shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="text-base font-black text-emerald-950 dark:text-white tracking-wide">
                  Embedded Sheets & Forms Catalog
                </h2>
                <p className="text-xs text-emerald-900/70 dark:text-slate-400 font-semibold max-w-3xl leading-relaxed">
                  Welcome! This directory displays the client\'s Excel worksheets and Word templates. You can view, search, and edit cell values directly.
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1.5 text-[10px] font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 stroke-[3.5]" /> Click a Document to open
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 stroke-[3.5]" /> Unlock editing to change cells
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 stroke-[3.5]" /> Auto-saves to your browser
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FILES.map((f) => {
              const isExcel = f.type === 'xlsx';
              const Icon = isExcel ? FileSpreadsheet : FileText;
              const hasEdits = editedSheets[f.id];

              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedFile(f)}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700/50 rounded-3xl p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 cursor-pointer transition-all flex flex-col justify-between min-h-[220px]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className={`p-2.5 rounded-xl shrink-0 ${
                        isExcel 
                          ? 'bg-emerald-50 text-[#107c41] dark:bg-emerald-950/20 dark:text-emerald-400' 
                          : 'bg-blue-50 text-[#2b579a] dark:bg-blue-950/20 dark:text-blue-400'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        {hasEdits && (
                          <span className="text-[9px] bg-amber-500 text-white font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                            Edited
                          </span>
                        )}
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          isExcel 
                            ? 'bg-emerald-100/50 text-[#107c41] dark:bg-emerald-950/40 dark:text-emerald-400' 
                            : 'bg-blue-100/50 text-[#2b579a] dark:bg-blue-950/40 dark:text-blue-400'
                        }`}>
                          {isExcel ? 'Excel' : 'Word'}
                        </span>
                      </div>
                    </div>
                    
                    <h3 className="text-sm font-black text-slate-800 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {f.label}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold leading-relaxed line-clamp-3">
                      {f.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-[10px] font-black uppercase tracking-wider">
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      Open View <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <a
                      href={`/today requirement/${f.originalName}`}
                      download
                      onClick={(e) => e.stopPropagation()} // Stop opening document when clicking download
                      className="text-slate-400 hover:text-slate-655 dark:hover:text-white flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ─── DOCUMENT WORKSPACE (IF FILE SELECTED) ─── */
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-3xl overflow-hidden shadow-xs min-h-[550px]">
          
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
              <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-3">Loading Sheet Viewer...</p>
            </div>
          ) : docData ? (
            <div className="flex-1 flex flex-col min-h-0">
              
              {/* Back & Breadcrumb Bar */}
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
                <button
                  onClick={() => setSelectedFile(null)}
                  className="h-8 px-3 rounded-xl border border-slate-250 dark:border-slate-750 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-black text-slate-650 dark:text-slate-350 uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
                </button>
                <div className="text-xs font-semibold text-slate-400 truncate max-w-md hidden sm:block">
                  Quality & Compliance <span className="mx-1">/</span> Embedded Sheets & Forms <span className="mx-1">/</span> <span className="text-slate-600 dark:text-slate-300 font-bold">{selectedFile.label}</span>
                </div>
              </div>

              {/* Instructions Bar */}
              {docData.type === 'xlsx' && (
                <div className="bg-amber-50/50 dark:bg-amber-950/10 border-b border-amber-100 dark:border-amber-900/30 px-4 py-2 flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300 shrink-0 select-none">
                  <Info className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    💡 <strong>Quick Instructions:</strong> Click the <span className="font-bold border bg-white dark:bg-slate-950 px-1 py-0.5 rounded border-slate-200 dark:border-slate-800 uppercase text-[10px]">🔓 Unlock Editing</span> button below. Once unlocked, <strong>double-click any box</strong> in the sheet to change its value. Press <strong>Enter</strong> to save.
                  </span>
                </div>
              )}

              {/* Microsoft Online styled Header Bar */}
              <div className={`p-4 border-b text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 ${
                docData.type === 'xlsx' 
                  ? 'bg-[#107c41] dark:bg-emerald-950 border-emerald-800' 
                  : 'bg-[#2b579a] dark:bg-blue-950 border-blue-800'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-xl">
                    {docData.type === 'xlsx' ? <FileSpreadsheet className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">
                        {docData.type === 'xlsx' ? 'Microsoft Excel Online' : 'Microsoft Word Online'}
                      </span>
                      {editedSheets[selectedFile.id] && (
                        <span className="text-[9px] bg-amber-500 text-white px-1.5 py-0.2 rounded font-black tracking-wider uppercase">
                          Modified
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-black tracking-wide mt-0.5">{selectedFile.label}</h2>
                  </div>
                </div>

                {/* Toolbar Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {docData.type === 'xlsx' && (
                    <>
                      {/* Lock / Unlock Toggle button */}
                      <button
                        onClick={() => setIsEditable(!isEditable)}
                        className={`h-8 px-3.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                          isEditable
                            ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-sm'
                            : 'bg-white hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        {isEditable ? <Unlock className="w-3.5 h-3.5 stroke-[3]" /> : <Lock className="w-3.5 h-3.5 stroke-[3]" />}
                        {isEditable ? 'Editing Unlocked' : 'Unlock Editing'}
                      </button>
                      
                      {isEditable && (
                        <button
                          onClick={handleAddRow}
                          className="h-8 px-3 rounded-lg text-[10px] font-black uppercase bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-sm flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Row</span>
                        </button>
                      )}
                      
                      {editedSheets[selectedFile.id] && (
                        <button
                          onClick={handleResetEdits}
                          className="h-8 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-sm"
                        >
                          Reset template
                        </button>
                      )}
                    </>
                  )}

                  <a
                    href={`/today requirement/${selectedFile.originalName}`}
                    download
                    className="h-8 px-3 rounded-lg text-[10px] font-black bg-white/10 hover:bg-white/20 text-white transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Original</span>
                  </a>

                  {/* Local search */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-white/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search sheet..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-8 pl-8 pr-3 rounded-lg text-[11px] font-semibold bg-white/10 focus:bg-white text-white focus:text-slate-800 outline-none w-36 sm:w-44 placeholder-white/50 border border-transparent focus:border-white/20 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* ───────── SPREADSHEET RENDERER (XLSX) ───────── */}
              {docData.type === 'xlsx' && (
                <div className="flex-1 flex flex-col min-h-0 bg-[#f3f2f1] dark:bg-slate-900">
                  {/* Spreadsheet grid area */}
                  <div className="flex-1 overflow-y-auto p-3">
                    <div className="bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-2xl overflow-x-auto shadow-xs">
                      <table className="min-w-full table-auto text-left border-collapse select-none">
                        <thead>
                          <tr className="bg-[#f3f2f1] dark:bg-slate-900 border-b border-slate-250 dark:border-slate-800 text-[10px] text-slate-500 font-black">
                            <th className="w-10 text-center border-r border-slate-200 dark:border-slate-800 p-1.5 select-none bg-[#f3f2f1] dark:bg-slate-900">
                              #
                            </th>
                            {getActiveRows()[0]?.map((_, colIdx) => (
                              <th 
                                key={colIdx} 
                                className="border-r border-slate-200 dark:border-slate-800 p-1.5 min-w-[120px] text-center uppercase select-none bg-[#f3f2f1] dark:bg-slate-900"
                              >
                                {getColumnLabel(colIdx)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-350">
                          {getActiveRows().map((row, rowIdx) => {
                            // Search filter
                            if (searchQuery && !row.some(cell => String(cell).toLowerCase().includes(searchQuery.toLowerCase()))) {
                              return null;
                            }

                            return (
                              <tr key={rowIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                                <td className="w-10 text-center border-r border-slate-200 dark:border-slate-850 bg-[#f3f2f1] dark:bg-slate-900 font-extrabold text-[9px] text-slate-400 p-1.5 select-none">
                                  {rowIdx + 1}
                                </td>
                                {row.map((cell, colIdx) => {
                                  const isEditing = editingCell && editingCell.rowIdx === rowIdx && editingCell.colIdx === colIdx;
                                  const ragStyle = getCellRAGStyle(cell);

                                  return (
                                    <td 
                                      key={colIdx} 
                                      onDoubleClick={() => {
                                        if (isEditable) {
                                          setEditingCell({ rowIdx, colIdx, value: cell });
                                        }
                                      }}
                                      className={`border-r border-b border-slate-150 dark:border-slate-850 p-2 min-w-[120px] relative transition-colors ${
                                        isEditable ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900' : ''
                                      } ${ragStyle}`}
                                      title={isEditable ? 'Double-click to edit cell' : ''}
                                    >
                                      {isEditing ? (
                                        <input
                                          type="text"
                                          value={editingCell.value}
                                          onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })}
                                          onBlur={() => handleSaveCell(rowIdx, colIdx, editingCell.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSaveCell(rowIdx, colIdx, editingCell.value);
                                            if (e.key === 'Escape') setEditingCell(null);
                                          }}
                                          autoFocus
                                          className="absolute inset-0 w-full h-full px-2 outline-none border border-emerald-500 bg-white text-slate-800 z-10 font-bold"
                                        />
                                      ) : (
                                        (() => {
                                          const trimmed = String(cell || '').trim();
                                          const isBox = trimmed === '☐' || trimmed === '☑' || trimmed === '☒' || 
                                                        trimmed === '\u2610' || trimmed === '\u2611' || trimmed === '\u2612';
                                          if (isBox) {
                                            const isChecked = trimmed === '☑' || trimmed === '☒' || 
                                                              trimmed === '\u2611' || trimmed === '\u2612';
                                            return (
                                              <div className="flex items-center justify-center w-full h-full min-h-[1.5rem]">
                                                <input
                                                  type="checkbox"
                                                  checked={isChecked}
                                                  disabled={!isEditable}
                                                  onChange={() => {
                                                    if (isEditable) {
                                                      const nextVal = isChecked ? '\u2610' : '\u2611';
                                                      handleSaveCell(rowIdx, colIdx, nextVal);
                                                    }
                                                  }}
                                                  className="w-4 h-4 cursor-pointer accent-emerald-600 rounded border-slate-350 focus:ring-emerald-500"
                                                />
                                              </div>
                                            );
                                          }
                                          return (
                                            <span className="block truncate max-w-[250px]" title={cell}>
                                              {cell}
                                            </span>
                                          );
                                        })()
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Worksheets bottom tabs bar */}
                  <div className="bg-[#f3f2f1] dark:bg-slate-900 border-t border-slate-250 dark:border-slate-800 p-1 flex items-center gap-1.5 shrink-0 overflow-x-auto whitespace-nowrap">
                    <div className="px-3 text-[9px] font-black uppercase text-slate-400 tracking-wider">
                      Sheets:
                    </div>
                    {docData.sheetNames?.map((name) => {
                      const isActive = activeTab === name;
                      return (
                        <button
                          key={name}
                          onClick={() => {
                            setActiveTab(name);
                            setEditingCell(null);
                          }}
                          className={`h-7 px-3.5 rounded-md text-[10px] font-black tracking-wide border transition-all ${
                            isActive
                              ? 'bg-white dark:bg-slate-950 border-slate-250 dark:border-slate-800 text-[#107c41] dark:text-emerald-400 shadow-xs'
                              : 'border-transparent text-slate-500 dark:text-slate-455 hover:bg-white/50 dark:hover:bg-slate-950/50'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ───────── WORD DOCUMENT RENDERER (DOCX) ───────── */}
              {docData.type === 'docx' && (
                <div className="flex-1 overflow-auto bg-[#f3f2f1] dark:bg-slate-900 p-6 flex justify-center">
                  <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 md:p-12 max-w-4xl w-full shadow-sm min-h-[600px] leading-relaxed text-sm font-serif">
                    
                    {/* Title heading */}
                    <div className="border-b border-slate-100 dark:border-slate-850 pb-6 mb-6 text-center">
                      <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {selectedFile.label}
                      </h1>
                      <p className="text-[10px] text-slate-450 uppercase font-black tracking-widest mt-1">
                        Swan Care Home Digitized Document Pack
                      </p>
                    </div>

                    {/* Render content */}
                    <div className="space-y-4 text-slate-700 dark:text-slate-350">
                      {docData.data?.paragraphs?.map((p, idx) => {
                        if (!p.trim()) return <div key={idx} className="h-2" />;
                        
                        // Highlight sections
                        const isTitle = idx === 0 || p.length < 50 && (p.includes("Document") || p.includes("AIRAA") || p.toUpperCase() === p);
                        if (isTitle) {
                          return (
                            <h3 key={idx} className="text-sm font-black uppercase text-slate-900 dark:text-white tracking-wide border-l-2 border-brand-500 pl-2.5 mt-6 mb-2 font-sans">
                              {p}
                            </h3>
                          );
                        }
                        
                        return (
                          <p key={idx} className="indent-4 leading-relaxed text-xs sm:text-sm">
                            {p}
                          </p>
                        );
                      })}

                      {/* Render Tables */}
                      {docData.data?.tables?.map((table, tIdx) => (
                        <div key={tIdx} className="my-6 overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
                          <table className="w-full text-left border-collapse text-xs font-sans">
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-750 dark:text-slate-350">
                              {table.rows.map((row, rIdx) => {
                                const isHeader = rIdx === 0;
                                return (
                                  <tr 
                                    key={rIdx} 
                                    className={isHeader ? 'bg-slate-50 dark:bg-slate-900 border-b border-slate-250 dark:border-slate-800 font-extrabold' : ''}
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td 
                                        key={cIdx} 
                                        className="p-3 border-r border-slate-150 dark:border-slate-850"
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px] text-slate-400">
              <AlertCircle className="w-8 h-8 text-slate-350 dark:text-slate-650" />
              <p className="text-xs font-bold uppercase tracking-wider mt-3">Select a document to begin viewing</p>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default EmbeddedDocuments;
