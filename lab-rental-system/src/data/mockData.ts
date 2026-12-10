import type {
  ActivityLog,
  AppNotification,
  Category,
  Equipment,
  RentalRequest,
  User,
} from '../types';

function makeEquipmentSvg(label: string, accent: string, code: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f2942"/>
        <stop offset="100%" stop-color="#1e4976"/>
      </linearGradient>
    </defs>
    <rect width="480" height="300" fill="url(#g)" rx="12"/>
    <circle cx="400" cy="60" r="90" fill="${accent}" opacity="0.14"/>
    <circle cx="80" cy="240" r="70" fill="#93c5fd" opacity="0.10"/>
    <rect x="44" y="44" width="90" height="28" rx="6" fill="${accent}" opacity="0.25"/>
    <text x="89" y="63" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="700" fill="#e0f2fe" text-anchor="middle">${code}</text>
    <rect x="175" y="92" width="130" height="90" rx="14" fill="none" stroke="#93c5fd" stroke-width="3" opacity="0.85"/>
    <circle cx="240" cy="137" r="24" fill="none" stroke="${accent}" stroke-width="3"/>
    <line x1="205" y1="198" x2="275" y2="198" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
    <text x="240" y="246" font-family="Inter,Arial,sans-serif" font-size="18" font-weight="600" fill="#ffffff" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Optical & Microscopy',
    code: 'OPT',
    description: 'Compound microscopes, stereomicroscopes, and optical benches.',
  },
  {
    id: 'cat-2',
    name: 'Analytical & Spectroscopy',
    code: 'ANA',
    description: 'UV-Vis spectrophotometers, pH meters, and analytical balances.',
  },
  {
    id: 'cat-3',
    name: 'Electronics & Measurement',
    code: 'ELC',
    description: 'Digital oscilloscopes, function generators, and benchtop multimeters.',
  },
  {
    id: 'cat-4',
    name: 'Biotech & Thermal',
    code: 'BIO',
    description: 'Centrifuges, PCR thermal cyclers, and precision incubators.',
  },
  {
    id: 'cat-5',
    name: 'Fluid & Sample Prep',
    code: 'FSP',
    description: 'Micropipette sets, orbital shakers, and magnetic stirrers.',
  },
];

