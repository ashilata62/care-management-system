import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Mail, 
  Send, 
  Terminal, 
  History, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Eye, 
  FileText, 
  Clock, 
  User, 
  Info,
  Server,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

const EmailSandbox = () => {
  const { emailLogs = [], sendEmail, employees } = useApp();
  
  // Available email templates (Original commented out)
  /*
  const templates = [
    {
      id: 'consent',
      label: 'Resident Activity & External Services Consent',
      subject: 'Consent Request: External visiting team - Care World Systems',
      recipientType: 'Family Representative',
      defaultTo: 'david.vance@mail.com',
      defaultToName: 'David Vance',
      attachment: 'Consent_Template_Eleanor_Vance.pdf',
      body: (details) => `Dear ${details.toName || 'Family Representative'},\n\nWe are scheduling a routine professional Dentist visit for Eleanor Vance at Care World Systems.\n\nTo comply with care inspection and safety policies, we require family signature consent before the visit date.\n\nPlease review and sign the digital authorization form linked below:\nhttps://secure.careworldsystems.co.uk/consent/auth_token_901385\n\nKind Regards,\nSarah Jenkins\nGeneral Manager, Care World Systems`
    },
    {
      id: 'audit',
      label: 'CQC Call Bell Audit Report Update',
      subject: 'Completed Call Bell Audit Report - Swan Care Home',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'CQC_CallBell_Audit_Report.pdf',
      body: (details) => `Dear Nominated Individual,\n\nWe have completed the monthly CQC Call Bell Compliance Audit for Swan Care Home.\n\nSummary Metrics:\n- Total Rooms Tested: 5\n- Average Response Time: 1 min 22 sec\n- Compliance Threshold: PASSING (92%)\n\nThe detailed audit ledger is attached to this email for your compliance sign-off.\n\nKind Regards,\nMarcus Vance\nLead Compliance Officer`
    },
    {
      id: 'malnutrition',
      label: 'MUST Malnutrition Ledger & Risk Alerts',
      subject: 'MUST Malnutrition Ledger & Risk Alerts - June 2026',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'MUST_Malnutrition_Summary_June26.pdf',
      body: (details) => `Dear Nominated Individual,\n\nPlease find attached the monthly MUST Malnutrition and Weight Review Ledger for all residents, evaluated as of 2026-06-15.\n\nKey Highlights:\n- 1 Resident flagged with high malnutrition risk (Eleanor Vance - weight drop >5%)\n- Clinical recommendations logged and GP notified.\n\nKindly review the attached report and comment logs.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'fire',
      label: 'Emergency Fire Safety compliance Review',
      subject: 'Urgent: Monthly Fire Safety Audit Summary',
      recipientType: 'Compliance & Safety Board',
      defaultTo: 'compliance.board@careworldsystems.co.uk',
      defaultToName: 'Compliance Auditor',
      attachment: 'Fire_Emergency_Safety_Report_June26.pdf',
      body: (details) => `Dear Board Members,\n\nHere is the safety audit summary for the Fire Safety systems at Care World Systems.\n\nCompliance Status:\n- Emergency Light Test: Valid\n- Fire Alarm Maintenance: Valid\n- Fire Extinguishers Inspection: Valid\n\nNo faults were detected during testing.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'compliance_report',
      label: 'CQC Governance & Compliance Report',
      subject: 'CQC Governance & Compliance Summary Report - June 2026',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'CQC_Monthly_Compliance_Report_June26.pdf',
      body: (details) => `Dear Nominated Individual (Director of Care),\n\nBelow is the automated CQC Governance and Compliance Summary report generated for June 2026.\n\n=== CQC GOVERNANCE SCORECARD ===\n1. Staff Supervisions\n   - Completion Rate: 9/14 Staff members have completed supervisions this term.\n   - Compliance Signal: 🟡 ATTENTION REQUIRED\n\n2. Weekly MAR Sign-offs\n   - Approved sheets: 1/3 weeks fully signed-off.\n   - Pending sheets: 2 weeks requiring signature.\n   - Compliance Signal: 🟡 ACTION NEEDED\n\n3. Monthly Weight Monitoring\n   - Complete this Month: 4/5 Residents weighed.\n   - Critical Drop Alerts (>=5% MoM): 1 Resident(s) flagged.\n   - Compliance Signal: 🔴 URGENT REVIEW REQUIRED\n\n4. Daily Fluid Monitoring (Today)\n   - Compliant Residents (>=1,500ml): 3/5 Residents.\n   - Malnutrition/Dehydration Alerts (<1,500ml): 2 Resident(s) below target.\n   - Compliance Signal: 🔴 ATTENTION REQUIRED\n\n=== AUDITS AND OUTCOMES ===\n- Completed Audits: 12\n- Action Plans Active: Yes (Review panel active)\n\nPlease review the full audit log and consent files in the Governance dashboard.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager, Care World Systems`
    }
  ];
  */

  // Previous templates list (commented out)
  /*
  const templates = [
    {
      id: 'consent',
      label: 'Resident Activity & External Services Consent',
      subject: 'Consent Request: External visiting team - Care World Systems',
      recipientType: 'Family Representative',
      defaultTo: 'david.vance@mail.com',
      defaultToName: 'David Vance',
      attachment: 'Consent_Template_Eleanor_Vance.pdf',
      body: (details) => `Dear ${details.toName || 'Family Representative'},\n\nWe are scheduling a routine professional Dentist visit for Eleanor Vance at Care World Systems.\n\nTo comply with care inspection and safety policies, we require family signature consent before the visit date.\n\nPlease review and sign the digital authorization form linked below:\nhttps://secure.careworldsystems.co.uk/consent/auth_token_901385\n\nKind Regards,\nSarah Jenkins\nGeneral Manager, Care World Systems`
    },
    {
      id: 'audit',
      label: 'CQC Call Bell Audit Report Update',
      subject: 'Completed Call Bell Audit Report - Swan Care Home',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'CQC_CallBell_Audit_Report.pdf',
      body: (details) => `Dear Nominated Individual,\n\nWe have completed the monthly CQC Call Bell Compliance Audit for Swan Care Home.\n\nSummary Metrics:\n- Total Rooms Tested: 5\n- Average Response Time: 1 min 22 sec\n- Compliance Threshold: PASSING (92%)\n\nThe detailed audit ledger is attached to this email for your compliance sign-off.\n\nKind Regards,\nMarcus Vance\nLead Compliance Officer`
    },
    {
      id: 'malnutrition',
      label: 'MUST Malnutrition Ledger & Risk Alerts',
      subject: 'MUST Malnutrition Ledger & Risk Alerts - June 2026',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'MUST_Malnutrition_Summary_June26.pdf',
      body: (details) => `Dear Nominated Individual,\n\nPlease find attached the monthly MUST Malnutrition and Weight Review Ledger for all residents, evaluated as of 2026-06-15.\n\nKey Highlights:\n- 1 Resident flagged with high malnutrition risk (Eleanor Vance - weight drop >5%)\n- Clinical recommendations logged and GP notified.\n\nKindly review the attached report and comment logs.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'fire',
      label: 'Emergency Fire Safety compliance Review',
      subject: 'Urgent: Monthly Fire Safety Audit Summary',
      recipientType: 'Compliance & Safety Board',
      defaultTo: 'compliance.board@careworldsystems.co.uk',
      defaultToName: 'Compliance Auditor',
      attachment: 'Fire_Emergency_Safety_Report_June26.pdf',
      body: (details) => `Dear Board Members,\n\nHere is the safety audit summary for the Fire Safety systems at Care World Systems.\n\nCompliance Status:\n- Emergency Light Test: Valid\n- Fire Alarm Maintenance: Valid\n- Fire Extinguishers Inspection: Valid\n\nNo faults were detected during testing.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'compliance_report',
      label: 'CQC Governance & Compliance Report',
      subject: 'CQC Governance & Compliance Summary Report - June 2026',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'CQC_Monthly_Compliance_Report_June26.pdf',
      body: (details) => `Dear Nominated Individual (Director of Care),\n\nBelow is the automated CQC Governance and Compliance Summary report generated for June 2026.\n\n=== CQC GOVERNANCE SCORECARD ===\n1. Staff Supervisions\n   - Completion Rate: 9/14 Staff members have completed supervisions this term.\n   - Compliance Signal: 🟡 ATTENTION REQUIRED\n\n2. Weekly MAR Sign-offs\n   - Approved sheets: 1/3 weeks fully signed-off.\n   - Pending sheets: 2 weeks requiring signature.\n   - Compliance Signal: 🟡 ACTION NEEDED\n\n3. Monthly Weight Monitoring\n   - Complete this Month: 4/5 Residents weighed.\n   - Critical Drop Alerts (>=5% MoM): 1 Resident(s) flagged.\n   - Compliance Signal: 🔴 URGENT REVIEW REQUIRED\n\n4. Daily Fluid Monitoring (Today)\n   - Compliant Residents (>=1,500ml): 3/5 Residents.\n   - Malnutrition/Dehydration Alerts (<1,500ml): 2 Resident(s) below target.\n   - Compliance Signal: 🔴 ATTENTION REQUIRED\n\n=== AUDITS AND OUTCOMES ===\n- Completed Audits: 12\n- Action Plans Active: Yes (Review panel active)\n\nPlease review the full audit log and consent files in the Governance dashboard.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager, Care World Systems`
    },
    {
      id: 'reference',
      label: 'Staff Candidate Reference Request',
      subject: 'Reference Request: Candidate Verification - Care World Systems',
      recipientType: 'Previous Employer',
      defaultTo: 'hr@previous-employer.co.uk',
      defaultToName: 'HR Manager',
      attachment: 'Reference_Request_Form.pdf',
      body: (details) => `Dear ${details.toName || 'HR Manager'},\n\nWe have received an application from a candidate for the position of Care Assistant at Care World Systems. They have provided your details as a reference.\n\nCould you please complete the attached reference form and return it to us?\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    }
  ];
  */

  const templates = [
    {
      id: 'consent',
      label: 'Resident Activity & External Services Consent',
      subject: 'Consent Request: External visiting team - Care World Systems',
      recipientType: 'Family Representative',
      defaultTo: 'david.vance@mail.com',
      defaultToName: 'David Vance',
      attachment: 'Consent_Template_Eleanor_Vance.pdf',
      body: (details) => `Dear ${details.toName || 'Family Representative'},\n\nWe are scheduling a routine professional Dentist visit for Eleanor Vance at Care World Systems.\n\nTo comply with care inspection and safety policies, we require family signature consent before the visit date.\n\nPlease review and sign the digital authorization form linked below:\nhttps://secure.careworldsystems.co.uk/consent/auth_token_901385\n\nKind Regards,\nSarah Jenkins\nGeneral Manager, Care World Systems`
    },
    {
      id: 'audit',
      label: 'CQC Call Bell Audit Report Update',
      subject: 'Completed Call Bell Audit Report - Swan Care Home',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'CQC_CallBell_Audit_Report.pdf',
      body: (details) => `Dear Nominated Individual,\n\nWe have completed the monthly CQC Call Bell Compliance Audit for Swan Care Home.\n\nSummary Metrics:\n- Total Rooms Tested: 5\n- Average Response Time: 1 min 22 sec\n- Compliance Threshold: PASSING (92%)\n\nThe detailed audit ledger is attached to this email for your compliance sign-off.\n\nKind Regards,\nMarcus Vance\nLead Compliance Officer`
    },
    {
      id: 'malnutrition',
      label: 'MUST Malnutrition Ledger & Risk Alerts',
      subject: 'MUST Malnutrition Ledger & Risk Alerts - June 2026',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'MUST_Malnutrition_Summary_June26.pdf',
      body: (details) => `Dear Nominated Individual,\n\nPlease find attached the monthly MUST Malnutrition and Weight Review Ledger for all residents, evaluated as of 2026-06-15.\n\nKey Highlights:\n- 1 Resident flagged with high malnutrition risk (Eleanor Vance - weight drop >5%)\n- Clinical recommendations logged and GP notified.\n\nKindly review the attached report and comment logs.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'fire',
      label: 'Emergency Fire Safety compliance Review',
      subject: 'Urgent: Monthly Fire Safety Audit Summary',
      recipientType: 'Compliance & Safety Board',
      defaultTo: 'compliance.board@careworldsystems.co.uk',
      defaultToName: 'Compliance Auditor',
      attachment: 'Fire_Emergency_Safety_Report_June26.pdf',
      body: (details) => `Dear Board Members,\n\nHere is the safety audit summary for the Fire Safety systems at Care World Systems.\n\nCompliance Status:\n- Emergency Light Test: Valid\n- Fire Alarm Maintenance: Valid\n- Fire Extinguishers Inspection: Valid\n\nNo faults were detected during testing.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'compliance_report',
      label: 'CQC Governance & Compliance Report',
      subject: 'CQC Governance & Compliance Summary Report - June 2026',
      recipientType: 'Nominated Individual (NI)',
      defaultTo: 'ni.director@careworldsystems.co.uk',
      defaultToName: 'Director of Care',
      attachment: 'CQC_Monthly_Compliance_Report_June26.pdf',
      body: (details) => `Dear Nominated Individual (Director of Care),\n\nBelow is the automated CQC Governance and Compliance Summary report generated for June 2026.\n\n=== CQC GOVERNANCE SCORECARD ===\n1. Staff Supervisions\n   - Completion Rate: 9/14 Staff members have completed supervisions this term.\n   - Compliance Signal: 🟡 ATTENTION REQUIRED\n\n2. Weekly MAR Sign-offs\n   - Approved sheets: 1/3 weeks fully signed-off.\n   - Pending sheets: 2 weeks requiring signature.\n   - Compliance Signal: 🟡 ACTION NEEDED\n\n3. Monthly Weight Monitoring\n   - Complete this Month: 4/5 Residents weighed.\n   - Critical Drop Alerts (>=5% MoM): 1 Resident(s) flagged.\n   - Compliance Signal: 🔴 URGENT REVIEW REQUIRED\n\n4. Daily Fluid Monitoring (Today)\n   - Compliant Residents (>=1,500ml): 3/5 Residents.\n   - Malnutrition/Dehydration Alerts (<1,500ml): 2 Resident(s) below target.\n   - Compliance Signal: 🔴 ATTENTION REQUIRED\n\n=== AUDITS AND OUTCOMES ===\n- Completed Audits: 12\n- Action Plans Active: Yes (Review panel active)\n\nPlease review the full audit log and consent files in the Governance dashboard.\n\nKind Regards,\nSarah Jenkins\nGeneral Manager, Care World Systems`
    },
    {
      id: 'reference',
      label: 'Staff Candidate Reference Request',
      subject: 'Reference Request: Candidate Verification - Care World Systems',
      recipientType: 'Previous Employer',
      defaultTo: 'hr@previous-employer.co.uk',
      defaultToName: 'HR Manager',
      attachment: 'Reference_Request_Form.pdf',
      body: (details) => `Dear ${details.toName || 'HR Manager'},\n\nWe have received an application from a candidate for the position of Care Assistant at Care World Systems. They have provided your details as a reference.\n\nCould you please complete the attached reference form and return it to us?\n\nKind Regards,\nSarah Jenkins\nGeneral Manager`
    },
    {
      id: 'resident_registration',
      label: 'Resident Registration Confirmation',
      subject: 'Resident Registration',
      recipientType: 'Resident Representative',
      defaultTo: 'representative@family.com',
      defaultToName: 'Resident Family',
      attachment: 'Registration_Confirmation.pdf',
      body: (details) => `Hello,\n\nResident has been successfully registered.\n\nRegards,\nCare World Systems`
    }
  ];

  const [selectedTemplateId, setSelectedTemplateId] = useState('consent');
  const activeTemplate = templates.find(t => t.id === selectedTemplateId);

  // Form states
  const [toEmail, setToEmail] = useState(activeTemplate.defaultTo);
  const [toName, setToName] = useState(activeTemplate.defaultToName);
  const [subject, setSubject] = useState(activeTemplate.subject);
  const [bodyText, setBodyText] = useState(activeTemplate.body({ toName: activeTemplate.defaultToName }));
  const [attachmentName, setAttachmentName] = useState(activeTemplate.attachment);

  // SMTP Terminal states
  const [isSending, setIsSending] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const consoleEndRef = useRef(null);

  // Update form fields when template changes
  useEffect(() => {
    if (activeTemplate) {
      setToEmail(activeTemplate.defaultTo);
      setToName(activeTemplate.defaultToName);
      setSubject(activeTemplate.subject);
      setBodyText(activeTemplate.body({ toName: activeTemplate.defaultToName }));
      setAttachmentName(activeTemplate.attachment);
    }
  }, [selectedTemplateId]);

  // Sync scroll to bottom of the SMTP log
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  // Simulated SMTP Transmission commands
  const runSmtpSimulation = async () => {
    setIsSending(true);
    setTerminalLogs([]);

    const steps = [
      { text: "SMTP [CONNECT] Connecting to mail.careworldsystems.co.uk:465 via SSL...", delay: 200 },
      { text: "SMTP [CONNECT] Connection established. Resolving DNS records...", delay: 300 },
      { text: "220 mail.careworldsystems.co.uk ESMTP Postfix (Care World Systems Mailserver)", delay: 200 },
      { text: "EHLO care-world-systems-dashboard.local", delay: 250 },
      { text: "250-mail.careworldsystems.co.uk\n250-PIPELINING\n250-SIZE 31457280\n250-8BITMIME\n250 STARTTLS", delay: 350 },
      { text: "STARTTLS", delay: 150 },
      { text: "220 2.0.0 Ready to start TLS handshake", delay: 200 },
      { text: "SMTP [SECURE] TLSv1.3 Negotiation complete. Cipher: TLS_AES_256_GCM_SHA384", delay: 300 },
      { text: "EHLO care-world-systems-dashboard.local", delay: 200 },
      { text: "250-mail.careworldsystems.co.uk\n250-PIPELINING\n250-SIZE 31457280\n250 AUTH LOGIN PLAIN", delay: 250 },
      { text: "AUTH LOGIN", delay: 150 },
      { text: "334 VXNlcm5hbWU6 (Base64 Request for Username)", delay: 200 },
      { text: "d29ya2ZvcmNlQGNhcmV3b3JsZHN5c3RlbXMuY28udWs= (Sending username: workforce@careworldsystems.co.uk)", delay: 200 },
      { text: "334 UGFzc3dvcmQ6 (Base64 Request for Password)", delay: 200 },
      { text: "c2VjdXJlX2NhcmVfcGFzc3dvcmQ= (Sending password: **********)", delay: 150 },
      { text: "235 2.7.0 Authentication successful", delay: 300 },
      { text: `MAIL FROM: <dispatch@careworldsystems.co.uk>`, delay: 200 },
      { text: "250 2.1.0 Sender <dispatch@careworldsystems.co.uk> Ok", delay: 200 },
      { text: `RCPT TO: <${toEmail}>`, delay: 250 },
      { text: `250 2.1.5 Recipient <${toEmail}> Ok (Verified MX Record)`, delay: 200 },
      { text: "DATA", delay: 150 },
      { text: "354 End data with <CR><LF>.<CR><LF>", delay: 200 },
      { text: `SMTP [MIME] Building Multi-part message (Multipart/Mixed)\nHeaders:\n- From: "Care World Systems" <dispatch@careworldsystems.co.uk>\n- To: "${toName}" <${toEmail}>\n- Subject: ${subject}\n- Attachment: ${attachmentName} (Application/PDF)`, delay: 400 },
      { text: "SMTP [SEND] Transmitting payload chunks (100% complete)...", delay: 350 },
      { text: "250 2.0.0 Ok: Message accepted for delivery. Queued as SMTP-MSG-9082381", delay: 300 },
      { text: "QUIT", delay: 150 },
      { text: "221 2.0.0 Bye (Connection closed)", delay: 150 },
      { text: "SMTP [SUCCESS] Email dispatched successfully! Status code: 250 OK.", delay: 100 }
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, steps[i].delay));
      setTerminalLogs(prev => [...prev, steps[i].text]);
    }

    // Save to AppContext
    sendEmail({
      to: toEmail,
      toName: toName,
      subject: subject,
      service: activeTemplate.label,
      resident: activeTemplate.id === 'consent' ? 'Eleanor Vance' : 'All Residents',
      attachment: attachmentName,
      status: 'Sent'
    });

    setIsSending(false);
  };

  const handleSendSubmit = (e) => {
    e.preventDefault();
    if (isSending) return;
    runSmtpSimulation();
  };

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-3xl bg-gradient-to-r from-brand-850 to-brand-650 p-6 text-white shadow-md">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight font-sans flex items-center gap-2.5">
            <Mail className="w-6 h-6 text-emerald-400" />
            Simulated SMTP Email Dispatcher & Outbox
          </h1>
          <p className="mt-0.5 text-xs text-brand-100 font-medium">
            Draft pre-formatted care emails, attach completed compliance audits, and view live SMTP handshake server log details.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="bg-emerald-500/20 text-emerald-350 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5" />
            <span>SMTP Server: Connected</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Panel: Email Drafter */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/80 p-5 space-y-4">
            <div>
              <h2 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2e6559]" />
                Template & Dispatch Form
              </h2>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Select a template to auto-populate compliance attachments.</p>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Email Template</label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  disabled={isSending}
                  className="w-full h-10 px-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-200 font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Recipient Name</label>
                  <input 
                    type="text"
                    required
                    value={toName}
                    onChange={(e) => {
                      setToName(e.target.value);
                      setBodyText(activeTemplate.body({ toName: e.target.value }));
                    }}
                    disabled={isSending}
                    className="w-full h-10 px-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Recipient Email</label>
                  <input 
                    type="email"
                    required
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    disabled={isSending}
                    className="w-full h-10 px-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Subject</label>
                <input 
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isSending}
                  className="w-full h-10 px-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Email Body</label>
                <textarea 
                  rows="6"
                  required
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  disabled={isSending}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 font-medium resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">MIME PDF Attachment</label>
                <div className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl">
                  <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-mono text-[10px] font-bold text-slate-650 dark:text-slate-350 truncate">{attachmentName}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSendSubmit}
                  disabled={isSending}
                  className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md transition-all ${
                    isSending 
                      ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-[#2e6559] hover:bg-brand-550 text-white'
                  }`}
                >
                  {isSending ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>SMTP Handshake Active...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Transmit Email via SMTP</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: SMTP Server Log Terminal */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-955 shadow-xl overflow-hidden flex flex-col h-[525px]">
            {/* Terminal Header */}
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-[11px] font-bold text-slate-300">Live SMTP Client Logs (mail.careworldsystems.co.uk:465)</span>
              </div>
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              </div>
            </div>

            {/* Terminal Screen */}
            <div className="p-4 flex-1 overflow-y-auto font-mono text-[11px] leading-relaxed text-slate-300 space-y-2.5 custom-scrollbar">
              {terminalLogs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-550 space-y-2">
                  <Server className="w-8 h-8 text-slate-600 animate-pulse" />
                  <p className="font-bold">SMTP Client Idle. Click Transmit to begin TCP/IP handshake.</p>
                </div>
              ) : (
                terminalLogs.map((log, idx) => {
                  let isError = log.includes("Error");
                  let isSuccess = log.includes("SUCCESS") || log.includes("successful");
                  let isClientOut = log.startsWith("EHLO") || log.startsWith("AUTH") || log.startsWith("MAIL") || log.startsWith("RCPT") || log.startsWith("DATA") || log.startsWith("QUIT") || log.startsWith("STARTTLS") || log.startsWith("d29ya") || log.startsWith("c2Vj");

                  return (
                    <div key={idx} className="flex gap-2">
                      <span className="text-slate-500 select-none">{idx + 1}</span>
                      {isClientOut && <ArrowRight className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />}
                      <span className={`${
                        isError ? 'text-red-400 font-bold' : 
                        isSuccess ? 'text-emerald-400 font-bold' : 
                        isClientOut ? 'text-blue-300' : 'text-amber-200'
                      } whitespace-pre-line`}>
                        {log}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={consoleEndRef} />
            </div>
          </div>
        </div>

      </div>

      {/* Email Outbox Ledger History */}
      <div className="glass-card rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden">
        <div className="px-5 py-4 border-b dark:border-slate-800 flex items-center gap-2">
          <History className="w-4 h-4 text-[#2e6559]" />
          <h2 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Simulated SMTP Outbox History Ledger</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Recipient</th>
                <th className="px-6 py-4">Email Subject</th>
                <th className="px-6 py-4">Audit / Consent Category</th>
                <th className="px-6 py-4">Associated Resident</th>
                <th className="px-6 py-4">MIME Attachment</th>
                <th className="px-6 py-4">SMTP Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {emailLogs.map((log) => {
                let statusColor = "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400";
                if (log.status === "Delivered") statusColor = "bg-[#2e6559]/10 text-[#2e6559] border-[#2e6559]/20";
                if (log.status === "Read") statusColor = "bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-500/10 dark:text-emerald-400";

                return (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                    <td className="px-6 py-4 text-slate-450 dark:text-slate-500 whitespace-nowrap">{log.date}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{log.toName}</span>
                        <span className="text-[10px] text-slate-450">{log.to}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-650 dark:text-slate-350">{log.subject}</td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-[#2e6559] dark:text-[#3a8273]">{log.service}</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700 dark:text-slate-300">{log.resident}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-rose-500" />
                        <span className="font-mono text-[9px] font-bold text-slate-500 dark:text-slate-400">{log.attachment}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold uppercase flex items-center gap-1 w-fit ${statusColor}`}>
                        {log.status === "Read" ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        <span>{log.status}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmailSandbox;
