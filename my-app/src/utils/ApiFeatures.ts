import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../services/constants';

// Define types for our contract interactions
interface CropData {
    name: string;
    location: string;
    phone: string;
    quantity: string;
    expectedPrice: string;
    comments: string;
}

interface UserData {
    isRegistered: boolean;
    name: string;
    isFarmer: boolean;
    phone: string;
}

interface TraderData {
    name: string;
    phone: string;
    isFarmer: boolean;
    address: string;
}

// Booking system types
export enum BookingStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    IN_TRANSIT = 'IN_TRANSIT',
    DELIVERED = 'DELIVERED',
    CANCELLED = 'CANCELLED'
}

export interface BookingData {
    cropId: string;
    batchId: string;
    quantity: string;
    deliveryDate: string;
    pickupLocation: string;
    deliveryLocation: string;
    price: string;
    additionalInfo: string;
    batchCode?: string;
}

export interface BookingDetails {
    id: number;
    cropId: number;
    cropName: string;
    batchId: number;
    batchCode?: string;
    farmerAddress: string;
    traderAddress?: string;
    quantity: number;
    price: number;
    deliveryDate: string;
    pickupLocation: string;
    deliveryLocation: string;
    status: BookingStatus;
    creationDate: string;
    additionalInfo: string;
    traderInfo?: TraderData;
}

export const getContract = async (signer: ethers.Signer): Promise<ethers.Contract> => {
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
};


export const registerUser = async (
    contract: ethers.Contract,
    name: string,
    isFarmer: boolean,
    phone: string
): Promise<ethers.ContractTransactionResponse> => {
    if (!contract) {
        throw new Error("Contract not initialized");
    }
    const tx = await contract.registerUser(name, isFarmer, phone);
    await tx.wait();
    return tx;
};

export const postCrop = async (
    contract: ethers.Contract,
    cropData: CropData
): Promise<ethers.ContractTransactionResponse> => {
    const tx = await contract.postCrop(
        cropData.name,
        cropData.location,
        cropData.phone,
        cropData.quantity,
        cropData.expectedPrice,
        cropData.comments
    );
    await tx.wait();
    return tx;
};

export const fetchCrops = async (
    contract: ethers.Contract,
    _isFarmer: boolean // Prefixed with underscore to indicate it's not used
): Promise<any[]> => {
    return await contract.getCrops();
};

export const expressInterest = async (
    contract: ethers.Contract,
    cropId: string,
    phone: string
): Promise<ethers.ContractTransactionResponse> => {
    const tx = await contract.expressInterest(cropId, phone);
    await tx.wait();
    return tx;
};

export const approveTrader = async (
    contract: ethers.Contract,
    cropId: string,
    traderAddress: string
): Promise<ethers.ContractTransactionResponse> => {
    const tx = await contract.approveTrader(cropId, traderAddress);
    await tx.wait();
    return tx;
};

export const removeCrop = async (
    contract: ethers.Contract,
    cropId: string
): Promise<ethers.ContractTransactionResponse> => {
    const tx = await contract.removeCrop(cropId);
    await tx.wait();
    return tx;
};

export const checkUserRegistration = async (
    contract: ethers.Contract,
    address: string
): Promise<UserData> => {
    try {
        const user = await contract.users(address);
        return {
            isRegistered: user && user.name !== '',
            name: user.name,
            isFarmer: user.isFarmer,
            phone: user.phone
        };
    } catch (error) {
        console.error("Error checking user registration:", error);
        throw error;
    }
};

export const getInterests = async (
    contract: ethers.Contract,
    cropId: string
): Promise<string[]> => {
    try {
        const interests = await contract.getInterests(cropId);
        return interests.map((interest: any) => interest.traderAddress);
    } catch (error: any) {
        console.error("Error getting interests:", error);

        // Check if this is the permission error
        if (error.reason && error.reason.includes("Only crop owner")) {
            // Return empty array instead of throwing error
            console.log(`No permission to view interests for crop ${cropId}, returning empty array`);
            return [];
        }

        // For other errors, still throw
        throw error;
    }
};

