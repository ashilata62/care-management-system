import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText, CheckCircle2, ClipboardList, Home, ShieldCheck, Trash2, Plus, Printer,
  Heart, Info, Lock, Users, Check, AlertTriangle, AlertCircle
} from 'lucide-react';
import LiveClock from '../shared/LiveClock';

const RESIDENTS = [
  { id: 'r1', name: 'Margaret Smith',   room: '101' },
  { id: 'r2', name: 'Arthur Pendelton', room: '104' },
  { id: 'r3', name: 'Mary Green',       room: '105' },
  { id: 'r4', name: 'Eleanor Vance',    room: '106' },
  { id: 'r5', name: 'William Brown',    room: '108' }
];

const INITIAL_ADMISSION_CHECKLIST = [
  { id: 'ac1', requirement: 'Resident Agreement', completed: false, initials: '' },
  { id: 'ac2', requirement: 'Fees Agreement', completed: false, initials: '' },
  { id: 'ac3', requirement: 'Resident Profile', completed: false, initials: '' },
  { id: 'ac4', requirement: 'Care Plan', completed: false, initials: '' },
  { id: 'ac5', requirement: 'Risk Assessments', completed: false, initials: '' },
  { id: 'ac6', requirement: 'Funding Confirmed', completed: false, initials: '' },
  { id: 'ac7', requirement: 'LPA Details', completed: false, initials: '' },
  { id: 'ac8', requirement: 'Emergency Contacts', completed: false, initials: '' },
  { id: 'ac9', requirement: 'Property Inventory', completed: false, initials: '' },
  { id: 'ac10', requirement: 'Jewellery Register', completed: false, initials: '' },
  { id: 'ac11', requirement: 'Safe Contents Register', completed: false, initials: '' },
  { id: 'ac12', requirement: 'Consent Forms', completed: false, initials: '' },
  { id: 'ac13', requirement: 'GP Registration', completed: false, initials: '' },
  { id: 'ac14', requirement: 'Pharmacy Details', completed: false, initials: '' },
  { id: 'ac15', requirement: 'Room Prepared', completed: false, initials: '' },
  { id: 'ac16', requirement: 'Welcome Pack', completed: false, initials: '' }
];

const INITIAL_DOCUMENT_CHECKLIST = [
  { id: 'dc1', document: 'Resident Agreement', completed: false },
  { id: 'dc2', document: 'Fees Agreement', completed: false },
  { id: 'dc3', document: 'Funding Information', completed: false },
  { id: 'dc4', document: 'Top-Up Agreement', completed: false },
  { id: 'dc5', document: 'Resident Profile', completed: false },
  { id: 'dc6', document: 'Pre-Admission Assessment', completed: false },
  { id: 'dc7', document: 'Care Plan', completed: false },
  { id: 'dc8', document: 'Risk Assessments', completed: false },
  { id: 'dc9', document: 'General Consent', completed: false },
  { id: 'dc10', document: 'Data Sharing Consent', completed: false },
  { id: 'dc11', document: 'GP Consent', completed: false },
  { id: 'dc12', document: 'Hospital Consent', completed: false },
  { id: 'dc13', document: 'Pharmacy Consent', completed: false },
  { id: 'dc14', document: 'Family Communication', completed: false },
  { id: 'dc15', document: 'CCTV Consent ( All areas )', completed: false },
  { id: 'dc16', document: 'Photography Consent', completed: false },
  { id: 'dc17', document: 'Video Consent', completed: false },
  { id: 'dc18', document: 'Website Consent', completed: false },
  { id: 'dc19', document: 'Newsletter Consent', completed: false },
  { id: 'dc20', document: 'Social Media Consent', completed: false },
  { id: 'dc21', document: 'Telephone Directory', completed: false },
  { id: 'dc22', document: 'Emergency Contacts', completed: false },
  { id: 'dc23', document: 'LPA Documentation', completed: false },
  { id: 'dc24', document: 'Property Inventory', completed: false },
  { id: 'dc25', document: 'Clothing Inventory', completed: false },
  { id: 'dc26', document: 'Jewellery Register', completed: false },
  { id: 'dc27', document: 'Safe Contents Register', completed: false },
  { id: 'dc28', document: 'Resident Finance Record', completed: false },
  { id: 'dc29', document: 'Property Returned Form', completed: false }
];

