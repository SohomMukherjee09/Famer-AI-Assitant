
import React, { useState, useEffect, useContext, FormEvent } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AgriTradeContext } from '../services/AgriTrade';
import {
  registerUser,
  postCrop,
  fetchCrops,
  checkUserRegistration,
  getInterests,
  getTraderDetails,
  removeCrop
} from '../utils/ApiFeatures';
import { ethers, Contract } from 'ethers';
import './FarmerScreen.css';
// Import icons from react-icons
import {
  FaLeaf, FaUser, FaPhone, FaMapMarkerAlt, FaWeightHanging,
  FaMoneyBillWave, FaComments, FaTrash, FaWallet, FaPlus,
  FaExclamationCircle, FaArrowLeft, FaUserPlus, FaCheckCircle,
  FaSpinner, FaInfoCircle, FaHandshake
} from 'react-icons/fa';


interface FormData {
  name: string;
  phone: string;
  cropName: string;
  location: string;
  quantity: number;
  expectedPrice: number;
  comments: string;
}

interface UserData {
  isRegistered: boolean;
  isFarmer: boolean;
  name: string;
  phone: string;
}

interface Crop {
  id: number;
  name: string;
  location: string;
  quantity: number;
  expectedPrice: number;
  comments: string;
}

interface TraderDetails {
  name: string;
  phone: string;
  address: string;
}

// Define the navigation type
type RootStackParamList = {
  MainTabs: undefined;
  Login: undefined;
  SignUp: undefined;
  FarmerScreen: undefined;
  TraderScreen: undefined;
};

type FarmerScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FarmerScreen: React.FC = () => {
  const navigation = useNavigation<FarmerScreenNavigationProp>();
  const {
    account,
    contract,
    isLoading,
    error: contextError,
  } = useContext(AgriTradeContext);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    cropName: '',
    location: '',
    quantity: 0,
    expectedPrice: 0,
    comments: '',
  });

  const [localError, setLocalError] = useState<string>('');
  const [interests, setInterests] = useState<Record<number, TraderDetails[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [userData, setUserData] = useState<UserData>({
    isRegistered: false,
    isFarmer: false,
    name: '',
    phone: ''
  });
  const [crops, setCrops] = useState<Crop[]>([]);

  const getAccountAddress = (): string | null => {
    if (!account) return null;
    if (typeof account === 'string') return account;
    if (typeof account === 'object' && 'address' in account) {
      return (account as { address: string }).address;
    }
    return null;
  };

  const accountAddress = getAccountAddress();

  useEffect(() => {
    const checkRegistration = async () => {
      if (!contract || !accountAddress) return;
      try {
        setLoading(true);
        const user = await checkUserRegistration(contract, accountAddress);
        if (user.isRegistered) {
          if (!user.isFarmer) {
            throw new Error('This address is registered as a trader');
          }
          setUserData({
            isRegistered: true,
            isFarmer: true,
            name: user.name || formData.name,
            phone: user.phone || formData.phone
          });
          const farmerCrops = await fetchCrops(contract, true);
          setCrops(farmerCrops);
        }
      } catch (err: any) {
        setLocalError(err.message);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    checkRegistration();
  }, [contract, accountAddress]);

  useEffect(() => {
    const fetchAllInterests = async () => {
      if (!contract || crops.length === 0) return;
      try {
        setLoading(true);
        const interestsData: Record<number, TraderDetails[]> = {};

        for (const crop of crops) {
          try {
            const traderAddresses = await getInterests(contract, String(crop.id));
            const traderDetails = await Promise.all(
              traderAddresses
                .filter(address => address)
                .map(async (address: string) => await getTraderDetails(contract, address))
            );
            interestsData[crop.id] = traderDetails;
          } catch (error) {
            console.error(`Error fetching interests for crop ${crop.id}:`, error);
            interestsData[crop.id] = [];
          }
        }
        setInterests(interestsData);
      } catch (error) {
        console.error("Error fetching interests:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllInterests();
  }, [contract, crops]);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!contract) return;
    try {
      setLoading(true);
      setLocalError('');
      await registerUser(contract, formData.name, true, formData.phone);

      setUserData({
        isRegistered: true,
        isFarmer: true,
        name: formData.name,
        phone: formData.phone
      });

      const farmerCrops = await fetchCrops(contract, true);
      setCrops(farmerCrops);

      alert("Registration successful!");
    } catch (error: any) {
      console.error("Registration failed:", error);
      setLocalError(error.reason || error.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePostCrop = async (e: FormEvent) => {
    e.preventDefault();
    if (!contract) return;
    try {
      setLoading(true);
      await postCrop(contract, {
        name: formData.cropName,
        location: formData.location,
        phone: userData.phone || formData.phone,
        quantity: String(formData.quantity),
        expectedPrice: String(formData.expectedPrice),
        comments: formData.comments
      });

      const updatedCrops = await fetchCrops(contract, true);
      setCrops(updatedCrops);
      alert("Crop posted successfully!");
    } catch (error: any) {
      console.error("Error posting crop:", error);
      setLocalError(error.reason || error.message || "Failed to post crop");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCrop = async (cropId: number) => {
    if (!contract) return;
    try {
      setLoading(true);
      setLocalError('');

      const confirmDelete = window.confirm("Are you sure you want to remove this crop?");
      if (!confirmDelete) return;

      await removeCrop(contract, String(cropId));

      const updatedCrops = await fetchCrops(contract, true);
      setCrops(updatedCrops);

      alert("Crop removed successfully!");
    } catch (error: any) {
      console.error("Error removing crop:", error);
      setLocalError(error.reason || error.message || "Failed to remove crop");
    } finally {
      setLoading(false);
    }
  };

  const renderCropCard = (crop: Crop, index: number) => (
    <div key={index} className="crop-card">
      <div className="crop-header">
        <h3>{crop.name}</h3>
        <button
          className="delete-btn"
          onClick={() => handleRemoveCrop(crop.id)}
          disabled={loading}
        >
          {loading ? <FaSpinner className="fa-spin" style={{ marginRight: '4px' }} /> : <FaTrash style={{ marginRight: '4px' }} />}
          {loading ? 'Removing...' : 'Remove'}
        </button>
      </div>

      <div className="crop-details">
        <div className="crop-detail-row">
          <FaMapMarkerAlt size={16} color="var(--text-secondary)" />
          <span className="crop-detail-text">{crop.location}</span>
        </div>

        <div className="crop-detail-row">
          <FaWeightHanging size={16} color="var(--text-secondary)" />
          <span className="crop-detail-text">{crop.quantity.toLocaleString()} KG</span>
        </div>

        <div className="crop-detail-row">
          <FaMoneyBillWave size={16} color="var(--text-secondary)" />
          <span className="crop-detail-text">₹{crop.expectedPrice.toLocaleString()}</span>
        </div>

        {crop.comments && (
          <div className="comments-container">
            <h4 className="comments-label">Comments:</h4>
            <p className="comments-text">{crop.comments}</p>
          </div>
        )}
      </div>

      {interests[crop.id]?.length > 0 && (
        <div className="interested-traders">
          <h4>
            <FaHandshake size={16} style={{ marginRight: '8px' }} />
            Interested Traders ({interests[crop.id].length})
          </h4>
          <ul>
            {interests[crop.id].map((trader, i) => (
              <li key={i}>
                <div className="crop-detail-row">
                  <FaUser size={14} color="var(--text-secondary)" />
                  <span className="crop-detail-text">{trader.name}</span>
                </div>
                <div className="crop-detail-row">
                  <FaPhone size={14} color="var(--text-secondary)" />
                  <span className="crop-detail-text">{trader.phone}</span>
                </div>
                <div className="crop-detail-row">
                  <FaWallet size={14} color="var(--text-secondary)" />
                  <span className="crop-detail-text" style={{ fontSize: '12px' }}>{trader.address}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  if (isLoading) return (
    <div className="loading-container">
      <FaSpinner className="fa-spin" style={{ fontSize: '2rem', color: 'var(--primary)' }} />
      <p className="loading-text">Loading...</p>
    </div>
  );

  if (localError.includes('registered as a trader')) {
    return (
      <div className="farmer-dashboard">
        <div className="header-gradient"></div>
        <div className="error-container">
          <FaExclamationCircle size={60} color="var(--error)" />
          <h2 className="error-title">Access Denied</h2>
          <p className="error-message">{localError}</p>
          <button className="back-button" onClick={() => navigation.navigate('MainTabs')}>
            <FaArrowLeft className="btn-icon" /> Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="farmer-dashboard">
      {/* Header with gradient background */}
      <div className="header-gradient"></div>

      <div className="header">
        <h1><FaLeaf style={{ marginRight: '8px' }} /> Farmer Dashboard</h1>
        {accountAddress && (
          <div className="account-badge">
            <FaWallet size={16} />
            <span className="account-text">{accountAddress}</span>
          </div>
        )}
      </div>

      <div className="content">
        {!userData.isRegistered ? (
          <div className="card">
            <div className="card-header">
              <FaUserPlus size={24} color="var(--primary)" />
              <h2 className="card-title">Register as Farmer</h2>
            </div>

            <div className="form-container">
              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label><FaUser className="btn-icon" /> Your Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label><FaPhone className="btn-icon" /> Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter your phone number"
                    required
                  />
                </div>

                <button className="btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <FaSpinner className="fa-spin btn-icon" /> Registering...
                    </>
                  ) : (
                    <>
                      <FaCheckCircle className="btn-icon" /> Register
                    </>
                  )}
                </button>

                {localError && (
                  <div className="error-box">
                    <FaExclamationCircle size={20} />
                    <span className="error-text">{localError}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        ) : (
          <div className="dashboard-section">
            {/* Welcome Card */}
            <div className="card">
              <div className="welcome-section">
                <div className="welcome-header">
                  <FaUser size={40} color="var(--primary)" />
                  <div className="welcome-text-container">
                    <span className="welcome-text">Welcome,</span>
                    <h3 className="user-name">{userData.name || 'Farmer'}</h3>
                  </div>
                </div>
                {userData.phone && (
                  <div className="phone-container">
                    <FaPhone size={16} color="var(--text-secondary)" />
                    <span className="phone-text">{userData.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Post New Crop Card */}
            <div className="card">
              <div className="card-header">
                <FaPlus size={24} color="var(--primary)" />
                <h2 className="card-title">Post New Crop</h2>
              </div>

              <div className="form-container">
                <form onSubmit={handlePostCrop}>
                  <div className="form-group">
                    <label><FaLeaf className="btn-icon" /> Crop Name</label>
                    <input
                      type="text"
                      value={formData.cropName}
                      onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                      placeholder="Enter crop name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label><FaMapMarkerAlt className="btn-icon" /> Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Enter location"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label><FaWeightHanging className="btn-icon" /> Quantity (kg)</label>
                    <input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData({ ...formData, quantity: Number(e.target.value) })
                      }
                      placeholder="Enter quantity"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label><FaMoneyBillWave className="btn-icon" /> Expected Price (ETH)</label>
                    <input
                      type="number"
                      value={formData.expectedPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, expectedPrice: Number(e.target.value) })
                      }
                      placeholder="Enter expected price"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label><FaComments className="btn-icon" /> Additional Comments</label>
                    <textarea
                      value={formData.comments}
                      onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                      placeholder="Enter any additional comments"
                    />
                  </div>

                  <button className="btn" type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <FaSpinner className="fa-spin btn-icon" /> Posting...
                      </>
                    ) : (
                      <>
                        <FaPlus className="btn-icon" /> Post Crop
                      </>
                    )}
                  </button>

                  {localError && (
                    <div className="error-box">
                      <FaExclamationCircle size={20} />
                      <span className="error-text">{localError}</span>
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Crops List Section */}
            <div className="card">
              <div className="section-header">
                <FaLeaf size={24} color="var(--primary)" />
                <h2 className="section-title">Your Posted Crops</h2>
              </div>

              {loading ? (
                <div className="loading-crops-container">
                  <FaSpinner className="fa-spin" style={{ fontSize: '2rem', color: 'var(--primary)' }} />
                  <p className="loading-crops-text">Loading crops...</p>
                </div>
              ) : crops.length === 0 ? (
                <div className="empty-crops-container">
                  <FaLeaf size={60} color="var(--text-light)" />
                  <p className="empty-crops-text">No crops posted yet. Add your first crop using the form above.</p>
                </div>
              ) : (
                <div className="crops-list">
                  {crops.map((crop, index) => renderCropCard(crop, index))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

};

export default FarmerScreen;