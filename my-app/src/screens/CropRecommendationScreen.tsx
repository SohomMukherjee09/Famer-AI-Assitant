import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
  Image,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import API_BASE_URL from '../config/api';
import theme from '../theme/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

interface CropSuggestionResponse {
  suggested_crops: string;
  city?: string;
}

// Platform detection for responsive design
const isWeb = Platform.OS === 'web';

// Soil testing methods data
const soilTestingMethods = [
  {
    id: '1',
    title: 'pH Testing',
    description: 'Measure the acidity or alkalinity of your soil',
    steps: [
      'Purchase a soil pH test kit from a garden center or online',
      'Collect soil samples from different areas of your field (4-6 inches deep)',
      'Mix the samples together and remove any debris',
      'Follow the instructions on your test kit (typically involves mixing soil with provided solution)',
      'Compare the color change to the provided chart to determine pH level'
    ],
    icon: 'flask-outline',
    normalRange: '6.0 - 7.5 for most crops'
  },
  {
    id: '2',
    title: 'NPK Testing',
    description: 'Test for Nitrogen (N), Phosphorus (P), and Potassium (K) levels',
    steps: [
      'Purchase an NPK soil test kit from an agricultural supply store',
      'Collect soil samples from different areas of your field',
      'Mix the samples and follow the kit instructions for each nutrient test',
      'Compare results with the color charts provided in the kit',
      'Record the values for entering into the crop recommendation system'
    ],
    icon: 'leaf-outline',
    normalRange: 'N: 40-80 ppm, P: 20-40 ppm, K: 150-250 ppm'
  },
  {
    id: '3',
    title: 'Professional Soil Testing',
    description: 'Send samples to a professional lab for comprehensive analysis',
    steps: [
      'Contact your local agricultural extension office for testing services',
      'Collect multiple soil samples from your field (8-10 samples)',
      'Mix samples thoroughly and allow to dry if necessary',
      'Package according to lab instructions and send for analysis',
      'Receive detailed report with nutrient levels and recommendations'
    ],
    icon: 'analytics-outline',
    normalRange: 'Varies by crop and region'
  }
];

// Helper function to get recommended crops for each month
const getRecommendedCropsForMonth = (month: string) => {
  // This would ideally come from an API or database
  // For now, using mock data
  const cropCalendar: Record<string, Array<{name: string, color: string}>> = {
    'Jan': [
      { name: 'Wheat', color: theme.colors.success },
      { name: 'Mustard', color: theme.colors.warning },
      { name: 'Peas', color: theme.colors.error },
    ],
    'Feb': [
      { name: 'Wheat', color: theme.colors.warning },
      { name: 'Mustard', color: theme.colors.error },
      { name: 'Barley', color: theme.colors.success },
    ],
    'Mar': [
      { name: 'Barley', color: theme.colors.warning },
      { name: 'Maize', color: theme.colors.success },
      { name: 'Sunflower', color: theme.colors.success },
    ],
    'Apr': [
      { name: 'Maize', color: theme.colors.warning },
      { name: 'Sunflower', color: theme.colors.warning },
      { name: 'Cotton', color: theme.colors.success },
    ],
    'May': [
      { name: 'Cotton', color: theme.colors.warning },
      { name: 'Rice', color: theme.colors.success },
      { name: 'Soybean', color: theme.colors.success },
    ],
    'Jun': [
      { name: 'Rice', color: theme.colors.warning },
      { name: 'Soybean', color: theme.colors.warning },
      { name: 'Groundnut', color: theme.colors.success },
    ],
    'Jul': [
      { name: 'Rice', color: theme.colors.warning },
      { name: 'Soybean', color: theme.colors.warning },
      { name: 'Groundnut', color: theme.colors.warning },
    ],
    'Aug': [
      { name: 'Rice', color: theme.colors.error },
      { name: 'Soybean', color: theme.colors.error },
      { name: 'Groundnut', color: theme.colors.warning },
    ],
    'Sep': [
      { name: 'Maize', color: theme.colors.success },
      { name: 'Groundnut', color: theme.colors.error },
      { name: 'Potato', color: theme.colors.success },
    ],
    'Oct': [
      { name: 'Maize', color: theme.colors.warning },
      { name: 'Potato', color: theme.colors.warning },
      { name: 'Wheat', color: theme.colors.success },
    ],
    'Nov': [
      { name: 'Wheat', color: theme.colors.warning },
      { name: 'Potato', color: theme.colors.error },
      { name: 'Mustard', color: theme.colors.success },
    ],
    'Dec': [
      { name: 'Wheat', color: theme.colors.warning },
      { name: 'Mustard', color: theme.colors.warning },
      { name: 'Peas', color: theme.colors.success },
    ],
  };

  return cropCalendar[month] || [];
};

// Helper function to get estimated yields
const getEstimatedYields = () => {
  // This would ideally be calculated based on soil data and crop type
  // For now, using mock data
  return [
    { name: 'Rice', yield: 4.5, unit: 'tons', yieldPercentage: 90 },
    { name: 'Wheat', yield: 3.2, unit: 'tons', yieldPercentage: 64 },
    { name: 'Maize', yield: 5.8, unit: 'tons', yieldPercentage: 100 },
    { name: 'Soybean', yield: 2.4, unit: 'tons', yieldPercentage: 48 },
    { name: 'Cotton', yield: 1.8, unit: 'tons', yieldPercentage: 36 },
  ];
};