const INITIAL_CONSENTS = [
  { id: 'c1', area: 'Care and treatment', value: 'N/A' },
  { id: 'c2', area: 'Emergency medical treatment', value: 'N/A' },
  { id: 'c3', area: 'GP information sharing', value: 'N/A' },
  { id: 'c4', area: 'Hospital information sharing', value: 'N/A' },
  { id: 'c5', area: 'Pharmacy information sharing', value: 'N/A' },
  { id: 'c6', area: 'District Nurse', value: 'N/A' },
  { id: 'c7', area: 'Community healthcare', value: 'N/A' },
  { id: 'c8', area: 'Local Authority', value: 'N/A' },
  { id: 'c9', area: 'Family communication', value: 'N/A' },
  { id: 'c10', area: 'Next of Kin communication', value: 'N/A' },
  { id: 'c11', area: 'LPA communication', value: 'N/A' },
  { id: 'c12', area: 'Photography (care records)', value: 'N/A' },
  { id: 'c13', area: 'Photography (family updates)', value: 'N/A' },
  { id: 'c14', area: 'Website photographs', value: 'N/A' },
  { id: 'c15', area: 'Newsletter photographs', value: 'N/A' },
  { id: 'c16', area: 'Social media photographs', value: 'N/A' },
  { id: 'c17', area: 'Video recording', value: 'N/A' },
  { id: 'c18', area: 'CCTV', value: 'N/A' },
  { id: 'c19', area: 'Telephone directory', value: 'N/A' },
  { id: 'c20', area: 'Activities', value: 'N/A' },
  { id: 'c21', area: 'Hairdresser', value: 'N/A' },
  { id: 'c22', area: 'Chiropody', value: 'N/A' },
  { id: 'c23', area: 'Religious support', value: 'N/A' },
  { id: 'c24', area: 'Email', value: 'N/A' },
  { id: 'c25', area: 'SMS', value: 'N/A' }
];

const INITIAL_BEDROOM_INVENTORY = [
  { id: 'bi1', item: 'Bed', present: false, comments: '' },
  { id: 'bi2', item: 'Mattress', present: false, comments: '' },
  { id: 'bi3', item: 'Mattress Cover', present: false, comments: '' },
  { id: 'bi4', item: 'Pillow', present: false, comments: '' },
  { id: 'bi5', item: 'Duvet', present: false, comments: '' },
  { id: 'bi6', item: 'Wardrobe', present: false, comments: '' },
  { id: 'bi7', item: 'Chest of Drawers', present: false, comments: '' },
  { id: 'bi8', item: 'Bedside Cabinet', present: false, comments: '' },
  { id: 'bi9', item: 'Chair', present: false, comments: '' },
  { id: 'bi10', item: 'Television', present: false, comments: '' },
  { id: 'bi11', item: 'Call Bell', present: false, comments: '' },
  { id: 'bi12', item: 'Curtains', present: false, comments: '' },
  { id: 'bi13', item: 'Blinds', present: false, comments: '' },
  { id: 'bi14', item: 'Light Fittings', present: false, comments: '' },
  { id: 'bi15', item: 'Radiator', present: false, comments: '' },
  { id: 'bi16', item: 'Smoke Detector', present: false, comments: '' },
  { id: 'bi17', item: 'Fire Door', present: false, comments: '' },
  { id: 'bi18', item: 'Room Key', present: false, comments: '' },
  { id: 'bi19', item: 'Window Restrictor', present: false, comments: '' },
  { id: 'bi20', item: 'Flooring', present: false, comments: '' }
];

const INITIAL_RETURNS = [
  { id: 'r1', item: 'Clothing', returned: false, na: true },
  { id: 'r2', item: 'Jewellery', returned: false, na: true },
  { id: 'r3', item: 'Safe Contents', returned: false, na: true },
  { id: 'r4', item: 'Personal Property', returned: false, na: true },
  { id: 'r5', item: 'Mobility Equipment', returned: false, na: true },
  { id: 'r6', item: 'Wheelchair', returned: false, na: true },
  { id: 'r7', item: 'Zimmer Frame', returned: false, na: true },
  { id: 'r8', item: 'Walking Stick', returned: false, na: true },
  { id: 'r9', item: 'Glasses', returned: false, na: true },
  { id: 'r10', item: 'Dentures', returned: false, na: true },
  { id: 'r11', item: 'Hearing Aid', returned: false, na: true },
  { id: 'r12', item: 'Medication', returned: false, na: true },
  { id: 'r13', item: 'Money', returned: false, na: true },
  { id: 'r14', item: 'Bank Cards', returned: false, na: true },
  { id: 'r15', item: 'Keys', returned: false, na: true },
  { id: 'r16', item: 'Documentation', returned: false, na: true }
];

const INITIAL_SIGNATURES = {
  resident: { name: '', signed: false, date: '' },
  staff: { name: '', signed: false, date: '' },
  representative: { name: '', signed: false, date: '' },
  witness: { name: '', signed: false, date: '' }
};

