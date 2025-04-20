// aadhaarService.ts - Service for Aadhaar verification

import { AadhaarData, VerificationStatus } from '../types/AadhaarTypes';

// Mock database of valid Aadhaar numbers for testing
const MOCK_AADHAAR_DB: Record<string, AadhaarData> = {
  '123456789012': {
    aadhaarNumber: '123456789012',
    name: 'Raj Kumar',
    dateOfBirth: '1985-05-15',
    address: 'H.No. 123, Village Sundarpur, District Varanasi, Uttar Pradesh',
    gender: 'Male',
    phoneNumber: '9876543210',
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDate: new Date().toISOString()
  },
  '987654321098': {
    aadhaarNumber: '987654321098',
    name: 'Priya Singh',
    dateOfBirth: '1990-08-22',
    address: 'Flat 45, Green Apartments, Sector 18, Noida, Uttar Pradesh',
    gender: 'Female',
    phoneNumber: '8765432109',
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDate: new Date().toISOString()
  },
  '456789012345': {
    aadhaarNumber: '456789012345',
    name: 'Amit Patel',
    dateOfBirth: '1978-12-10',
    address: 'Plot 78, Farmers Colony, Ahmedabad, Gujarat',
    gender: 'Male',
    phoneNumber: '7654321098',
    verificationStatus: VerificationStatus.VERIFIED,
    verificationDate: new Date().toISOString()
  }
};

// Function to validate Aadhaar number format
export const validateAadhaarFormat = (aadhaarNumber: string): boolean => {
  // Aadhaar is a 12-digit number
  const aadhaarRegex = /^\d{12}$/;
  return aadhaarRegex.test(aadhaarNumber);
};

// Function to verify Aadhaar (mock implementation)
export const verifyAadhaar = async (
  aadhaarNumber: string,
  name: string,
  dateOfBirth: string
): Promise<{ success: boolean; data?: AadhaarData; message: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Check if Aadhaar number is valid format
  if (!validateAadhaarFormat(aadhaarNumber)) {
    return {
      success: false,
      message: 'Invalid Aadhaar number format. It should be a 12-digit number.'
    };
  }

  // Check if Aadhaar exists in our mock database
  const aadhaarData = MOCK_AADHAAR_DB[aadhaarNumber];
  if (!aadhaarData) {
    return {
      success: false,
      message: 'Aadhaar number not found in the database.'
    };
  }

  // Check if name matches (simple case-insensitive check)
  if (aadhaarData.name.toLowerCase() !== name.toLowerCase()) {
    return {
      success: false,
      message: 'Name does not match with Aadhaar records.'
    };
  }

  // Check if date of birth matches
  if (aadhaarData.dateOfBirth !== dateOfBirth) {
    return {
      success: false,
      message: 'Date of birth does not match with Aadhaar records.'
    };
  }

  // If all checks pass, return success with the Aadhaar data
  return {
    success: true,
    data: aadhaarData,
    message: 'Aadhaar verification successful!'
  };
};

// Function to get verification status (mock implementation)
export const getVerificationStatus = async (
  aadhaarNumber: string
): Promise<VerificationStatus> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Check if Aadhaar exists in our mock database
  const aadhaarData = MOCK_AADHAAR_DB[aadhaarNumber];
  if (!aadhaarData) {
    return VerificationStatus.UNVERIFIED;
  }

  return aadhaarData.verificationStatus;
};

// Function to update verification status (mock implementation)
export const updateVerificationStatus = async (
  aadhaarNumber: string,
  status: VerificationStatus
): Promise<boolean> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Check if Aadhaar exists in our mock database
  if (MOCK_AADHAAR_DB[aadhaarNumber]) {
    MOCK_AADHAAR_DB[aadhaarNumber].verificationStatus = status;
    MOCK_AADHAAR_DB[aadhaarNumber].verificationDate = new Date().toISOString();
    return true;
  }

  return false;
};

// Function to generate a random Aadhaar number (for testing)
export const generateRandomAadhaar = (): string => {
  return Math.floor(100000000000 + Math.random() * 900000000000).toString();
};
