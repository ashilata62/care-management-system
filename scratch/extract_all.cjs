const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const files = [
  "Kitchen audit", 
  "Care plan audit", 
  "Health and safety audit", 
  "Home presentation audit", 
  "Daily floor audit", 
  "Home manager daily walkaround audit", 
  "Ordering and Receipt of Medication Audit", 
  "Storage of Medication Audit", 
  "Covert Medication Audit"
];

const sourceDir = "d:\\kiaan\\rota_managment\\document_information";
const scratchDir = "d:\\kiaan\\rota_managment\\scratch";

if (!fs.existsSync(scratchDir)) {
  fs.mkdirSync(scratchDir);
}

files.forEach(f => {
  const docxPath = path.join(sourceDir, `${f}.docx`);
  const zipPath = path.join(scratchDir, `${f.replace(/\s+/g, '_')}.zip`);
  const destDir = path.join(scratchDir, `extracted_${f.replace(/\s+/g, '_')}`);
  
  if (fs.existsSync(docxPath)) {
    console.log(`Copying and unzipping: ${f}`);
    // Copy
    fs.copyFileSync(docxPath, zipPath);
    // Expand using powershell
    try {
      execSync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${destDir}' -Force"`);
      console.log(`Successfully extracted ${f}`);
    } catch (err) {
      console.error(`Failed to extract ${f}:`, err.message);
    }
  } else {
    console.log(`File not found: ${docxPath}`);
  }
});
