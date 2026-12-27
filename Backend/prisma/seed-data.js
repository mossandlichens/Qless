// Demo data for four organizations in different industries.
// Every account uses the password DEMO_PASSWORD. Email domains use the reserved .test TLD.
export const DEMO_PASSWORD = 'Qless@2026';

export const organizations = [
  {
    key: 'stmarys',
    name: "St. Mary's General Hospital",
    industry: 'HEALTHCARE',
    address: '410 Harbor View Blvd, Portland, OR 97201',
    phone: '+1 (503) 555-0142',
    email: 'contact@stmarys.test',
    services: [
      { key: 'gm', name: 'General Medicine', prefix: 'GM', avgServiceMinutes: 12, description: 'Walk-in and scheduled consultations with general physicians.' },
      { key: 'ca', name: 'Cardiology', prefix: 'CA', avgServiceMinutes: 18, description: 'Heart health consultations, ECG reviews and follow-ups.' },
      { key: 'pd', name: 'Pediatrics', prefix: 'PD', avgServiceMinutes: 14, description: 'Care for infants, children and adolescents.' },
      { key: 'lb', name: 'Laboratory', prefix: 'LB', avgServiceMinutes: 6, description: 'Blood draws, sample collection and diagnostics.' },
      { key: 'ph', name: 'Pharmacy', prefix: 'PH', avgServiceMinutes: 4, description: 'Prescription pickup and medication counselling.' },
    ],
    staff: [
      { name: 'Olivia Bennett', email: 'admin@stmarys.test', role: 'ADMIN', title: 'Hospital Administrator' },
      { name: 'Grace Mitchell', email: 'frontdesk@stmarys.test', role: 'RECEPTIONIST', title: 'Front Desk Coordinator', room: 'Main Reception' },
      { name: 'Daniel Hughes', email: 'd.hughes@stmarys.test', role: 'RECEPTIONIST', title: 'Patient Services', room: 'East Wing Desk' },
      { name: 'Dr. James Whitaker', email: 'doctor@stmarys.test', role: 'PROVIDER', service: 'gm', title: 'General Physician', room: 'Room 101' },
      { name: 'Dr. Sarah Lindqvist', email: 's.lindqvist@stmarys.test', role: 'PROVIDER', service: 'gm', title: 'General Physician', room: 'Room 102' },
      { name: 'Dr. Emily Carter', email: 'e.carter@stmarys.test', role: 'PROVIDER', service: 'ca', title: 'Cardiologist', room: 'Room 204' },
      { name: 'Dr. Noah Fischer', email: 'n.fischer@stmarys.test', role: 'PROVIDER', service: 'pd', title: 'Pediatrician', room: 'Room 112' },
      { name: 'Hannah Weber', email: 'lab@stmarys.test', role: 'PROVIDER', service: 'lb', title: 'Lab Technician', room: 'Lab Bay 1' },
      { name: 'Lucas Moreau', email: 'pharmacy@stmarys.test', role: 'PROVIDER', service: 'ph', title: 'Pharmacist', room: 'Counter 2' },
    ],
  },
  {
    key: 'luxe',
    name: 'Luxe & Co. Hair Studio',
    industry: 'SALON',
    address: '88 Mercer Street, New York, NY 10012',
    phone: '+1 (212) 555-0187',
    email: 'hello@luxeco.test',
    services: [
      { key: 'hc', name: 'Haircut & Styling', prefix: 'HC', avgServiceMinutes: 30, description: 'Precision cuts, blow-dry and styling.' },
      { key: 'cl', name: 'Color & Highlights', prefix: 'CL', avgServiceMinutes: 45, description: 'Full color, balayage and highlights.' },
      { key: 'bg', name: 'Beard Grooming', prefix: 'BG', avgServiceMinutes: 15, description: 'Beard trims, shaping and hot-towel shaves.' },
    ],
    staff: [
      { name: 'Isabelle Laurent', email: 'admin@luxeco.test', role: 'ADMIN', title: 'Studio Owner' },
      { name: 'Chloe Martin', email: 'frontdesk@luxeco.test', role: 'RECEPTIONIST', title: 'Salon Coordinator', room: 'Front Desk' },
      { name: 'Marco Bellini', email: 'stylist@luxeco.test', role: 'PROVIDER', service: 'hc', title: 'Senior Stylist', room: 'Chair 1' },
      { name: 'Ava Sinclair', email: 'a.sinclair@luxeco.test', role: 'PROVIDER', service: 'cl', title: 'Color Specialist', room: 'Chair 3' },
      { name: 'Ryan Cole', email: 'r.cole@luxeco.test', role: 'PROVIDER', service: 'bg', title: 'Barber', room: 'Chair 5' },
    ],
  },
  {
    key: 'fixpoint',
    name: 'FixPoint Device Repair',
    industry: 'SERVICE_CENTER',
    address: '1200 Market Street, San Francisco, CA 94102',
    phone: '+1 (415) 555-0119',
    email: 'support@fixpoint.test',
    services: [
      { key: 'pr', name: 'Phone Repair', prefix: 'PR', avgServiceMinutes: 20, description: 'Screen, battery and charging-port repairs.' },
      { key: 'ld', name: 'Laptop Diagnostics', prefix: 'LD', avgServiceMinutes: 25, description: 'Hardware checks, data recovery and upgrades.' },
      { key: 'pu', name: 'Pickup & Returns', prefix: 'PU', avgServiceMinutes: 5, description: 'Collect repaired devices or drop off returns.' },
    ],
    staff: [
      { name: 'Thomas Becker', email: 'admin@fixpoint.test', role: 'ADMIN', title: 'Store Manager' },
      { name: 'Megan Price', email: 'frontdesk@fixpoint.test', role: 'RECEPTIONIST', title: 'Customer Advisor', room: 'Service Desk' },
      { name: 'Kevin Duarte', email: 'tech@fixpoint.test', role: 'PROVIDER', service: 'pr', title: 'Repair Technician', room: 'Bench A' },
      { name: "Liam O'Connor", email: 'l.oconnor@fixpoint.test', role: 'PROVIDER', service: 'ld', title: 'Hardware Engineer', room: 'Bench B' },
      { name: 'Nora Jensen', email: 'n.jensen@fixpoint.test', role: 'PROVIDER', service: 'pu', title: 'Service Associate', room: 'Counter 1' },
    ],
  },
  {
    key: 'northbridge',
    name: 'Northbridge Community Bank',
    industry: 'BANK',
    address: '55 King Street West, Toronto, ON M5K 1A2',
    phone: '+1 (416) 555-0163',
    email: 'branch@northbridge.test',
    services: [
      { key: 'ts', name: 'Teller Services', prefix: 'TS', avgServiceMinutes: 6, description: 'Deposits, withdrawals and transfers.' },
      { key: 'lm', name: 'Loans & Mortgages', prefix: 'LM', avgServiceMinutes: 25, description: 'Personal loans, mortgages and refinancing.' },
      { key: 'ao', name: 'Account Opening', prefix: 'AO', avgServiceMinutes: 15, description: 'New chequing, savings and business accounts.' },
    ],
    staff: [
      { name: 'Margaret Ellis', email: 'admin@northbridge.test', role: 'ADMIN', title: 'Branch Manager' },
      { name: 'Jacob Turner', email: 'frontdesk@northbridge.test', role: 'RECEPTIONIST', title: 'Branch Concierge', room: 'Lobby Desk' },
      { name: 'Sofia Rossi', email: 'teller@northbridge.test', role: 'PROVIDER', service: 'ts', title: 'Senior Teller', room: 'Window 1' },
      { name: 'Benjamin Clarke', email: 'b.clarke@northbridge.test', role: 'PROVIDER', service: 'ts', title: 'Teller', room: 'Window 2' },
      { name: 'Emma Lawson', email: 'e.lawson@northbridge.test', role: 'PROVIDER', service: 'lm', title: 'Loan Officer', room: 'Office 3' },
      { name: 'Owen Fletcher', email: 'o.fletcher@northbridge.test', role: 'PROVIDER', service: 'ao', title: 'Account Specialist', room: 'Office 4' },
    ],
  },
];

