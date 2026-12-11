export interface UserDbRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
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
  renterName: string;
  returnDate: string;
}
