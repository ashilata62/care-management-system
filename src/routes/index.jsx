import React, { lazy, Suspense } from 'react';
import { useApp } from '../context/AppContext';

// Shared Utilities
const AccessDenied = lazy(() => import('../modules/shared/AccessDenied'));

// --- ADMIN MODULE IMPORTS ---
const AdminDashboard = lazy(() => import('../modules/admin/AdminDashboard'));
const VerificationAuditLog = lazy(() => import('../modules/admin/VerificationAuditLog'));
const AdminEmployees = lazy(() => import('../modules/admin/Employees'));
const AdminRotaCalendar = lazy(() => import('../modules/admin/RotaCalendar'));
const AdminRotaManagement = lazy(() => import('../modules/admin/RotaManagement'));
const AdminDayNotes = lazy(() => import('../modules/admin/DayNotes'));
const AdminAttendance = lazy(() => import('../modules/admin/Attendance'));
const AdminLeave = lazy(() => import('../modules/admin/Leave'));
const AdminPayroll = lazy(() => import('../modules/admin/Payroll'));
const AdminReports = lazy(() => import('../modules/admin/Reports'));
const AdminVisitorTablet = lazy(() => import('../modules/admin/VisitorTablet'));
const AdminAuditDashboard = lazy(() => import('../modules/admin/AuditDashboard'));
const AdminObservationManagement = lazy(() => import('../modules/admin/ObservationManagement'));
const AdminCompetencyManagement = lazy(() => import('../modules/admin/CompetencyManagement'));
const AdminSettings = lazy(() => import('../modules/admin/Settings'));
const AdminDocumentTemplates = lazy(() => import('../modules/admin/DocumentTemplates'));

// --- KITCHEN IMPORT ---
const KitchenPaperwork = lazy(() => import('../modules/kitchen/KitchenPaperwork'));

// --- CARE PLANNING IMPORT ---
const CarePlanningDashboard = lazy(() => import('../modules/care-planning/CarePlanningDashboard'));
const PoliciesAndTraining = lazy(() => import('../modules/shared/PoliciesAndTraining'));
const IncidentReporting = lazy(() => import('../modules/shared/IncidentReporting'));
const FireComplianceDashboard = lazy(() => import('../modules/compliance/FireComplianceDashboard'));
const DependencyTool = lazy(() => import('../modules/care-planning/components/DependencyTool'));
const MedicationRoomCleaning = lazy(() => import('../modules/shared/MedicationRoomCleaning'));
const MalnutritionTracker = lazy(() => import('../modules/care-planning/components/MalnutritionTracker'));
const CarerTaskScheduler = lazy(() => import('../modules/care-planning/components/CarerTaskScheduler'));
const EmailSandbox = lazy(() => import('../modules/shared/EmailSandbox'));

// --- HR MODULE IMPORTS ---
const HRDashboard = lazy(() => import('../modules/hr/HRDashboard'));
const HREmployees = lazy(() => import('../modules/hr/Employees'));
const HRLeave = lazy(() => import('../modules/hr/Leave'));
const HRPayroll = lazy(() => import('../modules/hr/Payroll'));
const HRRotaCalendar = lazy(() => import('../modules/hr/RotaCalendar'));
const HRRotaManagement = lazy(() => import('../modules/hr/RotaManagement'));
const HRDayNotes = lazy(() => import('../modules/hr/DayNotes'));
const HRAttendance = lazy(() => import('../modules/hr/Attendance'));
const HRCompetencyManagement = lazy(() => import('../modules/hr/CompetencyManagement'));
const HRSettings = lazy(() => import('../modules/hr/Settings'));
const HRDocumentTemplates = lazy(() => import('../modules/hr/DocumentTemplates'));

// --- COMPLIANCE MODULE IMPORTS ---
const ComplianceAuditDashboard = lazy(() => import('../modules/compliance/AuditDashboard'));
const ComplianceRotaCalendar = lazy(() => import('../modules/compliance/RotaCalendar'));
const ComplianceRotaManagement = lazy(() => import('../modules/compliance/RotaManagement'));
const ComplianceDayNotes = lazy(() => import('../modules/compliance/DayNotes'));
const ComplianceAttendance = lazy(() => import('../modules/compliance/Attendance'));
const ComplianceObservationManagement = lazy(() => import('../modules/compliance/ObservationManagement'));
const ComplianceCompetencyManagement = lazy(() => import('../modules/compliance/CompetencyManagement'));
const ComplianceSettings = lazy(() => import('../modules/compliance/Settings'));

