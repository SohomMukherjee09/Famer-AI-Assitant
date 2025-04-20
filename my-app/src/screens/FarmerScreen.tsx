
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  Modal,
  KeyboardAvoidingView,
  FlatList,
  SafeAreaView,
  RefreshControl
} from 'react-native';
// Using a custom date picker implementation instead of @react-native-community/datetimepicker
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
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
import theme from '../theme/theme';
import { VerificationStatus, ExtendedUserData } from '../types/AadhaarTypes';
import { verifyAadhaar, validateAadhaarFormat } from '../services/aadhaarService';
import BatchManagement from '../components/BatchManagement';
import CropBookingSystem from '../components/CropBookingSystem';

interface FormData {
  name: string;
  phone: string;
  cropName: string;
  location: string;
  quantity: number;
  expectedPrice: number;
  comments: string;
}

// Using ExtendedUserData from AadhaarTypes.ts instead of the basic UserData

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

const FarmerScreen = () => {
  const navigation = useNavigation<FarmerScreenNavigationProp>();
  const { account, contract, isLoading: contractLoading } = useContext(AgriTradeContext);

  // Form state
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    cropName: '',
    location: '',
    quantity: 0,
    expectedPrice: 0,
    comments: '',
  });

  // Aadhaar form state
  const [aadhaarFormData, setAadhaarFormData] = useState({
    aadhaarNumber: '',
    dateOfBirth: new Date(),
    day: new Date().getDate().toString(),
    month: (new Date().getMonth() + 1).toString(),
    year: new Date().getFullYear().toString()
  });

  // App state
  const [crops, setCrops] = useState<Crop[]>([]);
  const [localError, setLocalError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [interests, setInterests] = useState<Record<number, TraderDetails[]>>({});
  const [userData, setUserData] = useState<ExtendedUserData>({
    isRegistered: false,
    isFarmer: false,
    name: '',
    phone: '',
    aadhaarVerified: false,
    verificationStatus: VerificationStatus.UNVERIFIED
  });
  const [showBookingSystem, setShowBookingSystem] = useState<boolean>(false);
  const [showRegisterModal, setShowRegisterModal] = useState<boolean>(false);
  const [showPostCropModal, setShowPostCropModal] = useState<boolean>(false);
  const [showAadhaarModal, setShowAadhaarModal] = useState<boolean>(false);
  const [showBatchManagement, setShowBatchManagement] = useState<boolean>(false);
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);

  // Helper function to get account address in shortened format
  const getAccountAddress = (): string | null => {
    if (!account) return null;
    const address = account.toString();
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const accountAddress = getAccountAddress();

  // Check if user is registered
  useEffect(() => {
    const checkRegistration = async () => {
      if (!contract || !account) return;
      try {
        setLoading(true);
        const result = await checkUserRegistration(contract, account.toString());
        setUserData({
          isRegistered: result.isRegistered,
          isFarmer: result.isFarmer,
          name: result.name || '',
          phone: result.phone || '',
          aadhaarVerified: false, // We'll assume Aadhaar is not verified initially
          verificationStatus: VerificationStatus.UNVERIFIED
        });

        if (result.isRegistered && !result.isFarmer) {
          setLocalError('You are registered as a trader. Only farmers can access this page.');
        } else if (result.isRegistered && result.isFarmer) {
          // Fetch crops if user is registered as farmer
          fetchUserCrops();
        }
      } catch (error) {
        console.error('Error checking registration:', error);
        setLocalError('Failed to check registration status.');
      } finally {
        setLoading(false);
      }
    };

    checkRegistration();
  }, [contract, account]);

  // Fetch user crops
  const fetchUserCrops = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      const farmerCrops = await fetchCrops(contract, true);
      setCrops(farmerCrops);
    } catch (error) {
      console.error('Error fetching crops:', error);
      setLocalError('Failed to fetch your crops.');
    } finally {
      setLoading(false);
    }
  };

  // Refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUserCrops();
    setRefreshing(false);
  };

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

  const handleRegister = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      setLocalError('');
      await registerUser(contract, formData.name, true, formData.phone);

      setUserData({
        isRegistered: true,
        isFarmer: true,
        name: formData.name,
        phone: formData.phone,
        aadhaarVerified: false,
        verificationStatus: VerificationStatus.UNVERIFIED
      });

      await fetchUserCrops();
      Alert.alert("Success", "Registration successful!");
      setShowRegisterModal(false);
    } catch (error: any) {
      console.error("Registration failed:", error);
      setLocalError(error.reason || error.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePostCrop = async () => {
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

      await fetchUserCrops();

      // Get the newly created crop
      const crops = await fetchCrops(contract, true);
      const newCrop = crops.find(crop =>
        crop.name === formData.cropName &&
        crop.location === formData.location &&
        parseInt(crop.quantity.toString()) === formData.quantity
      );

      if (newCrop) {
        setSelectedCrop(newCrop);
        setShowPostCropModal(false);

        // Ask user if they want to create a batch for this crop
        Alert.alert(
          "Crop Posted Successfully",
          "Would you like to create a batch for this crop and generate a QR code?",
          [
            {
              text: "Not Now",
              style: "cancel",
              onPress: () => {
                // Reset form data
                setFormData({
                  ...formData,
                  cropName: '',
                  location: '',
                  quantity: 0,
                  expectedPrice: 0,
                  comments: ''
                });
              }
            },
            {
              text: "Create Batch",
              onPress: () => {
                // Reset form data
                setFormData({
                  ...formData,
                  cropName: '',
                  location: '',
                  quantity: 0,
                  expectedPrice: 0,
                  comments: ''
                });

                // Show batch management for this crop
                setShowBatchManagement(true);
              }
            }
          ]
        );
      } else {
        Alert.alert("Success", "Crop posted successfully!");
        setShowPostCropModal(false);

        // Reset form data
        setFormData({
          ...formData,
          cropName: '',
          location: '',
          quantity: 0,
          expectedPrice: 0,
          comments: ''
        });
      }
    } catch (error: any) {
      console.error("Error posting crop:", error);
      setLocalError(error.reason || error.message || "Failed to post crop");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCrop = async (cropId: number) => {
    if (!contract) return;

    Alert.alert(
      "Confirm Removal",
      "Are you sure you want to remove this crop?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              setLocalError('');
              await removeCrop(contract, String(cropId));
              await fetchUserCrops();
              Alert.alert("Success", "Crop removed successfully!");
            } catch (error: any) {
              console.error("Error removing crop:", error);
              setLocalError(error.reason || error.message || "Failed to remove crop");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const renderCropCard = ({ item }: { item: Crop }) => {
    const crop = item;
    return (
      <Animated.View
        entering={FadeInDown.duration(400).delay(200)}
        style={styles.cropCard}
      >
        <View style={styles.cropHeader}>
          <Text style={styles.cropName}>{crop.name}</Text>
          <TouchableOpacity
            style={styles.removeBtn}
            onPress={() => handleRemoveCrop(crop.id)}
            disabled={loading}
          >
            <Ionicons name="trash-outline" size={16} color="#ff4d4d" />
            <Text style={styles.removeBtnText}>Remove</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cropDetails}>
          <View style={styles.cropDetailRow}>
            <Ionicons name="location-outline" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.cropDetailText}>{crop.location}</Text>
          </View>

          <View style={styles.cropDetailRow}>
            <MaterialCommunityIcons name="weight" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.cropDetailText}>{crop.quantity.toLocaleString()} KG</Text>
          </View>

          <View style={styles.cropDetailRow}>
            <FontAwesome5 name="money-bill-wave" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.cropDetailText}>₹{crop.expectedPrice.toLocaleString()}</Text>
          </View>

          {crop.comments && (
            <View style={styles.cropComments}>
              <Text style={styles.commentsLabel}>Comments:</Text>
              <Text style={styles.commentsText}>{crop.comments}</Text>
            </View>
          )}
        </View>

        <View style={styles.cropActions}>
          <TouchableOpacity
            style={styles.cropActionButton}
            onPress={() => {
              setSelectedCrop(crop);
              setShowBatchManagement(true);
            }}
          >
            <Ionicons name="qr-code-outline" size={16} color="white" />
            <Text style={styles.cropActionButtonText}>Manage Batches & QR Codes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.cropActionButton, { backgroundColor: theme.colors.success }]}
            onPress={() => {
              setSelectedCrop(crop);
              setShowBookingSystem(true);
            }}
          >
            <Ionicons name="calendar-outline" size={16} color="white" />
            <Text style={styles.cropActionButtonText}>Manage Bookings</Text>
          </TouchableOpacity>
        </View>

        {interests[crop.id]?.length > 0 && (
          <View style={styles.interestedTraders}>
            <View style={styles.interestedHeader}>
              <FontAwesome5 name="handshake" size={16} style={{ marginRight: 8 }} color={theme.colors.primary} />
              <Text style={styles.interestedTitle}>Interested Traders ({interests[crop.id].length})</Text>
            </View>
            <FlatList
              data={interests[crop.id]}
              keyExtractor={(_, index) => index.toString()}
              renderItem={({ item: trader, index }) => (
                <View style={styles.traderItem} key={index}>
                  <View style={styles.cropDetailRow}>
                    <Ionicons name="person-outline" size={14} color={theme.colors.textSecondary} />
                    <Text style={styles.cropDetailText}>{trader.name}</Text>
                  </View>
                  <View style={styles.cropDetailRow}>
                    <Ionicons name="call-outline" size={14} color={theme.colors.textSecondary} />
                    <Text style={styles.cropDetailText}>{trader.phone}</Text>
                  </View>
                  <View style={styles.cropDetailRow}>
                    <Ionicons name="wallet-outline" size={14} color={theme.colors.textSecondary} />
                    <Text style={[styles.cropDetailText, { fontSize: 12 }]}>{trader.address}</Text>
                  </View>
                </View>
              )}
            />
          </View>
        )}
      </Animated.View>
    );
  };

  // Define styles for the modern UI
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#f8f9fa',
    },
    header: {
      backgroundColor: theme.colors.primary,
      paddingVertical: 20,
      paddingHorizontal: 16,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      marginBottom: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#fff',
      flexDirection: 'row',
      alignItems: 'center',
    },
    accountBadge: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    accountText: {
      color: '#fff',
      marginLeft: 6,
      fontSize: 12,
    },
    content: {
      flex: 1,
      paddingHorizontal: 16,
    },
    contentContainer: {
      paddingBottom: 40,
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginLeft: 10,
      color: theme.colors.text,
    },
    welcomeSection: {
      alignItems: 'center',
      marginBottom: 16,
    },
    welcomeHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    welcomeTextContainer: {
      marginLeft: 12,
    },
    welcomeText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    userName: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    phoneContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    phoneText: {
      marginLeft: 6,
      color: theme.colors.textSecondary,
    },
    formGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      marginBottom: 6,
      color: theme.colors.textSecondary,
      flexDirection: 'row',
      alignItems: 'center',
    },
    input: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      backgroundColor: '#f9f9f9',
    },
    textArea: {
      height: 100,
      textAlignVertical: 'top',
    },
    button: {
      backgroundColor: theme.colors.primary,
      borderRadius: 8,
      paddingVertical: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
      marginLeft: 8,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginLeft: 10,
      color: theme.colors.text,
    },
    cropCard: {
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    cropHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    cropName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    removeBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,77,77,0.1)',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
    },
    removeBtnText: {
      color: '#ff4d4d',
      fontSize: 12,
      marginLeft: 4,
    },
    cropDetails: {
      marginBottom: 12,
    },
    cropDetailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    cropDetailText: {
      marginLeft: 8,
      color: theme.colors.textSecondary,
      fontSize: 14,
    },
    cropComments: {
      backgroundColor: '#f8f9fa',
      padding: 10,
      borderRadius: 8,
      marginTop: 8,
    },
    commentsLabel: {
      fontSize: 14,
      fontWeight: 'bold',
      marginBottom: 4,
      color: theme.colors.text,
    },
    commentsText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    interestedTraders: {
      marginTop: 16,
      backgroundColor: '#f8f9fa',
      padding: 12,
      borderRadius: 8,
    },
    interestedHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    interestedTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    traderItem: {
      backgroundColor: '#fff',
      padding: 10,
      borderRadius: 8,
      marginBottom: 8,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    emptyText: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 12,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    errorTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#ff4d4d',
      marginTop: 16,
      marginBottom: 8,
    },
    errorMessage: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: 20,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 8,
    },
    backButtonText: {
      color: '#fff',
      fontSize: 16,
      marginLeft: 8,
    },
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.5)',
      padding: 20,
    },
    modalContent: {
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    closeButton: {
      padding: 8,
    },
    aadhaarStatusContainer: {
      marginTop: 12,
      alignItems: 'center',
    },
    verifiedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.success,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
    },
    verifiedText: {
      color: '#fff',
      marginLeft: 6,
      fontWeight: 'bold',
    },
    verifyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(0,128,0,0.1)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
    },
    verifyText: {
      color: theme.colors.primary,
      marginLeft: 6,
      fontWeight: 'bold',
    },
    aadhaarInfoContainer: {
      alignItems: 'center',
      marginBottom: 20,
    },
    aadhaarIconContainer: {
      backgroundColor: 'rgba(0,128,0,0.1)',
      padding: 16,
      borderRadius: 50,
      marginBottom: 12,
    },
    aadhaarInfoText: {
      textAlign: 'center',
      color: theme.colors.textSecondary,
      lineHeight: 20,
    },
    dateInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    dateInput: {
      borderWidth: 1,
      borderColor: '#ddd',
      borderRadius: 8,
      padding: 12,
      width: 50,
      textAlign: 'center',
      fontSize: 16,
      backgroundColor: '#f9f9f9',
    },
    dateInputSeparator: {
      fontSize: 18,
      marginHorizontal: 5,
      color: theme.colors.textSecondary,
    },
    aadhaarDetailsContainer: {
      backgroundColor: '#f8f9fa',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    aadhaarDetailHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    aadhaarDetailTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginLeft: 8,
    },
    aadhaarDetailRow: {
      marginBottom: 12,
    },
    aadhaarDetailLabel: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 4,
    },
    aadhaarDetailValue: {
      fontSize: 16,
      color: theme.colors.text,
      fontWeight: '500',
    },
    cropActions: {
      marginTop: 12,
      marginBottom: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    cropActionButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: 8,
      paddingVertical: 10,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      marginHorizontal: 4,
    },
    cropActionButtonText: {
      color: 'white',
      marginLeft: 8,
      fontWeight: '600',
      fontSize: 14,
    },
  });

  if (loading || contractLoading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>Loading...</Text>
    </View>
  );

  if (localError.includes('registered as a trader')) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={60} color="#ff4d4d" />
          <Text style={styles.errorTitle}>Access Denied</Text>
          <Text style={styles.errorMessage}>{localError}</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('MainTabs')}
          >
            <Ionicons name="arrow-back" size={18} color="#fff" />
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Handle Aadhaar verification
  const handleAadhaarVerification = async () => {
    if (!validateAadhaarFormat(aadhaarFormData.aadhaarNumber)) {
      setLocalError('Please enter a valid 12-digit Aadhaar number');
      return;
    }

    // Validate and update date of birth
    if (!updateDateOfBirth()) {
      return;
    }

    try {
      setLoading(true);
      setLocalError('');

      // Format date as YYYY-MM-DD
      const dob = aadhaarFormData.dateOfBirth.toISOString().split('T')[0];

      const result = await verifyAadhaar(
        aadhaarFormData.aadhaarNumber,
        userData.name,
        dob
      );

      if (result.success && result.data) {
        setUserData({
          ...userData,
          aadhaarVerified: true,
          verificationStatus: VerificationStatus.VERIFIED,
          aadhaarData: result.data
        });
        Alert.alert('Success', 'Aadhaar verification successful!');
        setShowAadhaarModal(false);
      } else {
        setLocalError(result.message);
      }
    } catch (error: any) {
      console.error('Aadhaar verification failed:', error);
      setLocalError(error.message || 'Aadhaar verification failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle date change
  const updateDateOfBirth = () => {
    try {
      const day = parseInt(aadhaarFormData.day);
      const month = parseInt(aadhaarFormData.month) - 1; // JavaScript months are 0-indexed
      const year = parseInt(aadhaarFormData.year);

      // Validate date values
      if (isNaN(day) || isNaN(month) || isNaN(year) ||
          day < 1 || day > 31 || month < 0 || month > 11 || year < 1900 || year > new Date().getFullYear()) {
        setLocalError('Please enter a valid date of birth');
        return false;
      }

      const date = new Date(year, month, day);
      setAadhaarFormData({
        ...aadhaarFormData,
        dateOfBirth: date
      });
      return true;
    } catch (error) {
      setLocalError('Invalid date format');
      return false;
    }
  };

  // Register modal
  const renderRegisterModal = () => (
    <Modal
      visible={showRegisterModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowRegisterModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Register as Farmer</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowRegisterModal(false)}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Your Name</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Enter your name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          {localError ? (
            <Text style={{ color: '#ff4d4d', marginBottom: 16 }}>{localError}</Text>
          ) : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.buttonText}>Registering...</Text>
              </>
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.buttonText}>Register</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // Render Aadhaar details when verified
  const renderAadhaarDetails = () => {
    if (!userData.aadhaarVerified || !userData.aadhaarData) return null;

    const { aadhaarData } = userData;

    return (
      <View style={styles.aadhaarDetailsContainer}>
        <View style={styles.aadhaarDetailHeader}>
          <Ionicons name="card" size={20} color={theme.colors.primary} />
          <Text style={styles.aadhaarDetailTitle}>Verified Aadhaar Details</Text>
        </View>

        <View style={styles.aadhaarDetailRow}>
          <Text style={styles.aadhaarDetailLabel}>Aadhaar Number:</Text>
          <Text style={styles.aadhaarDetailValue}>
            {aadhaarData.aadhaarNumber.replace(/\d{4}(?=\d{4})/g, '$& ')}
          </Text>
        </View>

        <View style={styles.aadhaarDetailRow}>
          <Text style={styles.aadhaarDetailLabel}>Name:</Text>
          <Text style={styles.aadhaarDetailValue}>{aadhaarData.name}</Text>
        </View>

        <View style={styles.aadhaarDetailRow}>
          <Text style={styles.aadhaarDetailLabel}>Date of Birth:</Text>
          <Text style={styles.aadhaarDetailValue}>
            {new Date(aadhaarData.dateOfBirth).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.aadhaarDetailRow}>
          <Text style={styles.aadhaarDetailLabel}>Gender:</Text>
          <Text style={styles.aadhaarDetailValue}>{aadhaarData.gender}</Text>
        </View>

        <View style={styles.aadhaarDetailRow}>
          <Text style={styles.aadhaarDetailLabel}>Address:</Text>
          <Text style={styles.aadhaarDetailValue}>{aadhaarData.address}</Text>
        </View>
      </View>
    );
  };

  // Aadhaar verification modal
  const renderAadhaarModal = () => (
    <Modal
      visible={showAadhaarModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowAadhaarModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {userData.aadhaarVerified ? 'Aadhaar Details' : 'Verify Aadhaar'}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowAadhaarModal(false)}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          {userData.aadhaarVerified && userData.aadhaarData ? (
            // Show Aadhaar details if verified
            renderAadhaarDetails()
          ) : (
            // Show verification form if not verified
            <>
              <View style={styles.aadhaarInfoContainer}>
                <View style={styles.aadhaarIconContainer}>
                  <Ionicons name="card" size={40} color={theme.colors.primary} />
                </View>
                <Text style={styles.aadhaarInfoText}>
                  Verify your identity with Aadhaar to access additional benefits and build trust with traders.
                </Text>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Aadhaar Number</Text>
                <TextInput
                  style={styles.input}
                  value={aadhaarFormData.aadhaarNumber}
                  onChangeText={(text) => setAadhaarFormData({ ...aadhaarFormData, aadhaarNumber: text })}
                  placeholder="Enter 12-digit Aadhaar number"
                  placeholderTextColor="#999"
                  keyboardType="number-pad"
                  maxLength={12}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Date of Birth</Text>
                <View style={styles.dateInputContainer}>
                  <TextInput
                    style={styles.dateInput}
                    value={aadhaarFormData.day}
                    onChangeText={(text) => setAadhaarFormData({ ...aadhaarFormData, day: text })}
                    placeholder="DD"
                    placeholderTextColor="#999"
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                  <Text style={styles.dateInputSeparator}>/</Text>
                  <TextInput
                    style={styles.dateInput}
                    value={aadhaarFormData.month}
                    onChangeText={(text) => setAadhaarFormData({ ...aadhaarFormData, month: text })}
                    placeholder="MM"
                    placeholderTextColor="#999"
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                  <Text style={styles.dateInputSeparator}>/</Text>
                  <TextInput
                    style={[styles.dateInput, { width: 60 }]}
                    value={aadhaarFormData.year}
                    onChangeText={(text) => setAadhaarFormData({ ...aadhaarFormData, year: text })}
                    placeholder="YYYY"
                    placeholderTextColor="#999"
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>
              </View>

              {localError ? (
                <Text style={{ color: '#ff4d4d', marginBottom: 16 }}>{localError}</Text>
              ) : null}

              <TouchableOpacity
                style={styles.button}
                onPress={handleAadhaarVerification}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.buttonText}>Verifying...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="shield-checkmark" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Verify Aadhaar</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  // Post crop modal
  const renderPostCropModal = () => (
    <Modal
      visible={showPostCropModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowPostCropModal(false)}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Post New Crop</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowPostCropModal(false)}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Crop Name</Text>
              <TextInput
                style={styles.input}
                value={formData.cropName}
                onChangeText={(text) => setFormData({ ...formData, cropName: text })}
                placeholder="Enter crop name"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={formData.location}
                onChangeText={(text) => setFormData({ ...formData, location: text })}
                placeholder="Enter location"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Quantity (kg)</Text>
              <TextInput
                style={styles.input}
                value={formData.quantity.toString()}
                onChangeText={(text) => setFormData({ ...formData, quantity: Number(text) || 0 })}
                placeholder="Enter quantity in kg"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Expected Price (ETH)</Text>
              <TextInput
                style={styles.input}
                value={formData.expectedPrice.toString()}
                onChangeText={(text) => setFormData({ ...formData, expectedPrice: Number(text) || 0 })}
                placeholder="Enter expected price"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Additional Comments</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.comments}
                onChangeText={(text) => setFormData({ ...formData, comments: text })}
                placeholder="Any additional details about your crop"
                placeholderTextColor="#999"
                multiline={true}
                numberOfLines={4}
              />
            </View>

            {localError ? (
              <Text style={{ color: '#ff4d4d', marginBottom: 16 }}>{localError}</Text>
            ) : null}

            <TouchableOpacity
              style={styles.button}
              onPress={handlePostCrop}
              disabled={loading}
            >
              {loading ? (
                <>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.buttonText}>Posting...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Post Crop</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Modals */}
      {renderRegisterModal()}
      {renderPostCropModal()}
      {renderAadhaarModal()}

      {/* Batch Management Modal */}
      <Modal
        visible={showBatchManagement}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowBatchManagement(false)}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Batch Management</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowBatchManagement(false)}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          {selectedCrop && contract && (
            <BatchManagement
              contract={contract}
              cropId={selectedCrop.id}
              cropName={selectedCrop.name}
              farmerAddress={account ? account.toString() : ''}
            />
          )}
        </SafeAreaView>
      </Modal>

      {/* Booking System Modal */}
      <Modal
        visible={showBookingSystem}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowBookingSystem(false)}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Crop Booking System</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowBookingSystem(false)}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          {selectedCrop && contract && (
            <CropBookingSystem
              contract={contract}
              cropId={selectedCrop.id}
              cropName={selectedCrop.name}
              farmerAddress={account ? account.toString() : ''}
            />
          )}
        </SafeAreaView>
      </Modal>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <Ionicons name="leaf" size={24} color="#fff" style={{ marginRight: 8 }} />
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#fff' }}>Farmer Dashboard</Text>
        </View>

        {accountAddress && (
          <View style={styles.accountBadge}>
            <Ionicons name="wallet-outline" size={16} color="#fff" />
            <Text style={styles.accountText}>{accountAddress}</Text>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {!userData.isRegistered ? (
          <Animated.View
            entering={FadeInDown.duration(400)}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="person-add" size={24} color={theme.colors.primary} />
              <Text style={styles.cardTitle}>Register as Farmer</Text>
            </View>

            <Text style={{ marginBottom: 16, color: theme.colors.textSecondary }}>
              You need to register as a farmer to post crops and interact with traders.
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => setShowRegisterModal(true)}
            >
              <Ionicons name="create-outline" size={20} color="#fff" />
              <Text style={styles.buttonText}>Register Now</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <>
            {/* Welcome Card */}
            <Animated.View
              entering={FadeInDown.duration(400)}
              style={styles.card}
            >
              <View style={styles.welcomeSection}>
                <View style={styles.welcomeHeader}>
                  <Ionicons name="person-circle" size={40} color={theme.colors.primary} />
                  <View style={styles.welcomeTextContainer}>
                    <Text style={styles.welcomeText}>Welcome,</Text>
                    <Text style={styles.userName}>{userData.name || 'Farmer'}</Text>
                  </View>
                </View>

                {userData.phone && (
                  <View style={styles.phoneContainer}>
                    <Ionicons name="call-outline" size={16} color={theme.colors.textSecondary} />
                    <Text style={styles.phoneText}>{userData.phone}</Text>
                  </View>
                )}

                {/* Aadhaar Verification Status */}
                <View style={styles.aadhaarStatusContainer}>
                  {userData.aadhaarVerified ? (
                    <TouchableOpacity
                      style={styles.verifiedBadge}
                      onPress={() => setShowAadhaarModal(true)}
                    >
                      <Ionicons name="shield-checkmark" size={16} color="#fff" />
                      <Text style={styles.verifiedText}>Aadhaar Verified</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.verifyButton}
                      onPress={() => setShowAadhaarModal(true)}
                    >
                      <Ionicons name="shield" size={16} color={theme.colors.primary} />
                      <Text style={styles.verifyText}>Verify Aadhaar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={() => setShowPostCropModal(true)}
              >
                <Ionicons name="add-circle" size={20} color="#fff" />
                <Text style={styles.buttonText}>Post New Crop</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Crops List */}
            <Animated.View
              entering={FadeInDown.duration(400).delay(100)}
              style={styles.card}
            >
              <View style={styles.sectionHeader}>
                <Ionicons name="leaf" size={24} color={theme.colors.primary} />
                <Text style={styles.sectionTitle}>Your Posted Crops</Text>
              </View>

              {loading ? (
                <View style={styles.emptyContainer}>
                  <ActivityIndicator size="large" color={theme.colors.primary} />
                  <Text style={styles.emptyText}>Loading crops...</Text>
                </View>
              ) : crops.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="leaf-outline" size={60} color={theme.colors.textLight} />
                  <Text style={styles.emptyText}>No crops posted yet. Add your first crop using the button above.</Text>
                </View>
              ) : (
                <FlatList
                  data={crops}
                  renderItem={renderCropCard}
                  keyExtractor={(item) => item.id.toString()}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                />
              )}
            </Animated.View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );

};

export default FarmerScreen;