// Registered customer accounts (the first is the main demo customer).
export const customers = [
  'Ethan Brooks', 'Ava Collins', 'Mason Reed', 'Isabella Novak', 'Oliver Grant',
  'Chloe Dubois', 'Henry Walsh', 'Mia Larsen', 'Lucas Hartley', 'Amelia Foster',
];

// Additional people who walk in without an account.
export const walkInNames = [
  'Jack Sullivan', 'Harper Quinn', 'Leo Andersen', 'Ella Morgan', 'Samuel Doyle', 'Grace Holloway',
  'Nathan Pierce', 'Lily Chambers', 'Caleb Monroe', 'Zoe Whitfield', 'Gabriel Stone', 'Ruby Kessler',
  'Isaac Byrne', 'Hazel Lambert', 'Julian Weiss', 'Nora Castillo', 'Adrian Kowalski', 'Stella Hayes',
  'Felix Moreno', 'Violet Sanders', 'Elliot Russo', 'Clara Jennings', 'Miles Donovan', 'Aurora Bishop',
  'Theo Vance', 'Ivy Caldwell', 'Declan Murphy', 'Eva Lindgren', 'Hugo Bauer', 'Alice Fontaine',
  'Rowan Ellis', 'Maya Thornton', 'Owen Gallagher', 'Sienna Brooks', 'Arthur Klein', 'Freya Nilsson',
];

export const emailFor = (name) => `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(' ', '.')}@mail.test`;
