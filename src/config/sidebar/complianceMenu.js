import { 
  LayoutDashboard, FileCheck, Eye, ClipboardList, Activity, Stethoscope, 
  BookOpen, ShieldAlert, AlertTriangle, FileWarning, BarChart2, ClipboardCheck
} from 'lucide-react';

export const complianceMenu = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  {
    id: 'quality-compliance',
    label: 'Quality & Compliance',
    icon: FileCheck,
    isExpandable: true,
    submenu: [
      // { id: 'governance-hub', label: 'Governance Hub' },
      // { id: 'compliance-board', label: 'Compliance Board' },
      // { id: 'audits', label: 'Audit Dashboard' },
      // { id: 'audit-fire', label: 'Fire Audit' },
      // { id: 'audit-medication', label: 'Medication Audit' },
      // { id: 'audit-cleaning', label: 'Cleaning Audit' },
      // { id: 'audit-kitchen', label: 'Kitchen Audit' },
      { id: 'embedded-documents', label: 'Embedded Sheets & Forms' },
      { id: 'cqc-audit-planner', label: 'CQC Audit Planner' },
      { id: 'statutory-notifications', label: 'Statutory Notifications' },
      { id: 'email-sandbox', label: 'Email Dispatcher' },
      { id: 'handover-allocation', label: 'Handover & Allocation' }
    ]
  },
  { id: 'observation', label: 'Observation', icon: Eye },
  { id: 'care-planning', label: 'Care Planning', icon: ClipboardList },
  { id: 'carer-tasks', label: 'Carer Tasks', icon: ClipboardCheck },
  { id: 'dependency-tool', label: 'Staffing Dependency', icon: Activity },
  { id: 'malnutrition-tracker', label: 'Malnutrition Tracker', icon: Stethoscope },
  { id: 'policies-training', label: 'Policies & SOPs', icon: BookOpen },
  { id: 'fire-compliance', label: 'Fire & Compliance', icon: ShieldAlert },
  {
    id: 'safeguarding-hub',
    label: 'Safeguarding',
    icon: AlertTriangle,
    isExpandable: true,
    submenu: [
      { id: 'safeguarding', label: 'Safeguarding Hub' },
      { id: 'incidents', label: 'Incident Reporting' },
      { id: 'concerns', label: 'Concerns' },
      { id: 'complaints', label: 'Complaints' }
    ]
  }
];
