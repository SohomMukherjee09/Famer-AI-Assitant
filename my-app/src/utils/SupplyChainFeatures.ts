import { ethers } from 'ethers';
import { 
  SUPPLY_CHAIN_CONTRACT_ADDRESS, 
  SUPPLY_CHAIN_CONTRACT_ABI,
  generateBatchCode
} from '../services/supplyChainConstants';

// Define types for our contract interactions
export interface BatchData {
  cropId: string;
  quantity: string;
  initialLocation: string;
  additionalInfo: string;
}

export interface StageUpdateData {
  stage: string;
  location: string;
  additionalInfo: string;
}

export interface BatchDetails {
  id: number;
  cropId: number;
  batchCode: string;
  quantity: number;
  farmerAddress: string;
  creationTime: number;
  additionalInfo: string;
}

export interface StageUpdate {
  stage: string;
  location: string;
  timestamp: number;
  additionalInfo: string;
}

// Get the supply chain contract instance
export const getSupplyChainContract = async (signer: ethers.Signer): Promise<ethers.Contract> => {
  return new ethers.Contract(SUPPLY_CHAIN_CONTRACT_ADDRESS, SUPPLY_CHAIN_CONTRACT_ABI, signer);
};

// Create a new batch for a crop
export const createBatch = async (
  contract: ethers.Contract,
  cropId: string,
  batchData: BatchData,
  farmerAddress: string
): Promise<{ transactionHash: string; batchId: string; batchCode: string }> => {
  try {
    // Generate a unique batch code
    const batchCode = generateBatchCode(parseInt(cropId), farmerAddress);
    
    // Call the contract method
    const tx = await contract.createBatch(
      cropId,
      batchCode,
      batchData.quantity,
      batchData.initialLocation,
      batchData.additionalInfo
    );
    
    // Wait for the transaction to be mined
    const receipt = await tx.wait();
    
    // Extract the batchId from the event logs
    const event = receipt.logs
      .filter((log: any) => log.topics[0] === ethers.id("BatchCreated(uint256,uint256,string)"))
      .map((log: any) => {
        const parsedLog = contract.interface.parseLog({
          topics: log.topics,
          data: log.data,
        });
        return parsedLog?.args;
      })[0];
    
    const batchId = event ? event[0].toString() : '0';
    
    return {
      transactionHash: receipt.hash,
      batchId,
      batchCode
    };
  } catch (error) {
    console.error("Error creating batch:", error);
    throw error;
  }
};

// Update the stage of a batch
export const updateBatchStage = async (
  contract: ethers.Contract,
  batchId: string,
  stageData: StageUpdateData
): Promise<{ transactionHash: string }> => {
  try {
    const tx = await contract.updateStage(
      batchId,
      stageData.stage,
      stageData.location,
      stageData.additionalInfo
    );
    
    const receipt = await tx.wait();
    
    return {
      transactionHash: receipt.hash
    };
  } catch (error) {
    console.error("Error updating batch stage:", error);
    throw error;
  }
};

// Get batch details by ID
export const getBatchDetails = async (
  contract: ethers.Contract,
  batchId: string
): Promise<BatchDetails> => {
  try {
    const details = await contract.getBatchDetails(batchId);
    
    return {
      id: parseInt(details[0].toString()),
      cropId: parseInt(details[1].toString()),
      batchCode: details[2],
      quantity: parseInt(details[3].toString()),
      farmerAddress: details[4],
      creationTime: parseInt(details[5].toString()),
      additionalInfo: details[6]
    };
  } catch (error) {
    console.error("Error getting batch details:", error);
    throw error;
  }
};

// Get stage history for a batch
export const getStageHistory = async (
  contract: ethers.Contract,
  batchId: string
): Promise<StageUpdate[]> => {
  try {
    const history = await contract.getStageHistory(batchId);
    
    return history.map((stage: any) => ({
      stage: stage[0],
      location: stage[1],
      timestamp: parseInt(stage[2].toString()),
      additionalInfo: stage[3]
    }));
  } catch (error) {
    console.error("Error getting stage history:", error);
    throw error;
  }
};

// Get batch ID by batch code (for QR code scanning)
export const getBatchIdByCode = async (
  contract: ethers.Contract,
  batchCode: string
): Promise<string> => {
  try {
    const batchId = await contract.getBatchIdByCode(batchCode);
    return batchId.toString();
  } catch (error) {
    console.error("Error getting batch ID by code:", error);
    throw error;
  }
};