// Helper function to get crop comparison data
const getCropComparisonData = () => {
  // This would ideally come from an API or database
  // For now, using mock data
  return [
    { name: 'Rice', waterNeeds: 5, growthPeriod: '120-150 days', yieldPotential: 4, marketValue: '₹1800-2200/q' },
    { name: 'Wheat', waterNeeds: 3, growthPeriod: '100-130 days', yieldPotential: 3, marketValue: '₹2000-2400/q' },
    { name: 'Maize', waterNeeds: 4, growthPeriod: '90-120 days', yieldPotential: 5, marketValue: '₹1600-2000/q' },
    { name: 'Soybean', waterNeeds: 3, growthPeriod: '90-120 days', yieldPotential: 3, marketValue: '₹3800-4200/q' },
    { name: 'Cotton', waterNeeds: 4, growthPeriod: '150-180 days', yieldPotential: 4, marketValue: '₹5500-6500/q' },
  ];
};

const CropRecommendationScreen: React.FC = () => {
  // State with TypeScript types
  const [N, setN] = useState<string>('');
  const [P, setP] = useState<string>('');
  const [K, setK] = useState<string>('');
  const [pH, setPH] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [cropSuggestion, setCropSuggestion] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [expandedMethod, setExpandedMethod] = useState<string | null>(null);
  const [showSoilTestingInfo, setShowSoilTestingInfo] = useState<boolean>(false);
  const [showSeasonalCalendar, setShowSeasonalCalendar] = useState<boolean>(false);
  const [showYieldEstimator, setShowYieldEstimator] = useState<boolean>(false);
  const [fieldSize, setFieldSize] = useState<string>('');
  // Will implement crop selection in future updates
  const [showCropComparison, setShowCropComparison] = useState<boolean>(false);

  // Disease identification states
  const [showDiseaseIdentifier, setShowDiseaseIdentifier] = useState<boolean>(false);
  const [diseaseImage, setDiseaseImage] = useState<string | null>(null);
  const [diseaseResult, setDiseaseResult] = useState<any>(null);
  const [diseaseLoading, setDiseaseLoading] = useState<boolean>(false);

  // Fetch crop suggestion
  const getCropSuggestion = async () => {
    if (!N || !P || !K || !pH) {
      setError('Please fill in all soil nutrient fields');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/crop-suggestion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: location || 'default', // Use location if provided, otherwise default
          N: parseInt(N),
          P: parseInt(P),
          K: parseInt(K),
          pH: parseFloat(pH),
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to get crop suggestion');
      }

      const data: CropSuggestionResponse = await res.json();
      setCropSuggestion(data.suggested_crops);
      setShowResults(true); // Show results section after successful API call
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Toggle soil testing method expansion
  const toggleMethodExpansion = (id: string) => {
    setExpandedMethod(expandedMethod === id ? null : id);
  };

  // Open soil testing labs map
  const openSoilTestingLabsMap = () => {
    Linking.openURL('https://www.google.com/maps/search/soil+testing+labs+near+me');
  };

  // Image picker for disease identification
  const pickDiseaseImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        // Using Images media type
        mediaTypes: 'Images' as any,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setDiseaseImage(result.assets[0].uri);
        setDiseaseResult(null);
      }
    } catch (err) {
      console.error('Error picking image:', err);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Take photo for disease identification
  const takeDiseasePhoto = async () => {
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
        setDiseaseImage(result.assets[0].uri);
        setDiseaseResult(null);
      }
    } catch (err) {
      console.error('Error taking photo:', err);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  // Analyze disease image
  const analyzeDiseaseImage = async () => {
    if (!diseaseImage) {
      Alert.alert('No image', 'Please select or take a photo first');
      return;
    }

    setDiseaseLoading(true);

    try {
      // Mock API call - in a real app, this would call your backend
      // const formData = new FormData();
      // formData.append('image', { uri: diseaseImage, name: 'disease.jpg', type: 'image/jpeg' });
      // const response = await fetch(`${API_BASE_URL}/analyze-disease`, {
      //   method: 'POST',
      //   body: formData,
      // });
      // const data = await response.json();

      // For demo purposes, using mock data
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API delay

      const mockResults = {
        diseaseName: 'Leaf Blight',
        confidence: 92,
        affectedPart: 'Leaf',
        description: 'Yellow to brown lesions with concentric rings, starting from leaf tips and margins.',
        cause: 'Fungal infection (Alternaria spp.)',
        severity: 'Moderate',
        treatment: 'Apply copper-based fungicide. Remove and destroy infected leaves.',
        prevention: 'Crop rotation, adequate plant spacing, avoid overhead irrigation.',
        impact: 'Can reduce yield by 20-30% if left untreated.',
      };

      setDiseaseResult(mockResults);
    } catch (err) {
      console.error('Error analyzing image:', err);
      Alert.alert('Error', 'Failed to analyze image');
    } finally {
      setDiseaseLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primaryLight]}
        style={styles.header}
      >
        <Animated.View entering={FadeIn.duration(800)}>
          <Text style={styles.title}>Crop Recommendation</Text>
          <Text style={styles.subtitle}>Get personalized crop suggestions based on soil conditions</Text>
        </Animated.View>
      </LinearGradient>

      {/* Soil Testing Information Card */}
      <Animated.View entering={FadeInDown.delay(100).duration(800)}>
        <Card style={styles.formCard}>
          <View style={styles.cardHeaderContainer}>
            <Ionicons name="flask" size={24} color={theme.colors.primary} />
            <Text style={styles.sectionTitle}>Soil Testing Options</Text>
          </View>

          <Text style={styles.infoText}>
            Accurate soil data is essential for proper crop recommendations. You can test your soil using DIY methods or professional services.
          </Text>

          <View style={styles.buttonContainer}>
            <Button
              title={showSoilTestingInfo ? "Hide Testing Methods" : "Show Testing Methods"}
              onPress={() => setShowSoilTestingInfo(!showSoilTestingInfo)}
              variant="outline"
              icon={showSoilTestingInfo ? "chevron-up-outline" : "chevron-down-outline"}
              style={styles.actionButton}
            />
            <Button
              title="Find Testing Labs"
              onPress={openSoilTestingLabsMap}
              variant="secondary"
              icon="location-outline"
              style={styles.actionButton}
            />
          </View>

          {showSoilTestingInfo && (
            <Animated.View entering={FadeInDown.duration(400)} style={styles.methodsContainer}>
              {soilTestingMethods.map((method) => (
                <View key={method.id} style={styles.methodCard}>
                  <TouchableOpacity
                    style={styles.methodHeader}
                    onPress={() => toggleMethodExpansion(method.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.methodTitleContainer}>
                      <Ionicons name={method.icon as any} size={24} color={theme.colors.primary} style={styles.methodIcon} />
                      <View>
                        <Text style={styles.methodTitle}>{method.title}</Text>
                        <Text style={styles.methodDescription}>{method.description}</Text>
                      </View>
                    </View>
                    <Ionicons
                      name={expandedMethod === method.id ? "chevron-up-outline" : "chevron-down-outline"}
                      size={20}
                      color={theme.colors.textSecondary}
                    />
                  </TouchableOpacity>

                  {expandedMethod === method.id && (
                    <Animated.View entering={FadeInDown.duration(300)} style={styles.methodDetails}>
                      <Text style={styles.methodSubtitle}>Normal Range:</Text>
                      <Text style={styles.methodText}>{method.normalRange}</Text>

                      <Text style={styles.methodSubtitle}>Steps:</Text>
                      {method.steps.map((step, index) => (
                        <View key={index} style={styles.stepContainer}>
                          <Text style={styles.stepNumber}>{index + 1}</Text>
                          <Text style={styles.stepText}>{step}</Text>
                        </View>
                      ))}
                    </Animated.View>
                  )}
                </View>
              ))}
            </Animated.View>
          )}
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(800)}>
        <Card style={styles.formCard}>
          <View style={styles.cardHeaderContainer}>
            <Ionicons name="nutrition-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.sectionTitle}>Soil Nutrients</Text>
          </View>

          <Text style={styles.infoText}>
            Enter your soil test results below to get personalized crop recommendations.
          </Text>

          <View style={styles.soilInputsGrid}>
            <View style={styles.soilInputContainer}>
              <Input
                label="Nitrogen (N)"
                value={N}
                onChangeText={setN}
                placeholder="e.g. 50"
                keyboardType="numeric"
                icon="leaf-outline"
              />
            </View>
            <View style={styles.soilInputContainer}>
              <Input
                label="Phosphorus (P)"
                value={P}
                onChangeText={setP}
                placeholder="e.g. 30"
                keyboardType="numeric"
                icon="leaf-outline"
              />
            </View>
            <View style={styles.soilInputContainer}>
              <Input
                label="Potassium (K)"
                value={K}
                onChangeText={setK}
                placeholder="e.g. 20"
                keyboardType="numeric"
                icon="leaf-outline"
              />
            </View>
            <View style={styles.soilInputContainer}>
              <Input
                label="pH Level"
                value={pH}
                onChangeText={setPH}
                placeholder="e.g. 6.5"
                keyboardType="decimal-pad"
                icon="flask-outline"
              />
            </View>
            <View style={styles.soilInputContainer}>
              <Input
                label="Location"
                value={location}
                onChangeText={setLocation}
                placeholder="e.g. Mumbai"
                icon="location-outline"
              />
            </View>
            <View style={styles.soilInputContainer}>
              <Input
                label="Field Size (acres)"
                value={fieldSize}
                onChangeText={setFieldSize}
                placeholder="e.g. 5"
                keyboardType="decimal-pad"
                icon="resize-outline"
              />
            </View>
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          <Button
            title="Get Crop Recommendations"
            onPress={getCropSuggestion}
            loading={loading}
            disabled={loading || !N || !P || !K || !pH}
            icon="nutrition-outline"
            style={styles.submitButton}
          />

          <View style={styles.featureButtonsContainer}>
            <TouchableOpacity
              style={styles.featureButton}
              onPress={() => setShowSeasonalCalendar(!showSeasonalCalendar)}
            >
              <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.featureButtonText}>
                {showSeasonalCalendar ? 'Hide Planting Calendar' : 'Show Planting Calendar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureButton}
              onPress={() => setShowYieldEstimator(!showYieldEstimator)}
            >
              <Ionicons name="calculator-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.featureButtonText}>
                {showYieldEstimator ? 'Hide Yield Estimator' : 'Show Yield Estimator'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureButton}
              onPress={() => setShowCropComparison(!showCropComparison)}
            >
              <Ionicons name="git-compare-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.featureButtonText}>
                {showCropComparison ? 'Hide Crop Comparison' : 'Compare Crops'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureButton}
              onPress={() => setShowDiseaseIdentifier(!showDiseaseIdentifier)}
            >
              <Ionicons name="scan-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.featureButtonText}>
                {showDiseaseIdentifier ? 'Hide Disease Identifier' : 'Identify Crop Disease'}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>
      </Animated.View>

      {/* Seasonal Planting Calendar */}
      {showSeasonalCalendar && (
        <Animated.View entering={FadeInDown.delay(300).duration(800)}>
          <Card style={styles.formCard}>
            <View style={styles.cardHeaderContainer}>
              <Ionicons name="calendar" size={24} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>Seasonal Planting Calendar</Text>
            </View>

            <Text style={styles.infoText}>
              Optimal planting times for common crops based on seasonal patterns.
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.calendarContainer}>
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => (
                <View key={month} style={styles.monthColumn}>
                  <View style={[styles.monthHeader, index % 2 === 0 ? styles.evenMonth : styles.oddMonth]}>
                    <Text style={styles.monthText}>{month}</Text>
                  </View>
                  <View style={styles.cropTimelineContainer}>
                    {getRecommendedCropsForMonth(month).map((crop) => (
                      <View key={`${month}-${crop.name}`} style={[styles.cropTimeline, { backgroundColor: crop.color }]}>
                        <Text style={styles.cropTimelineText}>{crop.name}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.legendContainer}>
              <Text style={styles.legendTitle}>Legend:</Text>
              <View style={styles.legendItems}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: theme.colors.success }]} />
                  <Text style={styles.legendText}>Planting</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: theme.colors.warning }]} />
                  <Text style={styles.legendText}>Growing</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: theme.colors.error }]} />
                  <Text style={styles.legendText}>Harvesting</Text>
                </View>
              </View>
            </View>
          </Card>
        </Animated.View>
      )}

      {/* Yield Estimator */}
      {showYieldEstimator && fieldSize && (
        <Animated.View entering={FadeInDown.delay(300).duration(800)}>
          <Card style={styles.formCard}>
            <View style={styles.cardHeaderContainer}>
              <Ionicons name="calculator" size={24} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>Yield Estimator</Text>
            </View>

            <Text style={styles.infoText}>
              Estimated crop yields based on your soil data and field size of {fieldSize} acres.
            </Text>

            <View style={styles.yieldContainer}>
              {getEstimatedYields().map((crop, index) => (
                <View key={index} style={styles.yieldItem}>
                  <View style={styles.yieldHeader}>
                    <Ionicons name="leaf" size={20} color={theme.colors.success} />
                    <Text style={styles.yieldCropName}>{crop.name}</Text>
                  </View>
                  <View style={styles.yieldBarContainer}>
                    <View style={[styles.yieldBar, { width: `${crop.yieldPercentage}%` }]} />
                  </View>
                  <Text style={styles.yieldValue}>{crop.yield} {crop.unit}/acre</Text>
                  <Text style={styles.yieldTotal}>Total: {(crop.yield * parseFloat(fieldSize)).toFixed(1)} {crop.unit}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.yieldDisclaimer}>
              Note: Actual yields may vary based on farming practices, weather conditions, and other factors.
            </Text>
          </Card>
        </Animated.View>
      )}

      {/* Disease Identifier */}
      {showDiseaseIdentifier && (
        <Animated.View entering={FadeInDown.delay(300).duration(800)}>
          <Card style={styles.formCard}>
            <View style={styles.cardHeaderContainer}>
              <Ionicons name="scan" size={24} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>Crop Disease Identifier</Text>
            </View>

            <Text style={styles.infoText}>
              Upload or take a photo of your crop to identify potential diseases and get treatment recommendations.
            </Text>

            <View style={styles.diseaseImageContainer}>
              {diseaseImage ? (
                <Image source={{ uri: diseaseImage }} style={styles.diseaseImage} resizeMode="cover" />
              ) : (
                <View style={styles.diseaseImagePlaceholder}>
                  <Ionicons name="leaf-outline" size={60} color={theme.colors.border} />
                  <Text style={styles.diseaseImagePlaceholderText}>No image selected</Text>
                </View>
              )}
            </View>

            <View style={styles.diseaseButtonsContainer}>
              <TouchableOpacity style={styles.diseaseButton} onPress={takeDiseasePhoto}>
                <Ionicons name="camera-outline" size={20} color={theme.colors.card} />
                <Text style={styles.diseaseButtonText}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.diseaseButton} onPress={pickDiseaseImage}>
                <Ionicons name="image-outline" size={20} color={theme.colors.card} />
                <Text style={styles.diseaseButtonText}>Upload Image</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.diseaseButton, (!diseaseImage || diseaseLoading) && styles.disabledButton]}
                onPress={analyzeDiseaseImage}
                disabled={!diseaseImage || diseaseLoading}
              >
                <Ionicons name="search-outline" size={20} color={theme.colors.card} />
                <Text style={styles.diseaseButtonText}>
                  {diseaseLoading ? 'Analyzing...' : 'Analyze Image'}
                </Text>
              </TouchableOpacity>
            </View>

            {diseaseLoading && (
              <View style={styles.diseaseLoadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.diseaseLoadingText}>Analyzing image...</Text>
              </View>
            )}

            {diseaseResult && !diseaseLoading && (
              <View style={styles.diseaseResultContainer}>
                <View style={styles.diseaseResultHeader}>
                  <Ionicons name="alert-circle" size={24} color={theme.colors.warning} />
                  <Text style={styles.diseaseResultTitle}>{diseaseResult.diseaseName}</Text>
                  <View style={styles.confidenceBadge}>
                    <Text style={styles.confidenceText}>{diseaseResult.confidence}% match</Text>
                  </View>
                </View>

                <View style={styles.diseaseInfoGrid}>
                  <View style={styles.diseaseInfoItem}>
                    <Text style={styles.diseaseInfoLabel}>Affected Part:</Text>
                    <Text style={styles.diseaseInfoValue}>{diseaseResult.affectedPart}</Text>
                  </View>

                  <View style={styles.diseaseInfoItem}>
                    <Text style={styles.diseaseInfoLabel}>Cause:</Text>
                    <Text style={styles.diseaseInfoValue}>{diseaseResult.cause}</Text>
                  </View>

                  <View style={styles.diseaseInfoItem}>
                    <Text style={styles.diseaseInfoLabel}>Severity:</Text>
                    <Text style={styles.diseaseInfoValue}>{diseaseResult.severity}</Text>
                  </View>

                  <View style={styles.diseaseInfoItem}>
                    <Text style={styles.diseaseInfoLabel}>Impact on Yield:</Text>
                    <Text style={styles.diseaseInfoValue}>{diseaseResult.impact}</Text>
                  </View>
                </View>

                <View style={styles.diseaseDescriptionContainer}>
                  <Text style={styles.diseaseDescriptionLabel}>Description:</Text>
                  <Text style={styles.diseaseDescriptionText}>{diseaseResult.description}</Text>
                </View>

                <View style={styles.diseaseTreatmentContainer}>
                  <Text style={styles.diseaseTreatmentLabel}>Recommended Treatment:</Text>
                  <Text style={styles.diseaseTreatmentText}>{diseaseResult.treatment}</Text>
                </View>

                <View style={styles.diseasePreventionContainer}>
                  <Text style={styles.diseasePreventionLabel}>Prevention:</Text>
                  <Text style={styles.diseasePreventionText}>{diseaseResult.prevention}</Text>
                </View>
              </View>
            )}
          </Card>
        </Animated.View>
      )}

      {/* Crop Comparison */}
      {showCropComparison && (
        <Animated.View entering={FadeInDown.delay(300).duration(800)}>
          <Card style={styles.formCard}>
            <View style={styles.cardHeaderContainer}>
              <Ionicons name="git-compare" size={24} color={theme.colors.primary} />
              <Text style={styles.sectionTitle}>Crop Comparison</Text>
            </View>

            <Text style={styles.infoText}>
              Compare different crops to make informed planting decisions.
            </Text>

            <View style={styles.comparisonContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.comparisonTable}>
                  {/* Table Header */}
                  <View style={styles.comparisonHeaderRow}>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Crop</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Water Needs</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Growth Period</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Yield Potential</Text>
                    </View>
                    <View style={styles.comparisonHeaderCell}>
                      <Text style={styles.comparisonHeaderText}>Market Value</Text>
                    </View>
                  </View>

                  {/* Table Rows */}
                  {getCropComparisonData().map((crop, index) => (
                    <View key={index} style={[styles.comparisonRow, index % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                      <View style={styles.comparisonCell}>
                        <Text style={styles.comparisonCropName}>{crop.name}</Text>
                      </View>
                      <View style={styles.comparisonCell}>
                        <View style={styles.ratingContainer}>
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <Ionicons
                              key={rating}
                              name="water"
                              size={14}
                              color={rating <= crop.waterNeeds ? theme.colors.primary : theme.colors.border}
                            />
                          ))}
                        </View>
                      </View>
                      <View style={styles.comparisonCell}>
                        <Text style={styles.comparisonText}>{crop.growthPeriod}</Text>
                      </View>
                      <View style={styles.comparisonCell}>
                        <View style={styles.ratingContainer}>
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <Ionicons
                              key={rating}
                              name="star"
                              size={14}
                              color={rating <= crop.yieldPotential ? theme.colors.warning : theme.colors.border}
                            />
                          ))}
                        </View>
                      </View>
                      <View style={styles.comparisonCell}>
                        <Text style={styles.comparisonText}>{crop.marketValue}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          </Card>
        </Animated.View>
      )}

      {/* Crop Suggestion Result */}
      {showResults && (
        <Animated.View entering={FadeInDown.delay(400).duration(800)}>
          {loading ? (
            <Card style={styles.resultCard}>
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Animated.View entering={FadeInDown.delay(300).duration(500)}>
                  <Text style={styles.loadingText}>Analyzing soil data...</Text>
                </Animated.View>
                <Animated.View entering={FadeInDown.delay(600).duration(500)}>
                  <View style={styles.loadingSteps}>
                    <View style={[styles.loadingStep, styles.loadingStepActive]}>
                      <Text style={styles.loadingStepText}>Analyzing Nutrients</Text>
                    </View>
                    <View style={[styles.loadingStep, styles.loadingStepPending]}>
                      <Text style={styles.loadingStepText}>Checking Climate</Text>
                    </View>
                    <View style={[styles.loadingStep, styles.loadingStepPending]}>
                      <Text style={styles.loadingStepText}>Finding Matches</Text>
                    </View>
                  </View>
                </Animated.View>
              </View>
            </Card>
          ) : cropSuggestion ? (
            <Animated.View entering={FadeInDown.duration(800)}>
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.primaryDark]}
                style={styles.resultHeaderBanner}
              >
                <Ionicons name="trophy" size={60} color="#FFD700" style={styles.resultTrophyIcon} />
                <Text style={styles.resultBannerTitle}>Crop Recommendations</Text>
                <Text style={styles.resultBannerSubtitle}>
                  Based on your soil analysis {location ? `in ${location}` : ''}
                </Text>
              </LinearGradient>

              <Card style={styles.resultCard}>
                <View style={styles.soilSummaryContainer}>
                  <Text style={styles.soilSummaryTitle}>Your Soil Profile</Text>
                  <View style={styles.soilMetricsContainer}>
                    <View style={styles.soilMetricItem}>
                      <View style={[styles.soilMetricIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                        <Text style={[styles.soilMetricIconText, { color: theme.colors.primary }]}>N</Text>
                      </View>
                      <Text style={styles.soilMetricValue}>{N}</Text>
                      <Text style={styles.soilMetricLabel}>Nitrogen</Text>
                    </View>

                    <View style={styles.soilMetricItem}>
                      <View style={[styles.soilMetricIcon, { backgroundColor: theme.colors.success + '20' }]}>
                        <Text style={[styles.soilMetricIconText, { color: theme.colors.success }]}>P</Text>
                      </View>
                      <Text style={styles.soilMetricValue}>{P}</Text>
                      <Text style={styles.soilMetricLabel}>Phosphorus</Text>
                    </View>

                    <View style={styles.soilMetricItem}>
                      <View style={[styles.soilMetricIcon, { backgroundColor: theme.colors.warning + '20' }]}>
                        <Text style={[styles.soilMetricIconText, { color: theme.colors.warning }]}>K</Text>
                      </View>
                      <Text style={styles.soilMetricValue}>{K}</Text>
                      <Text style={styles.soilMetricLabel}>Potassium</Text>
                    </View>

                    <View style={styles.soilMetricItem}>
                      <View style={[styles.soilMetricIcon, { backgroundColor: theme.colors.info + '20' }]}>
                        <Text style={[styles.soilMetricIconText, { color: theme.colors.info }]}>pH</Text>
                      </View>
                      <Text style={styles.soilMetricValue}>{pH}</Text>
                      <Text style={styles.soilMetricLabel}>pH Level</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.divider} />

                <Text style={styles.topRecommendationTitle}>Top Recommendations</Text>

                <View style={styles.cropCardsContainer}>
                  {cropSuggestion.split(',').map((crop, index) => {
                    // Generate random mock data for each crop
                    const suitabilityScore = 85 + Math.floor(Math.random() * 15);
                    const growthDays = 90 + Math.floor(Math.random() * 60);
                    const waterNeeds = ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)];
                    const profitPotential = ['₹₹', '₹₹₹', '₹₹₹₹'][Math.floor(Math.random() * 3)];

                    return (
                      <Animated.View
                        key={index}
                        entering={FadeInDown.delay(index * 200).duration(500)}
                        style={styles.cropCardWrapper}
                      >
                        <LinearGradient
                          colors={index === 0 ?
                            [theme.colors.success, theme.colors.primary] :
                            [theme.colors.card, theme.colors.card]}
                          start={{x: 0, y: 0}}
                          end={{x: 1, y: 1}}
                          style={[styles.cropCard, index === 0 && styles.topCropCard]}
                        >
                          {index === 0 && (
                            <View style={styles.bestMatchBadge}>
                              <Text style={styles.bestMatchText}>Best Match</Text>
                            </View>
                          )}

                          <View style={styles.cropCardHeader}>
                            <View style={styles.cropIconContainer}>
                              <Ionicons
                                name={index === 0 ? "trophy" : "leaf"}
                                size={28}
                                color={index === 0 ? "#FFD700" : theme.colors.success}
                              />
                            </View>
                            <Text style={[styles.cropCardTitle, index === 0 && styles.topCropCardTitle]}>
                              {crop.trim()}
                            </Text>
                          </View>

                          <View style={styles.cropCardDetails}>
                            <View style={styles.cropDetailItem}>
                              <Ionicons name="thumbs-up" size={16} color={theme.colors.primary} />
                              <Text style={styles.cropDetailText}>
                                <Text style={styles.cropDetailHighlight}>{suitabilityScore}%</Text> Suitability
                              </Text>
                            </View>

                            <View style={styles.cropDetailItem}>
                              <Ionicons name="calendar" size={16} color={theme.colors.primary} />
                              <Text style={styles.cropDetailText}>
                                <Text style={styles.cropDetailHighlight}>{growthDays}</Text> Days to Harvest
                              </Text>
                            </View>

                            <View style={styles.cropDetailItem}>
                              <Ionicons name="water" size={16} color={theme.colors.primary} />
                              <Text style={styles.cropDetailText}>
                                <Text style={styles.cropDetailHighlight}>{waterNeeds}</Text> Water Needs
                              </Text>
                            </View>

                            <View style={styles.cropDetailItem}>
                              <Ionicons name="cash" size={16} color={theme.colors.primary} />
                              <Text style={styles.cropDetailText}>
                                <Text style={styles.cropDetailHighlight}>{profitPotential}</Text> Profit Potential
                              </Text>
                            </View>
                          </View>

                          <TouchableOpacity style={styles.cropCardButton}>
                            <Text style={styles.cropCardButtonText}>View Details</Text>
                            <Ionicons name="arrow-forward" size={16} color={theme.colors.primary} />
                          </TouchableOpacity>
                        </LinearGradient>
                      </Animated.View>
                    );
                  })}
                </View>

                <View style={styles.infoContainer}>
                  <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
                  <Text style={styles.contentInfoText}>
                    These recommendations are based on your soil composition {location ? `and climate data for ${location}` : ''}. For best results, consider your local growing season.
                  </Text>
                </View>

                <View style={styles.actionButtonsContainer}>
                  <Button
                    title="Start Over"
                    onPress={() => {
                      setN('');
                      setP('');
                      setK('');
                      setPH('');
                      setLocation('');
                      setFieldSize('');
                      setCropSuggestion(null);
                      setShowResults(false);
                      // Reset other states as needed
                    }}
                    variant="outline"
                    icon="refresh-outline"
                    style={styles.actionButton}
                  />

                  <Button
                    title="Save Results"
                    onPress={() => Alert.alert('Success', 'Results saved successfully!')}
                    variant="primary"
                    icon="save-outline"
                    style={styles.actionButton}
                  />

                  <Button
                    title="Share"
                    onPress={() => Alert.alert('Share', 'Sharing functionality will be available soon!')}
                    variant="secondary"
                    icon="share-social-outline"
                    style={styles.actionButton}
                  />
                </View>
              </Card>
            </Animated.View>
          ) : (
            <Card style={styles.resultCard}>
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle-outline" size={40} color={theme.colors.error} />
                <Text style={styles.errorText}>Unable to get recommendations. Please try again.</Text>
              </View>
            </Card>
          )}
        </Animated.View>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>Farmer Assistant © 2025</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    padding: theme.spacing.xl,
    borderBottomLeftRadius: theme.borderRadius.xl,
    borderBottomRightRadius: theme.borderRadius.xl,
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: '700',
    color: theme.colors.card,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.card,
    opacity: 0.9,
    textAlign: 'center',
    marginHorizontal: theme.spacing.lg,
  },
  formCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  cardHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
    marginBottom: 0,
  },
  infoText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: isWeb ? 'row' : 'column',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  methodsContainer: {
    marginTop: theme.spacing.md,
  },
  methodCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  methodTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  methodIcon: {
    marginRight: theme.spacing.md,
  },
  methodTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
  },
  methodDescription: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  methodDetails: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  methodSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  methodText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.colors.primary,
    color: theme.colors.card,
    textAlign: 'center',
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600',
    marginRight: theme.spacing.sm,
    lineHeight: 22,
    overflow: 'hidden',
  },
  stepText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text,
    flex: 1,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 0,
  },
  soilInputsGrid: {
    flexDirection: isWeb ? 'row' : 'column',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  soilInputContainer: {
    width: isWeb ? '48%' : '100%',
    marginBottom: theme.spacing.md,
  },
  featureButtonsContainer: {
    marginTop: theme.spacing.md,
  },
  featureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
  },
  featureButtonText: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  error: {
    color: theme.colors.error,
    fontSize: theme.typography.fontSizes.sm,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  submitButton: {
    marginTop: theme.spacing.sm,
  },
  resultCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    ...theme.shadows.md,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  // Enhanced result styles
  resultHeaderBanner: {
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  resultTrophyIcon: {
    marginBottom: theme.spacing.sm,
  },
  resultBannerTitle: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: '700',
    color: theme.colors.card,
    textAlign: 'center',
  },
  resultBannerSubtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.card,
    opacity: 0.9,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
  },
  soilSummaryContainer: {
    marginBottom: theme.spacing.lg,
  },
  soilSummaryTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  soilMetricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  soilMetricItem: {
    alignItems: 'center',
    width: '23%',
    marginBottom: theme.spacing.sm,
  },
  soilMetricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  soilMetricIconText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '700',
  },
  soilMetricValue: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '700',
    color: theme.colors.text,
  },
  soilMetricLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md,
  },
  topRecommendationTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  cropCardsContainer: {
    marginBottom: theme.spacing.md,
  },
  cropCardWrapper: {
    marginBottom: theme.spacing.md,
  },
  cropCard: {
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.card,
    ...theme.shadows.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  topCropCard: {
    borderColor: theme.colors.success,
    ...theme.shadows.md,
  },
  bestMatchBadge: {
    position: 'absolute',
    top: -10,
    right: 10,
    backgroundColor: theme.colors.success,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.sm,
  },
  bestMatchText: {
    color: theme.colors.card,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '700',
  },
  cropCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  cropIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
    ...theme.shadows.sm,
  },
  cropCardTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  topCropCardTitle: {
    color: theme.colors.card,
  },
  cropCardDetails: {
    marginBottom: theme.spacing.md,
  },
  cropDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cropDetailText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  cropDetailHighlight: {
    fontWeight: '700',
    color: theme.colors.primary,
  },
  cropCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    marginTop: theme.spacing.xs,
  },
  cropCardButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: '600',
    marginRight: theme.spacing.xs,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  // Loading animation styles
  loadingSteps: {
    marginTop: theme.spacing.lg,
    width: '100%',
  },
  loadingStep: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingStepActive: {
    backgroundColor: theme.colors.primary + '20',
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
  },
  loadingStepPending: {
    backgroundColor: theme.colors.border + '20',
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.border,
  },
  loadingStepText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  errorContainer: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.error,
    textAlign: 'center',
  },
  actionContainer: {
    marginTop: theme.spacing.md,
    alignItems: 'center',
  },
  actionButton: {
    minWidth: 100,
    flex: 1,
    marginHorizontal: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  infoContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'flex-start',
  },
  contentInfoText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  // Calendar styles
  calendarContainer: {
    marginVertical: theme.spacing.md,
  },
  monthColumn: {
    width: 120,
    marginRight: theme.spacing.xs,
  },
  monthHeader: {
    padding: theme.spacing.sm,
    alignItems: 'center',
    borderTopLeftRadius: theme.borderRadius.md,
    borderTopRightRadius: theme.borderRadius.md,
  },
  evenMonth: {
    backgroundColor: theme.colors.primary,
  },
  oddMonth: {
    backgroundColor: theme.colors.primaryLight,
  },
  monthText: {
    color: theme.colors.card,
    fontWeight: '600',
    fontSize: theme.typography.fontSizes.md,
  },
  cropTimelineContainer: {
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderBottomLeftRadius: theme.borderRadius.md,
    borderBottomRightRadius: theme.borderRadius.md,
    minHeight: 150,
  },
  cropTimeline: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.sm,
  },
  cropTimelineText: {
    color: theme.colors.card,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
  },
  legendContainer: {
    marginTop: theme.spacing.md,
  },
  legendTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: theme.spacing.xs,
  },
  legendText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text,
  },
  // Yield estimator styles
  yieldContainer: {
    marginVertical: theme.spacing.md,
  },
  yieldItem: {
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  yieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  yieldCropName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  yieldBarContainer: {
    height: 10,
    backgroundColor: theme.colors.border,
    borderRadius: 5,
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
  },
  yieldBar: {
    height: '100%',
    backgroundColor: theme.colors.success,
    borderRadius: 5,
  },
  yieldValue: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    fontWeight: '500',
  },
  yieldTotal: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  yieldDisclaimer: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  // Crop comparison styles
  comparisonContainer: {
    marginVertical: theme.spacing.md,
  },
  comparisonTable: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  comparisonHeaderRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
  },
  comparisonHeaderCell: {
    padding: theme.spacing.sm,
    width: 120,
    alignItems: 'center',
  },
  comparisonHeaderText: {
    color: theme.colors.card,
    fontWeight: '600',
    fontSize: theme.typography.fontSizes.sm,
    textAlign: 'center',
  },
  comparisonRow: {
    flexDirection: 'row',
  },
  evenRow: {
    backgroundColor: theme.colors.background,
  },
  oddRow: {
    backgroundColor: theme.colors.border + '20', // Adding transparency to border color
  },
  comparisonCell: {
    padding: theme.spacing.sm,
    width: 120,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  comparisonCropName: {
    fontWeight: '500',
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text,
  },
  comparisonText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text,
    textAlign: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
  },
  // Disease identifier styles
  diseaseImageContainer: {
    alignItems: 'center',
    marginVertical: theme.spacing.md,
  },
  diseaseImage: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.md,
  },
  diseaseImagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  diseaseImagePlaceholderText: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  diseaseButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
    flexWrap: 'wrap',
  },
  diseaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    flex: 1,
    marginHorizontal: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    minWidth: 100,
  },
  diseaseButtonText: {
    color: theme.colors.card,
    marginLeft: theme.spacing.xs,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
  },
  disabledButton: {
    backgroundColor: theme.colors.border,
    opacity: 0.7,
  },
  diseaseLoadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  diseaseLoadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  diseaseResultContainer: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: theme.spacing.md,
  },
  diseaseResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  diseaseResultTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  confidenceBadge: {
    backgroundColor: theme.colors.success + '20',
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  confidenceText: {
    color: theme.colors.success,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '600',
  },
  diseaseInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.md,
  },
  diseaseInfoItem: {
    width: '50%',
    marginBottom: theme.spacing.sm,
  },
  diseaseInfoLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  diseaseInfoValue: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    fontWeight: '500',
  },
  diseaseDescriptionContainer: {
    marginBottom: theme.spacing.md,
  },
  diseaseDescriptionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  diseaseDescriptionText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    lineHeight: 22,
  },
  diseaseTreatmentContainer: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.success + '10',
    borderRadius: theme.borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.success,
  },
  diseaseTreatmentLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  diseaseTreatmentText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    lineHeight: 22,
  },
  diseasePreventionContainer: {
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.info + '10',
    borderRadius: theme.borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.info,
  },
  diseasePreventionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  diseasePreventionText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    lineHeight: 22,
  },
  footer: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  footerText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
});

export default CropRecommendationScreen;