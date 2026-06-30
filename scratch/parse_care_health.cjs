const fs = require('fs');
const path = require('path');

const folders = [
  "extracted_care_plan",
  "extracted_health_safety"
];

const scratchDir = "d:\\kiaan\\rota_managment\\scratch";

folders.forEach(f => {
  const xmlPath = path.join(scratchDir, f, "word", "document.xml");
  const outPath = path.join(scratchDir, `${f}_text.txt`);
  
  if (fs.existsSync(xmlPath)) {
    const xmlContent = fs.readFileSync(xmlPath, 'utf8');
    const matches = xmlContent.match(/<w:t[^>]*>(.*?)<\/w:t>/g) || [];
    const texts = matches.map(m => m.replace(/<[^>]+>/g, ''));
    fs.writeFileSync(outPath, texts.join('\n'));
    console.log(`Parsed ${f} - Extracted ${texts.length} segments`);
  } else {
    console.log(`XML file not found for ${f}: ${xmlPath}`);
  }
});
