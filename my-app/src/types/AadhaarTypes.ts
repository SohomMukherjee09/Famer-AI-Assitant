// AadhaarTypes.ts - Types for Aadhaar verification

// Verification status enum
export enum VerificationStatus {
  UNVERIFIED = 'UNVERIFIED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

// Aadhaar data interface
export interface AadhaarData {
  aadhaarNumber: string;
  name: string;
  dateOfBirth: string;
  address: string;
  gender: string;
  photo?: string;
  phoneNumber?: string;
  email?: string;
  verificationStatus: VerificationStatus;
  verificationDate?: string;
}

// Extended user data interface with Aadhaar information
export interface ExtendedUserData {
  isRegistered: boolean;
  isFarmer: boolean;
  name: string;
  phone: string;
  aadhaarVerified: boolean;
  aadhaarData?: AadhaarData;
  verificationStatus: VerificationStatus;
}
