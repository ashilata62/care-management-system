const fs = require('fs');
let code = fs.readFileSync('src/routes/index.jsx', 'utf8');

// Replace all standard component imports with lazy imports
// Match: import ComponentName from '../modules/...';
code = code.replace(/import\s+([A-Z][a-zA-Z0-9_]*)\s+from\s+['"]([^'"]+)['"];/g, 'const $1 = lazy(() => import(\'$2\'));');

// Add lazy and Suspense to the top react import
if (!code.includes('lazy') && !code.includes('Suspense')) {
  code = code.replace(/import React from 'react';/, 'import React, { lazy, Suspense } from \'react\';');
}

const suspenseCode = `
    const SuspenseWrapper = ({ children }) => (
      <Suspense fallback={<div className="p-8 flex justify-center items-center h-full w-full"><div className="animate-pulse flex flex-col items-center gap-4"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div><p className="text-sm text-slate-500 font-bold">Loading Module...</p></div></div>}>
        {children}
      </Suspense>
    );
`;

code = code.replace('export const AppRouter = () => {', suspenseCode + '\nexport const AppRouter = () => {\n');

code = code.replace(/if \(currentRole !== 'Receptionist'\) \{([\s\S]*?)return <EmployeeDashboard \/>;\n    \}\n  \}/, 'if (currentRole !== \'Receptionist\') {\n    return <SuspenseWrapper>{(() => {$1return <EmployeeDashboard />;\n    })()}</SuspenseWrapper>;\n  }');

code = code.replace(/if \(currentRole === 'Receptionist'\) \{([\s\S]*?)return <VisitorTablet \/>;\n    \}\n  \}/, 'if (currentRole === \'Receptionist\') {\n    return <SuspenseWrapper>{(() => {$1return <VisitorTablet />;\n    })()}</SuspenseWrapper>;\n  }');

fs.writeFileSync('src/routes/index.jsx', code);
console.log('Successfully lazy-loaded all routes in index.jsx!');