export const INITIAL_EQUIPMENT: Equipment[] = [
  {
    id: 'EQ-101',
    name: 'Olympus CX23 Binocular Microscope',
    description:
      'High-precision LED binocular microscope with 4x, 10x, 40x, and 100x oil immersion plan achromat objectives for cellular and microbiology labs.',
    categoryId: 'cat-1',
    imageUrl: makeEquipmentSvg('Olympus CX23 Microscope', '#38bdf8', 'EQ-101'),
    totalQuantity: 8,
    availableQuantity: 5,
    location: 'Lab A-204, Bench 2',
    condition: 'EXCELLENT',
    status: 'AVAILABLE',
    modelNumber: 'CX23LEDRFS1',
    manufacturer: 'Olympus',
    rentalInstructions:
      'Clean immersion oil lens immediately after use with lens paper only. Cover with dust shield before returning.',
  },
  {
    id: 'EQ-102',
    name: 'Tektronix TBS1102C Digital Oscilloscope',
    description:
      '100 MHz, 2-channel digital storage oscilloscope with 1 GS/s sample rate and 7-inch WVGA display for circuit analysis.',
    categoryId: 'cat-3',
    imageUrl: makeEquipmentSvg('Tektronix Oscilloscope', '#60a5fa', 'EQ-102'),
    totalQuantity: 6,
    availableQuantity: 4,
    location: 'Electronics Lab B-101, Rack 4',
    condition: 'GOOD',
    status: 'AVAILABLE',
    modelNumber: 'TBS1102C',
    manufacturer: 'Tektronix',
    rentalInstructions:
      'Include both 10x passive probes and power cord in the carrying case. Do not exceed 300V RMS input rating.',
  },
  {
    id: 'EQ-103',
    name: 'Shimadzu UV-1900i Spectrophotometer',
    description:
      'Double-beam UV-Vis spectrophotometer (190–1100 nm) with ultra-fast scanning and cuvette holder.',
    categoryId: 'cat-2',
    imageUrl: makeEquipmentSvg('UV-Vis Spectrophotometer', '#34d399', 'EQ-103'),
    totalQuantity: 3,
    availableQuantity: 2,
    location: 'Analytical Lab C-302, Station 1',
    condition: 'EXCELLENT',
    status: 'AVAILABLE',
    modelNumber: 'UV-1900i',
    manufacturer: 'Shimadzu',
    rentalInstructions:
      'Use quartz cuvettes for UV range (< 320 nm). Rinse sample compartment and log baseline calibration.',
  },
  {
    id: 'EQ-104',
    name: 'Eppendorf 5425 Microcentrifuge',
    description:
      '24-place whisper-quiet microcentrifuge up to 21,300 x g with aerosol-tight rotor.',
    categoryId: 'cat-4',
    imageUrl: makeEquipmentSvg('Eppendorf Microcentrifuge', '#a78bfa', 'EQ-104'),
    totalQuantity: 4,
    availableQuantity: 2,
    location: 'Biotech Lab D-105, Bench 1',
    condition: 'GOOD',
    status: 'AVAILABLE',
    modelNumber: '5425-G',
    manufacturer: 'Eppendorf',
    rentalInstructions:
      'Always balance tubes symmetrically across the rotor before starting. Never open lid while rotor is spinning.',
  },
  {
    id: 'EQ-105',
    name: 'Sartorius Entris II Analytical Balance',
    description:
      '0.1 mg readability analytical balance (220 g capacity) with draft shield and internal calibration.',
    categoryId: 'cat-2',
    imageUrl: makeEquipmentSvg('Analytical Balance', '#fbbf24', 'EQ-105'),
    totalQuantity: 5,
    availableQuantity: 4,
    location: 'Chemistry Lab C-201, Anti-Vibration Table',
    condition: 'EXCELLENT',
    status: 'AVAILABLE',
    modelNumber: 'BCE224I-1S',
    manufacturer: 'Sartorius',
    rentalInstructions:
      'Level bubble indicator before weighing. Brush weighing pan gently after powder measurements.',
  },
  {
    id: 'EQ-106',
    name: 'Bio-Rad T100 Thermal Cycler',
    description:
      '96-well PCR thermal cycler with thermal gradient feature and intuitive touchscreen interface.',
    categoryId: 'cat-4',
    imageUrl: makeEquipmentSvg('PCR Thermal Cycler', '#f472b6', 'EQ-106'),
    totalQuantity: 2,
    availableQuantity: 0,
    location: 'Biotech Lab D-105, PCR Zone',
    condition: 'FAIR',
    status: 'MAINTENANCE',
    modelNumber: 'T100-1861096',
    manufacturer: 'Bio-Rad',
    rentalInstructions:
      'Currently undergoing heated lid sensor calibration. Not available for student checkout.',
  },
  {
    id: 'EQ-107',
    name: 'Gilson Pipetman L Micropipette Kit',
    description:
      '4-pipette ergonomic kit (P2, P20, P200, P1000) with carousel stand and calibration certificate.',
    categoryId: 'cat-5',
    imageUrl: makeEquipmentSvg('Micropipette Kit', '#2dd4bf', 'EQ-107'),
    totalQuantity: 10,
    availableQuantity: 7,
    location: 'Prep Room A-102, Cabinet 3',
    condition: 'GOOD',
    status: 'AVAILABLE',
    modelNumber: 'FA10001M',
    manufacturer: 'Gilson',
    rentalInstructions:
      'Set pipette to maximum volume after use. Never lay pipette horizontally with liquid in the tip.',
  },
  {
    id: 'EQ-108',
    name: 'Keysight 33500B Waveform Generator',
    description:
      '30 MHz dual-channel function/arbitrary waveform generator with Trueform signal fidelity.',
    categoryId: 'cat-3',
    imageUrl: makeEquipmentSvg('Waveform Generator', '#60a5fa', 'EQ-108'),
    totalQuantity: 3,
    availableQuantity: 0,
    location: 'Electronics Lab B-101, Rack 2',
    condition: 'GOOD',
    status: 'BORROWED',
    modelNumber: '33512B',
    manufacturer: 'Keysight',
    rentalInstructions:
      'Verify BNC cable impedance (50 Ohm vs High-Z) before connecting to sensitive circuits.',
  },
];

