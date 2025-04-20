import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Platform,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import theme from '../theme/theme';
import {
  MarketPredictionService,
  CropPredictionData,
  PricePrediction,
  MarketDemand,
  OptimalSellingPeriod,
} from '../services/MarketPredictionService';

// Mock chart component - in a real app, you would use a library like react-native-chart-kit
const PriceChart = ({ data, title }: { data: any[]; title: string }) => {
  const maxPrice = Math.max(...data.map(item => item.price || item.predictedPrice || 0));
  const minPrice = Math.min(...data.map(item => item.price || item.predictedPrice || 0));
  const range = maxPrice - minPrice;

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>{title}</Text>
      <View style={styles.chartContent}>
        {data.map((item, index) => {
          const price = item.price || item.predictedPrice || 0;
          const height = ((price - minPrice) / (range || 1)) * 100 + 20;
          
          return (
            <View key={index} style={styles.chartBarContainer}>
              <View style={[styles.chartBar, { height: `${height}%`, backgroundColor: theme.colors.primary }]} />
              <Text style={styles.chartBarLabel}>
                {item.date ? item.date.split('-')[1] : item.month?.split(' ')[0]?.substring(0, 3)}
              </Text>
              <Text style={styles.chartBarValue}>{price}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const MarketPriceAnalysisScreen: React.FC = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [availableCrops, setAvailableCrops] = useState<string[]>([]);
  const [predictionData, setPredictionData] = useState<CropPredictionData | null>(null);
  const [activeTab, setActiveTab] = useState<'predictions' | 'demand' | 'optimal'>('predictions');

  // Fetch available crops
  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const crops = await MarketPredictionService.getAvailableCrops();
        setAvailableCrops(crops);
        if (crops.length > 0) {
          setSelectedCrop(crops[0]);
        }
      } catch (error) {
        console.error('Error fetching crops:', error);
      }
    };

    fetchCrops();
  }, []);

  // Fetch prediction data when crop changes
  useEffect(() => {
    if (selectedCrop) {
      fetchPredictionData(selectedCrop);
    }
  }, [selectedCrop]);

  // Fetch prediction data
  const fetchPredictionData = async (crop: string) => {
    setLoading(true);
    try {
      const data = await MarketPredictionService.getPrediction(crop);
      setPredictionData(data);
    } catch (error) {
      console.error('Error fetching prediction data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (selectedCrop) {
      fetchPredictionData(selectedCrop);
    } else {
      setRefreshing(false);
    }
  }, [selectedCrop]);

  // Render confidence indicator
  const renderConfidence = (confidence: number) => {
    let color = theme.colors.error;
    if (confidence >= 80) color = theme.colors.success;
    else if (confidence >= 60) color = theme.colors.warning;
    
    return (
      <View style={styles.confidenceContainer}>
        <View style={[styles.confidenceBar, { width: `${confidence}%`, backgroundColor: color }]} />
        <Text style={styles.confidenceText}>{confidence}% confidence</Text>
      </View>
    );
  };

  // Render demand indicator
  const renderDemandIndicator = (demand: 'Low' | 'Medium' | 'High' | 'Very High', trend: string) => {
    let color = theme.colors.error;
    let icon = 'arrow-down';
    
    if (demand === 'Very High') {
      color = theme.colors.success;
    } else if (demand === 'High') {
      color = theme.colors.primaryLight;
    } else if (demand === 'Medium') {
      color = theme.colors.warning;
    }
    
    if (trend === 'Increasing') {
      icon = 'arrow-up';
    } else if (trend === 'Stable') {
      icon = 'remove';
    }
    
    return (
      <View style={[styles.demandIndicator, { backgroundColor: color }]}>
        <Text style={styles.demandText}>{demand}</Text>
        <Ionicons name={icon} size={14} color="white" />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#FF5722', '#FF7043']}
        style={styles.header}
      >
        <Animated.View entering={FadeInDown.duration(500)} style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Market Price Analysis</Text>
            <Text style={styles.headerSubtitle}>AI-powered price predictions</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF5722']} />
        }
      >
        {/* Crop Selector */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.cropSelectorContainer}>
          <Text style={styles.sectionTitle}>Select Crop</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedCrop}
              onValueChange={(itemValue) => setSelectedCrop(itemValue)}
              style={styles.picker}
              dropdownIconColor={theme.colors.text}
            >
              {availableCrops.map((crop) => (
                <Picker.Item key={crop} label={crop} value={crop} />
              ))}
            </Picker>
          </View>
        </Animated.View>

        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF5722" />
            <Text style={styles.loadingText}>Loading prediction data...</Text>
          </View>
        ) : predictionData ? (
          <>
            {/* Current Price Card */}
            <Animated.View entering={FadeInDown.delay(300).duration(500)}>
              <LinearGradient
                colors={['#FF5722', '#FF7043']}
                style={styles.currentPriceCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.currentPriceContent}>
                  <View>
                    <Text style={styles.currentPriceLabel}>Current Market Price</Text>
                    <Text style={styles.currentPriceValue}>₹{predictionData.currentPrice}/kg</Text>
                  </View>
                  <View style={styles.cropIconContainer}>
                    <Image
                      source={{ uri: `https://source.unsplash.com/100x100/?${predictionData.cropName.toLowerCase()},crop` }}
                      style={styles.cropIcon}
                    />
                    <Text style={styles.cropName}>{predictionData.cropName}</Text>
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>

            {/* Tab Navigation */}
            <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'predictions' && styles.activeTabButton]}
                onPress={() => setActiveTab('predictions')}
              >
                <Ionicons
                  name="trending-up-outline"
                  size={20}
                  color={activeTab === 'predictions' ? '#FF5722' : theme.colors.textSecondary}
                />
                <Text
                  style={[styles.tabText, activeTab === 'predictions' && styles.activeTabText]}
                >
                  Price Predictions
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'demand' && styles.activeTabButton]}
                onPress={() => setActiveTab('demand')}
              >
                <Ionicons
                  name="analytics-outline"
                  size={20}
                  color={activeTab === 'demand' ? '#FF5722' : theme.colors.textSecondary}
                />
                <Text
                  style={[styles.tabText, activeTab === 'demand' && styles.activeTabText]}
                >
                  Market Demand
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'optimal' && styles.activeTabButton]}
                onPress={() => setActiveTab('optimal')}
              >
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={activeTab === 'optimal' ? '#FF5722' : theme.colors.textSecondary}
                />
                <Text
                  style={[styles.tabText, activeTab === 'optimal' && styles.activeTabText]}
                >
                  Optimal Selling
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Tab Content */}
            {activeTab === 'predictions' && (
              <Animated.View entering={FadeInUp.duration(500)}>
                {/* Historical Prices */}
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Historical Price Trends</Text>
                  <PriceChart data={predictionData.historicalPrices} title="Past 12 Months (₹/kg)" />
                </View>

                {/* Price Predictions */}
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>AI Price Predictions</Text>
                  <PriceChart data={predictionData.predictions} title="Next 6 Months (₹/kg)" />
                  
                  <View style={styles.predictionsList}>
                    {predictionData.predictions.map((prediction, index) => (
                      <View key={index} style={styles.predictionItem}>
                        <View style={styles.predictionHeader}>
                          <Text style={styles.predictionMonth}>{prediction.month}</Text>
                          <Text style={styles.predictionPrice}>₹{prediction.predictedPrice}/kg</Text>
                        </View>
                        <Text style={styles.predictionRange}>
                          Range: ₹{prediction.minPrice} - ₹{prediction.maxPrice}
                        </Text>
                        {renderConfidence(prediction.confidence)}
                      </View>
                    ))}
                  </View>
                </View>
              </Animated.View>
            )}

            {activeTab === 'demand' && (
              <Animated.View entering={FadeInUp.duration(500)}>
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Market Demand Forecast</Text>
                  
                  <View style={styles.demandList}>
                    {predictionData.marketDemand.map((demand, index) => (
                      <View key={index} style={styles.demandItem}>
                        <Text style={styles.demandMonth}>{demand.month}</Text>
                        <View style={styles.demandDetails}>
                          {renderDemandIndicator(demand.demand, demand.trend)}
                          <Text style={styles.demandTrend}>
                            Trend: {demand.trend}
                            <Ionicons
                              name={
                                demand.trend === 'Increasing'
                                  ? 'arrow-up'
                                  : demand.trend === 'Decreasing'
                                  ? 'arrow-down'
                                  : 'remove'
                              }
                              size={14}
                              style={{ marginLeft: 4 }}
                            />
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </Animated.View>
            )}

            {activeTab === 'optimal' && (
              <Animated.View entering={FadeInUp.duration(500)}>
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Optimal Selling Periods</Text>
                  
                  {predictionData.optimalSellingPeriods.map((period, index) => (
                    <View key={index} style={styles.optimalPeriodCard}>
                      <LinearGradient
                        colors={[index === 0 ? '#4CAF50' : '#3F51B5', index === 0 ? '#81C784' : '#7986CB']}
                        style={styles.optimalPeriodGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <View style={styles.optimalPeriodHeader}>
                          <Ionicons
                            name={index === 0 ? 'star' : 'calendar'}
                            size={24}
                            color="white"
                          />
                          <Text style={styles.optimalPeriodTitle}>
                            {index === 0 ? 'Best Selling Period' : 'Alternative Period'}
                          </Text>
                        </View>
                      </LinearGradient>
                      
                      <View style={styles.optimalPeriodContent}>
                        <View style={styles.optimalPeriodRow}>
                          <Text style={styles.optimalPeriodLabel}>Date Range:</Text>
                          <Text style={styles.optimalPeriodValue}>
                            {new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()}
                          </Text>
                        </View>
                        
                        <View style={styles.optimalPeriodRow}>
                          <Text style={styles.optimalPeriodLabel}>Expected Price:</Text>
                          <Text style={styles.optimalPeriodPrice}>₹{period.expectedPrice}/kg</Text>
                        </View>
                        
                        <View style={styles.optimalPeriodReason}>
                          <Text style={styles.optimalPeriodReasonLabel}>Reason:</Text>
                          <Text style={styles.optimalPeriodReasonText}>{period.reason}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </Animated.View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="alert-circle-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={styles.emptyStateText}>No prediction data available</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    ...theme.shadows.md,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: '700',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  cropSelectorContainer: {
    marginBottom: 16,
  },
  pickerContainer: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.sm,
    marginTop: 8,
  },
  picker: {
    height: 50,
    width: '100%',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 16,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  currentPriceCard: {
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 24,
    ...theme.shadows.md,
  },
  currentPriceContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentPriceLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  currentPriceValue: {
    fontSize: theme.typography.fontSizes['3xl'],
    fontWeight: '700',
    color: 'white',
  },
  cropIconContainer: {
    alignItems: 'center',
  },
  cropIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'white',
  },
  cropName: {
    marginTop: 8,
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: 'white',
  },
  chartContainer: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginTop: 8,
    ...theme.shadows.sm,
  },
  chartTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 16,
  },
  chartContent: {
    flexDirection: 'row',
    height: 200,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 30,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  chartBar: {
    width: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  chartBarLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    position: 'absolute',
    bottom: 16,
  },
  chartBarValue: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    position: 'absolute',
    bottom: 0,
  },
  predictionsList: {
    marginTop: 16,
  },
  predictionItem: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.sm,
  },
  predictionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  predictionMonth: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
  },
  predictionPrice: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '700',
    color: '#FF5722',
  },
  predictionRange: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  confidenceContainer: {
    marginTop: 8,
  },
  confidenceBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
    marginBottom: 4,
  },
  confidenceText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  demandList: {
    marginTop: 8,
  },
  demandItem: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  demandMonth: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  demandDetails: {
    alignItems: 'flex-end',
  },
  demandIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  demandText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600',
    color: 'white',
    marginRight: 4,
  },
  demandTrend: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  optimalPeriodCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    marginBottom: 16,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  optimalPeriodGradient: {
    padding: 16,
  },
  optimalPeriodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optimalPeriodTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '700',
    color: 'white',
    marginLeft: 12,
  },
  optimalPeriodContent: {
    padding: 16,
  },
  optimalPeriodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  optimalPeriodLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  optimalPeriodValue: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
  },
  optimalPeriodPrice: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '700',
    color: '#FF5722',
  },
  optimalPeriodReason: {
    marginTop: 8,
  },
  optimalPeriodReasonLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  optimalPeriodReasonText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    lineHeight: 22,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    marginBottom: 24,
    ...theme.shadows.sm,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF5722',
  },
  tabText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  activeTabText: {
    color: '#FF5722',
    fontWeight: '600',
  },
});

export default MarketPriceAnalysisScreen;
