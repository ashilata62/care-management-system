const fs = require('fs');
const path = require('path');

const xmlPath = "d:\\kiaan\\rota_managment\\scratch\\extracted_infection\\xl\\sharedStrings.xml";
const outPath = "d:\\kiaan\\rota_managment\\scratch\\infection_text.txt";

if (fs.existsSync(xmlPath)) {
  const xmlContent = fs.readFileSync(xmlPath, 'utf8');
  // In sharedStrings.xml, texts are in <t>...</t> tags
  const matches = xmlContent.match(/<t[^>]*>(.*?)<\/t>/g) || [];
  const texts = matches.map(m => m.replace(/<[^>]+>/g, ''));
  fs.writeFileSync(outPath, texts.join('\n'));
  console.log(`Parsed sharedStrings.xml - Extracted ${texts.length} segments`);
} else {
  console.log(`sharedStrings.xml not found!`);
}
