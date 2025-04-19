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
} from 'react-native';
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

const CropRecommendationScreen: React.FC = () => {
  // State with TypeScript types
  const [N, setN] = useState<string>('');
  const [P, setP] = useState<string>('');
  const [K, setK] = useState<string>('');
  const [pH, setPH] = useState<string>('');
  const [cropSuggestion, setCropSuggestion] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [expandedMethod, setExpandedMethod] = useState<string | null>(null);
  const [showSoilTestingInfo, setShowSoilTestingInfo] = useState<boolean>(false);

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
          city: 'default', // Using a default value since location is no longer required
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

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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
        </Card>
      </Animated.View>

      {/* Crop Suggestion Result */}
      {showResults && (
        <Animated.View entering={FadeInDown.delay(400).duration(800)}>
          <Card title="Recommended Crops" style={styles.resultCard}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Analyzing soil data...</Text>
              </View>
            ) : cropSuggestion ? (
              <>
                <LinearGradient
                  colors={[theme.colors.primaryLighter, theme.colors.background]}
                  style={styles.resultGradient}
                >
                  <View style={styles.resultHeader}>
                    <Ionicons name="ribbon" size={40} color={theme.colors.primary} style={styles.resultHeaderIcon} />
                    <Text style={styles.resultHeaderText}>Best Match for Your Soil</Text>
                  </View>

                  <View style={styles.cropListContainer}>
                    {cropSuggestion.split(',').map((crop, index) => (
                      <View key={index} style={styles.cropItem}>
                        <Ionicons name="leaf" size={24} color={theme.colors.success} style={styles.cropItemIcon} />
                        <Text style={styles.cropItemText}>{crop.trim()}</Text>
                      </View>
                    ))}
                  </View>
                </LinearGradient>

                <View style={styles.infoContainer}>
                  <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
                  <Text style={styles.contentInfoText}>
                    These recommendations are based on your soil composition. For best results, consider your local climate and growing season.
                  </Text>
                </View>

                <View style={styles.actionContainer}>
                  <Button
                    title="Start Over"
                    onPress={() => {
                      setN('');
                      setP('');
                      setK('');
                      setPH('');
                      setCropSuggestion(null);
                      setShowResults(false);
                    }}
                    variant="outline"
                    icon="refresh-outline"
                    style={styles.actionButton}
                  />
                </View>
              </>
            ) : (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle-outline" size={40} color={theme.colors.error} />
                <Text style={styles.errorText}>Unable to get recommendations. Please try again.</Text>
              </View>
            )}
          </Card>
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
  resultGradient: {
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  resultHeaderIcon: {
    marginRight: theme.spacing.md,
  },
  resultHeaderText: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '700',
    color: theme.colors.text,
  },
  cropListContainer: {
    marginLeft: theme.spacing.md,
  },
  cropItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  cropItemIcon: {
    marginRight: theme.spacing.md,
  },
  cropItemText: {
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.text,
    flex: 1,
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
    minWidth: 150,
    marginBottom: isWeb ? 0 : theme.spacing.sm,
    marginRight: isWeb ? theme.spacing.sm : 0,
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