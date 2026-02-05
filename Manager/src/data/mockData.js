export const villages = [
  // Coordinates are sample values; replace with real ones when available
  { id: 1, name: 'Bibwewadi', status: 'safe', infections: 2, cured: 2, pending: 0, lat: 23.2599, lng: 77.4126 },
  { id: 2, name: 'Kondhawa', status: 'moderate', infections: 8, cured: 5, pending: 3, lat: 22.7196, lng: 75.8577 },
  { id: 3, name: 'Swargate', status: 'high', infections: 15, cured: 8, pending: 7, lat: 21.1458, lng: 79.0882 },
  // Add more villages as needed
];

export const ashaWorkers = [
  { id: 1, name: 'Priya Sharma', village: 'Bibwewadi', mobile: '9876543210', status: 'active' },
  { id: 2, name: 'Meera Patel', village: 'Kondhawa', mobile: '9876543211', status: 'on_leave' },
  { id: 3, name: 'Anita Roy', village: 'Swargate', mobile: '9876543212', status: 'active' },
  // Add more workers as needed
];

export const alerts = [
  {
    id: 1,
    message: 'High risk of waterborne diseases in Hillside village. Take immediate action.',
    timestamp: '2025-09-24T10:00:00Z',
    status: 'high'
  },
  {
    id: 2,
    message: 'Moderate flood warning for Riverside area. Prepare preventive measures.',
    timestamp: '2025-09-24T09:30:00Z',
    status: 'moderate'
  },
  // Add more alerts as needed
];

export const dashboardStats = {
  totalVillages: 25,
  totalInfections: 156,
  totalCured: 98,
  pendingTasks: 12
};

// Static prediction outputs (pretend from ML model)
export const predictions = [
  { id: 1, villageId: 1, village: 'Bibwewadi', next7dCases: 3, risk: 'safe', confidence: 0.82 },
  { id: 2, villageId: 2, village: 'Kondhawa', next7dCases: 9, risk: 'moderate', confidence: 0.74 },
  { id: 3, villageId: 3, village: 'Swargate', next7dCases: 17, risk: 'high', confidence: 0.69 },
];

// Track real-world problems/issues per village
export const issues = [
  { id: 101, villageId: 1, village: 'Bibwewadi', type: 'Water Supply', description: 'Contamination suspected near pump 3', status: 'open', reportedAt: '2025-09-23T08:00:00Z' },
  { id: 102, villageId: 2, village: 'Kondhawa', type: 'Medicine Stock', description: 'ORS shortage at PHC', status: 'in_progress', reportedAt: '2025-09-24T06:30:00Z' },
  { id: 103, villageId: 3, village: 'Swargate', type: 'Vector Control', description: 'Stagnant water near school area', status: 'open', reportedAt: '2025-09-24T07:15:00Z' },
];

// Duties per worker (manageable in UI)
export const duties = [
  { id: 1001, workerId: 1, worker: 'Priya Sharma', title: 'Household survey - Sector A', dueDate: '2025-09-25', priority: 'high', completed: false },
  { id: 1002, workerId: 1, worker: 'Priya Sharma', title: 'ORS distribution - Lane 5', dueDate: '2025-09-26', priority: 'medium', completed: false },
  { id: 1003, workerId: 2, worker: 'Meera Patel', title: 'Immunization follow-up - 3 families', dueDate: '2025-09-27', priority: 'low', completed: false },
  { id: 1004, workerId: 3, worker: 'Anita Roy', title: 'Mosquito net distribution', dueDate: '2025-09-26', priority: 'medium', completed: true },
];