const ResidentAdmissionPack = () => {
  const { admissionPacks, saveAdmissionPack, employees } = useApp();
  const [selectedResident, setSelectedResident] = useState(RESIDENTS[0].id);
  const [activeTab, setActiveTab] = useState('welcome');
  const [registerTab, setRegisterTab] = useState('jewellery'); // jewellery, clothing, general, safe
  const [isSaved, setIsSaved] = useState(false);

  // Pack States
  const [admissionChecklist, setAdmissionChecklist] = useState(INITIAL_ADMISSION_CHECKLIST);
  const [documentChecklist, setDocumentChecklist] = useState(INITIAL_DOCUMENT_CHECKLIST);
  const [consents, setConsents] = useState(INITIAL_CONSENTS);
  const [bedroomInventory, setBedroomInventory] = useState(INITIAL_BEDROOM_INVENTORY);
  const [jewelleryItems, setJewelleryItems] = useState([]);
  const [clothingItems, setClothingItems] = useState([]);
  const [propertyItems, setPropertyItems] = useState([]);
  const [safeItems, setSafeItems] = useState([]);
  const [returns, setReturns] = useState(INITIAL_RETURNS);
  const [returnsComments, setReturnsComments] = useState('');
  const [cctvConfirmed, setCctvConfirmed] = useState(false);
  const [declarationItems, setDeclarationItems] = useState({ d1: false, d2: false, d3: false, d4: false });

  // Signature States for each panel
  const [signatures, setSignatures] = useState({
    registers: { ...INITIAL_SIGNATURES },
    returns: { ...INITIAL_SIGNATURES },
    cctv: { ...INITIAL_SIGNATURES },
    declaration: { ...INITIAL_SIGNATURES }
  });

  // Type-to-sign input values
  const [sigNames, setSigNames] = useState({
    registers: { resident: '', staff: '', representative: '', witness: '' },
    returns: { resident: '', staff: '', representative: '', witness: '' },
    cctv: { resident: '', staff: '', representative: '', witness: '' },
    declaration: { resident: '', staff: '', representative: '', witness: '' }
  });

  // Load selected resident's pack data
  useEffect(() => {
    const data = admissionPacks[selectedResident];
    if (data) {
      setAdmissionChecklist(data.admissionChecklist || INITIAL_ADMISSION_CHECKLIST);
      setDocumentChecklist(data.documentChecklist || INITIAL_DOCUMENT_CHECKLIST);
      setConsents(data.consents || INITIAL_CONSENTS);
      setBedroomInventory(data.bedroomInventory || INITIAL_BEDROOM_INVENTORY);
      setJewelleryItems(data.jewelleryItems || []);
      setClothingItems(data.clothingItems || []);
      setPropertyItems(data.propertyItems || []);
      setSafeItems(data.safeItems || []);
      setReturns(data.returns || INITIAL_RETURNS);
      setReturnsComments(data.returnsComments || '');
      setCctvConfirmed(data.cctvConfirmed || false);
      setDeclarationItems(data.declarationItems || { d1: false, d2: false, d3: false, d4: false });
      setSignatures(data.signatures || {
        registers: { ...INITIAL_SIGNATURES },
        returns: { ...INITIAL_SIGNATURES },
        cctv: { ...INITIAL_SIGNATURES },
        declaration: { ...INITIAL_SIGNATURES }
      });
      // Set default input names from saved sigs
      setSigNames({
        registers: {
          resident: data.signatures?.registers?.resident?.name || '',
          staff: data.signatures?.registers?.staff?.name || '',
          representative: data.signatures?.registers?.representative?.name || '',
          witness: data.signatures?.registers?.witness?.name || ''
        },
        returns: {
          resident: data.signatures?.returns?.resident?.name || '',
          staff: data.signatures?.returns?.staff?.name || '',
          representative: data.signatures?.returns?.representative?.name || '',
          witness: data.signatures?.returns?.witness?.name || ''
        },
        cctv: {
          resident: data.signatures?.cctv?.resident?.name || '',
          staff: data.signatures?.cctv?.staff?.name || '',
          representative: data.signatures?.cctv?.representative?.name || '',
          witness: data.signatures?.cctv?.witness?.name || ''
        },
        declaration: {
          resident: data.signatures?.declaration?.resident?.name || '',
          staff: data.signatures?.declaration?.staff?.name || '',
          representative: data.signatures?.declaration?.representative?.name || '',
          witness: data.signatures?.declaration?.witness?.name || ''
        }
      });
    } else {
      // Reset to defaults
      setAdmissionChecklist(INITIAL_ADMISSION_CHECKLIST);
      setDocumentChecklist(INITIAL_DOCUMENT_CHECKLIST);
      setConsents(INITIAL_CONSENTS);
      setBedroomInventory(INITIAL_BEDROOM_INVENTORY);
      setJewelleryItems([]);
      setClothingItems([]);
      setPropertyItems([]);
      setSafeItems([]);
      setReturns(INITIAL_RETURNS);
      setReturnsComments('');
      setCctvConfirmed(false);
      setDeclarationItems({ d1: false, d2: false, d3: false, d4: false });
      setSignatures({
        registers: { ...INITIAL_SIGNATURES },
        returns: { ...INITIAL_SIGNATURES },
        cctv: { ...INITIAL_SIGNATURES },
        declaration: { ...INITIAL_SIGNATURES }
      });
      setSigNames({
        registers: { resident: '', staff: '', representative: '', witness: '' },
        returns: { resident: '', staff: '', representative: '', witness: '' },
        cctv: { resident: '', staff: '', representative: '', witness: '' },
        declaration: { resident: '', staff: '', representative: '', witness: '' }
      });
    }
  }, [selectedResident, admissionPacks]);

  const handleSavePack = () => {
    const packData = {
      admissionChecklist,
      documentChecklist,
      consents,
      bedroomInventory,
      jewelleryItems,
      clothingItems,
      propertyItems,
      safeItems,
      returns,
      returnsComments,
      cctvConfirmed,
      declarationItems,
      signatures
    };
    saveAdmissionPack(selectedResident, packData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleSign = (section, role) => {
    const name = sigNames[section][role];
    if (!name.trim()) return;

    setSignatures(prev => {
      const updated = { ...prev };
      updated[section][role] = {
        name,
        signed: true,
        date: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
      };
      return updated;
    });
  };

  const handleClearSign = (section, role) => {
    setSignatures(prev => {
      const updated = { ...prev };
      updated[section][role] = { name: '', signed: false, date: '' };
      return updated;
    });
    setSigNames(prev => {
      const updated = { ...prev };
      updated[section][role] = '';
      return updated;
    });
  };

  const handleAddRegisterRow = (regType) => {
    const newRow = { id: Date.now(), item: '', desc: '', qty: 1, cond: 'Good', dateIn: new Date().toISOString().split('T')[0], dateOut: '' };
    if (regType === 'jewellery') setJewelleryItems(prev => [...prev, newRow]);
    if (regType === 'clothing') setClothingItems(prev => [...prev, newRow]);
    if (regType === 'property') setPropertyItems(prev => [...prev, newRow]);
    if (regType === 'safe') setSafeItems(prev => [...prev, newRow]);
  };

  const handleRemoveRegisterRow = (regType, rowId) => {
    if (regType === 'jewellery') setJewelleryItems(prev => prev.filter(r => r.id !== rowId));
    if (regType === 'clothing') setClothingItems(prev => prev.filter(r => r.id !== rowId));
    if (regType === 'property') setPropertyItems(prev => prev.filter(r => r.id !== rowId));
    if (regType === 'safe') setSafeItems(prev => prev.filter(r => r.id !== rowId));
  };

  const handleUpdateRegisterRow = (regType, rowId, field, value) => {
    const update = prev => prev.map(r => r.id === rowId ? { ...r, [field]: value } : r);
    if (regType === 'jewellery') setJewelleryItems(update);
    if (regType === 'clothing') setClothingItems(update);
    if (regType === 'property') setPropertyItems(update);
    if (regType === 'safe') setSafeItems(update);
  };

  // Render typable 4-party signature block
  const renderSignatureBlock = (section) => {
    const roles = [
      { id: 'resident', label: 'Resident Signature' },
      { id: 'staff', label: 'Staff Signature' },
      { id: 'representative', label: 'Representative/LPA Signature' },
      { id: 'witness', label: 'Witness Signature' }
    ];

    return (
      <div className="mt-8 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-900/30">
        <h4 className="text-xs font-black text-slate-550 dark:text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-brand-500" /> Complete Verification Signatures
        </h4>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {roles.map(r => {
            const sig = signatures[section][r.id];
            return (
              <div key={r.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900 flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">{r.label}</span>
                  {sig.signed ? (
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2.5 text-center">
                      <span className="font-serif italic text-emerald-800 dark:text-emerald-300 font-extrabold text-sm block">
                        {sig.name}
                      </span>
                      <div className="flex items-center justify-center gap-1 text-[8px] font-bold text-emerald-600 dark:text-emerald-400 mt-1 uppercase tracking-wide">
                        <Check className="w-3 h-3 stroke-[3]" /> Signed
                      </div>
                      <span className="text-[8px] text-slate-400 dark:text-slate-500 block mt-0.5">{sig.date}</span>
                    </div>
                  ) : (
                    <input
                      type="text"
                      placeholder="Type name to sign..."
                      value={sigNames[section][r.id]}
                      onChange={(e) => setSigNames(prev => {
                        const updated = { ...prev };
                        updated[section][r.id] = e.target.value;
                        return updated;
                      })}
                      className="w-full text-xs font-semibold h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-955 px-2.5 outline-none focus:border-brand-500"
                    />
                  )}
                </div>
                <div className="mt-3 flex justify-end">
                  {sig.signed ? (
                    <button
                      onClick={() => handleClearSign(section, r.id)}
                      className="text-[9px] font-bold text-red-500 hover:text-red-600 uppercase tracking-wider"
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSign(section, r.id)}
                      disabled={!sigNames[section][r.id].trim()}
                      className="h-7 px-3 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-lg text-[9px] font-extrabold uppercase tracking-widest transition-all"
                    >
                      E-Sign
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in p-1 text-slate-800 dark:text-slate-100 print:bg-white print:text-black">
      {/* ─── HEADER PANEL ─── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between border-b border-slate-150 dark:border-slate-850 pb-5 print:hidden">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-brand-50 dark:bg-brand-950/30 text-brand-600 flex items-center justify-center border border-brand-200/50">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
              <span>Resident Onboarding Pack</span>
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-400 font-black uppercase tracking-wider px-2 py-0.5 rounded">
                SWAN CARE HOME
              </span>
              <p className="text-xs text-slate-500 font-semibold">Digitized CQC-compliant admission records and consent files.</p>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold mr-2">
            <span className="text-slate-400">Select Resident:</span>
            <select
              value={selectedResident}
              onChange={(e) => setSelectedResident(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold outline-none focus:border-brand-500 cursor-pointer"
            >
              {RESIDENTS.map(r => (
                <option key={r.id} value={r.id}>{r.name} (Room {r.room})</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => window.print()}
            className="h-9 px-3 rounded-xl text-xs font-extrabold bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all border border-slate-250 dark:border-slate-750 flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Printer className="h-4 w-4" />
            <span>Print / PDF</span>
          </button>

          <button
            onClick={handleSavePack}
            className="h-9 px-4 rounded-xl text-xs font-extrabold bg-brand-600 hover:bg-brand-500 text-white transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-brand-500/10"
          >
            <CheckCircle2 className="h-4 w-4 stroke-[3]" />
            <span>Save All Forms</span>
          </button>
        </div>
      </div>

      {/* Floating Save Alert */}
      {isSaved && (
        <div className="fixed bottom-6 right-6 bg-emerald-600 text-white font-extrabold text-xs tracking-wider uppercase px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 z-50 animate-bounce">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Admission Pack Saved Successfully!</span>
        </div>
      )}

      {/* ─── TAB NAVIGATION ─── */}
      <div className="flex border-b border-slate-200 dark:border-slate-850 text-xs font-bold gap-1 overflow-x-auto whitespace-nowrap pb-1 print:hidden">
        {[
          { id: 'welcome', label: 'Welcome Letter', icon: Heart },
          { id: 'checklist', label: 'Admission Checklist', icon: ClipboardList },
          { id: 'docs', label: 'Documents Check', icon: FileText },
          { id: 'consent', label: 'Consent Grid', icon: ShieldCheck },
          { id: 'bedroom', label: 'Bedroom Inventory', icon: Home },
          { id: 'registers', label: 'Property Registers', icon: Users },
          { id: 'returns', label: 'Returns checklist', icon: Trash2 },
          { id: 'cctv', label: 'CCTV & GDPR', icon: Lock },
          { id: 'declaration', label: 'Declaration', icon: CheckCircle2 }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 px-3 relative transition-all flex items-center gap-1.5 ${
              activeTab === tab.id ? 'text-[#2e6559] dark:text-[#3a8273]' : 'text-slate-400 hover:text-slate-655'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
            {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2e6559] dark:bg-[#3a8273]" />}
          </button>
        ))}
      </div>

      {/* ─── TAB CONTENTS ─── */}
      <div className="mt-4 glass-card bg-white dark:bg-slate-950 p-6 md:p-8 rounded-3xl border border-slate-200/60 dark:border-slate-850/80 shadow-md">
        
        {/* 1. WELCOME TAB */}
        {activeTab === 'welcome' && (
          <div className="space-y-6 max-w-3xl mx-auto font-sans leading-relaxed">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-4 text-center">
              <h2 className="text-lg font-black text-brand-600 uppercase tracking-widest">AS Care Services Ltd</h2>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mt-1">Swan Care Home</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">Resident Admission Pack</p>
            </div>

            <div className="space-y-4 text-slate-650 dark:text-slate-300 text-sm">
              <h4 className="font-extrabold text-base text-slate-900 dark:text-white">Welcome to Swan Care Home</h4>
              <p>Dear Resident, Family Member or Representative,</p>
              <p>On behalf of everyone at Swan Care Home, we would like to extend a warm welcome.</p>
              <p>We understand that moving into a care home is an important life event, and our aim is to make this transition as comfortable, reassuring and positive as possible. We are committed to providing a safe, caring and homely environment where every resident is treated with dignity, compassion and respect.</p>
              <p>At Swan Care Home we recognise that every person is unique. We provide person-centred care that reflects each resident's individual wishes, preferences, cultural background, beliefs and life experiences. Our team works closely with residents, relatives and healthcare professionals to ensure care is tailored to individual needs while promoting independence, choice and wellbeing.</p>
              <p>Our experienced staff provide 24-hour support in a welcoming environment, encouraging residents to maintain their independence, participate in meaningful activities and enjoy the highest possible quality of life.</p>
              <p>If you have any questions please speak to any member of our team.</p>
              
              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Kind regards,</p>
                  <p className="font-black text-brand-600 uppercase mt-1 tracking-wider">Registered Manager</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-500">AS Care Services Ltd</p>
                  <p className="text-slate-400">Swan Care Home</p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 mt-8">
              <div className="border border-slate-150 dark:border-slate-850 rounded-2xl p-5 bg-slate-50/20">
                <h4 className="font-extrabold text-sm text-[#2e6559] uppercase tracking-wider mb-3">Our Core Values</h4>
                <ul className="text-xs space-y-2 text-slate-600 dark:text-slate-400 list-disc list-inside">
                  <li>Treat every resident with dignity and respect</li>
                  <li>Provide safe, compassionate person-centred care</li>
                  <li>Promote independence and choice</li>
                  <li>Respect privacy, individuality and diversity</li>
                  <li>Work in partnership with families</li>
                  <li>Listen to feedback & Continuous improvement</li>
                  <li>Support wellbeing & Maintain a safe home</li>
                  <li>Comply with CQC regulations</li>
                </ul>
              </div>

              <div className="border border-slate-150 dark:border-slate-850 rounded-2xl p-5 bg-slate-50/20">
                <h4 className="font-extrabold text-sm text-[#2e6559] uppercase tracking-wider mb-3">Our Services Provided</h4>
                <ul className="text-xs space-y-2 text-slate-600 dark:text-slate-400 list-disc list-inside">
                  <li>24-hour residential & Personal care</li>
                  <li>Dementia-friendly care</li>
                  <li>Medication management & Nutritional support</li>
                  <li>Healthcare liaison (GP/District nurse)</li>
                  <li>Hairdressing & Chiropody services</li>
                  <li>Laundry & Housekeeping</li>
                  <li>Religious & cultural support</li>
                  <li>End of life care & Regular reviews</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 2. ADMISSION CHECKLIST TAB */}
        {activeTab === 'checklist' && (
          <div className="space-y-5 max-w-4xl mx-auto">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">Resident Admission Checklist</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Ensure all standard onboarding requirements are verified</p>
            </div>

            <div className="overflow-x-auto border border-slate-150 dark:border-slate-850 rounded-2xl text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                    <th className="p-3 pl-6">Admission Requirement</th>
                    <th className="p-3 text-center w-36">Completed</th>
                    <th className="p-3 w-48">Initials / Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-350">
                  {admissionChecklist.map((ac, idx) => (
                    <tr key={ac.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/10">
                      <td className="p-3 pl-6 font-bold text-slate-900 dark:text-white">{ac.requirement}</td>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={ac.completed}
                          onChange={(e) => setAdmissionChecklist(prev => prev.map(item => item.id === ac.id ? { ...item, completed: e.target.checked } : item))}
                          className="h-4.5 w-4.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          placeholder="Staff Initials"
                          value={ac.initials}
                          onChange={(e) => setAdmissionChecklist(prev => prev.map(item => item.id === ac.id ? { ...item, initials: e.target.value } : item))}
                          className="w-full text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2.5 outline-none focus:border-brand-500"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. DOCUMENT CHECKLIST TAB */}
        {activeTab === 'docs' && (
          <div className="space-y-5 max-w-4xl mx-auto">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">Admission Document Checklist</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Tick off the files registered to this resident dossier</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {documentChecklist.map((dc) => (
                <div 
                  key={dc.id} 
                  onClick={() => setDocumentChecklist(prev => prev.map(item => item.id === dc.id ? { ...item, completed: !item.completed } : item))}
                  className={`border rounded-xl p-3.5 flex items-center justify-between cursor-pointer transition-all select-none ${
                    dc.completed 
                      ? 'border-brand-500 bg-brand-50/10 dark:bg-brand-950/10' 
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-250 truncate pr-3">{dc.document}</span>
                  <div className={`h-5 w-5 rounded border flex items-center justify-center shrink-0 transition-all ${
                    dc.completed 
                      ? 'border-brand-500 bg-brand-600 text-white' 
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}>
                    {dc.completed && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. CONSENTS GRID TAB */}
        {activeTab === 'consent' && (
          <div className="space-y-5 max-w-4xl mx-auto">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">Comprehensive Resident Consent Form</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Formal resident permissions regarding treatment and data storage</p>
            </div>

            <div className="overflow-x-auto border border-slate-150 dark:border-slate-850 rounded-2xl text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                    <th className="p-3 pl-6">Consent Area</th>
                    <th className="p-3 text-center w-28">Yes (Consent)</th>
                    <th className="p-3 text-center w-28">No (Refused)</th>
                    <th className="p-3 text-center w-28">N/A</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-350">
                  {consents.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/10">
                      <td className="p-3 pl-6 font-bold text-slate-900 dark:text-white">{c.area}</td>
                      {['Yes', 'No', 'N/A'].map(opt => (
                        <td key={opt} className="p-3 text-center">
                          <input
                            type="radio"
                            name={`consent_${c.id}`}
                            checked={c.value === opt}
                            onChange={() => setConsents(prev => prev.map(item => item.id === c.id ? { ...item, value: opt } : item))}
                            className="h-4 w-4 text-brand-600 focus:ring-brand-500 cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. BEDROOM INVENTORY TAB */}
        {activeTab === 'bedroom' && (
          <div className="space-y-5 max-w-4xl mx-auto">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">Bedroom Property Inventory Checklist</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Inspect and register the contents and fixtures of the bedroom</p>
            </div>

            <div className="overflow-x-auto border border-slate-150 dark:border-slate-850 rounded-2xl text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                    <th className="p-3 pl-6 w-56">Item Description</th>
                    <th className="p-3 text-center w-28">Present</th>
                    <th className="p-3">Comments / Observations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-350">
                  {bedroomInventory.map((bi) => (
                    <tr key={bi.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/10">
                      <td className="p-3 pl-6 font-bold text-slate-900 dark:text-white">{bi.item}</td>
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={bi.present}
                          onChange={(e) => setBedroomInventory(prev => prev.map(item => item.id === bi.id ? { ...item, present: e.target.checked } : item))}
                          className="h-4.5 w-4.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          placeholder="e.g. Good condition, no scratches"
                          value={bi.comments}
                          onChange={(e) => setBedroomInventory(prev => prev.map(item => item.id === bi.id ? { ...item, comments: e.target.value } : item))}
                          className="w-full text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2.5 outline-none focus:border-brand-500"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. PROPERTY REGISTERS TAB */}
        {activeTab === 'registers' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-black text-base text-slate-900 dark:text-white">Resident Property Registers</h3>
                <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Record valuble jewelry, clothing, or cash stored on site</p>
              </div>

              {/* Sub tabs for categories */}
              <div className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl border dark:border-slate-800 w-fit text-xs font-bold shrink-0">
                {[
                  { id: 'jewellery', label: 'Jewellery' },
                  { id: 'clothing', label: 'Clothing' },
                  { id: 'property', label: 'Other Property' },
                  { id: 'safe', label: 'Safe Contents' }
                ].map(r => (
                  <button
                    key={r.id}
                    onClick={() => setRegisterTab(r.id)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      registerTab === r.id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-400'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Register Table rendering */}
            {(() => {
              let items = jewelleryItems;
              let title = "Jewellery Register";
              if (registerTab === 'clothing') { items = clothingItems; title = "Clothing Register"; }
              if (registerTab === 'property') { items = propertyItems; title = "Other Property Register"; }
              if (registerTab === 'safe') { items = safeItems; title = "Safe Contents Register"; }

              return (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{title}</span>
                    <button
                      onClick={() => handleAddRegisterRow(registerTab)}
                      className="h-8 px-3 rounded-lg text-[10px] font-black bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 transition-all flex items-center gap-1 border border-brand-200/50"
                    >
                      <Plus className="w-3.5 h-3.5" /> ADD ITEM ROW
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-slate-150 dark:border-slate-850 rounded-2xl text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-450 uppercase font-black tracking-wider text-[10px]">
                          <th className="p-3 pl-5">Item description</th>
                          <th className="p-3 w-20 text-center">Qty</th>
                          <th className="p-3 w-40">Condition</th>
                          <th className="p-3 w-36">Date In</th>
                          <th className="p-3 w-36">Date Out (If returned)</th>
                          <th className="p-3 w-14 text-center">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-700 dark:text-slate-350">
                        {items.map(row => (
                          <tr key={row.id}>
                            <td className="p-3">
                              <input
                                type="text"
                                placeholder="Gold ring with red stone"
                                value={row.item}
                                onChange={(e) => handleUpdateRegisterRow(registerTab, row.id, 'item', e.target.value)}
                                className="w-full text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2.5 outline-none focus:border-brand-500"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <input
                                type="number"
                                min="1"
                                value={row.qty}
                                onChange={(e) => handleUpdateRegisterRow(registerTab, row.id, 'qty', parseInt(e.target.value) || 1)}
                                className="w-14 text-center text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2.5 outline-none focus:border-brand-500"
                              />
                            </td>
                            <td className="p-3">
                              <select
                                value={row.cond}
                                onChange={(e) => handleUpdateRegisterRow(registerTab, row.id, 'cond', e.target.value)}
                                className="w-full text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2 outline-none focus:border-brand-500"
                              >
                                <option value="Good">Good / New</option>
                                <option value="Fair">Fair / Worn</option>
                                <option value="Poor">Poor / Scratched</option>
                                <option value="Damaged">Damaged</option>
                              </select>
                            </td>
                            <td className="p-3">
                              <input
                                type="date"
                                value={row.dateIn}
                                onChange={(e) => handleUpdateRegisterRow(registerTab, row.id, 'dateIn', e.target.value)}
                                className="w-full text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2 outline-none focus:border-brand-500"
                              />
                            </td>
                            <td className="p-3">
                              <input
                                type="date"
                                value={row.dateOut}
                                onChange={(e) => handleUpdateRegisterRow(registerTab, row.id, 'dateOut', e.target.value)}
                                className="w-full text-xs font-semibold h-8 rounded-lg border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 px-2 outline-none focus:border-brand-500"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => handleRemoveRegisterRow(registerTab, row.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {items.length === 0 && (
                          <tr>
                            <td colSpan="6" className="py-8 text-center text-slate-400 font-bold italic">
                              No items registered. Click "+ ADD ITEM ROW" to register property.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {renderSignatureBlock('registers')}
          </div>
        )}

        {/* 7. PROPERTY RETURNED TAB */}
        {activeTab === 'returns' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white">Property Returned Form</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Tick off items returned to resident or family representative upon discharge/departure</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {returns.map((ret) => (
                <div key={ret.id} className="border border-slate-150 dark:border-slate-850 rounded-2xl p-4 bg-white dark:bg-slate-900 space-y-2 flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-white block">{ret.item}</span>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={ret.returned}
                        onChange={(e) => setReturns(prev => prev.map(item => item.id === ret.id ? { ...item, returned: e.target.checked } : item))}
                        className="h-4.5 w-4.5 text-brand-600 focus:ring-brand-500 rounded border-slate-300"
                      />
                      <span>Returned</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={ret.na}
                        onChange={(e) => setReturns(prev => prev.map(item => item.id === ret.id ? { ...item, na: e.target.checked } : item))}
                        className="h-4.5 w-4.5 text-slate-600 focus:ring-slate-500 rounded border-slate-300"
                      />
                      <span>N/A</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-550 block uppercase">Outstanding Items / Comments</label>
              <textarea
                placeholder="List any remaining items to return or notes regarding returned property..."
                value={returnsComments}
                onChange={(e) => setReturnsComments(e.target.value)}
                rows="3"
                className="w-full text-xs font-semibold rounded-xl border border-slate-205 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 p-3 outline-none focus:border-brand-500"
              />
            </div>

            {renderSignatureBlock('returns')}
          </div>
        )}

        {/* 8. CCTV & PRIVACY AGREEMENT */}
        {activeTab === 'cctv' && (
          <div className="space-y-6 max-w-3xl mx-auto font-sans leading-relaxed">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-black text-base text-slate-900 dark:text-white">CCTV, Confidentiality and Information Sharing</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Review data privacy rules and confirm acceptance</p>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-355 bg-slate-50/20 dark:bg-slate-900/10 border border-slate-150 dark:border-slate-850 p-5 rounded-2xl">
              <div>
                <h4 className="font-extrabold text-sm text-[#2e6559] uppercase tracking-wider mb-1">CCTV Monitoring</h4>
                <p>Swan Care Home operates Closed Circuit Television (CCTV) within communal areas only to help maintain the safety, security and wellbeing of residents, visitors, staff and the premises. CCTV is not installed within residents' bedrooms, bathrooms, toilets or any other area where a person would reasonably expect complete privacy.</p>
                <p className="mt-2">Access to CCTV recordings is strictly controlled and limited to the Nominated Individual. Recordings are normally retained for 7 days, after which they are automatically overwritten unless needed for legal or safeguarding procedures.</p>
              </div>

              <div>
                <h4 className="font-extrabold text-sm text-[#2e6559] uppercase tracking-wider mb-1 mt-3">Confidentiality and Information Sharing</h4>
                <p>Swan Care Home is committed to protecting your privacy and ensuring that all personal information is handled confidentially and securely. Information will only be shared with authorized staff and statutory healthcare bodies (GPs, Hospitals, District Nurses, local authority, CQC) to deliver proper and safe care.</p>
                <p className="mt-2">All personal data is processed in accordance with the UK General Data Protection Regulation (UK GDPR), Data Protection Act 2018, and Mental Capacity Act 2005.</p>
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-brand-500/20 bg-brand-500/5 p-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={cctvConfirmed}
                onChange={(e) => setCctvConfirmed(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 mt-0.5"
              />
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="font-extrabold text-slate-900 dark:text-white block uppercase tracking-wider text-[10px]">Confirm Acceptance</span>
                I confirm that the above information regarding CCTV, confidentiality, information sharing and data protection has been explained to me in a way that I understand. I have had the opportunity to ask questions before providing my consent.
              </div>
            </label>

            {renderSignatureBlock('cctv')}
          </div>
        )}

        {/* 9. DECLARATION TAB */}
        {activeTab === 'declaration' && (
          <div className="space-y-6 max-w-3xl mx-auto font-sans leading-relaxed">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-black text-base text-slate-900 dark:text-white">Resident / Representative Declaration</h3>
              <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider">Final onboarding sign-off and declarations checklist</p>
            </div>

            <div className="space-y-3">
              {[
                { key: 'd1', label: 'I confirm that I have received, read (or had read and explained to me), and fully understand the contents of this Resident Admission Pack (Pages 1–14).' },
                { key: 'd2', label: 'I confirm that all information has been explained to me in a way that I understand, and any questions I had have been answered to my satisfaction.' },
                { key: 'd3', label: 'I understand the services provided, fees and funding arrangements, consents, and policies outlined in this pack.' },
                { key: 'd4', label: 'I acknowledge that I have been given sufficient time to consider the information and that a copy of this document has been provided to me or my representative.' }
              ].map(d => (
                <div 
                  key={d.key} 
                  onClick={() => setDeclarationItems(prev => ({ ...prev, [d.key]: !prev[d.key] }))}
                  className={`border rounded-xl p-4 flex items-start gap-3 cursor-pointer select-none transition-all ${
                    declarationItems[d.key] 
                      ? 'border-brand-500 bg-brand-50/10 dark:bg-brand-950/10' 
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className={`h-5 w-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    declarationItems[d.key] 
                      ? 'border-brand-500 bg-brand-600 text-white' 
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}>
                    {declarationItems[d.key] && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-355">{d.label}</span>
                </div>
              ))}
            </div>

            {renderSignatureBlock('declaration')}
          </div>
        )}
        
      </div>
    </div>
  );
};

export default ResidentAdmissionPack;
