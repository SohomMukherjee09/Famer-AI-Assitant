import SupplyChainTracker from './SupplyChainTracker.json';

// This would be the actual deployed contract address in a production environment
export const SUPPLY_CHAIN_CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const SUPPLY_CHAIN_CONTRACT_ABI = SupplyChainTracker.abi;

// Supply chain stages
export const SUPPLY_CHAIN_STAGES = {
  HARVESTED: "Harvested",
  PROCESSED: "Processed",
  PACKAGED: "Packaged",
  DISTRIBUTED: "Distributed",
  RETAIL: "Retail"
};

// Generate a unique batch code
export const generateBatchCode = (cropId: number, farmerId: string): string => {
  const timestamp = Date.now().toString().slice(-6);
  const farmerPrefix = farmerId.slice(0, 4);
  return `FA-${farmerPrefix}-${cropId}-${timestamp}`;
};
