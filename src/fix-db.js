import fs from 'fs';
const path = 'src/pages/supplier/Dashboard.tsx';
const content = fs.readFileSync(path, 'utf8');
const fixedContent = content.replace(/<<<<[\s\S]*?====\n([\s\S]*?)>>>>\n?/g, '$1');
fs.writeFileSync(path, fixedContent);
console.log('Fixed');
