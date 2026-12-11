export type CarStatus = 'available' | 'rented';

export interface Car {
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

export type CarDraft = Pick<Car, 'brand' | 'model' | 'year' | 'plateNumber' | 'pricePerDay'>;
export type UpdateCarPayload = CarDraft;

export interface RentCarPayload {
  renterName: string;
  driverLicense: string;
  drivingExperience: number;
  renterPhone: string;
  returnDate: string;
}

export interface CarFormData {
  id: string | null;
  values: CarDraft;
}

export interface RentalFormData extends RentCarPayload {
  id: string;
}
