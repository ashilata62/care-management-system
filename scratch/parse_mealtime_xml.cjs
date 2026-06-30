const fs = require('fs');
const xmlContent = fs.readFileSync('d:\\kiaan\\rota_managment\\scratch\\mealtime_extracted\\word\\document.xml', 'utf8');

// Simple regex to extract <w:t> tags
const matches = xmlContent.match(/<w:t[^>]*>(.*?)<\/w:t>/g) || [];
const texts = matches.map(m => m.replace(/<[^>]+>/g, ''));

fs.writeFileSync('d:\\kiaan\\rota_managment\\scratch\\mealtime_text.txt', texts.join('\n'));
console.log('Extracted ' + texts.length + ' text segments for Mealtime!');
