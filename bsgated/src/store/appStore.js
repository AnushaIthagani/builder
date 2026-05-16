/**
 * appStore.js
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getResidentStore  = () => require('./residentStore').default;
const getAdminStore     = () => require('./adminStore').default;
const getVendorStore    = () => require('./vendorStore').default;
const getSecurityStore  = () => require('./securityStore').default;

const now = () => new Date().toISOString();
const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

const SEED_PRODUCTS = [
  { id: 'p1', name: 'Basmati Rice 1kg',   price: 120, stock: 330, emoji: '🍚', active: true,  category: 'Rice & Grains',    desc: 'Premium long grain Basmati rice, aged 2 years.' },
  { id: 'p2', name: 'Sunflower Oil 1L',   price: 150, stock: 250, emoji: '🫙', active: true,  category: 'Oils & Ghee',      desc: 'Cold-pressed sunflower oil, 100% pure.' },
  { id: 'p3', name: 'Toor Dal 1kg',       price: 110, stock: 3,   emoji: '🫘', active: true,  category: 'Lentils & Pulses', desc: 'High-protein split pigeon peas.' },
  { id: 'p4', name: 'Wheat Flour 1kg',    price: 40,  stock: 180, emoji: '🌾', active: true,  category: 'Flour & Atta',     desc: 'Whole wheat atta, freshly milled.' },
  { id: 'p5', name: 'Sugar 1kg',          price: 45,  stock: 0,   emoji: '🍬', active: false, category: 'Sugar & Salt',     desc: 'Fine white sugar.' },
  { id: 'p6', name: 'Salt 1kg',           price: 20,  stock: 220, emoji: '🧂', active: true,  category: 'Sugar & Salt',     desc: 'Iodized table salt.' },
  { id: 'p7', name: 'Amul Butter 500g',   price: 290, stock: 80,  emoji: '🧈', active: true,  category: 'Dairy',            desc: 'Fresh pasteurized butter.' },
  { id: 'p8', name: 'Full Cream Milk 1L', price: 68,  stock: 150, emoji: '🥛', active: true,  category: 'Dairy',            desc: 'Fresh full cream milk, homogenized.' },
];

const SEED_ORDERS = [
  {
    id: 'ORD12342', residentId: 'res1', residentName: 'John Resident', unit: 'A-101',
    items: [
      { productId: 'p1', name: 'Basmati Rice 1kg', price: 120, qty: 2, emoji: '🍚' },
      { productId: 'p4', name: 'Wheat Flour 1kg',  price: 40,  qty: 1, emoji: '🌾' },
    ],
    subtotal: 280, deliveryCharge: 20, total: 300, status: 'delivered',
    otp: null, otpVerified: true,
    placedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    deliveredAt: new Date(Date.now() - 86400000).toISOString(),
    deliveryPartnerId: 'dp1', deliveryPartnerName: 'Rajesh Kumar',
    timeline: [
      { action: 'Order Placed',     at: new Date(Date.now() - 2 * 86400000).toISOString() },
      { action: 'Order Confirmed',  at: new Date(Date.now() - 2 * 86400000 + 300000).toISOString() },
      { action: 'Out for Delivery', at: new Date(Date.now() - 86400000).toISOString() },
      { action: 'Delivered',        at: new Date(Date.now() - 86400000 + 1800000).toISOString() },
    ],
  },
  {
    id: 'ORD99901', residentId: 'res2', residentName: 'Jane Resident', unit: 'B-202',
    items: [
      { productId: 'p7', name: 'Amul Butter 500g',   price: 290, qty: 1, emoji: '🧈' },
      { productId: 'p8', name: 'Full Cream Milk 1L', price: 68,  qty: 2, emoji: '🥛' },
    ],
    subtotal: 426, deliveryCharge: 20, total: 446, status: 'assigned_delivery',
    otp: '482916', otpVerified: false,
    placedAt: new Date(Date.now() - 3600000).toISOString(), deliveredAt: null,
    deliveryPartnerId: 'dp2', deliveryPartnerName: 'Suresh Singh',
    timeline: [
      { action: 'Order Placed',                      at: new Date(Date.now() - 3600000).toISOString() },
      { action: 'Order Confirmed by Vendor',         at: new Date(Date.now() - 3000000).toISOString() },
      { action: 'Delivery assigned to Suresh Singh', at: new Date(Date.now() - 1800000).toISOString() },
    ],
  },
];

const SEED_USERS = [
  { id: 'res1',        name: 'John Resident',       role: 'resident',   unit: 'A-101', phone: '9876543210', approvalStatus: 'approved' },
  { id: 'res2',        name: 'Jane Resident',       role: 'resident',   unit: 'B-202', phone: '9876543211', approvalStatus: 'approved' },
  { id: 'res3',        name: 'Ravi Kumar',          role: 'resident',   unit: 'C-303', phone: '9876543212', approvalStatus: 'approved' },
  { id: 'admin1',      name: 'Admin User',          role: 'admin',      phone: '9000000001', approvalStatus: 'approved' },
  { id: 'ven1',        name: 'Bob Vendor',          role: 'vendor',     phone: '8765432100', company: 'Fix-It Pro', approvalStatus: 'approved' },
  { id: 'sec1',        name: 'Sam Security',        role: 'security',   phone: '7654321000', approvalStatus: 'approved' },
  { id: 'superadmin1', name: 'Super Admin',         role: 'superadmin', phone: '9000000000', approvalStatus: 'approved' },
];

const SEED_MAINTENANCE = [
  {
    id: 'MR-001', residentId: 'res1', residentName: 'John Resident', unit: 'A-101',
    category: 'Plumbing', title: 'Leaking pipe under kitchen sink',
    description: 'Water is dripping from the joint under the kitchen sink. Needs urgent repair.',
    priority: 'High', status: 'submitted',
    assignedVendorId: null, assignedVendorName: null, invitedVendorIds: [], scheduledDate: null, quote: null,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    timeline: [{ action: 'Issue Submitted by Resident', by: 'John Resident', at: new Date(Date.now() - 2 * 86400000).toISOString() }],
  },
  {
    id: 'MR-002', residentId: 'res2', residentName: 'Jane Resident', unit: 'B-202',
    category: 'Electrical', title: 'Ceiling fan not working in bedroom',
    description: 'Bedroom ceiling fan stopped working suddenly.',
    priority: 'Medium', status: 'work_in_progress',
    assignedVendorId: 'ven1', assignedVendorName: 'Bob Vendor', invitedVendorIds: ['ven1'],
    scheduledDate: '14 Jan 2026 Morning',
    quote: { amount: 1800, description: 'Fan motor replacement + wiring check', estimatedDays: 1 },
    workStartedAt: new Date(Date.now() - 36000000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    timeline: [
      { action: 'Issue Submitted by Resident', by: 'Jane Resident', at: new Date(Date.now() - 5 * 86400000).toISOString() },
      { action: 'Quote ₹1800 submitted by vendor', by: 'Bob Vendor', at: new Date(Date.now() - 3 * 86400000).toISOString() },
      { action: 'Work Started', by: 'Bob Vendor', at: new Date(Date.now() - 36000000).toISOString() },
    ],
  },
  {
    id: 'MR-005', residentId: 'res2', residentName: 'Jane Resident', unit: 'B-202',
    category: 'Carpentry', title: 'Main door hinge broken — not closing properly',
    description: 'Main door hinge is bent, door does not close. Security risk.',
    priority: 'Urgent', status: 'quote_sent_to_resident',
    assignedVendorId: 'ven1', assignedVendorName: 'Bob Vendor', invitedVendorIds: ['ven1'], scheduledDate: null,
    quote: { amount: 850, description: 'Hinge replacement + door alignment', estimatedDays: 1 },
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    timeline: [
      { action: 'Issue Submitted by Resident', by: 'Jane Resident', at: new Date(Date.now() - 3 * 86400000).toISOString() },
      { action: 'Best quote forwarded to Resident by Admin', by: 'Admin', at: new Date(Date.now() - 3600000).toISOString() },
    ],
  },
];

const SEED_P2P = [
  {
    id: 'P2P-001', sellerId: 'res2', sellerName: 'Jane Resident', sellerUnit: 'B-202',
    title: 'Samsung 32" LED TV', category: 'Electronics',
    description: 'Good condition, 2 years old. No issues. Remote included.',
    price: 8500, negotiable: true, images: [], status: 'ACTIVE',
    adminApprovedAt: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 28 * 86400000).toISOString(),
    interestedCount: 2,
  },
  {
    id: 'P2P-002', sellerId: 'res1', sellerName: 'John Resident', sellerUnit: 'A-101',
    title: 'Wooden Study Table', category: 'Furniture',
    description: 'Sturdy wooden table with drawer. 3 years old.',
    price: 3200, negotiable: false, images: [], status: 'PENDING_APPROVAL',
    adminApprovedAt: null, createdAt: new Date(Date.now() - 3600000).toISOString(),
    expiresAt: null, interestedCount: 0,
  },
];

const SEED_P2P_MESSAGES = [
  {
    id: 'MSG-001', listingId: 'P2P-001', senderId: 'res3', senderName: 'Ravi Kumar',
    message: 'Is the TV still available? Can I come see it?',
    sentAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

const SEED_REAL_ESTATE = [
  {
    id: 'RE-001', type: 'SALE',
    ownerId: 'res1', ownerName: 'John Resident', ownerPhone: '9876543210', unit: 'A-203',
    title: '2BHK Flat for Sale in Tower A',
    description: 'Well-maintained 2BHK on 3rd floor. East-facing. Two parking slots.',
    price: 7500000, priceLabel: '₹75 Lakhs', area: 1100, areaUnit: 'sqft',
    bedrooms: 2, bathrooms: 2, furnished: 'Semi-furnished', availability: 'Immediate',
    images: [], amenities: ['Gym', 'Swimming Pool', 'Covered Parking'], status: 'ACTIVE',
    adminApprovedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(), views: 18, inquiryCount: 3,
  },
  {
    id: 'RE-002', type: 'RENT',
    ownerId: 'res2', ownerName: 'Jane Resident', ownerPhone: '9876543211', unit: 'B-104',
    title: '1BHK for Rent — Available Immediately',
    description: 'Fully furnished 1BHK. Ideal for working professionals.',
    price: 18000, priceLabel: '₹18,000/month', area: 650, areaUnit: 'sqft',
    bedrooms: 1, bathrooms: 1, furnished: 'Fully-furnished', availability: 'Immediate',
    images: [], amenities: ['Gym', 'Security'], status: 'PENDING_APPROVAL',
    adminApprovedAt: null, createdAt: new Date(Date.now() - 7200000).toISOString(),
    views: 0, inquiryCount: 0,
  },
];

const SEED_ANNOUNCEMENTS = [
  {
    id: 'ANN-001', title: 'Water Supply Interruption',
    body: 'Water supply will be interrupted on Sunday 10am–2pm for tank cleaning.',
    type: 'notice', targetRole: 'all', postedBy: 'admin1', postedByName: 'Admin User',
    postedAt: new Date(Date.now() - 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 3 * 86400000).toISOString(), pinned: true,
  },
  {
    id: 'ANN-002', title: 'April Maintenance Due',
    body: 'April 2025 maintenance charges are due by April 30th. Please pay online.',
    type: 'payment_reminder', targetRole: 'resident', postedBy: 'admin1', postedByName: 'Admin User',
    postedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), pinned: false,
  },
  {
    id: 'ANN-003', title: 'Diwali Community Celebration 🎇',
    body: 'Join us for a grand Diwali celebration at the clubhouse!',
    type: 'event', targetRole: 'all', postedBy: 'admin1', postedByName: 'Admin User',
    postedAt: new Date(Date.now() - 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 14 * 86400000).toISOString(), pinned: true,
    eventDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    eventTime: '6:00 PM', eventVenue: 'Clubhouse & Community Garden',
    rsvpEnabled: true, rsvpCount: 42,
  },
];

const SEED_BUILDER_REQUESTS = [
  {
    id: 'BLD-DEMO-001', companyName: 'Sunrise Developers',
    reraNumber: 'AP/2023/0042', gst: '36AADCS1234B1ZX',
    email: 'sunrise@dev.com', phone: '9988001122', city: 'Hyderabad',
    status: 'pending', submittedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    reviewedAt: null, remark: null,
    documents: { incorporation: 'incorporation.pdf', bank: 'bank.pdf', reraLetter: 'rera.pdf', directorId: 'id.pdf' },
  },
];

const SEED_ADMIN_REQUESTS = [
  {
    id: 'ADM-DEMO-001', name: 'Priya Sharma', email: 'priya@society.com',
    phone: '9876500001', society: 'Green Valley Phase 2', status: 'pending',
    submittedAt: new Date(Date.now() - 86400000).toISOString(), reviewedAt: null, remark: null,
  },
];

const SEED_CUSTOMERS = [];

const SEED_PROJECTS = [
  {
    id: 'PRJ-DEMO-001', builderId: 'BLD-DEMO-001', builderName: 'Sunrise Developers',
    name: 'Sunrise Heights', location: 'Gachibowli, Hyderabad',
    reraNumber: 'AP/PRJ/2023/0042', description: 'Premium residential towers with world-class amenities.',
    totalUnits: 120,
    towers: [
      { id: 'T1', name: 'Tower A', floors: 12, unitsPerFloor: 5 },
      { id: 'T2', name: 'Tower B', floors: 12, unitsPerFloor: 5 },
    ],
    amenities: ['Swimming Pool', 'Gymnasium', 'Clubhouse', 'Children Play Area'],
    possessionDate: '2026-12-31', status: 'active',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(), constructionProgress: 35,
    milestones: [
      { id: 'M1', title: 'Foundation Complete', targetDate: '2024-06-01', completedAt: '2024-06-15', status: 'completed', progressPct: 10 },
      { id: 'M2', title: 'Plinth Level',        targetDate: '2024-09-01', completedAt: '2024-09-20', status: 'completed', progressPct: 20 },
      { id: 'M3', title: 'Slab Work — Floor 1–4', targetDate: '2025-01-01', completedAt: '2025-02-01', status: 'completed', progressPct: 35 },
      { id: 'M4', title: 'Slab Work — Floor 5–8', targetDate: '2025-06-01', completedAt: null, status: 'in_progress', progressPct: 55 },
      { id: 'M5', title: 'Finishing & Interiors', targetDate: '2026-06-01', completedAt: null, status: 'pending', progressPct: 80 },
      { id: 'M6', title: 'Handover Ready',        targetDate: '2026-12-01', completedAt: null, status: 'pending', progressPct: 100 },
    ],
  },
];

const SEED_UNITS = (() => {
  const units = [];
  const configs = [
    { bhk: '2BHK', size: 1050, basePrice: 6500000 },
    { bhk: '3BHK', size: 1450, basePrice: 8900000 },
    { bhk: '4BHK', size: 2100, basePrice: 13500000 },
  ];
  const facings = ['East', 'West', 'North', 'South'];
  ['T1', 'T2'].forEach((towerId, ti) => {
    for (let floor = 1; floor <= 12; floor++) {
      for (let pos = 1; pos <= 5; pos++) {
        const cfg = configs[(pos - 1) % configs.length];
        units.push({
          id: `U-${towerId}-${floor}-${pos}`, projectId: 'PRJ-DEMO-001', towerId,
          towerName: towerId === 'T1' ? 'Tower A' : 'Tower B', floor,
          unitNumber: `${towerId === 'T1' ? 'A' : 'B'}-${floor}0${pos}`,
          bhk: cfg.bhk, size: cfg.size, facing: facings[(pos + floor) % 4],
          price: cfg.basePrice + floor * 50000,
          status: (ti === 0 && floor <= 3 && pos <= 2) ? 'booked' : 'available',
          bookingId: null,
        });
      }
    }
  });
  return units;
})();

const SEED_BOOKINGS  = [];
const SEED_FRANCHISES = [];

const useAppStore = create(
  persist(
    (set, get) => ({

      users: SEED_USERS,
      maintenanceRequests: SEED_MAINTENANCE,

      addMaintenanceRequest: (data) => {
        const req = {
          id: uid('MR'), ...data, status: 'submitted',
          assignedVendorId: null, assignedVendorName: null,
          invitedVendorIds: [], scheduledDate: null, quote: null, createdAt: now(),
          timeline: [{ action: 'Issue Submitted by Resident', by: data.residentName, at: now() }],
        };
        set(s => ({ maintenanceRequests: [req, ...s.maintenanceRequests] }));
        try { getAdminStore().getState().addNotification({ type: 'maintenance', title: '🔧 New Issue Submitted', body: `${data.residentName} submitted a ${data.priority} ${data.category} issue.`, requestId: req.id }); } catch (e) {}
        return req;
      },

      updateMaintenanceStatus: (id, status, extra = {}) =>
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === id ? { ...r, status, ...extra, timeline: [...r.timeline, { action: `Status → ${status}`, by: extra.by || 'System', at: now() }] } : r) })),

      assignMaintenanceVendor: (requestId, vendorId, vendorName) =>
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, assignedVendorId: vendorId, assignedVendorName: vendorName, timeline: [...r.timeline, { action: `Assigned to ${vendorName}`, by: 'Admin', at: now() }] } : r) })),

      assignVendorToRequest: (requestId, vendorId, vendorName) => get().assignMaintenanceVendor(requestId, vendorId, vendorName),

      adminSendQuoteRequest: (requestId, vendorList) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'quote_requested', invitedVendorIds: vendorList.map(v => v.id), timeline: [...r.timeline, { action: `Quote request sent to: ${vendorList.map(v => v.name).join(', ')}`, by: 'Admin', at: now() }] } : r) }));
        vendorList.forEach(v => { try { getVendorStore().getState().addNotification({ type: 'new_request', title: '📋 Quote Request', body: `Admin needs a quote for ${req?.category} at Unit ${req?.unit}.`, requestId }); } catch (e) {} });
      },

      submitQuote: (requestId, quote) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        let vendorId = req?.assignedVendorId, vendorName = req?.assignedVendorName;
        try { const authUser = require('./AuthStore').useAuthStore.getState().user; if (authUser?.id) { vendorId = authUser.id; vendorName = authUser.name || vendorName; } } catch (e) {}
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'quoted', quote, assignedVendorId: vendorId || r.assignedVendorId, assignedVendorName: vendorName || r.assignedVendorName, timeline: [...r.timeline, { action: `Quote ₹${quote.amount} submitted by vendor`, by: vendorName || 'Vendor', at: now() }] } : r) }));
        try { getAdminStore().getState().addNotification({ type: 'maintenance', title: '💰 Vendor Quote Received', body: `${vendorName || 'Vendor'} submitted ₹${quote.amount} for Unit ${req?.unit}.`, requestId }); } catch (e) {}
      },

      adminApproveQuote: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'quote_sent_to_resident', timeline: [...r.timeline, { action: 'Best quote forwarded to Resident by Admin', by: 'Admin', at: now() }] } : r) }));
        try { getResidentStore().getState().addNotification({ type: 'maintenance', title: '💰 Quote Ready for Review', body: `Your ${req?.category} request has a quote of ₹${req?.quote?.amount}.`, requestId, actionType: 'quote_pending' }); } catch (e) {}
      },

      residentRespondToQuote: (requestId, accepted) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: accepted ? 'quote_accepted' : 'quote_rejected', timeline: [...r.timeline, { action: accepted ? 'Quote Accepted by Resident' : 'Quote Rejected by Resident', by: req?.residentName || 'Resident', at: now() }] } : r) }));
        try { getAdminStore().getState().addNotification({ type: 'maintenance', title: accepted ? '✅ Quote Accepted' : '❌ Quote Rejected', body: `${req?.residentName} ${accepted ? 'accepted' : 'rejected'} the ₹${req?.quote?.amount} quote.`, requestId }); } catch (e) {}
      },

      residentQuoteDecision: (requestId, accepted) => get().residentRespondToQuote(requestId, accepted),

      adminConfirmWorkStart: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'vendor_assigned', timeline: [...r.timeline, { action: `Vendor ${req?.assignedVendorName || ''} confirmed by Admin`, by: 'Admin', at: now() }] } : r) }));
        try { getVendorStore().getState().addNotification({ type: 'approved', title: '✅ You Have Been Assigned!', body: `Admin confirmed you for ${req?.category} at Unit ${req?.unit}.`, requestId }); } catch (e) {}
        try { getResidentStore().getState().addNotification({ type: 'maintenance', title: '👷 Vendor Assigned', body: `${req?.assignedVendorName || 'A vendor'} has been assigned for your ${req?.category} issue.`, requestId }); } catch (e) {}
      },

      vendorAcceptAndSchedule: (requestId, scheduledDate) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'vendor_accepted', scheduledDate, timeline: [...r.timeline, { action: `Work scheduled for ${scheduledDate}`, by: req?.assignedVendorName || 'Vendor', at: now() }] } : r) }));
      },

      vendorStartWork: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'work_started', workStartedAt: now(), timeline: [...r.timeline, { action: 'Work Started', by: req?.assignedVendorName || 'Vendor', at: now() }] } : r) }));
      },

      vendorUpdateProgress: (requestId, note) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'work_in_progress', timeline: [...r.timeline, { action: `Progress: ${note}`, by: req?.assignedVendorName || 'Vendor', at: now() }] } : r) }));
      },

      vendorMarkWorkComplete: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'work_completed', workCompletedAt: now(), timeline: [...r.timeline, { action: 'Work Completed', by: req?.assignedVendorName || 'Vendor', at: now() }] } : r) }));
        try { getAdminStore().getState().addNotification({ type: 'maintenance', title: '🏁 Work Completed', body: `${req?.assignedVendorName} completed ${req?.category} at Unit ${req?.unit}.`, requestId }); } catch (e) {}
        try { getResidentStore().getState().addNotification({ type: 'maintenance', title: '✅ Work Done!', body: `${req?.category} work at Unit ${req?.unit} is complete.`, requestId }); } catch (e) {}
      },

      vendorRequestPayment: (requestId) => {},

      adminRequestPaymentFromResident: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'payment_requested_to_resident', timeline: [...r.timeline, { action: 'Payment Requested from Resident by Admin', by: 'Admin', at: now() }] } : r) }));
        try { getResidentStore().getState().addNotification({ type: 'maintenance', title: '💳 Payment Due', body: `Please pay ₹${req?.quote?.amount?.toLocaleString() || '?'} for ${req?.category} work.`, requestId, actionType: 'payment_due' }); } catch (e) {}
      },

      residentPay: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'payment_received', residentPaidAt: now(), timeline: [...r.timeline, { action: `Payment ₹${req?.quote?.amount || '?'} received from Resident`, by: 'Resident', at: now() }] } : r) }));
        try { getAdminStore().getState().addNotification({ type: 'maintenance', title: '✅ Resident Paid!', body: `${req?.residentName} paid ₹${req?.quote?.amount}. Pay vendor and close the job.`, requestId }); } catch (e) {}
      },

      adminPayVendor: (requestId) => {
        const req = get().maintenanceRequests.find(r => r.id === requestId);
        set(s => ({ maintenanceRequests: s.maintenanceRequests.map(r => r.id === requestId ? { ...r, status: 'closed', adminPaidVendorAt: now(), timeline: [...r.timeline, { action: `₹${req?.quote?.amount || '?'} paid to vendor. Job Closed.`, by: 'Admin', at: now() }] } : r) }));
        try { getVendorStore().getState().addNotification({ type: 'payment', title: '💰 Payment Received! Job Closed.', body: `₹${req?.quote?.amount} credited for ${req?.category} at Unit ${req?.unit}.`, requestId }); } catch (e) {}
      },

      marketplaceProducts: SEED_PRODUCTS,
      marketplaceOrders:   SEED_ORDERS,
      cart: [],

      addProduct: (data) => { const p = { id: uid('prod'), ...data, active: true, createdAt: now() }; set(s => ({ marketplaceProducts: [...s.marketplaceProducts, p] })); return p; },
      updateProduct: (id, updates) => set(s => ({ marketplaceProducts: s.marketplaceProducts.map(p => p.id === id ? { ...p, ...updates } : p) })),
      deleteProduct: (id) => set(s => ({ marketplaceProducts: s.marketplaceProducts.filter(p => p.id !== id), cart: s.cart.filter(i => i.productId !== id) })),

      residentChats: {},
      sendResidentChatMessage: ({ buyerId, buyerName, buyerUnit, sellerId, sellerName, sellerUnit, context, contextId, text, fromId }) => {
        const chatId = `RCHAT-${contextId}-${[buyerId, sellerId].sort().join('-')}`;
        const msg = { id: uid('rmsg'), fromId, text, sentAt: now() };
        set(s => {
          const existing = s.residentChats[chatId] || { id: chatId, buyerId, buyerName, buyerUnit, sellerId, sellerName, sellerUnit, context, contextId, messages: [], unreadBuyer: 0, unreadSeller: 0 };
          return { residentChats: { ...s.residentChats, [chatId]: { ...existing, messages: [...existing.messages, msg], lastAt: now(), lastText: text, unreadBuyer: fromId === sellerId ? (existing.unreadBuyer || 0) + 1 : existing.unreadBuyer || 0, unreadSeller: fromId === buyerId ? (existing.unreadSeller || 0) + 1 : existing.unreadSeller || 0 } } };
        });
        return { chatId, msg };
      },
      markResidentChatRead: (chatId, role) => set(s => { const chat = s.residentChats[chatId]; if (!chat) return {}; return { residentChats: { ...s.residentChats, [chatId]: { ...chat, unreadBuyer: role === 'buyer' ? 0 : chat.unreadBuyer, unreadSeller: role === 'seller' ? 0 : chat.unreadSeller } } }; }),
      getResidentChatsFor: (userId) => Object.values(get().residentChats).filter(c => c.buyerId === userId || c.sellerId === userId),
      getResidentChatById: (chatId) => get().residentChats[chatId] || null,
      getChatIdForListing: (contextId, buyerId, sellerId) => `RCHAT-${contextId}-${[buyerId, sellerId].sort().join('-')}`,

      trackedWorkers: {},
      addTrackedWorker: (residentId, workerData) => { const w = { id: uid('WRK'), ...workerData, addedBy: residentId, addedAt: now(), lastLocation: null, locationHistory: [], status: 'pending', permissionGranted: false }; set(s => ({ trackedWorkers: { ...s.trackedWorkers, [w.id]: w } })); return w; },
      removeTrackedWorker: (workerId) => set(s => { const updated = { ...s.trackedWorkers }; delete updated[workerId]; return { trackedWorkers: updated }; }),
      updateWorkerLocation: (workerId, location) => set(s => { const w = s.trackedWorkers[workerId]; if (!w) return {}; const entry = { ...location, recordedAt: now() }; return { trackedWorkers: { ...s.trackedWorkers, [workerId]: { ...w, lastLocation: entry, status: 'active', permissionGranted: true, locationHistory: [...(w.locationHistory || []).slice(-99), entry] } } }; }),
      setWorkerPermissionGranted: (workerId, granted) => set(s => { const w = s.trackedWorkers[workerId]; if (!w) return {}; return { trackedWorkers: { ...s.trackedWorkers, [workerId]: { ...w, permissionGranted: granted, status: granted ? 'active' : 'pending' } } }; }),
      setWorkerOffline: (workerId) => set(s => { const w = s.trackedWorkers[workerId]; if (!w) return {}; return { trackedWorkers: { ...s.trackedWorkers, [workerId]: { ...w, status: 'offline' } } }; }),
      getWorkersForResident: (residentId) => Object.values(get().trackedWorkers).filter(w => w.addedBy === residentId),

      placeOrder: (residentId, residentName, unit, cartItems) => {
        const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const order = { id: uid('ORD'), residentId, residentName, unit, items: cartItems, subtotal, deliveryCharge: 20, total: subtotal + 20, status: 'pending', otp, otpVerified: false, placedAt: now(), deliveredAt: null, timeline: [{ action: 'Order Placed', at: now() }] };
        set(s => ({ marketplaceOrders: [order, ...s.marketplaceOrders], cart: [], marketplaceProducts: s.marketplaceProducts.map(p => { const ci = cartItems.find(i => i.productId === p.id); return ci ? { ...p, stock: Math.max(0, p.stock - ci.qty) } : p; }) }));
        return order;
      },
      updateOrderStatus: (orderId, status) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status, timeline: [...o.timeline, { action: `Status → ${status}`, at: now() }] } : o) })),
      verifyOrderOTP: (orderId, otp) => {
        const { marketplaceOrders } = get();
        const order = marketplaceOrders.find(o => o.id === orderId);
        if (!order || order.otp !== otp) return { ok: false };
        set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, otpVerified: true, status: 'out_for_delivery', timeline: [...o.timeline, { action: 'OTP Verified — Entry Allowed', at: now() }] } : o) }));
        try { getResidentStore().getState().addNotification({ type: 'order', title: '📦 Delivery Partner Has Arrived!', body: `Your order #${orderId} delivery partner has been verified at the gate.`, orderId, actionType: 'delivery_arrived' }); } catch (e) {}
        try { getSecurityStore().getState().logEntry('DELIVERY', orderId, order.deliveryPartnerName || 'Delivery Partner', order.unit, 'OTP_VERIFIED', 'Main Gate', 'guard'); } catch (e) {}
        return { ok: true, order };
      },
      residentConfirmDelivery: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'delivered', deliveredAt: now(), timeline: [...o.timeline, { action: 'Delivery Confirmed by Resident', at: now() }] } : o) })),
      residentRejectDelivery: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'rejected', timeline: [...o.timeline, { action: 'Delivery Rejected by Resident', at: now() }] } : o) })),
      residentRequestReturn: (orderId) => { const order = get().marketplaceOrders.find(o => o.id === orderId); set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'return_requested', returnRequestedAt: now(), timeline: [...o.timeline, { action: 'Return Requested by Resident', at: now() }] } : o) })); try { getVendorStore().getState().addNotification({ type: 'return', title: '↩️ Return Request', body: `${order?.residentName} requested a return for Order #${orderId}.`, orderId }); } catch (e) {} },
      vendorAcceptReturn: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'return_accepted', returnAcceptedAt: now(), timeline: [...o.timeline, { action: 'Return Accepted by Vendor', at: now() }] } : o) })),
      vendorPickedUpReturn: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'return_picked_up', returnPickedUpAt: now(), timeline: [...o.timeline, { action: 'Item Picked Up by Vendor', at: now() }] } : o) })),
      vendorCompleteReturn: (orderId) => { const order = get().marketplaceOrders.find(o => o.id === orderId); set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'returned', returnCompletedAt: now(), timeline: [...o.timeline, { action: `Refund ₹${o.total} Processed to Resident`, at: now() }] } : o) })); try { getResidentStore().getState().addNotification({ type: 'order', title: '💰 Refund Processed', body: `Your refund of ₹${order?.total || '?'} has been processed.`, orderId }); } catch (e) {} },
      vendorRejectReturn: (orderId, reason = '') => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'return_rejected', returnRejectedAt: now(), returnRejectionReason: reason, timeline: [...o.timeline, { action: `Return Request Rejected${reason ? ': ' + reason : ''}`, at: now() }] } : o) })),
      vendorAcceptOrder: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'accepted', timeline: [...o.timeline, { action: 'Order Confirmed by Vendor', at: now() }] } : o) })),
      vendorRejectOrder: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'rejected', timeline: [...o.timeline, { action: 'Order Rejected by Vendor', at: now() }] } : o) })),
      assignDeliveryPartner: (orderId, partnerId, partnerName) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'assigned_delivery', deliveryPartnerId: partnerId, deliveryPartnerName: partnerName, timeline: [...o.timeline, { action: `Delivery assigned to ${partnerName}`, at: now() }] } : o) })),
      markOrderDelivered: (orderId) => set(s => ({ marketplaceOrders: s.marketplaceOrders.map(o => o.id === orderId ? { ...o, status: 'delivered', deliveredAt: now(), timeline: [...o.timeline, { action: 'Order Delivered', at: now() }] } : o) })),

      addToCart: (product, qty = 1) => set(s => { const existing = s.cart.find(i => i.productId === product.id); return existing ? { cart: s.cart.map(i => i.productId === product.id ? { ...i, qty: i.qty + qty } : i) } : { cart: [...s.cart, { productId: product.id, name: product.name, price: product.price, emoji: product.emoji, qty }] }; }),
      updateCartQty: (productId, qty) => set(s => ({ cart: s.cart.map(i => i.productId === productId ? { ...i, qty } : i) })),
      removeFromCart: (productId) => set(s => ({ cart: s.cart.filter(i => i.productId !== productId) })),
      clearCart: () => set({ cart: [] }),

      p2pListings: SEED_P2P,
      p2pMessages: SEED_P2P_MESSAGES,
      createP2PListing: (data) => { const existingByThisSeller = get().p2pListings.filter(l => l.sellerId === data.sellerId && l.status !== 'REJECTED'); const hasBeenApprovedBefore = existingByThisSeller.some(l => l.adminApprovedAt !== null); const isFirstListing = existingByThisSeller.length === 0 || !hasBeenApprovedBefore; const listing = { id: uid('P2P'), ...data, status: isFirstListing ? 'PENDING_APPROVAL' : 'ACTIVE', adminApprovedAt: isFirstListing ? null : now(), createdAt: now(), expiresAt: isFirstListing ? null : new Date(Date.now() + 30 * 86400000).toISOString(), interestedCount: 0, isFirstListing }; set(s => ({ p2pListings: [listing, ...s.p2pListings] })); return listing; },
      approveP2PListing: (id) => set(s => ({ p2pListings: s.p2pListings.map(l => l.id === id ? { ...l, status: 'ACTIVE', adminApprovedAt: now(), expiresAt: new Date(Date.now() + 30 * 86400000).toISOString() } : l) })),
      rejectP2PListing: (id, reason = '') => set(s => ({ p2pListings: s.p2pListings.map(l => l.id === id ? { ...l, status: 'REJECTED', rejectedReason: reason } : l) })),
      markP2PSold: (id) => set(s => ({ p2pListings: s.p2pListings.map(l => l.id === id ? { ...l, status: 'SOLD', soldAt: now() } : l) })),
      sendP2PMessage: (listingId, senderId, senderName, message) => { const msg = { id: uid('MSG'), listingId, senderId, senderName, message, sentAt: now() }; set(s => ({ p2pMessages: [...s.p2pMessages, msg], p2pListings: s.p2pListings.map(l => l.id === listingId ? { ...l, interestedCount: l.interestedCount + 1 } : l) })); return msg; },
      getListingMessages: (listingId) => get().p2pMessages.filter(m => m.listingId === listingId),

      realEstateListings: SEED_REAL_ESTATE,
      createRealEstateListing: (data) => { const existingByThisOwner = get().realEstateListings.filter(l => l.ownerId === data.ownerId && l.status !== 'REJECTED'); const hasBeenApprovedBefore = existingByThisOwner.some(l => l.adminApprovedAt !== null); const isFirstListing = existingByThisOwner.length === 0 || !hasBeenApprovedBefore; const listing = { id: uid('RE'), ...data, status: isFirstListing ? 'PENDING_APPROVAL' : 'ACTIVE', adminApprovedAt: isFirstListing ? null : now(), createdAt: now(), views: 0, inquiryCount: 0, isFirstListing }; set(s => ({ realEstateListings: [listing, ...s.realEstateListings] })); return listing; },
      approveRealEstateListing: (id) => set(s => ({ realEstateListings: s.realEstateListings.map(l => l.id === id ? { ...l, status: 'ACTIVE', adminApprovedAt: now() } : l) })),
      rejectRealEstateListing: (id, reason = '') => set(s => ({ realEstateListings: s.realEstateListings.map(l => l.id === id ? { ...l, status: 'REJECTED', rejectedReason: reason } : l) })),
      updateRealEstateStatus: (id, status) => set(s => ({ realEstateListings: s.realEstateListings.map(l => l.id === id ? { ...l, status } : l) })),
      incrementRealEstateViews: (id) => set(s => ({ realEstateListings: s.realEstateListings.map(l => l.id === id ? { ...l, views: l.views + 1 } : l) })),

      announcements: SEED_ANNOUNCEMENTS,
      addAnnouncement: (data, adminId, adminName) => { const ann = { id: uid('ANN'), ...data, postedBy: adminId, postedByName: adminName, postedAt: now() }; set(s => ({ announcements: [ann, ...s.announcements] })); return ann; },
      deleteAnnouncement: (id) => set(s => ({ announcements: s.announcements.filter(a => a.id !== id) })),
      rsvpAnnouncement: (announcementId, userId) => set(s => ({ announcements: s.announcements.map(a => { if (a.id !== announcementId) return a; const list = a.rsvpList || []; const hasIt = list.includes(userId); const newList = hasIt ? list.filter(id => id !== userId) : [...list, userId]; return { ...a, rsvpList: newList, rsvpCount: newList.length }; }) })),

      builderRequests: SEED_BUILDER_REQUESTS,
      addBuilderRequest: (data) => { const req = { id: uid('BLD'), ...data, status: 'pending', submittedAt: now(), reviewedAt: null, remark: null }; set(s => ({ builderRequests: [...s.builderRequests, req] })); return req; },
      approveBuilderRequest: (id) => set(s => ({ builderRequests: s.builderRequests.map(r => r.id === id ? { ...r, status: 'approved', reviewedAt: now() } : r) })),
      rejectBuilderRequest: (id, remark = '') => set(s => ({ builderRequests: s.builderRequests.map(r => r.id === id ? { ...r, status: 'rejected', reviewedAt: now(), remark } : r) })),
      getApprovedBuilder: (email) => get().builderRequests.find(r => r.email === email && r.status === 'approved') || null,

      adminRequests: SEED_ADMIN_REQUESTS,
      addAdminRequest: (data) => { const req = { id: uid('ADM'), ...data, status: 'pending', submittedAt: now(), reviewedAt: null, remark: null }; set(s => ({ adminRequests: [...s.adminRequests, req] })); return req; },
      approveAdminRequest: (id) => set(s => ({ adminRequests: s.adminRequests.map(r => r.id === id ? { ...r, status: 'approved', reviewedAt: now() } : r) })),
      rejectAdminRequest: (id, remark = '') => set(s => ({ adminRequests: s.adminRequests.map(r => r.id === id ? { ...r, status: 'rejected', reviewedAt: now(), remark } : r) })),

      theme: 'light',
      setTheme: (mode) => set({ theme: mode }),

      customers: SEED_CUSTOMERS,
      registerCustomer: (data) => { const customer = { id: uid('CUST'), ...data, verified: true, role: 'customer', createdAt: now() }; set(s => ({ customers: [...s.customers, customer] })); return customer; },
      getCustomerByPhone: (phone) => get().customers.find(c => c.phone === phone) || null,

      projects: SEED_PROJECTS,
      addProject: (data) => { const project = { id: uid('PRJ'), ...data, status: 'active', constructionProgress: 0, milestones: [], createdAt: now() }; set(s => ({ projects: [project, ...s.projects] })); return project; },
      updateProject: (id, updates) => set(s => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...updates } : p) })),
      addMilestone: (projectId, milestone) => set(s => ({ projects: s.projects.map(p => p.id === projectId ? { ...p, milestones: [...(p.milestones || []), { id: uid('MS'), ...milestone }] } : p) })),
      updateMilestone: (projectId, milestoneId, updates) => set(s => ({ projects: s.projects.map(p => p.id === projectId ? { ...p, milestones: p.milestones.map(m => m.id === milestoneId ? { ...m, ...updates } : m) } : p) })),
      updateConstructionProgress: (projectId, pct) => set(s => ({ projects: s.projects.map(p => p.id === projectId ? { ...p, constructionProgress: pct } : p) })),

      units: SEED_UNITS,
      addUnit: (data) => { const unit = { id: uid('U'), ...data, status: 'available', bookingId: null }; set(s => ({ units: [unit, ...s.units] })); return unit; },
      updateUnitStatus: (unitId, status, bookingId = null) => set(s => ({ units: s.units.map(u => u.id === unitId ? { ...u, status, bookingId } : u) })),
      getProjectUnits: (projectId) => get().units.filter(u => u.projectId === projectId),

      bookings: SEED_BOOKINGS,
      createBooking: (data) => {
        const booking = { id: uid('BKG'), ...data, status: 'pending', createdAt: now(), kycDocuments: data.kycDocuments || [], paymentSchedule: [] };
        get().updateUnitStatus(data.unitId, 'booked', booking.id);
        const total = data.totalPrice || 0;
        booking.paymentSchedule = [
          { id: uid('PAY'), label: 'Booking Amount (10%)',   amount: Math.round(total * 0.10), dueDate: now(), status: 'pending' },
          { id: uid('PAY'), label: '1st Installment (30%)',  amount: Math.round(total * 0.30), dueDate: new Date(Date.now() + 60  * 86400000).toISOString(), status: 'pending' },
          { id: uid('PAY'), label: '2nd Installment (30%)',  amount: Math.round(total * 0.30), dueDate: new Date(Date.now() + 120 * 86400000).toISOString(), status: 'pending' },
          { id: uid('PAY'), label: 'Final Payment (30%)',    amount: Math.round(total * 0.30), dueDate: new Date(Date.now() + 180 * 86400000).toISOString(), status: 'pending' },
        ];
        set(s => ({ bookings: [booking, ...s.bookings] }));
        return booking;
      },
      updateBookingStatus: (bookingId, status) => set(s => ({ bookings: s.bookings.map(b => b.id === bookingId ? { ...b, status } : b) })),
      addKycDocument: (bookingId, doc) => set(s => ({ bookings: s.bookings.map(b => b.id === bookingId ? { ...b, kycDocuments: [...(b.kycDocuments || []), doc] } : b) })),
      markInstallmentPaid: (bookingId, installmentId) => set(s => ({ bookings: s.bookings.map(b => { if (b.id !== bookingId) return b; const updated = b.paymentSchedule.map(p => p.id === installmentId ? { ...p, status: 'paid', paidAt: now() } : p); const totalPaid = updated.filter(p => p.status === 'paid').reduce((acc, p) => acc + p.amount, 0); const totalAmt = updated.reduce((acc, p) => acc + p.amount, 0); const paidPct = totalAmt > 0 ? (totalPaid / totalAmt) * 100 : 0; return { ...b, paymentSchedule: updated, paidAmount: totalPaid, paidPercentage: paidPct, softPossessionEligible: paidPct >= 80 }; }) })),
      getCustomerBookings: (customerId) => get().bookings.filter(b => b.customerId === customerId),
      getProjectBookings: (projectId) => get().bookings.filter(b => b.projectId === projectId),

      franchises: SEED_FRANCHISES,
      createFranchise: (data) => { const franchise = { id: uid('FRN'), ...data, assignedBuilders: [], assignedAdmins: [], status: 'active', createdAt: now() }; set(s => ({ franchises: [franchise, ...s.franchises] })); return franchise; },
      assignToFranchise: (franchiseId, entityId, entityType) => set(s => ({ franchises: s.franchises.map(f => { if (f.id !== franchiseId) return f; const key = entityType === 'builder' ? 'assignedBuilders' : 'assignedAdmins'; if (f[key].includes(entityId)) return f; return { ...f, [key]: [...f[key], entityId] }; }) })),

      wishlists: {},
      toggleWishlist: (residentId, productId) => set(s => { const current = s.wishlists[residentId] || []; const has = current.includes(productId); return { wishlists: { ...s.wishlists, [residentId]: has ? current.filter(id => id !== productId) : [...current, productId] } }; }),
      getWishlist: (residentId) => { const ids = get().wishlists[residentId] || []; return get().marketplaceProducts.filter(p => ids.includes(p.id)); },
      isWishlisted: (residentId, productId) => (get().wishlists[residentId] || []).includes(productId),

      legalNotices: [],
      sendLegalNotice: (data) => { const notice = { id: uid('LN'), ...data, sentAt: now(), status: 'sent', acknowledgedAt: null }; set(s => ({ legalNotices: [notice, ...s.legalNotices] })); return notice; },
      acknowledgeNotice: (id) => set(s => ({ legalNotices: s.legalNotices.map(n => n.id === id ? { ...n, status: 'acknowledged', acknowledgedAt: now() } : n) })),
      resolveNotice: (id) => set(s => ({ legalNotices: s.legalNotices.map(n => n.id === id ? { ...n, status: 'resolved' } : n) })),
      getNoticesForResident: (residentId) => get().legalNotices.filter(n => n.residentId === residentId),

      expenseApprovals: [],
      submitExpenseForApproval: (expenseData) => {
        const amount = Number(expenseData.amount || 0);
        const level = amount < 5000 ? 'auto' : amount < 25000 ? 'treasurer' : amount < 100000 ? 'chairman' : 'committee';
        const approval = { id: uid('EXPA'), ...expenseData, amount, approvalLevel: level, status: level === 'auto' ? 'approved' : 'pending', submittedAt: now(), reviewedAt: level === 'auto' ? now() : null, reviewedBy: level === 'auto' ? 'System (auto-approved)' : null, remark: '', votes: [] };
        set(s => ({ expenseApprovals: [approval, ...s.expenseApprovals] }));
        return approval;
      },
      approveExpense: (id, approvedBy, remark = '') => set(s => ({ expenseApprovals: s.expenseApprovals.map(e => e.id === id ? { ...e, status: 'approved', reviewedAt: now(), reviewedBy: approvedBy, remark } : e) })),
      rejectExpense: (id, rejectedBy, remark = '') => set(s => ({ expenseApprovals: s.expenseApprovals.map(e => e.id === id ? { ...e, status: 'rejected', reviewedAt: now(), reviewedBy: rejectedBy, remark } : e) })),
      castCommitteeVote: (id, memberId, memberName, vote) => set(s => ({ expenseApprovals: s.expenseApprovals.map(e => { if (e.id !== id) return e; const votes = [...(e.votes || []).filter(v => v.memberId !== memberId), { memberId, memberName, vote, at: now() }]; const approved = votes.filter(v => v.vote === 'yes').length; const rejected = votes.filter(v => v.vote === 'no').length; const status = approved >= 3 ? 'approved' : rejected >= 3 ? 'rejected' : 'pending'; return { ...e, votes, status, reviewedAt: status !== 'pending' ? now() : e.reviewedAt }; }) })),

      vendorRatings: [{ id: 'VR-001', vendorId: 'ven1', vendorName: 'Bob Vendor', residentId: 'res2', residentName: 'Jane Resident', requestId: 'MR-002', rating: 4, review: 'Good work, minor delay but quality was fine.', category: 'Electrical', createdAt: new Date(Date.now() - 86400000).toISOString() }],
      submitVendorRating: (data) => { const rating = { id: uid('VR'), ...data, createdAt: now() }; set(s => ({ vendorRatings: [rating, ...s.vendorRatings] })); return rating; },
      getVendorRatings: (vendorId) => get().vendorRatings.filter(r => r.vendorId === vendorId),
      getVendorAvgRating: (vendorId) => { const ratings = get().vendorRatings.filter(r => r.vendorId === vendorId); if (!ratings.length) return null; return (ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1); },

      materialRequests: [],
      addMaterialRequest: (data) => { const req = { id: uid('MAT'), ...data, status: 'requested', requestedAt: now(), approvedAt: null, deliveredAt: null, timeline: [{ action: 'Material Requested', by: data.requestedBy || 'Builder', at: now() }] }; set(s => ({ materialRequests: [req, ...s.materialRequests] })); return req; },
      approveMaterialRequest: (id, approvedBy) => set(s => ({ materialRequests: s.materialRequests.map(r => r.id === id ? { ...r, status: 'approved', approvedAt: now(), timeline: [...r.timeline, { action: 'Approved', by: approvedBy, at: now() }] } : r) })),
      markMaterialOrdered: (id) => set(s => ({ materialRequests: s.materialRequests.map(r => r.id === id ? { ...r, status: 'ordered', timeline: [...r.timeline, { action: 'Order Placed', by: 'System', at: now() }] } : r) })),
      markMaterialDelivered: (id) => set(s => ({ materialRequests: s.materialRequests.map(r => r.id === id ? { ...r, status: 'delivered', deliveredAt: now(), timeline: [...r.timeline, { action: 'Delivered to Site', by: 'System', at: now() }] } : r) })),

    }),
    {
      name: 'bs-app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      version: 9,
      migrate: (persistedState) => ({
        ...persistedState,
        marketplaceOrders:  SEED_ORDERS,
        maintenanceRequests: SEED_MAINTENANCE,
        adminRequests:      persistedState.adminRequests      || SEED_ADMIN_REQUESTS,
        customers:          persistedState.customers          || SEED_CUSTOMERS,
        projects:           persistedState.projects           || SEED_PROJECTS,
        units:              persistedState.units              || SEED_UNITS,
        bookings:           persistedState.bookings           || SEED_BOOKINGS,
        franchises:         persistedState.franchises         || SEED_FRANCHISES,
        wishlists:          persistedState.wishlists          || {},
        legalNotices:       persistedState.legalNotices       || [],
        expenseApprovals:   persistedState.expenseApprovals   || [],
        vendorRatings:      persistedState.vendorRatings      || [],
        materialRequests:   persistedState.materialRequests   || [],
        theme:              persistedState.theme              || 'light',
        p2pListings:        SEED_P2P,
        p2pMessages:        persistedState.p2pMessages        || SEED_P2P_MESSAGES,
        realEstateListings: SEED_REAL_ESTATE,
        announcements:      persistedState.announcements      || SEED_ANNOUNCEMENTS,
        builderRequests:    persistedState.builderRequests    || SEED_BUILDER_REQUESTS,
      }),
    }
  )
);

export default useAppStore;