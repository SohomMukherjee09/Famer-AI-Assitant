import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Platform,
  Image,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { VerifyStackParamList } from '../navigation/VerifyStackNavigator';
import { AgriTradeContext } from '../services/AgriTrade';
import QRCodeScanner from '../components/QRCodeScanner';
import theme from '../theme/theme';
import {
  getSupplyChainContract,
  getBatchIdByCode,
  getBatchDetails,
  getStageHistory,
  BatchDetails,
  StageUpdate
} from '../utils/SupplyChainFeatures';

type ProductVerificationScreenNavigationProp = NativeStackNavigationProp<VerifyStackParamList, 'ProductVerification'>;

const ProductVerificationScreen: React.FC = () => {
  const navigation = useNavigation<ProductVerificationScreenNavigationProp>();
  const { contract } = useContext(AgriTradeContext);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState<boolean>(false);
  const [batchCode, setBatchCode] = useState<string | null>(null);
  const [batchDetails, setBatchDetails] = useState<BatchDetails | null>(null);
  const [stageHistory, setStageHistory] = useState<StageUpdate[]>([]);
  const [cropDetails, setCropDetails] = useState<any | null>(null);

  // Function to handle QR code scan
  const handleScan = async (code: string) => {
    setShowScanner(false);
    setBatchCode(code);
    await verifyProduct(code);
  };

  // Function to verify product using batch code
  const verifyProduct = async (code: string) => {
    if (!contract) {
      setError('Blockchain connection not available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Get the supply chain contract
      // In ethers v6, we need to use the contract's runner directly as the signer
      const supplyChainContract = await getSupplyChainContract(contract.runner);

      // Get batch ID from code
      const batchId = await getBatchIdByCode(supplyChainContract, code);

      if (batchId === '0') {
        throw new Error('Invalid batch code or product not found');
      }

      // Get batch details
      const details = await getBatchDetails(supplyChainContract, batchId);
      setBatchDetails(details);

      // Get stage history
      const history = await getStageHistory(supplyChainContract, batchId);
      setStageHistory(history);

      // Get crop details from the main contract
      const crop = await contract.crops(details.cropId);
      setCropDetails({
        name: crop.name,
        location: crop.location,
        farmerAddress: crop.farmerAddress,
        quantity: parseInt(crop.quantity.toString()),
        expectedPrice: parseInt(crop.expectedPrice.toString()),
      });

    } catch (err: any) {
      console.error('Error verifying product:', err);
      setError(err.message || 'Failed to verify product');

      Alert.alert(
        'Verification Failed',
        'Could not verify this product. It may be counterfeit or the code may be invalid.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  // Function to format timestamp
  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  // Function to get stage icon
  const getStageIcon = (stage: string) => {
    switch (stage.toLowerCase()) {
      case 'harvested': return 'leaf-outline' as const;
      case 'processed': return 'construct-outline' as const;
      case 'packaged': return 'cube-outline' as const;
      case 'distributed': return 'car-outline' as const;
      case 'retail': return 'storefront-outline' as const;
      default: return 'ellipse-outline' as const;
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
          <Text style={styles.headerTitle}>Product Verification</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <View style={styles.scanSection}>
            <Image
              source={require('../assets/veriication-icon.jpg')}
              style={styles.verificationImage}
              resizeMode="contain"
            />
            <Text style={styles.scanTitle}>Verify Product Authenticity</Text>
            <Text style={styles.scanDescription}>
              Scan the QR code on your product to verify its authenticity and track its journey from farm to table.
            </Text>
            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => setShowScanner(true)}
            >
              <Ionicons name="qr-code-outline" size={24} color="white" style={styles.scanIcon} />
              <Text style={styles.scanButtonText}>Scan QR Code</Text>
            </TouchableOpacity>

            {/* Link to Product Certification */}
            <TouchableOpacity
              style={styles.certificationLink}
              onPress={() => navigation.navigate('ProductCertification')}
            >
              <Ionicons name="shield-checkmark-outline" size={16} color={theme.colors.primary} />
              <Text style={styles.certificationLinkText}>Get Your Products Certified</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Verifying product...</Text>
          </View>
        )}

        {error && !loading && !batchDetails && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={60} color={theme.colors.error} />
            <Text style={styles.errorTitle}>Verification Failed</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {batchDetails && cropDetails && (
          <Animated.View entering={FadeInDown.delay(200).duration(500)}>
            <View style={styles.resultCard}>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>

              <Text style={styles.productTitle}>{cropDetails.name}</Text>
              <Text style={styles.batchCode}>Batch: {batchCode}</Text>

              <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                  <Ionicons name="location-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.detailLabel}>Origin:</Text>
                  <Text style={styles.detailValue}>{cropDetails.location}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.detailLabel}>Harvested:</Text>
                  <Text style={styles.detailValue}>
                    {formatTimestamp(batchDetails.creationTime)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Ionicons name="scale-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.detailLabel}>Quantity:</Text>
                  <Text style={styles.detailValue}>{batchDetails.quantity} kg</Text>
                </View>

                {batchDetails.additionalInfo && (
                  <View style={styles.additionalInfo}>
                    <Text style={styles.additionalInfoLabel}>Additional Information:</Text>
                    <Text style={styles.additionalInfoText}>{batchDetails.additionalInfo}</Text>
                  </View>
                )}
              </View>
            </View>
          </Animated.View>
        )}

        {stageHistory.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(500)}>
            <View style={styles.timelineCard}>
              <Text style={styles.timelineTitle}>Supply Chain Journey</Text>

              <View style={styles.timeline}>
                {stageHistory.map((stage, index) => (
                  <View key={index} style={styles.timelineItem}>
                    <View style={styles.timelineIconContainer}>
                      <Ionicons
                        name={getStageIcon(stage.stage)}
                        size={24}
                        color="white"
                      />
                    </View>

                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineStage}>{stage.stage}</Text>
                      <Text style={styles.timelineLocation}>{stage.location}</Text>
                      <Text style={styles.timelineDate}>
                        {formatTimestamp(stage.timestamp)}
                      </Text>

                      {stage.additionalInfo && (
                        <Text style={styles.timelineInfo}>{stage.additionalInfo}</Text>
                      )}
                    </View>

                    {index < stageHistory.length - 1 && (
                      <View style={styles.timelineConnector} />
                    )}
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>
        )}

        {batchDetails && cropDetails && (
          <Animated.View entering={FadeInDown.delay(400).duration(500)}>
            <View style={styles.farmerCard}>
              <Text style={styles.farmerTitle}>Produced By</Text>

              <View style={styles.farmerDetails}>
                <View style={styles.farmerIconContainer}>
                  <Ionicons name="person" size={40} color={theme.colors.primary} />
                </View>

                <View style={styles.farmerInfo}>
                  <Text style={styles.farmerName}>Verified Farmer</Text>
                  <Text style={styles.farmerAddress}>
                    {`${cropDetails.farmerAddress.substring(0, 6)}...${cropDetails.farmerAddress.substring(38)}`}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* QR Code Scanner Modal */}
      <Modal
        visible={showScanner}
        animationType="slide"
        onRequestClose={() => setShowScanner(false)}
      >
        <QRCodeScanner
          onScan={handleScan}
          onClose={() => setShowScanner(false)}
        />
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  scanSection: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  verificationImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  scanTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 10,
    textAlign: 'center',
  },
  scanDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  scanIcon: {
    marginRight: 8,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  certificationLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  certificationLinkText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
    textDecorationLine: 'underline',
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
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.error,
    marginTop: 10,
    marginBottom: 5,
  },
  errorText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  resultCard: {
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
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.success}20`,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  verifiedText: {
    color: theme.colors.success,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  productTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  batchCode: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  detailsContainer: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: 8,
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  additionalInfo: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  additionalInfoLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  additionalInfoText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  timelineCard: {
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
  timelineTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 20,
  },
  timeline: {
    paddingLeft: 10,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
    position: 'relative',
  },
  timelineIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    zIndex: 2,
  },
  timelineConnector: {
    position: 'absolute',
    left: 20,
    top: 40,
    bottom: -20,
    width: 2,
    backgroundColor: theme.colors.border,
    zIndex: 1,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 15,
  },
  timelineStage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  timelineLocation: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 5,
  },
  timelineDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 5,
  },
  timelineInfo: {
    fontSize: 14,
    color: theme.colors.text,
    marginTop: 5,
    padding: 10,
    backgroundColor: `${theme.colors.primary}10`,
    borderRadius: 8,
  },
  farmerCard: {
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
  farmerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 15,
  },
  farmerDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  farmerIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${theme.colors.primary}20`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  farmerInfo: {
    flex: 1,
  },
  farmerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  farmerAddress: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
});

export default ProductVerificationScreen;
