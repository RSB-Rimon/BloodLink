export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'donor' | 'recipient' | 'admin';

export type RequestUrgency = 'normal' | 'urgent' | 'emergency';

export type RequestStatus = 'pending' | 'fulfilled' | 'cancelled';

export type DonationStatus = 'scheduled' | 'completed' | 'cancelled';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  bloodType: BloodType;
  location: string;
  phone: string;
  age: number;
  weight: number;
  lastDonated: string | null; // ISO Date String
  isAvailable: boolean;
  createdAt: any; // Timestamp or ISO Date
  donationCount: number;
  badges: string[];
}

export interface BloodRequest {
  id: string;
  patientName: string;
  bloodType: BloodType;
  unitsNeeded: number;
  unitsReceived: number;
  hospital: string;
  location: string;
  urgency: RequestUrgency;
  contactPhone: string;
  notes: string;
  status: RequestStatus;
  requestedBy: string; // User uid
  requestedByName: string;
  createdAt: string; // ISO date string or timestamp
}

export interface DonationAppointment {
  id: string;
  donorId: string;
  donorName: string;
  bloodType: BloodType;
  units: number;
  date: string; // ISO date string
  time: string;
  status: DonationStatus;
  notes: string;
  hospital: string;
  createdAt: string;
}

export interface BloodStock {
  bloodType: BloodType;
  units: number;
  trend: 'up' | 'down' | 'stable';
}