export const INITIAL_USERS: User[] = [
  {
    id: 'USR-001',
    fullName: 'Dr. Nguyen Minh Tuan',
    email: 'admin@lab.edu.vn',
    studentId: 'STAFF-001',
    phoneNumber: '0901234567',
    role: 'ADMIN',
    status: 'ACTIVE',
    registrationDate: '2025-09-01',
    department: 'Central Laboratory Operations',
  },
  {
    id: 'USR-002',
    fullName: 'Truong Van Dat',
    email: 'dat.tv@student.edu.vn',
    studentId: 'SE180245',
    phoneNumber: '0912345678',
    role: 'USER',
    status: 'ACTIVE',
    registrationDate: '2026-01-15',
    department: 'Biomedical Engineering',
  },
  {
    id: 'USR-003',
    fullName: 'Le Thi Mai Anh',
    email: 'anh.ltm@student.edu.vn',
    studentId: 'SE180312',
    phoneNumber: '0923456789',
    role: 'USER',
    status: 'ACTIVE',
    registrationDate: '2026-02-03',
    department: 'Applied Chemistry',
  },
  {
    id: 'USR-004',
    fullName: 'Pham Hoang Nam',
    email: 'nam.ph@student.edu.vn',
    studentId: 'EE180119',
    phoneNumber: '0934567890',
    role: 'USER',
    status: 'ACTIVE',
    registrationDate: '2026-02-20',
    department: 'Electrical Engineering',
  },
  {
    id: 'USR-005',
    fullName: 'Tran Quoc Bao',
    email: 'bao.tq@student.edu.vn',
    studentId: 'BT180088',
    phoneNumber: '0945678901',
    role: 'USER',
    status: 'INACTIVE',
    registrationDate: '2025-11-12',
    department: 'Biotechnology',
  },
];

// Credentials map for mock auth (in real Spring Boot backend, passwords are BCrypt-hashed in SQL Server)
export const MOCK_CREDENTIALS: Record<string, string> = {
  'admin@lab.edu.vn': 'Admin@123',
  'dat.tv@student.edu.vn': 'Student@123',
  'anh.ltm@student.edu.vn': 'Student@123',
  'nam.ph@student.edu.vn': 'Student@123',
  'bao.tq@student.edu.vn': 'Student@123',
};

