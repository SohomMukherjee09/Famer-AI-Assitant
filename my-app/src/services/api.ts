import { authService } from './authService';

// Define backend URLs with multiple port options
const BACKEND_URLS = {
  // Standard ports
  localhost8000: "http://localhost:8000",
  ip8000: "http://127.0.0.1:8000",
  // Alternative ports
  localhost5000: "http://localhost:5000",
  ip5000: "http://127.0.0.1:5000",
  // FastAPI default port
  localhost8080: "http://localhost:8080",
  ip8080: "http://127.0.0.1:8080"
};

// Default to localhost:8000, but this will be dynamically determined
let BASE_URL = BACKEND_URLS.localhost8000;

// Function to find a working backend URL
const findWorkingBackendUrl = async (): Promise<string> => {
  // Try all possible backend URLs
  const urlsToTry = Object.entries(BACKEND_URLS);

  for (const [, url] of urlsToTry) {
    try {
      // Try the health endpoint
      const response = await fetch(`${url}/health`, { method: 'GET' });
      if (response.ok) {
        console.log(`Found working backend at ${url}`);
        return url;
      }
    } catch (error) {
      // Continue to next URL
      console.log(`Backend not available at ${url}`);
    }
  }

  // If no URL works, return the default
  console.warn('No working backend found, using default');
  return BACKEND_URLS.localhost8000;
};

// Initialize the BASE_URL when the app starts
(async () => {
  try {
    BASE_URL = await findWorkingBackendUrl();
  } catch (error) {
    console.error('Error finding working backend:', error);
  }
})();

const getHeaders = async () => {
  const token = await authService.getIdToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const api = {
  getCropRecommendation: async (params: {
    n: number;
    p: number;
    k: number;
    ph: number;
    city: string;
  }) => {
    // Try all possible backend URLs if the default fails
    const urlsToTry = Object.values(BACKEND_URLS);
    let lastError: Error | null = null;

    for (const url of urlsToTry) {
      try {
        const headers = await getHeaders();
        const response = await fetch(`${url}/soil-weather`, {
          method: 'POST',
          headers,
          body: JSON.stringify(params),
        });

        if (!response.ok) {
          console.warn(`HTTP error from ${url}: ${response.status}`);
          continue; // Try next URL
        }

        // If successful, update the BASE_URL for future requests
        if (url !== BASE_URL) {
          console.log(`Updating BASE_URL to ${url}`);
          BASE_URL = url;
        }

        return await response.json();
      } catch (error) {
        console.error(`API Error with ${url}:`, error);
        lastError = error as Error;
        // Continue to next URL
      }
    }

    // If we get here, all URLs failed
    throw lastError || new Error('Failed to get crop recommendation from all backend URLs');
  },

  getChatResponse: async (text: string) => {
    // Try all possible backend URLs if the default fails
    const urlsToTry = Object.values(BACKEND_URLS);
    let lastError: Error | null = null;

    // First try get-response endpoint on all URLs
    for (const url of urlsToTry) {
      try {
        const headers = await getHeaders();
        const response = await fetch(`${url}/get-response`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ message: text }), // Use 'message' instead of 'text'
        });

        if (!response.ok) {
          console.warn(`HTTP error from ${url}/get-response: ${response.status}`);
          continue; // Try next URL
        }

        // If successful, update the BASE_URL for future requests
        if (url !== BASE_URL) {
          console.log(`Updating BASE_URL to ${url}`);
          BASE_URL = url;
        }

        return await response.json();
      } catch (error) {
        console.error(`Chat API Error with ${url}/get-response:`, error);
        lastError = error as Error;
        // Continue to next URL
      }
    }

    // If get-response failed on all URLs, try simple-response
    console.log('All get-response attempts failed, trying simple-response...');

    for (const url of urlsToTry) {
      try {
        const headers = await getHeaders();
        const response = await fetch(`${url}/simple-response`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ message: text }),
        });

        if (!response.ok) {
          console.warn(`HTTP error from ${url}/simple-response: ${response.status}`);
          continue; // Try next URL
        }

        // If successful, update the BASE_URL for future requests
        if (url !== BASE_URL) {
          console.log(`Updating BASE_URL to ${url}`);
          BASE_URL = url;
        }

        return await response.json();
      } catch (error) {
        console.error(`Chat API Error with ${url}/simple-response:`, error);
        // Continue to next URL
      }
    }

    // If we get here, all URLs failed
    throw lastError || new Error('Failed to get chat response from all backend URLs');
  }
};
