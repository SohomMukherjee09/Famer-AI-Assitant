import { ethers, ContractRunner } from 'ethers';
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

// Certification types and interfaces
export enum CertificationType {
  ORGANIC = 'ORGANIC',
  FAIR_TRADE = 'FAIR_TRADE',
  NON_GMO = 'NON_GMO',
  PESTICIDE_FREE = 'PESTICIDE_FREE'
}

export enum CertificationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface CertificationRequest {
  productName: string;
  batchCode: string;
  certificationType: CertificationType;
  description: string;
  imageUri: string;
}

export interface CertificationRecord {
  id: number;
  productName: string;
  batchCode: string;
  certificationType: CertificationType;
  status: CertificationStatus;
  timestamp: number;
  farmerAddress: string;
  certifierId?: string;
  feedback?: string;
  certificateUri?: string;
}

// Get the supply chain contract instance
export const getSupplyChainContract = async (runner: ContractRunner): Promise<ethers.Contract> => {
  return new ethers.Contract(SUPPLY_CHAIN_CONTRACT_ADDRESS, SUPPLY_CHAIN_CONTRACT_ABI, runner);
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

// Submit a certification request
export const submitCertificationRequest = async (
  contract: ethers.Contract,
  certRequest: CertificationRequest
): Promise<{ transactionHash: string; requestId: string }> => {
  try {
    // In a real implementation, we would upload the image to IPFS or another storage solution
    // and store the URI on the blockchain. For this demo, we'll just simulate it.
    const imageUri = certRequest.imageUri;

    // Call the contract method (this is a mock implementation)
    // In a real implementation, this would call a smart contract function
    const tx = await contract.submitCertificationRequest(
      certRequest.batchCode,
      certRequest.productName,
      certRequest.certificationType,
      certRequest.description,
      imageUri
    );

    // Wait for the transaction to be mined
    const receipt = await tx.wait();

    // In a real implementation, we would extract the requestId from event logs
    // For this demo, we'll generate a mock ID
    const requestId = `CERT-${Date.now()}`;

    return {
      transactionHash: receipt.hash,
      requestId
    };
  } catch (error) {
    console.error("Error submitting certification request:", error);
    throw error;
  }
};

// Get certification history for a farmer
export const getCertificationHistory = async (
  contract: ethers.Contract,
  farmerAddress: string
): Promise<CertificationRecord[]> => {
  try {
    // In a real implementation, this would call a smart contract function
    // For this demo, we'll return mock data

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Generate some mock certification records
    const mockRecords: CertificationRecord[] = [
      {
        id: 1,
        productName: 'Organic Tomatoes',
        batchCode: 'FA-0x12-3-123456',
        certificationType: CertificationType.ORGANIC,
        status: CertificationStatus.APPROVED,
        timestamp: Math.floor(Date.now() / 1000) - 86400 * 7, // 7 days ago
        farmerAddress,
        certifierId: '0x8901234567890123456789012345678901234567',
        feedback: 'Product meets all organic certification requirements.',
        certificateUri: 'https://example.com/certificates/organic-123'
      },
      {
        id: 2,
        productName: 'Fair Trade Coffee',
        batchCode: 'FA-0x12-5-654321',
        certificationType: CertificationType.FAIR_TRADE,
        status: CertificationStatus.PENDING,
        timestamp: Math.floor(Date.now() / 1000) - 86400 * 2, // 2 days ago
        farmerAddress
      },
      {
        id: 3,
        productName: 'Non-GMO Corn',
        batchCode: 'FA-0x12-8-987654',
        certificationType: CertificationType.NON_GMO,
        status: CertificationStatus.REJECTED,
        timestamp: Math.floor(Date.now() / 1000) - 86400 * 14, // 14 days ago
        farmerAddress,
        certifierId: '0x7890123456789012345678901234567890123456',
        feedback: 'Traces of GMO material detected in sample. Please review farming practices.'
      }
    ];

    return mockRecords;
  } catch (error) {
    console.error("Error getting certification history:", error);
    throw error;
  }
};

// Get certification details by ID
export const getCertificationDetails = async (
  contract: ethers.Contract,
  certificationId: string
): Promise<CertificationRecord> => {
  try {
    // In a real implementation, this would call a smart contract function
    // For this demo, we'll return mock data

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Return a mock certification record
    return {
      id: parseInt(certificationId),
      productName: 'Organic Tomatoes',
      batchCode: 'FA-0x12-3-123456',
      certificationType: CertificationType.ORGANIC,
      status: CertificationStatus.APPROVED,
      timestamp: Math.floor(Date.now() / 1000) - 86400 * 7, // 7 days ago
      farmerAddress: '0x1234567890123456789012345678901234567890',
      certifierId: '0x8901234567890123456789012345678901234567',
      feedback: 'Product meets all organic certification requirements.',
      certificateUri: 'https://example.com/certificates/organic-123'
    };
  } catch (error) {
    console.error("Error getting certification details:", error);
    throw error;
  }
};