export const INITIAL_RENTALS: RentalRequest[] = [
  {
    id: 'RNT-2026-001',
    userId: 'USR-002',
    equipmentId: 'EQ-101',
    quantity: 1,
    borrowDate: '2026-12-06',
    expectedReturnDate: '2026-12-13',
    status: 'BORROWED',
    purpose: 'Cellular morphology observation for BIO301 lab report.',
    createdAt: '2026-12-05T09:15:00Z',
    updatedAt: '2026-12-06T08:30:00Z',
    approvedBy: 'USR-001',
    returnSubmissionStatus: 'NONE',
  },
  {
    id: 'RNT-2026-002',
    userId: 'USR-002',
    equipmentId: 'EQ-107',
    quantity: 1,
    borrowDate: '2026-12-11',
    expectedReturnDate: '2026-12-16',
    status: 'PENDING',
    purpose: 'Serial dilution assay preparation in Prep Room A-102.',
    createdAt: '2026-12-10T10:00:00Z',
    updatedAt: '2026-12-10T10:00:00Z',
    returnSubmissionStatus: 'NONE',
  },
  {
    id: 'RNT-2026-003',
    userId: 'USR-004',
    equipmentId: 'EQ-108',
    quantity: 3,
    borrowDate: '2026-12-01',
    expectedReturnDate: '2026-12-08', // Past today (2026-12-10) -> auto OVERDUE!
    status: 'BORROWED',
    purpose: 'Signal modulation experiment for ECE402 capstone.',
    createdAt: '2026-11-30T14:20:00Z',
    updatedAt: '2026-12-01T09:00:00Z',
    approvedBy: 'USR-001',
    returnSubmissionStatus: 'PENDING_CONFIRMATION',
    returnNotes: 'All 3 units packed with BNC cables; minor scratch on rack 2 unit.',
    returnCondition: 'GOOD',
  },
  {
    id: 'RNT-2026-004',
    userId: 'USR-003',
    equipmentId: 'EQ-103',
    quantity: 1,
    borrowDate: '2026-12-04',
    expectedReturnDate: '2026-12-09',
    actualReturnDate: '2026-12-09',
    status: 'RETURNED',
    purpose: 'Absorbance spectrum analysis of copper sulfate solutions.',
    createdAt: '2026-12-03T11:00:00Z',
    updatedAt: '2026-12-09T15:45:00Z',
    approvedBy: 'USR-001',
    returnSubmissionStatus: 'CONFIRMED',
    returnNotes: 'Cleaned cuvette chamber and verified baseline.',
    returnCondition: 'EXCELLENT',
    damagedQuantity: 0,
    missingQuantity: 0,
  },
  {
    id: 'RNT-2026-005',
    userId: 'USR-003',
    equipmentId: 'EQ-102',
    quantity: 2,
    borrowDate: '2026-12-12',
    expectedReturnDate: '2026-12-15',
    status: 'APPROVED',
    purpose: 'Sensor amplifier frequency response verification.',
    createdAt: '2026-12-09T16:10:00Z',
    updatedAt: '2026-12-10T08:00:00Z',
    approvedBy: 'USR-001',
    returnSubmissionStatus: 'NONE',
  },
  {
    id: 'RNT-2026-006',
    userId: 'USR-002',
    equipmentId: 'EQ-105',
    quantity: 1,
    borrowDate: '2026-11-20',
    expectedReturnDate: '2026-11-23',
    status: 'REJECTED',
    purpose: 'Off-campus field sampling.',
    rejectionReason:
      'Analytical balances are strictly restricted to Anti-Vibration Table C-201 and cannot leave the building.',
    createdAt: '2026-11-19T13:00:00Z',
    updatedAt: '2026-11-19T17:30:00Z',
    approvedBy: 'USR-001',
    returnSubmissionStatus: 'NONE',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'NTF-001',
    recipientRole: 'ADMIN',
    type: 'RENTAL_REQUEST',
    title: 'New Rental Request',
    message: 'Truong Van Dat requested 1x Gilson Pipetman L Micropipette Kit.',
    relatedRentalId: 'RNT-2026-002',
    isRead: false,
    createdAt: '2026-12-10T10:00:00Z',
  },
  {
    id: 'NTF-002',
    recipientRole: 'ADMIN',
    type: 'OVERDUE_ALERT',
    title: 'Overdue Equipment Alert',
    message: 'Keysight 33500B Waveform Generator (RNT-2026-003) is past its return date (Dec 8, 2026).',
    relatedRentalId: 'RNT-2026-003',
    isRead: false,
    createdAt: '2026-12-09T08:00:00Z',
  },
  {
    id: 'NTF-003',
    recipientRole: 'ADMIN',
    type: 'RETURN_SUBMITTED',
    title: 'Return Awaiting Confirmation',
    message: 'Pham Hoang Nam submitted a return for Keysight 33500B Waveform Generator.',
    relatedRentalId: 'RNT-2026-003',
    isRead: false,
    createdAt: '2026-12-10T09:30:00Z',
  },
  {
    id: 'NTF-004',
    recipientRole: 'USER',
    recipientUserId: 'USR-002',
    type: 'DEADLINE_REMINDER',
    title: 'Upcoming Return Deadline',
    message: 'Olympus CX23 Binocular Microscope (RNT-2026-001) is due on Dec 13, 2026.',
    relatedRentalId: 'RNT-2026-001',
    isRead: false,
    createdAt: '2026-12-10T07:00:00Z',
  },
  {
    id: 'NTF-005',
    recipientRole: 'USER',
    recipientUserId: 'USR-002',
    type: 'RENTAL_REJECTED',
    title: 'Rental Request Rejected',
    message: 'Your request for Sartorius Entris II Analytical Balance was rejected.',
    relatedRentalId: 'RNT-2026-006',
    isRead: true,
    createdAt: '2026-11-19T17:30:00Z',
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'LOG-001',
    actorId: 'USR-002',
    actorName: 'Truong Van Dat',
    action: 'SUBMIT_RENTAL_REQUEST',
    targetType: 'RENTAL',
    targetId: 'RNT-2026-002',
    details: 'Requested 1x Gilson Pipetman L Micropipette Kit (Dec 11 – Dec 16)',
    timestamp: '2026-12-10T10:00:00Z',
  },
  {
    id: 'LOG-002',
    actorId: 'USR-001',
    actorName: 'Dr. Nguyen Minh Tuan',
    action: 'APPROVE_RENTAL',
    targetType: 'RENTAL',
    targetId: 'RNT-2026-005',
    details: 'Approved request for 2x Tektronix TBS1102C Digital Oscilloscope',
    timestamp: '2026-12-10T08:00:00Z',
  },
  {
    id: 'LOG-003',
    actorId: 'USR-001',
    actorName: 'Dr. Nguyen Minh Tuan',
    action: 'CONFIRM_RETURN',
    targetType: 'RETURN',
    targetId: 'RNT-2026-004',
    details: 'Confirmed return of Shimadzu UV-1900i Spectrophotometer (Condition: EXCELLENT)',
    timestamp: '2026-12-09T15:45:00Z',
  },
];
