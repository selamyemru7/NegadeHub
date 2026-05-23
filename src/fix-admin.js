import fs from 'fs';

const path = 'src/pages/admin/Dashboard.tsx';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('const labels = {')) {
  const insertIndex = content.indexOf('const [users, setUsers] = useState<User[]>([]);');
  
  const labelsStr = `  const { lang = 'EN' } = useAuth();
  
  const labels: Record<string, Record<string, string>> = {
    EN: {
      ecosystem: 'Ecosystem',
      logistics: 'Logistics',
      financials: 'Financials',
      marketplace: 'Marketplace',
      exitPanel: 'Exit Panel',
      systemAdmin: 'System Administration & Oversight',
      platformSync: 'Platform Sync',
      liveConnection: 'Live Connection',
      activeRetailers: 'Active Retailers',
      verifiedSuppliers: 'Verified Suppliers',
      suspendedUsers: 'Suspended Users',
      adminBalance: 'Admin Balance',
      ecosystemDirectory: 'Ecosystem Member Directory',
      searchAccounts: 'Search accounts...',
      identity: 'Identity',
      businessRole: 'Business Role',
      licenseDoc: 'License/Doc',
      status: 'Status',
      actions: 'Actions',
      syncingDb: 'Synchronizing database...',
      noMembers: 'No matching members found.',
      viewCredentials: 'View Credentials',
      noLicense: 'No License',
      standardAccount: 'Standard Account',
      suspended: 'Suspended',
      reviewing: 'Reviewing',
      active: 'Active',
      deliveryQueue: 'Delivery Assignment Queue',
      assignedTo: 'Assigned to:',
      assignAgent: 'Assign Agent',
      noOrdersLogistics: 'No orders currently awaiting logistics assignment.',
      selectDeliveryAgent: 'Select Delivery Agent',
      noVerifiedAgents: 'No verified delivery agents found.',
      onboardAgents: 'Onboard agents in the ecosystem tab',
      verifySupplier: 'Verify Supplier',
      suspendUser: 'Suspend User',
      platformFinancials: 'Platform Financials',
      detailedCommission: 'Detailed commission tracking and payout monitoring is under development.',
      requestDataExport: 'Request Data Export',
      globalMarketplace: 'Global Marketplace Catalog',
      globalProduct: 'Global product oversight and bulk category management coming soon.',
      auditSkus: 'Audit Active SKU\\'s'
    },
    AM: {
      ecosystem: 'ምህዳር',
      logistics: 'ሎጅስቲክስ',
      financials: 'የፋይናንስ',
      marketplace: 'ገበያ',
      exitPanel: 'መውጫ',
      systemAdmin: 'የስርዓት አስተዳደር እና ቁጥጥር',
      platformSync: 'የስርዓት ማመሳሰል',
      liveConnection: 'አሁን እየሰራ ነው',
      activeRetailers: 'ንቁ ቸርቻሪዎች',
      verifiedSuppliers: 'የተረጋገጡ አቅራቢዎች',
      suspendedUsers: 'የታገዱ ተጠቃሚዎች',
      adminBalance: 'የአስተዳዳሪ ቀሪ ሂሳብ',
      ecosystemDirectory: 'የአባላት ማውጫ',
      searchAccounts: 'አካውንቶችን ይፈልጉ...',
      identity: 'ማንነት',
      businessRole: 'የንግድ ሚና',
      licenseDoc: 'ፈቃድ/ሰነድ',
      status: 'ሁኔታ',
      actions: 'እርምጃዎች',
      syncingDb: 'መረጃ በማመሳሰል ላይ...',
      noMembers: 'ምንም ተዛማጅ አባላት አልተገኙም።',
      viewCredentials: 'ማረጋገጫ አሳይ',
      noLicense: 'ምንም ፈቃድ የለም',
      standardAccount: 'መደበኛ አካውንት',
      suspended: 'ታግዷል',
      reviewing: 'እየታየ ነው',
      active: 'ንቁ',
      deliveryQueue: 'የአቅርቦት ምደባ ተራ',
      assignedTo: 'የተመደበው ለ፡',
      assignAgent: 'ወኪል መድብ',
      noOrdersLogistics: 'ለሎጅስቲክስ ምደባ የሚጠብቅ ትዕዛዝ የለም።',
      selectDeliveryAgent: 'አድራሽ ወኪል ይምረጡ',
      noVerifiedAgents: 'ምንም የተረጋገጠ አድራሽ ወኪል አልተገኘም።',
      onboardAgents: 'ስርዓቱ ውስጥ ወኪሎችን ይመዝግቡ',
      verifySupplier: 'አቅራቢን አረጋግጥ',
      suspendUser: 'ተጠቃሚን አግድ',
      platformFinancials: 'የስርዓት ፋይናንስ',
      detailedCommission: 'የኮሚሽን ክትትል እና ክፍያ ቁጥጥር በሂደት ላይ ነው።',
      requestDataExport: 'የመረጃ ሰነድ ጠይቅ',
      globalMarketplace: 'ዓለም አቀፍ የገበያ ማውጫ',
      globalProduct: 'የምርት ቁጥጥር እና የጅምላ ምድብ አስተዳደር በቅርቡ ይመጣል።',
      auditSkus: 'የነቁ ምርቶችን ኦዲት አድርግ'
    }
  };
  
  const l = labels[lang] || labels.EN;
`;
  content = content.slice(0, insertIndex) + labelsStr + '\n  ' + content.slice(insertIndex);
}

