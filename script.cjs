const fs = require('fs');

const path = '/src/pages/supplier/Dashboard.tsx';
const content = fs.readFileSync(path, 'utf8');

const regex = /<<<<[\s\S]*?====\n([\s\S]*?)>>>>\n?/g;
const fixedContent = content.replace(regex, '$1');

fs.writeFileSync(path, fixedContent);
console.log('Fixed file');
