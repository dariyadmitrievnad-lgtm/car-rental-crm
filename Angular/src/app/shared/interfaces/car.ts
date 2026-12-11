export type CarStatus = 'available' | 'rented';

export interface Car {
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

export type NewCar = Omit<Car, 'id'>;
export type UpdateCarPayload = Omit<Car, 'id'>;
export type CarDraft = Pick<Car, 'brand' | 'model' | 'year' | 'plateNumber' | 'pricePerDay'>;

export interface CarFormData {
  id: string | null;
  values: CarDraft;
}

export interface RentalFormData {
  id: string;
  renterName: string;
  returnDate: string;
}
