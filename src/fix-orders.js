import fs from 'fs';

const path = 'src/pages/shared/Orders.tsx';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('const labels = {')) {
  const insertIndex = content.indexOf('const [orders, setOrders] = useState<Order[]>([]);');
  
  const labelsStr = `  const { lang = 'EN' } = useAuth();
  
  const labels: Record<string, Record<string, string>> = {
    EN: {
      history: 'Wholesale History',
      fetching: 'Fetching orders...',
      noOrders: 'No orders placed yet.',
      startShopping: 'Start Shopping',
      product: 'Product',
      products: 'Products',
      orderedOn: 'Ordered on',
      recently: 'Recently',
      idString: 'ID:'
    },
    AM: {
      history: 'የጅምላ ታሪክ',
      fetching: 'ትዕዛዞችን በማምጣት ላይ...',
      noOrders: 'እስካሁን ምንም ትዕዛዝ አልተሰጠም።',
      startShopping: 'ግብይት ይጀምሩ',
      product: 'ምርት',
      products: 'ምርቶች',
      orderedOn: 'የታዘዘበት ቀን',
      recently: 'በቅርቡ',
      idString: 'መለያ፡'
    }
  };
  
  const l = labels[lang] || labels.EN;
`;
  content = content.slice(0, insertIndex) + labelsStr + '\n  ' + content.slice(insertIndex);
}

const replacements = [
  ["<h1 className=\"text-xl font-bold\">Wholesale History</h1>", "<h1 className=\"text-xl font-bold\">{l.history}</h1>"],
  ["Fetching orders...", "{l.fetching}"],
  ["No orders placed yet.", "{l.noOrders}"],
  [">Start Shopping<", ">{l.startShopping}<"],
  ["Product{order.items.length > 1 ? 's' : ''}", "{order.items.length > 1 ? l.products : l.product}"],
  ["Ordered on {order.createdAt ?", "{l.orderedOn} {order.createdAt ?"],
  [": 'Recently'}", ": l.recently}"],
  ["ID: {order.orderId", "{l.idString} {order.orderId"]
];

let finalContent = content;
replacements.forEach(([from, to]) => {
  finalContent = finalContent.replace(new RegExp(from.replace(/[.*+?^$\/{}()|[\\]\\\\]/g, '\\\\$&'), 'g'), to);
});

fs.writeFileSync(path, finalContent);
console.log('Fixed orders');
