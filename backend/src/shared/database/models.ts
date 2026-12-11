export type UserRole = 'admin' | 'manager' | 'client';

export interface UserDbRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export type CarStatus = 'available' | 'rented';

export interface CarDbRecord {
  id: string;
  brand: string;
  model: string;
  year: number;
  plateNumber: string;
  pricePerDay: number;
  status: CarStatus;
  renterUserId: string;
  renterEmail: string;
  renterName: string;
  driverLicense: string;
  drivingExperience: number | null;
  renterPhone: string;
  returnDate: string;
}