// --- MANAGER MODULE IMPORTS ---
const ManagerDashboard = lazy(() => import('../modules/manager/ManagerDashboard'));
const DocumentVerification = lazy(() => import('../modules/manager/DocumentVerification'));
const ManagerEmployees = lazy(() => import('../modules/manager/Employees'));
const ManagerRotaCalendar = lazy(() => import('../modules/manager/RotaCalendar'));
const ManagerRotaManagement = lazy(() => import('../modules/manager/RotaManagement'));
const ManagerDayNotes = lazy(() => import('../modules/manager/DayNotes'));
const ManagerAttendance = lazy(() => import('../modules/manager/Attendance'));
const ManagerLeave = lazy(() => import('../modules/manager/Leave'));
const ManagerPayroll = lazy(() => import('../modules/manager/Payroll'));
const ManagerAuditDashboard = lazy(() => import('../modules/manager/AuditDashboard'));
const ManagerObservationManagement = lazy(() => import('../modules/manager/ObservationManagement'));
const ManagerCompetencyManagement = lazy(() => import('../modules/manager/CompetencyManagement'));
const ManagerSettings = lazy(() => import('../modules/manager/Settings'));

// --- EMPLOYEE MODULE IMPORTS ---
const EmployeeDashboard = lazy(() => import('../modules/employee/EmployeeDashboard'));
const MyDocuments = lazy(() => import('../modules/employee/MyDocuments'));
const EmployeeRotaCalendar = lazy(() => import('../modules/employee/RotaCalendar'));
const EmployeeRotaManagement = lazy(() => import('../modules/employee/RotaManagement'));
const EmployeeDayNotes = lazy(() => import('../modules/employee/DayNotes'));
const EmployeeAttendance = lazy(() => import('../modules/employee/Attendance'));
const EmployeeLeave = lazy(() => import('../modules/employee/Leave'));
const EmployeePayroll = lazy(() => import('../modules/employee/Payroll'));
const EmployeeObservationManagement = lazy(() => import('../modules/employee/ObservationManagement'));
const EmployeeCompetencyManagement = lazy(() => import('../modules/employee/CompetencyManagement'));
const EmployeeSettings = lazy(() => import('../modules/employee/Settings'));

// --- RECEPTIONIST MODULE IMPORTS ---
const VisitorTablet = lazy(() => import('../modules/receptionist/VisitorTablet'));
const ReceptionistSettings = lazy(() => import('../modules/receptionist/Settings'));

// --- NEW FEATURES IMPORTS ---
const ECMLive = lazy(() => import('../modules/operations/ECMLive'));
const QRSecure = lazy(() => import('../modules/operations/QRSecure'));
const Messages = lazy(() => import('../modules/operations/Messages'));
// const ClientRegister = lazy(() => import('../modules/clients/ClientRegister'));
// const ClientSchedules = lazy(() => import('../modules/clients/ClientSchedules'));
const ResidentRegister = lazy(() => import('../modules/clients/ResidentRegister'));
const ResidentSchedules = lazy(() => import('../modules/clients/ResidentSchedules'));
const MARChart = lazy(() => import('../modules/clients/MARChart'));
const CareNotes = lazy(() => import('../modules/clients/CareNotes'));
const ClinicalObservations = lazy(() => import('../modules/clients/ClinicalObservations'));
const LegalCapacity = lazy(() => import('../modules/clients/LegalCapacity'));
const EndOfLife = lazy(() => import('../modules/clients/EndOfLife'));
const TrainingMatrix = lazy(() => import('../modules/workforce/TrainingMatrix'));
const Supervisions = lazy(() => import('../modules/workforce/Supervisions'));
const DBSVetting = lazy(() => import('../modules/workforce/DBSVetting'));
const VisitApproval = lazy(() => import('../modules/finance/VisitApproval'));
const Invoices = lazy(() => import('../modules/finance/Invoices'));
const Contracts = lazy(() => import('../modules/finance/Contracts'));
const GovernanceHub = lazy(() => import('../modules/compliance/GovernanceHub'));
const ComplianceBoard = lazy(() => import('../modules/compliance/ComplianceBoard'));
const StatutoryNotifications = lazy(() => import('../modules/compliance/StatutoryNotifications'));
const SafeguardingHub = lazy(() => import('../modules/safeguarding/SafeguardingHub'));
const Concerns = lazy(() => import('../modules/safeguarding/Concerns'));
const Complaints = lazy(() => import('../modules/safeguarding/Complaints'));
// const ClientRecordsHub = lazy(() => import('../modules/clients/ClientRecordsHub'));
const ResidentRecordsHub = lazy(() => import('../modules/clients/ResidentRecordsHub'));
const HandoverAllocation = lazy(() => import('../modules/operations/HandoverAllocation'));
const EmbeddedDocuments = lazy(() => import('../modules/compliance/EmbeddedDocuments'));
const CQCAuditPlanner = lazy(() => import('../modules/compliance/CQCAuditPlanner'));


    const SuspenseWrapper = ({ children }) => (
      <Suspense fallback={<div className="p-8 flex justify-center items-center h-full w-full"><div className="animate-pulse flex flex-col items-center gap-4"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div><p className="text-sm text-slate-500 font-bold">Loading Module...</p></div></div>}>
        {children}
      </Suspense>
    );

