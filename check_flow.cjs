const fs = require('fs');

const menus = {
  Admin:      'src/config/sidebar/adminMenu.js',
  HR:         'src/config/sidebar/hrMenu.js',
  Compliance: 'src/config/sidebar/complianceMenu.js',
  Manager:    'src/config/sidebar/managerMenu.js',
  Employee:   'src/config/sidebar/employeeMenu.js',
};

const routes = {
  Admin: [
    'dashboard', 'employees', 'verification-audit-log', 'rota', 'shift-planning', 'day-notes',
    'attendance', 'leave', 'payroll', 'reports', 'visitor-tablet', 'audits', 'audit-fire',
    'audit-medication', 'audit-cleaning', 'audit-kitchen', 'observation', 'competency',
    'settings', 'document-templates', 'care-planning', 'policies-training', 'incidents',
    'ecm-live', 'qr-secure', 'messages', 'client-records', 'training-matrix', 'supervisions',
    'dbs-vetting', 'visit-approval', 'invoices', 'contracts', 'governance-hub', 'compliance-board',
    'statutory-notifications', 'safeguarding', 'concerns', 'complaints', 'carer-tasks',
    'malnutrition-tracker', 'fire-compliance', 'dependency-tool', 'email-sandbox'
  ],
  HR: [
    'dashboard', 'employees', 'leave', 'payroll', 'rota', 'shift-planning', 'day-notes',
    'attendance', 'competency', 'settings', 'document-templates', 'care-planning',
    'policies-training', 'incidents', 'messages', 'email-sandbox', 'training-matrix',
    'supervisions', 'dbs-vetting', 'carer-tasks', 'safeguarding', 'concerns', 'complaints'
  ],
  Compliance: [
    'dashboard', 'audits', 'audit-fire', 'audit-medication', 'audit-cleaning', 'audit-kitchen',
    'rota', 'shift-planning', 'day-notes', 'attendance', 'observation', 'competency', 'settings',
    'care-planning', 'policies-training', 'incidents', 'governance-hub', 'compliance-board',
    'statutory-notifications', 'email-sandbox', 'carer-tasks', 'dependency-tool',
    'malnutrition-tracker', 'fire-compliance', 'safeguarding', 'concerns', 'complaints'
  ],
  Manager: [
    'dashboard', 'employees', 'document-verification', 'rota', 'shift-planning', 'day-notes',
    'attendance', 'leave', 'payroll', 'audits', 'audit-fire', 'audit-medication',
    'audit-cleaning', 'audit-kitchen', 'observation', 'competency', 'settings', 'care-planning',
    'policies-training', 'incidents', 'ecm-live', 'qr-secure', 'messages', 'email-sandbox',
    'client-records', 'supervisions', 'compliance-board', 'carer-tasks', 'fire-compliance',
    'safeguarding', 'concerns'
  ],
  Employee: [
    'dashboard', 'employee-dashboard', 'rota', 'employee-rota', 'shift-planning', 'day-notes',
    'attendance', 'my-documents', 'document-templates', 'leave', 'payroll',
    'observation', 'competency', 'settings', 'care-planning', 'policies-training', 'incidents',
    'messages', 'carer-tasks', 'malnutrition-tracker', 'fire-compliance', 'audits'
  ],
};

let allOk = true;
Object.keys(menus).forEach(role => {
  const content = fs.readFileSync(menus[role], 'utf8');
  const ids = [];
  const regex = /id:\s*'([^']+)'/g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    ids.push(m[1]);
  }
  const routeIds = routes[role];
  const broken = ids.filter(id => {
    if ([
      'rota-group',
      'operations-ecm',
      'workforce',
      'finance',
      'quality-compliance',
      'safeguarding-hub',
      'audits-group'
    ].includes(id)) return false;
    return !routeIds.includes(id);
  });
  if (broken.length > 0) {
    console.log('BROKEN in ' + role + ': ' + broken.join(', '));
    allOk = false;
  } else {
    console.log('OK: ' + role + ' (' + ids.length + ' items, all routed)');
  }
});

// Also check for document-templates vs my-documents in Employee
const empContent = fs.readFileSync('src/config/sidebar/employeeMenu.js', 'utf8');
if (empContent.includes("'document-templates'")) {
  console.log('WARNING: Employee sidebar uses document-templates but route is my-documents');
}

if (allOk) console.log('\nRESULT: ALL sidebar links have working routes. Flow is correct.');
else console.log('\nRESULT: Some links are broken - fix required.');
