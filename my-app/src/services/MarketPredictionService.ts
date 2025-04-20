import axios from 'axios';
import { Platform } from 'react-native';

// Define the base URL based on platform
const API_BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:8000' 
  : 'http://10.0.2.2:8000';

// Types for market prediction data
export interface HistoricalPrice {
  date: string;
  price: number;
}

export interface PricePrediction {
  month: string;
  predictedPrice: number;
  minPrice: number;
  maxPrice: number;
  confidence: number;
}

export interface MarketDemand {
  month: string;
  demand: 'Low' | 'Medium' | 'High' | 'Very High';
  trend: 'Increasing' | 'Stable' | 'Decreasing';
}

export interface OptimalSellingPeriod {
  startDate: string;
  endDate: string;
  expectedPrice: number;
  reason: string;
}

export interface CropPredictionData {
  cropName: string;
  currentPrice: number;
  historicalPrices: HistoricalPrice[];
  predictions: PricePrediction[];
  marketDemand: MarketDemand[];
  optimalSellingPeriods: OptimalSellingPeriod[];
}

// Mock data generator (for demo purposes)
const generateMockData = (cropName: string): CropPredictionData => {
  const currentDate = new Date();
  const currentPrice = Math.floor(Math.random() * 50) + 20; // Random price between 20-70
  
  // Generate historical prices (past 12 months)
  const historicalPrices: HistoricalPrice[] = [];
  for (let i = 11; i >= 0; i--) {
    const date = new Date();
    date.setMonth(currentDate.getMonth() - i);
    
    // Create some realistic price fluctuations
    const basePrice = currentPrice - Math.floor(Math.random() * 15);
    const seasonalFactor = Math.sin((date.getMonth() / 12) * Math.PI * 2) * 10;
    const randomFactor = Math.random() * 8 - 4;
    
    historicalPrices.push({
      date: date.toISOString().split('T')[0],
      price: Math.max(10, Math.round(basePrice + seasonalFactor + randomFactor))
    });
  }
  
  // Generate price predictions (next 6 months)
  const predictions: PricePrediction[] = [];
  for (let i = 1; i <= 6; i++) {
    const date = new Date();
    date.setMonth(currentDate.getMonth() + i);
    
    const basePrice = currentPrice + (Math.random() * 20 - 10);
    const seasonalFactor = Math.sin(((date.getMonth() + 6) / 12) * Math.PI * 2) * 12;
    const trendFactor = i * 1.5; // Slight upward trend
    const predictedPrice = Math.max(15, Math.round(basePrice + seasonalFactor + trendFactor));
    
    // Confidence decreases as we predict further into the future
    const confidence = Math.round(90 - (i * 7));
    
    predictions.push({
      month: date.toLocaleString('default', { month: 'long', year: 'numeric' }),
      predictedPrice,
      minPrice: Math.round(predictedPrice * (1 - (0.05 * i))),
      maxPrice: Math.round(predictedPrice * (1 + (0.05 * i))),
      confidence
    });
  }
  
  // Generate market demand forecast
  const demandLevels: Array<'Low' | 'Medium' | 'High' | 'Very High'> = ['Low', 'Medium', 'High', 'Very High'];
  const trendTypes: Array<'Increasing' | 'Stable' | 'Decreasing'> = ['Increasing', 'Stable', 'Decreasing'];
  
  const marketDemand: MarketDemand[] = [];
  for (let i = 1; i <= 6; i++) {
    const date = new Date();
    date.setMonth(currentDate.getMonth() + i);
    
    marketDemand.push({
      month: date.toLocaleString('default', { month: 'long', year: 'numeric' }),
      demand: demandLevels[Math.floor(Math.random() * demandLevels.length)],
      trend: trendTypes[Math.floor(Math.random() * trendTypes.length)]
    });
  }
  
  // Generate optimal selling periods
  const optimalSellingPeriods: OptimalSellingPeriod[] = [];
  
  // Find the month with highest predicted price
  const highestPriceMonth = [...predictions].sort((a, b) => b.predictedPrice - a.predictedPrice)[0];
  const highestPriceIndex = predictions.findIndex(p => p.month === highestPriceMonth.month);
  
  if (highestPriceIndex !== -1) {
    const startDate = new Date();
    startDate.setMonth(currentDate.getMonth() + highestPriceIndex + 1);
    
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 20);
    
    optimalSellingPeriods.push({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      expectedPrice: highestPriceMonth.predictedPrice,
      reason: 'Highest predicted market price with favorable demand'
    });
  }
  
  // Add another period with good balance of price and demand
  const goodBalanceIndex = predictions.findIndex((p, i) => 
    marketDemand[i].demand === 'High' || marketDemand[i].demand === 'Very High'
  );
  
  if (goodBalanceIndex !== -1 && goodBalanceIndex !== highestPriceIndex) {
    const startDate = new Date();
    startDate.setMonth(currentDate.getMonth() + goodBalanceIndex + 1);
    
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 15);
    
    optimalSellingPeriods.push({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      expectedPrice: predictions[goodBalanceIndex].predictedPrice,
      reason: 'Good balance of price and high market demand'
    });
  }
  
  return {
    cropName,
    currentPrice,
    historicalPrices,
    predictions,
    marketDemand,
    optimalSellingPeriods
  };
};

// Service functions
export const MarketPredictionService = {
  // Get prediction data for a specific crop
  getPrediction: async (cropName: string): Promise<CropPredictionData> => {
    try {
      // In a real app, this would call the backend API
      // const response = await axios.get(`${API_BASE_URL}/market-prediction?crop=${cropName}`);
      // return response.data;
      
      // For demo purposes, generate mock data
      return generateMockData(cropName);
    } catch (error) {
      console.error('Error fetching market prediction:', error);
      throw error;
    }
  },
  
  // Get available crops for prediction
  getAvailableCrops: async (): Promise<string[]> => {
    try {
      // In a real app, this would call the backend API
      // const response = await axios.get(`${API_BASE_URL}/available-crops`);
      // return response.data.crops;
      
      // For demo purposes, return a static list
      return [
        'Rice',
        'Wheat',
        'Maize',
        'Potato',
        'Tomato',
        'Onion',
        'Soybean',
        'Cotton',
        'Sugarcane',
        'Mustard'
      ];
    } catch (error) {
      console.error('Error fetching available crops:', error);
      throw error;
    }
  }
};
