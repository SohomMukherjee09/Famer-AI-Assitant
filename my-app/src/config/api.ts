import { Platform } from 'react-native';

// Function to determine the appropriate API base URL based on platform and environment
const getApiBaseUrl = () => {
  // For web, use localhost
  if (Platform.OS === 'web') {
    return 'http://localhost:8000';
  }

  // For Android emulator
  if (Platform.OS === 'android') {
    // 10.0.2.2 is the special IP for Android emulator to access host machine
    return 'http://10.0.2.2:8000';
  }

  // For iOS simulator
  if (Platform.OS === 'ios') {
    // localhost works for iOS simulators
    return 'http://localhost:8000';
  }

  // Fallback - use your computer's actual IP address for physical devices
  // You should replace this with your actual IP address when testing on physical devices
  return 'http://192.168.1.100:8000';
};

const API_BASE_URL = getApiBaseUrl();

// Log the API URL for debugging
console.log('Platform:', Platform.OS);
console.log('API_BASE_URL:', API_BASE_URL);

export default API_BASE_URL;
