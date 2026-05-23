import fs from 'fs';

const path = 'src/pages/admin/Dashboard.tsx';
let content = fs.readFileSync(path, 'utf8');

const labelsIndex = content.indexOf(`  const { lang = 'EN' } = useAuth();`, content.indexOf('export default '));

if (labelsIndex !== -1) {
  const labelsBlock = content.slice(labelsIndex);
  
  // remove labelsBlock and replace the whole end
  let newContent = content.slice(0, content.indexOf('export default AdminDashboard;')); 
  
  const insertIndex = newContent.indexOf('  const [users, setUsers] = useState<UserProfile[]>([]);');
  newContent = newContent.slice(0, insertIndex) + labelsBlock.trim() + '\n  ' + newContent.slice(insertIndex);
  newContent += '\nexport default AdminDashboard;\n';
  
  fs.writeFileSync(path, newContent);
  console.log('Fixed auth call in admin');
} else {
  console.log('Not found');
}