// Function to get trader details
export const getTraderDetails = async (
    contract: ethers.Contract,
    traderAddress: string
): Promise<TraderData> => {
    try {
        const trader = await contract.users(traderAddress);
        return {
            name: trader.name,
            phone: trader.phone,
            isFarmer: trader.isFarmer,
            address: traderAddress
        };
    } catch (error) {
        console.error("Error getting trader details:", error);
        throw error;
    }
};

// Booking system functions
export const createBooking = async (
    contract: ethers.Contract,
    bookingData: BookingData
): Promise<ethers.ContractTransactionResponse> => {
    try {
        // In a real implementation, this would call a smart contract function
        // For this demo, we'll simulate a contract call with a delay
        console.log('Creating booking with data:', bookingData);
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock transaction response
        const mockTx = {
            hash: `0x${Math.random().toString(16).substring(2, 42)}`,
            wait: async () => ({})
        } as unknown as ethers.ContractTransactionResponse;

        return mockTx;
    } catch (error) {
        console.error("Error creating booking:", error);
        throw error;
    }
};

export const getBookings = async (
    contract: ethers.Contract,
    cropId: string
): Promise<BookingDetails[]> => {
    try {
        // In a real implementation, this would call a smart contract function
        // For this demo, we'll return mock data
        console.log(`Fetching bookings for crop ${cropId} from contract at ${contract.target}`);
        await new Promise(resolve => setTimeout(resolve, 800));

        // Generate some mock bookings
        const mockBookings: BookingDetails[] = [];

        // Add 0-3 random bookings
        const numBookings = Math.floor(Math.random() * 4);

        for (let i = 0; i < numBookings; i++) {
            const id = Math.floor(Math.random() * 1000) + 1;
            const statuses = Object.values(BookingStatus);
            const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

            mockBookings.push({
                id,
                cropId: parseInt(cropId),
                cropName: "Sample Crop",
                batchId: Math.floor(Math.random() * 100) + 1,
                batchCode: `FA-${Math.random().toString(16).substring(2, 6)}-${cropId}-${Date.now().toString().slice(-6)}`,
                farmerAddress: "0x" + Math.random().toString(16).substring(2, 42),
                traderAddress: `0x${Math.random().toString(16).substring(2, 42)}`,
                quantity: Math.floor(Math.random() * 1000) + 100,
                price: Math.floor(Math.random() * 10000) + 1000,
                deliveryDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                pickupLocation: "Sample Pickup Location",
                deliveryLocation: "Sample Delivery Location",
                status: randomStatus,
                creationDate: new Date().toISOString(),
                additionalInfo: "Sample additional information",
                traderInfo: {
                    name: "Sample Trader",
                    phone: "1234567890",
                    isFarmer: false,
                    address: `0x${Math.random().toString(16).substring(2, 42)}`
                }
            });
        }

        return mockBookings;
    } catch (error) {
        console.error("Error getting bookings:", error);
        throw error;
    }
};

export const updateBookingStatus = async (
    contract: ethers.Contract,
    bookingId: string,
    newStatus: BookingStatus
): Promise<ethers.ContractTransactionResponse> => {
    try {
        // In a real implementation, this would call a smart contract function
        // For this demo, we'll simulate a contract call with a delay
        console.log(`Updating booking ${bookingId} to status: ${newStatus} using contract at ${contract.target}`);
        await new Promise(resolve => setTimeout(resolve, 1200));

        // Mock transaction response
        const mockTx = {
            hash: `0x${Math.random().toString(16).substring(2, 42)}`,
            wait: async () => ({})
        } as unknown as ethers.ContractTransactionResponse;

        return mockTx;
    } catch (error) {
        console.error("Error updating booking status:", error);
        throw error;
    }
};

export const cancelBooking = async (
    contract: ethers.Contract,
    bookingId: string
): Promise<ethers.ContractTransactionResponse> => {
    try {
        // In a real implementation, this would call a smart contract function
        // For this demo, we'll simulate a contract call with a delay
        console.log(`Cancelling booking ${bookingId} using contract at ${contract.target}`);
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock transaction response
        const mockTx = {
            hash: `0x${Math.random().toString(16).substring(2, 42)}`,
            wait: async () => ({})
        } as unknown as ethers.ContractTransactionResponse;

        return mockTx;
    } catch (error) {
        console.error("Error cancelling booking:", error);
        throw error;
    }
};