const replacements = [
  ["label: 'Ecosystem'", "label: l.ecosystem"],
  ["label: 'Logistics'", "label: l.logistics"],
  ["label: 'Financials'", "label: l.financials"],
  ["label: 'Marketplace'", "label: l.marketplace"],
  ["<span>Exit Panel</span>", "<span>{l.exitPanel}</span>"],
  ["{activeTab} Control", "{activeTab === 'users' ? l.ecosystem : activeTab === 'logistics' ? l.logistics : activeTab === 'analytics' ? l.financials : l.marketplace} Control"],
  ["System Administration & Oversight", "{l.systemAdmin}"],
  ["Platform Sync", "{l.platformSync}"],
  ["Live Connection", "{l.liveConnection}"],
  ["label: 'Active Retailers'", "label: l.activeRetailers"],
  ["label: 'Verified Suppliers'", "label: l.verifiedSuppliers"],
  ["label: 'Suspended Users'", "label: l.suspendedUsers"],
  ["label: 'Admin Balance'", "label: l.adminBalance"],
  ["Ecosystem Member Directory", "{l.ecosystemDirectory}"],
  ["placeholder=\"Search accounts...\"", "placeholder={l.searchAccounts}"],
  ["Identity</th>", "{l.identity}</th>"],
  ["Business Role</th>", "{l.businessRole}</th>"],
  ["License/Doc</th>", "{l.licenseDoc}</th>"],
  ["Status</th>", "{l.status}</th>"],
  ["Actions</th>", "{l.actions}</th>"],
  ["Synchronizing database...", "{l.syncingDb}"],
  ["No matching members found.", "{l.noMembers}"],
  ["View Credentials", "{l.viewCredentials}"],
  [">No License<", ">{l.noLicense}<"],
  [">Standard Account<", ">{l.standardAccount}<"],
  [">Suspended<", ">{l.suspended}<"],
  [">Reviewing<", ">{l.reviewing}<"],
  [">Active<", ">{l.active}<"],
  ["title=\"Verify Supplier\"", "title={l.verifySupplier}"],
  ["title=\"Suspend User\"", "title={l.suspendUser}"],
  ["Delivery Assignment Queue", "{l.deliveryQueue}"],
  ["Assigned to: ", "{l.assignedTo} "],
  ["Assign Agent", "{l.assignAgent}"],
  ["No orders currently awaiting logistics assignment.", "{l.noOrdersLogistics}"],
  ["Select Delivery Agent", "{l.selectDeliveryAgent}"],
  ["No verified delivery agents found.", "{l.noVerifiedAgents}"],
  ["Onboard agents in the ecosystem tab", "{l.onboardAgents}"],
  ["Platform Financials", "{l.platformFinancials}"],
  ["Detailed commission tracking and payout monitoring is under development.", "{l.detailedCommission}"],
  ["Request Data Export", "{l.requestDataExport}"],
  ["Global Marketplace Catalog", "{l.globalMarketplace}"],
  ["Global product oversight and bulk category management coming soon.", "{l.globalProduct}"],
  ["Audit Active SKU's", "{l.auditSkus}"]
];

let finalContent = content;
replacements.forEach(([from, to]) => {
  finalContent = finalContent.replace(new RegExp(from.replace(/[.*+?^$\/{}()|[\\]\\\\]/g, '\\\\$&'), 'g'), to);
});

fs.writeFileSync(path, finalContent);
console.log('Fixed admin DB');
