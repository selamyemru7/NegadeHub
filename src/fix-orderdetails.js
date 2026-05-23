import fs from 'fs';

const path = 'src/pages/shared/OrderDetails.tsx';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('const labels = {')) {
  const insertIndex = content.indexOf('const steps = [');
  
  const labelsStr = `  const { lang = 'EN' } = useAuth();
  
  const labels: Record<string, Record<string, string>> = {
    EN: {
      tracking: 'Tracking order...',
      notFound: 'Order not found',
      placed: 'Order Placed',
      confirmed: 'Confirmed',
      packed: 'Packed',
      outForDelivery: 'Out for Delivery',
      delivered: 'Delivered',
      waitingConfirm: 'Waiting for wholesaler to confirm',
      stockVerified: 'Stock verified by supplier',
      beingPrepared: 'Being prepared for pickup',
      agentOnWay: 'Our agent is on the way',
      packageReceived: 'Package received by retail store',
      trackOrder: 'Track Order',
      idStr: 'ID:',
      liveUpdating: 'LIVE UPDATING',
      deliveryInProgress: 'Delivery in progress',
      agent: 'Agent:',
      mins: 'MINS',
      estArrival: 'EST. ARRIVAL',
      agentNear: 'Agent is currently near',
      orderRecap: 'Order Recap',
      totalBill: 'Total Bill',
      deliveryAddress: 'Delivery Address',
      rateSupplier: 'Rate this Wholesale Supplier',
      feedbackHelps: 'Your feedback helps the Addis Ababa community.',
      submitReview: 'Submit Review'
    },
    AM: {
      tracking: 'ትዕዛዙን በመከታተል ላይ...',
      notFound: 'ትዕዛዙ አልተገኘም',
      placed: 'ትዕዛዝ ገብቷል',
      confirmed: 'ተረጋግጧል',
      packed: 'ታሽጓል',
      outForDelivery: 'በመንገድ ላይ',
      delivered: 'ደርሷል',
      waitingConfirm: 'የጅምላ አከፋፋዩን ማረጋገጫ በመጠባበቅ ላይ',
      stockVerified: 'ክምችቱ በአቅራቢው ተረጋግጧል',
      beingPrepared: 'ለማንሳት በመዘጋጀት ላይ',
      agentOnWay: 'ወኪላችን በመንገድ ላይ ነው',
      packageReceived: 'እቃው በችርቻሮ ሱቅ ተቀብሏል',
      trackOrder: 'ትዕዛዝ ተከታተል',
      idStr: 'መለያ፡',
      liveUpdating: 'ቀጥታ መረጃ ይሻሻላል',
      deliveryInProgress: 'አቅርቦት በሂደት ላይ ነው',
      agent: 'ወኪል፡',
      mins: 'ደቂቃዎች',
      estArrival: 'የሚደርስበት ጊዜ',
      agentNear: 'ወኪሉ አሁን እዚህ አካባቢ ነው',
      orderRecap: 'የትዕዛዝ ማጠቃለያ',
      totalBill: 'አጠቃላይ ሂሳብ',
      deliveryAddress: 'የአቅርቦት አድራሻ',
      rateSupplier: 'ይህን የጅምላ አቅራቢ ደረጃ ይስጡ',
      feedbackHelps: 'አስተያየትዎ የአዲስ አበባን ማህበረሰብ ይረዳል።',
      submitReview: 'ግምገማ አስገባ'
    }
  };
  
  const l = labels[lang] || labels.EN;

`;

  // We need to inject useAuth import to OrderDetails since it's not imported there
  if (!content.includes("useAuth")) {
     content = content.replace("import { Order, OrderStatus, UserProfile } from '../../types';", "import { Order, OrderStatus, UserProfile } from '../../types';\nimport { useAuth } from '../../context/AuthContext';");
  }

  // Handle the top level returns that use l (which is defined later if we inject it where steps is)
  // Let's actually put labels right inside the component start.
  const compStart = content.indexOf('const OrderDetails: React.FC = () => {');
  const innerIndex = content.indexOf('const { id } = useParams', compStart);
  content = content.slice(0, innerIndex) + labelsStr + content.slice(innerIndex);
}

const replacements = [
  ["Tracking order...", "{l.tracking}"],
  ["Order not found", "{l.notFound}"],
  ["label: 'Order Placed'", "label: l.placed"],
  ["label: 'Confirmed'", "label: l.confirmed"],
  ["label: 'Packed'", "label: l.packed"],
  ["label: 'Out for Delivery'", "label: l.outForDelivery"],
  ["label: 'Delivered'", "label: l.delivered"],
  ["desc: 'Waiting for wholesaler to confirm'", "desc: l.waitingConfirm"],
  ["desc: 'Stock verified by supplier'", "desc: l.stockVerified"],
  ["desc: 'Being prepared for pickup'", "desc: l.beingPrepared"],
  ["desc: 'Our agent is on the way'", "desc: l.agentOnWay"],
  ["desc: 'Package received by retail store'", "desc: l.packageReceived"],
  [">Track Order<", ">{l.trackOrder}<"],
  ["ID: {", "{l.idStr} {"],
  [">LIVE UPDATING<", ">{l.liveUpdating}<"],
  [">Delivery in progress<", ">{l.deliveryInProgress}<"],
  ["Agent: {", "{l.agent} {"],
  [">EST. ARRIVAL<", ">{l.estArrival}<"],
  ["Agent is currently near", "{l.agentNear}"],
  [">Order Recap<", ">{l.orderRecap}<"],
  [">Total Bill<", ">{l.totalBill}<"],
  [">Delivery Address<", ">{l.deliveryAddress}<"],
  [">Rate this Wholesale Supplier<", ">{l.rateSupplier}<"],
  ["Your feedback helps the Addis Ababa community.", "{l.feedbackHelps}"],
  [">Submit Review<", ">{l.submitReview}<"],
  ["8 MINS", "8 {l.mins}"]
];

let finalContent = content;
replacements.forEach(([from, to]) => {
  finalContent = finalContent.replace(new RegExp(from.replace(/[.*+?^$\/{}()|[\\]\\\\]/g, '\\\\$&'), 'g'), to);
});

fs.writeFileSync(path, finalContent);
console.log('Fixed order details db');
