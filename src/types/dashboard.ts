export interface Hotel {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  city?: string;
  imageUrl: string | null;
  logoUrl: string | null;
  active: boolean;
}

export interface Region {
  id: number;
  name: string;
}

export interface Zone {
  id: number;
  name: string;
  regionId: number;
  regionName?: string;
}

export interface City {
  id: number;
  name: string;
  zoneId: number;
  zoneName?: string;
}

export interface Room {
  id: number;
  roomNumber: string;
  capacity: number;
  pricePerNight: number;
  status: "AVAILABLE" | "RESERVED" | "OCCUPIED" | "MAINTENANCE";
  hotelId: number;
}

export interface Guest {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  nationality: string;
  nationalId: string;
  hotelId: number;
}

export interface Reservation {
  id: number;
  hotelId: number;
  guestId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
}

export interface PartnerApplication {
  id: number;
  contactFirstName: string;
  contactLastName: string;
  email: string;
  phoneNumber: string;
  hotelName: string;
  tinNumber: string;
  businessRegistrationNumber: string;
  logoUrl: string | null;
  businessLicenseUrl: string | null;
  address: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  createdAt: string;
}

export interface UserAccount {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "SUPER_ADMIN" | "HOTEL_ADMIN" | "RECEPTIONIST" | "ACCOUNTANT";
  hotelId?: number;
  hotelName?: string;
}