export const AppRouter = () => {

  const { currentRole, currentView } = useApp();

  // 1. RECEPTIONIST ROLE ROUTING
  if (currentRole === 'Receptionist') {
    return <SuspenseWrapper>{(() => {
      switch (currentView) {
        case 'dashboard':
        case 'visitor-tablet':
          return <VisitorTablet />;
        case 'settings':
          return <ReceptionistSettings />;
        case 'ecm-live': return <ECMLive />;
        case 'qr-secure': return <QRSecure />;
        case 'messages': return <Messages />;
        case 'client-records': return <ResidentRecordsHub />;
        case 'training-matrix': return <TrainingMatrix />;
        case 'supervisions': return <Supervisions />;
        case 'dbs-vetting': return <DBSVetting />;
        case 'visit-approval': return <VisitApproval />;
        case 'invoices': return <Invoices />;
        case 'contracts': return <Contracts />;
        case 'governance-hub': return <GovernanceHub />;
        case 'compliance-board': return <ComplianceBoard />;
        case 'statutory-notifications': return <StatutoryNotifications />;
        case 'embedded-documents': return <EmbeddedDocuments />;
        case 'cqc-audit-planner': return <CQCAuditPlanner />;
        case 'safeguarding': return <SafeguardingHub />;
        case 'concerns': return <Concerns />;
        case 'complaints': return <Complaints />;
        case 'carer-tasks': return <CarerTaskScheduler />;
        default:
          return <VisitorTablet />;
      }
    })()}</SuspenseWrapper>;
  }

  // 2. EMPLOYEE ROLE ROUTING
  if (currentRole === 'Employee') {
    return <SuspenseWrapper>{(() => {
      switch (currentView) {
        case 'dashboard':
        case 'employee-dashboard':
          return <EmployeeDashboard />;
        case 'rota':
        case 'employee-rota':
          return <EmployeeRotaCalendar />;
        case 'shift-planning':
          return <EmployeeRotaManagement />;
        case 'day-notes':
          return <EmployeeDayNotes />;
        case 'attendance':
          return <EmployeeAttendance />;
        case 'my-documents':
        case 'document-templates':
          return <MyDocuments />;
        case 'leave':
        case 'employee-leave':
          return <EmployeeLeave />;
        case 'payroll':
          return <EmployeePayroll />;
        case 'observation':
          return <EmployeeObservationManagement />;
        case 'competency':
          return <EmployeeCompetencyManagement />;
        case 'settings':
          return <EmployeeSettings />;
        case 'care-planning':
          return <CarePlanningDashboard />;
        case 'policies-training':
          return <PoliciesAndTraining />;
        case 'incidents':
          return <IncidentReporting userRole="Employee" />;
        case 'messages':
          return <Messages />;
        case 'carer-tasks':
          return <CarerTaskScheduler />;
        case 'malnutrition-tracker':
          return <MalnutritionTracker />;
        case 'fire-compliance':
          return <FireComplianceDashboard />;
        case 'embedded-documents':
          return <EmbeddedDocuments />;
        case 'cqc-audit-planner':
          return <CQCAuditPlanner />;
        case 'audits':
          return <AdminAuditDashboard />;
        default:
          return <EmployeeDashboard />;
      }
    })()}</SuspenseWrapper>;
  }

  // 3. HR ROLE ROUTING
  if (currentRole === 'HR') {
    return <SuspenseWrapper>{(() => {
      switch (currentView) {
        case 'dashboard':
          return <HRDashboard />;
        case 'employees':
          return <HREmployees />;
        case 'leave':
          return <HRLeave />;
        case 'payroll':
          return <HRPayroll />;
        case 'rota':
          return <HRRotaCalendar />;
        case 'shift-planning':
          return <HRRotaManagement />;
        case 'day-notes':
          return <HRDayNotes />;
        case 'attendance':
          return <HRAttendance />;
        case 'competency':
          return <HRCompetencyManagement />;
        case 'settings':
          return <HRSettings />;
        case 'document-templates':
          return <HRDocumentTemplates />;
        case 'care-planning':
          return <CarePlanningDashboard />;
        case 'policies-training':
          return <PoliciesAndTraining />;
        case 'incidents':
          return <IncidentReporting userRole="HR" />;
        case 'messages':
          return <Messages />;
        case 'email-sandbox':
          return <EmailSandbox />;
        case 'training-matrix':
          return <TrainingMatrix />;
        case 'supervisions':
          return <Supervisions />;
        case 'dbs-vetting':
          return <DBSVetting />;
        case 'carer-tasks':
          return <CarerTaskScheduler />;
        case 'safeguarding':
          return <SafeguardingHub />;
        case 'embedded-documents':
          return <EmbeddedDocuments />;
        case 'cqc-audit-planner':
          return <CQCAuditPlanner />;
        case 'concerns':
          return <Concerns />;
        case 'complaints':
          return <Complaints />;
        default:
          return <HRDashboard />;
      }
    })()}</SuspenseWrapper>;
  }

  // 4. COMPLIANCE OFFICER ROLE ROUTING
  if (currentRole === 'Compliance Officer') {
    return <SuspenseWrapper>{(() => {
      switch (currentView) {
        case 'dashboard':
          return <ComplianceAuditDashboard />;
        case 'audits':
        case 'audit-fire':
        case 'audit-medication':
        case 'audit-cleaning':
        case 'audit-kitchen':
          return <ComplianceAuditDashboard />;
        case 'rota':
          return <ComplianceRotaCalendar />;
        case 'shift-planning':
          return <ComplianceRotaManagement />;
        case 'day-notes':
          return <ComplianceDayNotes />;
        case 'attendance':
          return <ComplianceAttendance />;
        case 'observation':
          return <ComplianceObservationManagement />;
        case 'competency':
          return <ComplianceCompetencyManagement />;
        case 'settings':
          return <ComplianceSettings />;
        case 'care-planning':
          return <CarePlanningDashboard />;
        case 'policies-training':
          return <PoliciesAndTraining />;
        case 'incidents':
          return <IncidentReporting userRole="Compliance Officer" />;
        case 'governance-hub':
          return <GovernanceHub />;
        case 'compliance-board':
          return <ComplianceBoard />;
        case 'statutory-notifications':
          return <StatutoryNotifications />;
        case 'embedded-documents':
          return <EmbeddedDocuments />;
        case 'cqc-audit-planner':
          return <CQCAuditPlanner />;
        case 'email-sandbox':
          return <EmailSandbox />;
        case 'carer-tasks':
          return <CarerTaskScheduler />;
        case 'dependency-tool':
          return <DependencyTool />;
        case 'malnutrition-tracker':
          return <MalnutritionTracker />;
        case 'fire-compliance':
          return <FireComplianceDashboard />;
        case 'safeguarding':
          return <SafeguardingHub />;
        case 'concerns':
          return <Concerns />;
        case 'complaints':
          return <Complaints />;
        case 'handover-allocation':
          return <HandoverAllocation />;
        default:
          return <ComplianceAuditDashboard />;
      }
    })()}</SuspenseWrapper>;
  }

  // 5. MANAGER ROLE ROUTING
  if (currentRole === 'Manager') {
    return <SuspenseWrapper>{(() => {
      switch (currentView) {
        case 'dashboard':
          return <ManagerDashboard />;
        case 'employees':
          return <ManagerEmployees />;
        case 'document-verification':
          return <DocumentVerification />;
        case 'rota':
          return <ManagerRotaCalendar />;
        case 'shift-planning':
          return <ManagerRotaManagement />;
        case 'day-notes':
          return <ManagerDayNotes />;
        case 'attendance':
          return <ManagerAttendance />;
        case 'leave':
          return <ManagerLeave />;
        case 'payroll':
          return <ManagerPayroll />;
        case 'audits':
        case 'audit-fire':
        case 'audit-medication':
        case 'audit-cleaning':
        case 'audit-kitchen':
          return <ManagerAuditDashboard />;
        case 'observation':
          return <ManagerObservationManagement />;
        case 'competency':
          return <ManagerCompetencyManagement />;
        case 'settings':
          return <ManagerSettings />;
        case 'care-planning':
          return <CarePlanningDashboard />;
        case 'policies-training':
          return <PoliciesAndTraining />;
        case 'incidents':
          return <IncidentReporting userRole="Manager" />;
        case 'ecm-live':
          return <ECMLive />;
        case 'qr-secure':
          return <QRSecure />;
        case 'messages':
          return <Messages />;
        case 'email-sandbox':
          return <EmailSandbox />;
        case 'client-records':
          return <ResidentRecordsHub />;
        case 'supervisions':
          return <Supervisions />;
        case 'compliance-board':
          return <ComplianceBoard />;
        case 'embedded-documents':
          return <EmbeddedDocuments />;
        case 'cqc-audit-planner':
          return <CQCAuditPlanner />;
        case 'carer-tasks':
          return <CarerTaskScheduler />;
        case 'fire-compliance':
          return <FireComplianceDashboard />;
        case 'safeguarding':
          return <SafeguardingHub />;
        case 'concerns':
          return <Concerns />;
        case 'handover-allocation':
          return <HandoverAllocation />;
        default:
          return <ManagerDashboard />;
      }
    })()}</SuspenseWrapper>;
  }

  // 6. ADMIN ROLE ROUTING (Fallback)
  return <SuspenseWrapper>{(() => {
    switch (currentView) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'employees':
        return <AdminEmployees />;
      case 'verification-audit-log':
        return <VerificationAuditLog />;
      case 'rota':
        return <AdminRotaCalendar />;
      case 'shift-planning':
        return <AdminRotaManagement />;
      case 'day-notes':
        return <AdminDayNotes />;
      case 'attendance':
        return <AdminAttendance />;
      case 'leave':
        return <AdminLeave />;
      case 'payroll':
        return <AdminPayroll />;
      case 'reports':
        return <AdminReports />;
      case 'visitor-tablet':
        return <AdminVisitorTablet />;
      case 'audits':
      case 'audit-fire':
      case 'audit-medication':
      case 'audit-cleaning':
      case 'audit-kitchen':
        return <AdminAuditDashboard />;
      case 'observation':
        return <AdminObservationManagement />;
      case 'competency':
        return <AdminCompetencyManagement />;
      case 'settings':
        return <AdminSettings />;
      case 'document-templates':
        return <AdminDocumentTemplates />;
      case 'care-planning':
        return <CarePlanningDashboard />;
      case 'policies-training':
        return <PoliciesAndTraining />;
      case 'incidents':
        return <IncidentReporting userRole="Admin" />;
      case 'ecm-live': return <ECMLive />;
      case 'qr-secure': return <QRSecure />;
      case 'messages': return <Messages />;
      case 'client-records': return <ResidentRecordsHub />;
      case 'training-matrix': return <TrainingMatrix />;
      case 'supervisions': return <Supervisions />;
      case 'dbs-vetting': return <DBSVetting />;
      case 'visit-approval': return <VisitApproval />;
      case 'invoices': return <Invoices />;
      case 'contracts': return <Contracts />;
      case 'governance-hub': return <GovernanceHub />;
      case 'compliance-board': return <ComplianceBoard />;
      case 'statutory-notifications': return <StatutoryNotifications />;
      case 'embedded-documents': return <EmbeddedDocuments />;
      case 'cqc-audit-planner': return <CQCAuditPlanner />;
      case 'safeguarding': return <SafeguardingHub />;
      case 'concerns': return <Concerns />;
      case 'complaints': return <Complaints />;
      case 'carer-tasks': return <CarerTaskScheduler />;
      case 'malnutrition-tracker': return <MalnutritionTracker />;
      case 'fire-compliance': return <FireComplianceDashboard />;
      case 'dependency-tool': return <DependencyTool />;
      case 'email-sandbox': return <EmailSandbox />;
      case 'handover-allocation': return <HandoverAllocation />;
      default:
        return <AdminDashboard />;
    }
  })()}</SuspenseWrapper>;
};
