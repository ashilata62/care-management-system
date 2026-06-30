import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  Plus, 
  X, 
  Check, 
  AlertTriangle, 
  Upload,
  Calendar,
  ShieldAlert,
  Eye,
  Download
} from 'lucide-react';
import AccessDenied from '../shared/AccessDenied';
import { MANDATORY_DOCS } from '../../utils/mockData';

const MyDocuments = () => {
  const {
    employees,
    documents,
    activeEmployeeId,
    uploadEmployeeDocument,
    healthQuestionnaires,
    saveHealthQuestionnaire,
    rehabilitationForms,
    saveRehabilitationForm,
    signDigitalDocument,
    currentRole
  } = useApp();

  // Strict RBAC Guard
  if (currentRole !== 'Employee') {
    return <AccessDenied />;
  }

  const currentEmp = employees.find(e => e.id === activeEmployeeId) || employees[0];
  const empDocs = documents[currentEmp.id] || [];

  // Tab State
  const [activeTab, setActiveTab] = useState('compliance'); // compliance, letters

  // Modal State
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  
  // Viewer Modal State
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  // Health Questionnaire State
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [healthAnswers, setHealthAnswers] = useState({
    conditions: 'No', conditionsDetails: '',
    allergies: 'No', allergiesDetails: '',
    surgeries: 'No', surgeriesDetails: '',
    medication: 'No', medicationDetails: '',
    fitness: false
  });

  // Digital Forms State
  const [isGdprModalOpen, setIsGdprModalOpen] = useState(false);
  const [isHandbookModalOpen, setIsHandbookModalOpen] = useState(false);
  const [isRehabModalOpen, setIsRehabModalOpen] = useState(false);
  const [rehabAnswers, setRehabAnswers] = useState({
    hasConvictions: 'No', details: '', declaration: false
  });

  const REQ_DOC_TYPES = MANDATORY_DOCS; 


  // Helper to find document by type
  const findDoc = (type) => {
    return empDocs.find(d => d.name.toLowerCase() === type.toLowerCase() || 
      (type === 'Proof of Address' && d.name === 'Proof Of Address'));
  };

  // Helper to handle standard file upload
  const handleUploadFile = (docType, file) => {
    if (!file) return;
    const currentUserName = currentEmp.name;
    uploadEmployeeDocument(currentEmp.id, docType, file.name, currentUserName);
  };

  // Document Add Submit
  const handleAddDocumentSubmit = (e) => {
    e.preventDefault();
    if (!newDocName) return;

    let docNameFormatted = newDocName;
    if (!docNameFormatted.endsWith('.pdf')) {
      docNameFormatted = `${docNameFormatted}.pdf`;
    }

    uploadEmployeeDocument(currentEmp.id, docNameFormatted, docNameFormatted, currentEmp.name);
    setNewDocName('');
    setIsDocModalOpen(false);
  };

  // Run PDF download using dynamic script loading
  const triggerPDFDownload = async (elementId, filename) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const loadHtml2Pdf = () => {
      return new Promise((resolve, reject) => {
        if (window.html2pdf) {
          resolve(window.html2pdf);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        script.onload = () => resolve(window.html2pdf);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    try {
      const html2pdf = await loadHtml2Pdf();
      const opt = {
        margin:       15,
        filename:     filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      html2pdf().from(element).set(opt).save();
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF. Triggering manual print options...');
      const printWin = window.open('', '_blank');
      printWin.document.write(`<html><head><title>${filename}</title><style>body { font-family: sans-serif; padding: 40px; } .letter-preview { width: 100%; }</style></head><body>${element.innerHTML}</body></html>`);
      printWin.document.close();
      printWin.print();
    }
  };

  const uploadedDocs = empDocs.filter(d => d.uploadStatus === 'Uploaded' && !d.isGenerated);
  const generatedDocs = empDocs.filter(d => d.isGenerated);

  return (
    <div className="space-y-6 animate-fade-in p-2 text-slate-800 dark:text-slate-100">
      
      {/* Page Header */}
      <div className="flex flex-col gap-2 border-b border-slate-200 dark:border-slate-800 pb-5">
        <h2 className="text-xl font-bold tracking-tight">My Documents & Folders</h2>
        <p className="text-xs text-slate-500">View compliance documents, upload onboarding verification files, and access issued company letters.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-bold gap-2">
        <button
          onClick={() => setActiveTab('compliance')}
          className={`pb-3 px-3 relative transition-all ${activeTab === 'compliance' ? 'text-[#2e6559] dark:text-[#3a8273]' : 'text-slate-400 hover:text-slate-655'}`}
        >
          <span>Onboarding & Compliance Docs</span>
          {activeTab === 'compliance' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2e6559] dark:bg-[#3a8273]" />}
        </button>
        <button
          onClick={() => setActiveTab('letters')}
          className={`pb-3 px-3 relative transition-all ${activeTab === 'letters' ? 'text-[#2e6559] dark:text-[#3a8273]' : 'text-slate-400 hover:text-slate-655'}`}
        >
          <span>Company Letters & Contracts</span>
          {activeTab === 'letters' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2e6559] dark:bg-[#3a8273]" />}
        </button>
      </div>

      {/* 1. COMPLIANCE TAB */}
      {activeTab === 'compliance' && (
        <>
          {/* SECTION 1: UPLOAD DOCUMENTS (9 MANDATORY TYPES GRID) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">1. Required Compliance Documents</h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Upload mandatory onboarding files to request verification</p>
              </div>
              
              <button
                onClick={() => setIsDocModalOpen(true)}
                className="h-8 px-3.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold dark:bg-brand-950/40 dark:text-brand-400 transition-all text-[10px] flex items-center gap-1.5"
                title="Add Custom Document"
              >
                <Plus className="h-4 w-4" />
                <span>Add Custom Doc</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {REQ_DOC_TYPES.map((type) => {
                const doc = findDoc(type);
                
                const isUploaded = doc && doc.uploadStatus === 'Uploaded';
                const status = doc ? doc.status : 'Not Uploaded';
                const fileName = isUploaded ? doc.fileName : '';
                const expiryDate = doc ? doc.expiryDate : 'N/A';
                
                // Expiry Check
                let expiryLabel = expiryDate;
                let expiryStyle = 'text-slate-550 dark:text-slate-400';
                if (isUploaded && expiryDate && expiryDate !== 'N/A') {
                  const exp = new Date(expiryDate);
                  const ref = new Date('2026-06-03');
                  const diffTime = exp - ref;
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  if (diffDays < 0) {
                    expiryLabel = `${expiryDate} (Expired)`;
                    expiryStyle = "text-red-500 font-bold dark:text-red-400";
                  } else if (diffDays <= 30) {
                    expiryLabel = `${expiryDate} (Expiring in ${diffDays} days)`;
                    expiryStyle = "text-amber-500 font-bold dark:text-amber-455";
                  }
                }

                // Badge configuration based on status
                let badgeText = 'Missing';
                let badgeStyle = 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400';
                if (status === 'Verified') {
                  badgeText = 'Verified';
                  badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-500/10 dark:text-emerald-450';
                } else if (status === 'Pending Verification') {
                  badgeText = 'Pending Verification';
                  badgeStyle = 'bg-indigo-50 text-indigo-750 border-indigo-250 dark:bg-indigo-500/10 dark:text-indigo-400';
                } else if (status === 'Rejected') {
                  badgeText = 'Rejected';
                  badgeStyle = 'bg-red-50 text-red-700 border-red-305 dark:bg-red-500/20 dark:text-red-400';
                }

                // Card border color
                let cardBorder = 'border-slate-200/70 dark:border-slate-800/80';
                if (status === 'Verified') cardBorder = 'border-emerald-500/20 dark:border-emerald-500/15';
                else if (status === 'Pending Verification') cardBorder = 'border-indigo-500/20 dark:border-indigo-500/15';
                else if (status === 'Rejected') cardBorder = 'border-red-500/20 dark:border-red-500/15';

                return (
                  <div key={type} className={`glass-card rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-sm ${cardBorder}`}>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-slate-850 dark:text-slate-150 text-xs truncate max-w-[130px] sm:max-w-none" title={type}>
                          {type}
                        </h4>
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[8px] border uppercase ${badgeStyle}`}>
                          {badgeText}
                        </span>
                      </div>
                      
                      <div className="space-y-1 text-[10px] text-slate-400">
                        <div className="flex justify-between">
                          <span>File Name:</span>
                          <span className="font-bold text-slate-700 dark:text-slate-250 truncate max-w-[150px]">{fileName || 'No file uploaded'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Expiry Date:</span>
                          <span className={`font-semibold ${expiryStyle}`}>{expiryLabel}</span>
                        </div>
                        {status === 'Rejected' && doc && doc.rejectionReason && (
                          <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-2 rounded-lg mt-2 text-[9px] border border-red-200/40">
                            <strong>Reason:</strong> {doc.rejectionReason}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-150/40 dark:border-slate-850/60 pt-3 mt-1 gap-2">
                      {type === 'Health Questionnaire' ? (
                        <button
                          onClick={() => setIsHealthModalOpen(true)}
                          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-650 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 dark:text-brand-400 font-bold text-[9px] cursor-pointer transition-all border border-brand-200/50 dark:border-brand-800 shadow-sm shrink-0"
                        >
                          <FileText className="h-3 w-3" />
                          <span>{isUploaded ? 'Update Questionnaire' : 'Fill Questionnaire'}</span>
                        </button>
                      ) : type === 'GDPR Acknowledgment' ? (
                        <button
                          onClick={() => setIsGdprModalOpen(true)}
                          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-650 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 dark:text-brand-400 font-bold text-[9px] cursor-pointer transition-all border border-brand-200/50 dark:border-brand-800 shadow-sm shrink-0"
                        >
                          <ShieldAlert className="h-3 w-3" />
                          <span>{isUploaded ? 'View Signature' : 'Review & Sign'}</span>
                        </button>
                      ) : type === 'Employee Handbook' ? (
                        <button
                          onClick={() => setIsHandbookModalOpen(true)}
                          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-650 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 dark:text-brand-400 font-bold text-[9px] cursor-pointer transition-all border border-brand-200/50 dark:border-brand-800 shadow-sm shrink-0"
                        >
                          <FileText className="h-3 w-3" />
                          <span>{isUploaded ? 'View Signature' : 'Review & Sign'}</span>
                        </button>
                      ) : type === 'Rehabilitation Form' ? (
                        <button
                          onClick={() => setIsRehabModalOpen(true)}
                          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-650 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 dark:text-brand-400 font-bold text-[9px] cursor-pointer transition-all border border-brand-200/50 dark:border-brand-800 shadow-sm shrink-0"
                        >
                          <FileText className="h-3 w-3" />
                          <span>{isUploaded ? 'Update Form' : 'Fill Form'}</span>
                        </button>
                      ) : (
                        <label className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-650 dark:bg-slate-900 dark:hover:bg-slate-855 dark:text-slate-400 font-bold text-[9px] cursor-pointer transition-all border border-slate-200/50 dark:border-slate-800 shadow-sm shrink-0">
                          <Upload className="h-3 w-3" />
                          <span>{isUploaded ? 'Re-upload Document' : 'Upload Document'}</span>
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleUploadFile(type, e.target.files[0]);
                              }
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: MY UPLOADS TABLE (NO VERIFIER COLUMN EXPOSED) */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">2. Document Verification Status</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Summary of documents submitted for verification</p>
            </div>

            <div className="border border-slate-150/60 dark:border-slate-800/80 rounded-2xl overflow-hidden bg-white dark:bg-slate-950 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 dark:bg-slate-900 dark:border-slate-850 text-[10px] font-bold text-slate-400 uppercase">
                      <th className="p-3.5 pl-5">Document Type</th>
                      <th className="p-3.5">File Name</th>
                      <th className="p-3.5">Upload Stamp</th>
                      <th className="p-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-[11px]">
                    {uploadedDocs.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="p-6 text-center text-slate-400 italic">You have not uploaded any compliance documents yet.</td>
                      </tr>
                    ) : (
                      uploadedDocs.map((doc, idx) => {
                        let statusBadgeText = 'Needs Review';
                        let statusBadgeStyle = 'bg-indigo-50 text-indigo-705 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400';
                        if (doc.status === 'Verified') {
                          statusBadgeText = 'Verified';
                          statusBadgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-500/10';
                        } else if (doc.status === 'Rejected') {
                          statusBadgeText = 'Rejected';
                          statusBadgeStyle = 'bg-red-50 text-red-700 border-red-300 dark:bg-red-500/20';
                        }

                        return (
                          <tr key={idx} className="hover:bg-slate-50/45 dark:hover:bg-slate-900/10 transition-colors">
                            <td className="p-3.5 pl-5 font-bold text-slate-800 dark:text-slate-250">{doc.name}</td>
                            <td className="p-3.5 font-semibold text-slate-500 dark:text-slate-400">
                              <div className="flex items-center gap-1.5">
                                <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                                <span className="truncate max-w-[180px]">{doc.fileName}</span>
                              </div>
                            </td>
                            <td className="p-3.5 text-slate-400 font-semibold">{doc.uploadTime}, {doc.uploadDate}</td>
                            <td className="p-3.5">
                              <span className={`inline-flex px-2 py-0.5 rounded-full border text-[8px] font-bold uppercase ${statusBadgeStyle}`}>
                                {statusBadgeText}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 2. LETTERS TAB */}
      {activeTab === 'letters' && (
        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">Company Letters & Issued Documents</h3>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Official documents generated for you by HR or Administration</p>
          </div>

          <div className="border border-slate-150/60 dark:border-slate-800/80 rounded-2xl overflow-hidden bg-white dark:bg-slate-950 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 dark:bg-slate-900 dark:border-slate-850 text-[10px] font-bold text-slate-400 uppercase">
                    <th className="p-3.5 pl-5">Document Title</th>
                    <th className="p-3.5">Date Issued</th>
                    <th className="p-3.5">Issued By</th>
                    <th className="p-3.5 text-right pr-5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-[11px]">
                  {generatedDocs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-8 text-center text-slate-400 italic">No formal letters or contracts have been issued to you.</td>
                    </tr>
                  ) : (
                    generatedDocs.map((doc, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/45 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="p-3.5 pl-5 font-bold text-slate-850 dark:text-slate-200">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4.5 w-4.5 text-brand-500" />
                            <span>{doc.name}</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-450 font-semibold">{doc.uploadDate} at {doc.uploadTime}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded border uppercase text-[8px] font-extrabold bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400">
                            {doc.uploadedBy || 'Management'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right pr-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedDoc(doc);
                                setIsPreviewModalOpen(true);
                              }}
                              className="h-7 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-655 dark:bg-slate-850 dark:hover:bg-slate-800 transition-colors text-[9px] font-bold flex items-center gap-1"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>View Letter</span>
                            </button>

                            <button
                              onClick={() => {
                                const container = document.createElement('div');
                                container.id = 'temp-pdf-employee-holder';
                                container.style.position = 'absolute';
                                container.style.left = '-9999px';
                                container.innerHTML = doc.contentHtml;
                                document.body.appendChild(container);
                                triggerPDFDownload('temp-pdf-employee-holder', doc.name).then(() => {
                                  document.body.removeChild(container);
                                });
                              }}
                              className="h-7 px-3 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 dark:bg-brand-950/40 dark:text-brand-400 dark:hover:bg-brand-950/60 transition-colors text-[9px] font-bold flex items-center gap-1"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>PDF</span>
                            </button>
                          </div>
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

      {/* MODAL: ADD NEW COMPLIANCE DOCUMENT */}
      {isDocModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-modal max-w-sm w-full rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-white dark:bg-slate-950 animate-slide-up max-h-[calc(100vh-2rem)] overflow-y-auto custom-scrollbar">
            <button
              onClick={() => setIsDocModalOpen(false)}
              className="absolute right-4 top-4 h-7 w-7 text-slate-400 hover:text-slate-650 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-850"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm border-b pb-3 mb-4 flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 text-brand-500" />
              <span>Add Custom Document</span>
            </h3>

            <form onSubmit={handleAddDocumentSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 block uppercase text-[9px]">Document File Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Health Declaration"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="h-11 md:h-9 w-full text-sm md:text-xs rounded-xl border border-slate-200 bg-slate-50 px-3 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex gap-2 justify-end border-t pt-3">
                <button
                  type="button"
                  onClick={() => setIsDocModalOpen(false)}
                  className="h-8.5 px-4 rounded-xl border font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: HEALTH QUESTIONNAIRE */}
      {isHealthModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-modal max-w-2xl w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-white dark:bg-slate-950 animate-slide-up max-h-[calc(100vh-2rem)] flex flex-col">
            <button
              onClick={() => setIsHealthModalOpen(false)}
              className="absolute right-4 top-4 h-8 w-8 text-slate-400 hover:text-slate-650 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg border-b pb-4 mb-5 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-brand-500" />
              <span>Digital Health Questionnaire</span>
            </h3>

            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
              
              {/* History Section */}
              {healthQuestionnaires[currentEmp.id] && healthQuestionnaires[currentEmp.id].length > 0 && (
                <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" /> Previous Submissions
                  </h4>
                  <div className="space-y-2">
                    {healthQuestionnaires[currentEmp.id].map(hq => (
                      <div key={hq.id} className="text-[10px] flex justify-between bg-white dark:bg-slate-950 p-2 rounded-lg border border-slate-100 dark:border-slate-850">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">Submitted: {hq.date} {hq.time}</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold">Recorded</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <form id="healthForm" onSubmit={(e) => {
                e.preventDefault();
                if (!healthAnswers.fitness) {
                  alert("You must declare your fitness to work before submitting.");
                  return;
                }
                saveHealthQuestionnaire(currentEmp.id, currentEmp.name, healthAnswers);
                setIsHealthModalOpen(false);
              }} className="space-y-5 text-sm">
                
                {/* Q1 */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-800 dark:text-slate-200">1. Do you have any underlying medical conditions?</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="conditions" checked={healthAnswers.conditions === 'Yes'} onChange={() => setHealthAnswers(p => ({...p, conditions: 'Yes'}))} className="accent-brand-500" /> Yes</label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="conditions" checked={healthAnswers.conditions === 'No'} onChange={() => setHealthAnswers(p => ({...p, conditions: 'No', conditionsDetails: ''}))} className="accent-brand-500" /> No</label>
                  </div>
                  {healthAnswers.conditions === 'Yes' && (
                    <input type="text" placeholder="Please provide details..." value={healthAnswers.conditionsDetails} onChange={(e) => setHealthAnswers(p => ({...p, conditionsDetails: e.target.value}))} className="w-full mt-2 p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 outline-none focus:border-brand-500 text-slate-800 dark:text-white" required />
                  )}
                </div>

                {/* Q2 */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-800 dark:text-slate-200">2. Do you have any allergies?</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="allergies" checked={healthAnswers.allergies === 'Yes'} onChange={() => setHealthAnswers(p => ({...p, allergies: 'Yes'}))} className="accent-brand-500" /> Yes</label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="allergies" checked={healthAnswers.allergies === 'No'} onChange={() => setHealthAnswers(p => ({...p, allergies: 'No', allergiesDetails: ''}))} className="accent-brand-500" /> No</label>
                  </div>
                  {healthAnswers.allergies === 'Yes' && (
                    <input type="text" placeholder="Please list your allergies..." value={healthAnswers.allergiesDetails} onChange={(e) => setHealthAnswers(p => ({...p, allergiesDetails: e.target.value}))} className="w-full mt-2 p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 outline-none focus:border-brand-500 text-slate-800 dark:text-white" required />
                  )}
                </div>

                {/* Q3 */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-800 dark:text-slate-200">3. Have you had any recent surgeries?</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="surgeries" checked={healthAnswers.surgeries === 'Yes'} onChange={() => setHealthAnswers(p => ({...p, surgeries: 'Yes'}))} className="accent-brand-500" /> Yes</label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="surgeries" checked={healthAnswers.surgeries === 'No'} onChange={() => setHealthAnswers(p => ({...p, surgeries: 'No', surgeriesDetails: ''}))} className="accent-brand-500" /> No</label>
                  </div>
                  {healthAnswers.surgeries === 'Yes' && (
                    <input type="text" placeholder="Please provide details..." value={healthAnswers.surgeriesDetails} onChange={(e) => setHealthAnswers(p => ({...p, surgeriesDetails: e.target.value}))} className="w-full mt-2 p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 outline-none focus:border-brand-500 text-slate-800 dark:text-white" required />
                  )}
                </div>

                {/* Q4 */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-800 dark:text-slate-200">4. Are you currently taking any regular medication?</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="medication" checked={healthAnswers.medication === 'Yes'} onChange={() => setHealthAnswers(p => ({...p, medication: 'Yes'}))} className="accent-brand-500" /> Yes</label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="medication" checked={healthAnswers.medication === 'No'} onChange={() => setHealthAnswers(p => ({...p, medication: 'No', medicationDetails: ''}))} className="accent-brand-500" /> No</label>
                  </div>
                  {healthAnswers.medication === 'Yes' && (
                    <input type="text" placeholder="Please list medications..." value={healthAnswers.medicationDetails} onChange={(e) => setHealthAnswers(p => ({...p, medicationDetails: e.target.value}))} className="w-full mt-2 p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 outline-none focus:border-brand-500 text-slate-800 dark:text-white" required />
                  )}
                </div>

                {/* Declaration */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" checked={healthAnswers.fitness} onChange={(e) => setHealthAnswers(p => ({...p, fitness: e.target.checked}))} className="mt-1 h-4 w-4 accent-brand-500 rounded border-slate-300" required />
                    <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">
                      I declare that the information provided is correct to the best of my knowledge. I understand that I must notify management immediately if my health status changes in a way that affects my fitness to work.
                    </span>
                  </label>
                </div>
              </form>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button onClick={() => setIsHealthModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors">
                Cancel
              </button>
              <button form="healthForm" type="submit" className="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-500 transition-colors flex items-center gap-2">
                <Check className="h-4 w-4" />
                Submit Questionnaire
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: GDPR ACKNOWLEDGMENT */}
      {isGdprModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-modal max-w-xl w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-white dark:bg-slate-950 animate-slide-up flex flex-col">
            <button onClick={() => setIsGdprModalOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 rounded-full hover:bg-slate-100 p-1">
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg border-b pb-4 mb-5 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-indigo-500" />
              <span>GDPR Acknowledgment & Consent</span>
            </h3>
            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-4 mb-6 leading-relaxed">
              <p>As an employee of the care home, you will have access to sensitive personal data regarding our residents, staff, and operations. Under the General Data Protection Regulation (GDPR) and the Data Protection Act 2018, you are legally obligated to maintain strict confidentiality.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>I will not disclose any resident's personal or medical information to unauthorized individuals.</li>
                <li>I will ensure all physical and digital records are stored securely.</li>
                <li>I understand that breaching GDPR policies may result in disciplinary action.</li>
              </ul>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button onClick={() => setIsGdprModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                Cancel
              </button>
              <button onClick={() => {
                signDigitalDocument(currentEmp.id, currentEmp.name, 'GDPR Acknowledgment', 'Agreed & Consented to GDPR');
                setIsGdprModalOpen(false);
              }} className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-500 flex items-center gap-2">
                <Check className="h-4 w-4" /> I Agree & Sign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EMPLOYEE HANDBOOK */}
      {isHandbookModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-modal max-w-xl w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-white dark:bg-slate-950 animate-slide-up flex flex-col">
            <button onClick={() => setIsHandbookModalOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 rounded-full hover:bg-slate-100 p-1">
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg border-b pb-4 mb-5 flex items-center gap-2">
              <FileText className="h-5 w-5 text-amber-500" />
              <span>Employee Handbook Declaration</span>
            </h3>
            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-4 mb-6 leading-relaxed">
              <p>The Employee Handbook outlines our care home's policies, procedures, code of conduct, and employment terms. It is your responsibility to read and familiarize yourself with its contents.</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">Declaration:</p>
              <p>I confirm that I have received, read, and understood the Employee Handbook. I agree to comply with the policies and procedures outlined within it, and I understand that failure to do so may result in disciplinary action.</p>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button onClick={() => setIsHandbookModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                Cancel
              </button>
              <button onClick={() => {
                signDigitalDocument(currentEmp.id, currentEmp.name, 'Employee Handbook', 'Signed Handbook Receipt');
                setIsHandbookModalOpen(false);
              }} className="px-6 py-2.5 rounded-xl bg-amber-600 text-white font-bold text-sm hover:bg-amber-500 flex items-center gap-2">
                <Check className="h-4 w-4" /> Acknowledge & Sign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REHABILITATION FORM */}
      {isRehabModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-modal max-w-xl w-full rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-white dark:bg-slate-950 animate-slide-up flex flex-col">
            <button onClick={() => setIsRehabModalOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 rounded-full hover:bg-slate-100 p-1">
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-lg border-b pb-4 mb-5 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-500" />
              <span>Rehabilitation of Offenders Declaration</span>
            </h3>
            
            {/* History Section */}
            {rehabilitationForms[currentEmp.id] && rehabilitationForms[currentEmp.id].length > 0 && (
              <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                <h4 className="text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                  <Calendar className="h-3 w-3" /> Previous Declarations
                </h4>
                <div className="space-y-1.5">
                  {rehabilitationForms[currentEmp.id].map(rf => (
                    <div key={rf.id} className="text-[9px] flex justify-between bg-white dark:bg-slate-950 p-1.5 rounded border border-slate-100 dark:border-slate-850">
                      <span className="font-semibold text-slate-600 dark:text-slate-400">{rf.date} {rf.time}</span>
                      <span className="text-rose-600 dark:text-rose-400 font-bold">Recorded</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form id="rehabForm" onSubmit={(e) => {
              e.preventDefault();
              if (!rehabAnswers.declaration) {
                alert("You must check the declaration box before submitting.");
                return;
              }
              saveRehabilitationForm(currentEmp.id, currentEmp.name, rehabAnswers);
              setIsRehabModalOpen(false);
            }} className="space-y-4 text-sm flex-1 overflow-y-auto pr-2 custom-scrollbar">
              
              <div className="text-xs text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
                <p>Because your role involves working with vulnerable adults, it is exempt from the Rehabilitation of Offenders Act 1974. You must declare all criminal convictions, cautions, reprimands, and final warnings that are not 'protected'.</p>
              </div>

              <div className="space-y-2">
                <label className="font-bold text-slate-800 dark:text-slate-200">1. Do you have any unspent criminal convictions?</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="convictions" checked={rehabAnswers.hasConvictions === 'Yes'} onChange={() => setRehabAnswers(p => ({...p, hasConvictions: 'Yes'}))} className="accent-rose-500" /> Yes</label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="convictions" checked={rehabAnswers.hasConvictions === 'No'} onChange={() => setRehabAnswers(p => ({...p, hasConvictions: 'No', details: ''}))} className="accent-rose-500" /> No</label>
                </div>
                {rehabAnswers.hasConvictions === 'Yes' && (
                  <textarea placeholder="Please provide details of convictions/cautions..." value={rehabAnswers.details} onChange={(e) => setRehabAnswers(p => ({...p, details: e.target.value}))} className="w-full mt-2 p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 outline-none focus:border-rose-500 text-slate-800 dark:text-white min-h-[80px]" required />
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" checked={rehabAnswers.declaration} onChange={(e) => setRehabAnswers(p => ({...p, declaration: e.target.checked}))} className="mt-1 h-4 w-4 accent-rose-500 rounded border-slate-300" required />
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">
                    I declare that the information provided is correct and complete. I understand that failure to disclose relevant information or providing false information may result in dismissal or withdrawal of a job offer.
                  </span>
                </label>
              </div>
            </form>
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button onClick={() => setIsRehabModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                Cancel
              </button>
              <button form="rehabForm" type="submit" className="px-6 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-500 flex items-center gap-2">
                <Check className="h-4 w-4" /> Declare & Sign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VIEW ISSUED DOCUMENT */}
      {isPreviewModalOpen && selectedDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-modal max-w-3xl w-full rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xl relative bg-white dark:bg-slate-950 animate-slide-up max-h-[calc(100vh-2rem)] flex flex-col justify-start">
            
            <div className="flex justify-between items-center border-b pb-3 mb-4 dark:border-slate-800">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <FileText className="h-4.5 w-4.5 text-brand-500" />
                <span>Issued Document: {selectedDoc.name}</span>
              </h3>
              
              <button
                onClick={() => triggerPDFDownload('employee-modal-doc-preview', selectedDoc.name)}
                className="h-7 px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-[9px] flex items-center gap-1.5 transition-all mr-6"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </button>

              <button
                onClick={() => {
                  setSelectedDoc(null);
                  setIsPreviewModalOpen(false);
                }}
                className="absolute right-4 top-4 h-7 w-7 text-slate-400 hover:text-slate-650 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-850"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-1.5 border border-slate-100 dark:border-slate-800/80 rounded-2xl bg-slate-100/60 dark:bg-slate-900/10">
              <div className="bg-white text-slate-800 shadow-md rounded-xl max-w-[800px] mx-auto overflow-hidden">
                <div 
                  id="employee-modal-doc-preview"
                  dangerouslySetInnerHTML={{ __directHtml: undefined, __html: selectedDoc.contentHtml }} 
                />
              </div>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
};

export default MyDocuments;
