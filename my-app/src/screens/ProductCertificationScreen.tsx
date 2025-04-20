import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Image,
  Alert,
  Platform,
  Modal,
  KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { VerifyStackParamList } from '../navigation/VerifyStackNavigator';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { AgriTradeContext } from '../services/AgriTrade';
import theme from '../theme/theme';
import {
  getSupplyChainContract,
  submitCertificationRequest,
  getCertificationHistory,
  CertificationType,
  CertificationStatus,
  CertificationRequest,
  CertificationRecord
} from '../utils/SupplyChainFeatures';

type ProductCertificationScreenNavigationProp = NativeStackNavigationProp<VerifyStackParamList, 'ProductCertification'>;

const ProductCertificationScreen: React.FC = () => {
  const navigation = useNavigation<ProductCertificationScreenNavigationProp>();
  const { account, contract } = useContext(AgriTradeContext);

  // Form state
  const [productName, setProductName] = useState<string>('');
  const [batchCode, setBatchCode] = useState<string>('');
  const [certType, setCertType] = useState<CertificationType>(CertificationType.ORGANIC);
  const [description, setDescription] = useState<string>('');
  const [productImage, setProductImage] = useState<string | null>(null);

  // App state
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [certificationHistory, setCertificationHistory] = useState<CertificationRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'request' | 'history'>('request');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Load certification history on mount
  useEffect(() => {
    if (account && contract) {
      loadCertificationHistory();
    }
  }, [account, contract]);

  // Function to load certification history
  const loadCertificationHistory = async () => {
    if (!contract || !account) {
      setError('Blockchain connection not available');
      return;
    }

    try {
      setRefreshing(true);
      const supplyChainContract = await getSupplyChainContract(contract.runner);
      const history = await getCertificationHistory(supplyChainContract, account);
      setCertificationHistory(history);
    } catch (err: any) {
      console.error('Error loading certification history:', err);
      setError(err.message || 'Failed to load certification history');
    } finally {
      setRefreshing(false);
    }
  };

  // Function to pick an image from gallery
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProductImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error('Error picking image:', err);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Function to take a photo
  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera permissions to use this feature');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProductImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error('Error taking photo:', err);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  // Function to submit certification request
  const handleSubmit = async () => {
    if (!contract || !account) {
      setError('Blockchain connection not available');
      return;
    }

    if (!productName || !batchCode || !description) {
      setError('Please fill in all required fields');
      return;
    }

    if (!productImage) {
      setError('Please add a product image');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supplyChainContract = await getSupplyChainContract(contract.runner);

      const certRequest: CertificationRequest = {
        productName,
        batchCode,
        certificationType: certType,
        description,
        imageUri: productImage
      };

      await submitCertificationRequest(supplyChainContract, certRequest);

      Alert.alert(
        'Success',
        'Your certification request has been submitted successfully!',
        [{ text: 'OK', onPress: () => resetForm() }]
      );

      // Refresh certification history
      await loadCertificationHistory();

      // Switch to history tab
      setActiveTab('history');
    } catch (err: any) {
      console.error('Error submitting certification request:', err);
      setError(err.message || 'Failed to submit certification request');
    } finally {
      setLoading(false);
    }
  };

  // Function to reset form
  const resetForm = () => {
    setProductName('');
    setBatchCode('');
    setCertType(CertificationType.ORGANIC);
    setDescription('');
    setProductImage(null);
  };

  // Function to get status color
  const getStatusColor = (status: CertificationStatus) => {
    switch (status) {
      case CertificationStatus.PENDING:
        return theme.colors.warning;
      case CertificationStatus.APPROVED:
        return theme.colors.success;
      case CertificationStatus.REJECTED:
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  // Function to get certification type label
  const getCertTypeLabel = (type: CertificationType) => {
    switch (type) {
      case CertificationType.ORGANIC:
        return 'Organic';
      case CertificationType.FAIR_TRADE:
        return 'Fair Trade';
      case CertificationType.NON_GMO:
        return 'Non-GMO';
      case CertificationType.PESTICIDE_FREE:
        return 'Pesticide Free';
      default:
        return 'Unknown';
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Certification</Text>
        </View>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'request' && styles.activeTabButton]}
          onPress={() => setActiveTab('request')}
        >
          <Ionicons
            name="create-outline"
            size={20}
            color={activeTab === 'request' ? theme.colors.primary : theme.colors.textSecondary}
          />
          <Text
            style={[styles.tabText, activeTab === 'request' && styles.activeTabText]}
          >
            New Request
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'history' && styles.activeTabButton]}
          onPress={() => setActiveTab('history')}
        >
          <Ionicons
            name="time-outline"
            size={20}
            color={activeTab === 'history' ? theme.colors.primary : theme.colors.textSecondary}
          />
          <Text
            style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}
          >
            History
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'request' ? (
            <Animated.View entering={FadeInDown.delay(100).duration(500)}>
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Certification Request</Text>
                <Text style={styles.formDescription}>
                  Submit your product for quality certification to increase its market value and consumer trust.
                </Text>

                {error && (
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Product Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={productName}
                    onChangeText={setProductName}
                    placeholder="Enter product name"
                    placeholderTextColor={theme.colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Batch Code *</Text>
                  <TextInput
                    style={styles.input}
                    value={batchCode}
                    onChangeText={setBatchCode}
                    placeholder="Enter batch code (e.g., FA-1234-5-678901)"
                    placeholderTextColor={theme.colors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Certification Type *</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={certType}
                      onValueChange={(itemValue) => setCertType(itemValue as CertificationType)}
                      style={styles.picker}
                    >
                      <Picker.Item label="Organic" value={CertificationType.ORGANIC} />
                      <Picker.Item label="Fair Trade" value={CertificationType.FAIR_TRADE} />
                      <Picker.Item label="Non-GMO" value={CertificationType.NON_GMO} />
                      <Picker.Item label="Pesticide Free" value={CertificationType.PESTICIDE_FREE} />
                    </Picker>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Description *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Describe your product and why it qualifies for this certification"
                    placeholderTextColor={theme.colors.textSecondary}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Product Image *</Text>
                  <View style={styles.imageUploadContainer}>
                    {productImage ? (
                      <View style={styles.imagePreviewContainer}>
                        <Image source={{ uri: productImage }} style={styles.imagePreview} />
                        <TouchableOpacity
                          style={styles.removeImageButton}
                          onPress={() => setProductImage(null)}
                        >
                          <Ionicons name="close-circle" size={24} color={theme.colors.error} />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.imageUploadPlaceholder}>
                        <Ionicons name="image-outline" size={40} color={theme.colors.textSecondary} />
                        <Text style={styles.imageUploadText}>Add product image</Text>
                      </View>
                    )}

                    <View style={styles.imageButtonsContainer}>
                      <TouchableOpacity
                        style={[styles.imageButton, { backgroundColor: theme.colors.primary }]}
                        onPress={takePhoto}
                      >
                        <Ionicons name="camera-outline" size={20} color="white" />
                        <Text style={styles.imageButtonText}>Camera</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.imageButton, { backgroundColor: theme.colors.secondary }]}
                        onPress={pickImage}
                      >
                        <Ionicons name="images-outline" size={20} color="white" />
                        <Text style={styles.imageButtonText}>Gallery</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.submitButton, loading && styles.disabledButton]}
                  onPress={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle-outline" size={20} color="white" style={styles.submitIcon} />
                      <Text style={styles.submitButtonText}>Submit for Certification</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInDown.delay(100).duration(500)}>
              <View style={styles.historyCard}>
                <Text style={styles.historyTitle}>Certification History</Text>

                {refreshing ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={styles.loadingText}>Loading certification history...</Text>
                  </View>
                ) : certificationHistory.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="document-outline" size={60} color={theme.colors.textSecondary} />
                    <Text style={styles.emptyTitle}>No Certifications Yet</Text>
                    <Text style={styles.emptyText}>
                      You haven't submitted any certification requests yet. Create a new request to get started.
                    </Text>
                    <TouchableOpacity
                      style={styles.createButton}
                      onPress={() => setActiveTab('request')}
                    >
                      <Ionicons name="add-circle-outline" size={20} color="white" style={styles.createIcon} />
                      <Text style={styles.createButtonText}>Create New Request</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.historyList}>
                    {certificationHistory.map((record, index) => (
                      <View key={index} style={styles.historyItem}>
                        <View style={styles.historyHeader}>
                          <View style={styles.productInfo}>
                            <Text style={styles.productName}>{record.productName}</Text>
                            <Text style={styles.batchCode}>Batch: {record.batchCode}</Text>
                          </View>
                          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(record.status)}20` }]}>
                            <Text style={[styles.statusText, { color: getStatusColor(record.status) }]}>
                              {record.status}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.certDetails}>
                          <View style={styles.certDetailRow}>
                            <Text style={styles.certDetailLabel}>Type:</Text>
                            <Text style={styles.certDetailValue}>{getCertTypeLabel(record.certificationType)}</Text>
                          </View>
                          <View style={styles.certDetailRow}>
                            <Text style={styles.certDetailLabel}>Submitted:</Text>
                            <Text style={styles.certDetailValue}>{new Date(record.timestamp * 1000).toLocaleString()}</Text>
                          </View>
                          {record.certifierId && (
                            <View style={styles.certDetailRow}>
                              <Text style={styles.certDetailLabel}>Certifier:</Text>
                              <Text style={styles.certDetailValue}>
                                {`${record.certifierId.substring(0, 6)}...${record.certifierId.substring(38)}`}
                              </Text>
                            </View>
                          )}
                        </View>

                        {record.feedback && (
                          <View style={styles.feedbackContainer}>
                            <Text style={styles.feedbackLabel}>Feedback:</Text>
                            <Text style={styles.feedbackText}>{record.feedback}</Text>
                          </View>
                        )}

                        {record.status === CertificationStatus.APPROVED && (
                          <TouchableOpacity
                            style={styles.viewCertButton}
                            onPress={() => Alert.alert('View Certificate', 'Certificate viewing functionality will be implemented in the next update.')}
                          >
                            <Ionicons name="document-text-outline" size={18} color={theme.colors.primary} />
                            <Text style={styles.viewCertText}>View Certificate</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    paddingVertical: 5,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 10,
    borderRadius: 8,
  },
  activeTabButton: {
    backgroundColor: `${theme.colors.primary}15`,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginLeft: 6,
  },
  activeTabText: {
    color: theme.colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 10,
  },
  formDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 20,
  },
  errorContainer: {
    backgroundColor: `${theme.colors.error}15`,
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 14,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.text,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  pickerContainer: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
    color: theme.colors.text,
  },
  imageUploadContainer: {
    alignItems: 'center',
  },
  imageUploadPlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  imageUploadText: {
    color: theme.colors.textSecondary,
    marginTop: 8,
    fontSize: 14,
  },
  imagePreviewContainer: {
    width: '100%',
    height: 200,
    marginBottom: 12,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 15,
  },
  imageButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 6,
  },
  imageButtonText: {
    color: 'white',
    marginLeft: 6,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 10,
  },
  disabledButton: {
    opacity: 0.7,
  },
  submitIcon: {
    marginRight: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 10,
    marginBottom: 5,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  createIcon: {
    marginRight: 8,
  },
  createButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  historyList: {
    marginTop: 10,
  },
  historyItem: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  batchCode: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  certDetails: {
    backgroundColor: `${theme.colors.border}30`,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  certDetailRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  certDetailLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    width: 80,
  },
  certDetailValue: {
    fontSize: 13,
    color: theme.colors.text,
    flex: 1,
  },
  feedbackContainer: {
    marginBottom: 12,
  },
  feedbackLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  feedbackText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    backgroundColor: `${theme.colors.border}30`,
    padding: 10,
    borderRadius: 8,
  },
  viewCertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 6,
  },
  viewCertText: {
    fontSize: 12,
    color: theme.colors.primary,
    marginLeft: 4,
  },
});

export default ProductCertificationScreen;
