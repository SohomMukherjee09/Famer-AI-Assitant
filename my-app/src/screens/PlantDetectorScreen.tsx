import React, { useState, useRef } from 'react';
import axios from 'axios';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, ActivityIndicator, SafeAreaView, Alert, Platform, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import theme from '../theme/theme';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import DiseaseDetailCard from '../components/DiseaseDetailCard';

interface DiagnosisItem {
  text: string;
  date: string;
  language: string;
}

interface TreatmentPlan {
  diseaseName: string;
  severity: 'low' | 'medium' | 'high';
  organicTreatments: string[];
  chemicalTreatments: string[];
  preventiveMeasures: string[];
  recoveryTimeline: string;
}

interface ExpandedState {
  [key: number]: boolean;
}

const PlantDetectorScreen: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<string>('');
  const [language, setLanguage] = useState<string>('English');
  const [history, setHistory] = useState<DiagnosisItem[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [expandedDiagnoses, setExpandedDiagnoses] = useState<ExpandedState>({});
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan | null>(null);
  const [showTreatmentPlan, setShowTreatmentPlan] = useState<boolean>(false);
  // Audio state removed for web compatibility

  // Request camera permissions
  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera permissions to use this feature');
      return false;
    }
    return true;
  };

  // Take a photo with the camera
  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
        setError('');
      }
    } catch (err) {
      console.error('Error taking photo:', err);
      setError('Failed to take photo');
    }
  };

  // Pick an image from the gallery
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
        setError('');
      }
    } catch (err) {
      console.error('Error picking image:', err);
      setError('Failed to pick image');
    }
  };

  // Classify the image
  const handleClassify = async () => {
    if (!image) {
      setError('Please select or take a plant image');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Create form data
      const formData = new FormData();
      const filename = image.split('/').pop() || 'image.jpg';
      const fileType = filename.split('.').pop()?.toLowerCase() || 'jpg';

      // Handle image data differently based on platform
      if (Platform.OS === 'web') {
        try {
          // For web, we need to fetch the image as a blob
          if (image.startsWith('data:')) {
            // Handle base64 data URLs
            const contentType = image.split(';')[0].split(':')[1];
            const blob = base64ToBlob(image, contentType);
            formData.append('image', blob, filename); // Use 'image' as the field name
          } else {
            // Handle regular URLs
            const response = await fetch(image);
            const blob = await response.blob();
            formData.append('image', blob, filename); // Use 'image' as the field name
          }
        } catch (fetchError) {
          console.error('Error preparing image:', fetchError);
          throw new Error(`Failed to process image: ${fetchError.message}`);
        }
      } else {
        // For native platforms
        // @ts-ignore - FormData in React Native works differently than in web
        formData.append('image', { // Use 'image' as the field name
          uri: Platform.OS === 'android' ? `file://${image}` : image,
          name: filename,
          type: `image/${fileType}`,
        });
      }

      // Add language parameter
      formData.append('language', language);

      // Debug information
      console.log('Sending request with:', {
        language,
        imageType: typeof image,
        imageLength: image ? image.length : 0,
        imageStartsWith: image ? image.substring(0, 30) + '...' : 'null',
        hasImageField: true, // We've added the image field
        platform: Platform.OS
      });

      // Send request to backend
      const backendUrl = Platform.OS === 'web' ? 'http://localhost:8000' : 'http://10.0.2.2:8000';
      const response = await axios.post(`${backendUrl}/classify`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept': 'application/json',
        },
        timeout: 60000, // Increased timeout to 60 seconds
      });

      const { diagnosis: diagnosisText, audio, treatment_plan } = response.data;
      setDiagnosis(diagnosisText);

      // Audio functionality
      if (audio) {
        setAudioUrl(`data:audio/mp3;base64,${audio}`);
      }

      // Process treatment plan if available
      if (treatment_plan) {
        // Generate mock treatment plan data (in a real app, this would come from the backend)
        generateTreatmentPlan(diagnosisText);
      } else {
        // Generate mock treatment plan for demo purposes
        generateTreatmentPlan(diagnosisText);
      }

      // Add to history
      const newHistoryItem: DiagnosisItem = {
        text: diagnosisText,
        date: new Date().toLocaleString(),
        language: language,
      };

      setHistory([newHistoryItem, ...history.slice(0, 4)]);
    } catch (err: any) {
      console.error('Error classifying image:', err);
      let errorMessage = 'Classification failed';

      if (err.response) {
        // Server responded with an error
        console.log('Server error response:', err.response.data);

        // Handle validation errors (422)
        if (err.response.status === 422 && err.response.data?.detail) {
          const details = err.response.data.detail;
          if (Array.isArray(details)) {
            // Format FastAPI validation errors
            const validationErrors = details.map(detail =>
              `${detail.loc.join('.')} - ${detail.msg}`
            ).join('; ');
            errorMessage = `Validation error: ${validationErrors}`;
          } else {
            errorMessage = `Validation error: ${details}`;
          }
        } else {
          errorMessage += `: ${err.response.data?.detail || err.response.data?.message || err.message || 'Unknown error'}`;
        }
      } else if (err.request) {
        // Request was made but no response
        errorMessage += ': No response from server. Please check your connection.';
      } else {
        // Error in setting up the request
        errorMessage += `: ${err.message || 'Unknown error'}`;
      }

      setError(errorMessage);

      // Try fallback to simple text classification if available
      if (image && err.response?.status === 422) {
        try {
          console.log('Attempting fallback text-based classification...');
          const backendUrl = Platform.OS === 'web' ? 'http://localhost:8000' : 'http://10.0.2.2:8000';
          const fallbackResponse = await axios.post(`${backendUrl}/text-classify`, {
            text: 'plant disease',
            language: language
          });

          if (fallbackResponse.data && fallbackResponse.data.diagnosis) {
            const fallbackDiagnosis = fallbackResponse.data.diagnosis;
            setDiagnosis(fallbackDiagnosis);
            setError('Image processing failed, showing general information instead.');

            // Add to history
            const newHistoryItem: DiagnosisItem = {
              text: fallbackDiagnosis,
              date: new Date().toLocaleString(),
              language: language,
            };

            setHistory([newHistoryItem, ...history.slice(0, 4)]);
          }
        } catch (fallbackErr) {
          console.error('Fallback classification failed:', fallbackErr);
          // Keep the original error message
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Clear history
  const handleClearHistory = () => {
    setHistory([]);
    setAudioUrl(null);
  };

  // Toggle expanded state for history items
  const toggleExpand = (index: number) => {
    setExpandedDiagnoses((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // Generate a mock treatment plan based on the diagnosis
  const generateTreatmentPlan = (diagnosisText: string) => {
    // Extract disease name from diagnosis (in a real app, this would be more sophisticated)
    const diseaseName = diagnosisText.split('.')[0] || 'Plant Disease';

    // Generate random severity
    const severities: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
    const severity = severities[Math.floor(Math.random() * severities.length)];

    // Create mock treatment plan
    const plan: TreatmentPlan = {
      diseaseName,
      severity,
      organicTreatments: [
        'Apply neem oil spray weekly to affected areas',
        'Use compost tea as a natural fungicide',
        'Introduce beneficial insects like ladybugs to control pests'
      ],
      chemicalTreatments: [
        'Apply copper-based fungicide for severe infections',
        'Use insecticidal soap for pest control',
        'Consider systemic fungicides only if organic methods fail'
      ],
      preventiveMeasures: [
        'Ensure proper spacing between plants for air circulation',
        'Water at the base of plants to keep foliage dry',
        'Rotate crops annually to prevent disease buildup in soil',
        'Remove and destroy infected plant material'
      ],
      recoveryTimeline: 'With proper treatment, expect visible improvement within 2-3 weeks. Complete recovery may take 4-6 weeks depending on severity.'
    };

    setTreatmentPlan(plan);
  };

  // Show treatment plan modal
  const handleShowTreatmentPlan = () => {
    setShowTreatmentPlan(true);
  };

  // Hide treatment plan modal
  const handleCloseTreatmentPlan = () => {
    setShowTreatmentPlan(false);
  };

  // Helper function to convert base64 to blob (for web)
  const base64ToBlob = (base64: string, contentType: string = ''): Blob => {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);

      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: contentType });
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.primaryDark, theme.colors.primary]}
        style={styles.headerGradient}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.header}>
          <Text style={styles.title}>Plant Disease Detector</Text>
          <Text style={styles.subtitle}>Upload a plant image to identify diseases</Text>
        </Animated.View>

        {/* Image Selection */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.imageSection}>
          {image ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: image }} style={styles.imagePreview} />
              <TouchableOpacity style={styles.changeImageButton} onPress={pickImage}>
                <Ionicons name="refresh-outline" size={20} color="white" />
                <Text style={styles.changeImageText}>Change Image</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imageSelectionContainer}>
              <TouchableOpacity style={styles.imagePickerButton} onPress={takePhoto}>
                <Ionicons name="camera-outline" size={32} color={theme.colors.primary} />
                <Text style={styles.imagePickerText}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
                <Ionicons name="image-outline" size={32} color={theme.colors.primary} />
                <Text style={styles.imagePickerText}>Choose from Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {/* Language Selection */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.languageSection}>
          <Text style={styles.sectionTitle}>Diagnosis Language</Text>
          <View style={styles.languageButtons}>
            {['English', 'Hindi', 'Bengali'].map((lang) => (
              <TouchableOpacity
                key={lang}
                style={[
                  styles.languageButton,
                  language === lang && styles.languageButtonActive,
                ]}
                onPress={() => setLanguage(lang)}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    language === lang && styles.languageButtonTextActive,
                  ]}
                >
                  {lang}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Classify Button */}
        <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.classifySection}>
          <TouchableOpacity
            style={[styles.classifyButton, loading && styles.classifyButtonDisabled]}
            onPress={handleClassify}
            disabled={loading || !image}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Ionicons name="search-outline" size={24} color="white" style={styles.classifyIcon} />
                <Text style={styles.classifyText}>Analyze Plant</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Debug button - only visible in development */}
          {__DEV__ && (
            <TouchableOpacity
              style={styles.debugButton}
              onPress={async () => {
                try {
                  const backendUrl = Platform.OS === 'web' ? 'http://localhost:8000' : 'http://10.0.2.2:8000';
                  const response = await axios.get(`${backendUrl}/health`);
                  Alert.alert('API Status', `Server is ${response.data?.status || 'running'} (${response.status})`);
                } catch (err: any) {
                  Alert.alert('API Error', `Failed to connect: ${err.message}`);
                }
              }}
            >
              <Ionicons name="bug-outline" size={16} color={theme.colors.text} style={styles.debugIcon} />
              <Text style={styles.debugText}>Check API</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Error Message */}
        {error ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={24} color={theme.colors.error} style={styles.errorIcon} />
            <Text style={styles.errorText}>{error}</Text>
          </Animated.View>
        ) : null}

        {/* Diagnosis Result */}
        {diagnosis ? (
          <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <Ionicons name="leaf-outline" size={24} color={theme.colors.primary} style={styles.resultIcon} />
              <Text style={styles.resultTitle}>Diagnosis Result</Text>
            </View>
            <Text style={styles.diagnosisText}>{diagnosis}</Text>

            {treatmentPlan && (
              <TouchableOpacity
                style={styles.treatmentButton}
                onPress={handleShowTreatmentPlan}
              >
                <Ionicons name="medkit-outline" size={20} color="white" style={styles.treatmentIcon} />
                <Text style={styles.treatmentButtonText}>View Treatment Plan</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        ) : null}

        {/* Treatment Plan Modal */}
        {treatmentPlan && (
          <Modal
            visible={showTreatmentPlan}
            transparent={true}
            animationType="slide"
            onRequestClose={handleCloseTreatmentPlan}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <DiseaseDetailCard
                  diseaseName={treatmentPlan.diseaseName}
                  severity={treatmentPlan.severity}
                  organicTreatments={treatmentPlan.organicTreatments}
                  chemicalTreatments={treatmentPlan.chemicalTreatments}
                  preventiveMeasures={treatmentPlan.preventiveMeasures}
                  recoveryTimeline={treatmentPlan.recoveryTimeline}
                  onClose={handleCloseTreatmentPlan}
                />
              </View>
            </View>
          </Modal>
        )}

        {/* History Section */}
        <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Previous Diagnoses</Text>
            <TouchableOpacity onPress={() => setShowHistory(!showHistory)}>
              <Text style={styles.toggleHistoryText}>
                {showHistory ? 'Hide History' : 'Show History'}
              </Text>
            </TouchableOpacity>
          </View>

          {showHistory && (
            <View style={styles.historyList}>
              {history.length > 0 ? (
                history.map((item, idx) => (
                  <View key={idx} style={styles.historyItem}>
                    <View style={styles.historyItemHeader}>
                      <Text style={styles.historyItemTitle}>Diagnosis #{idx + 1}</Text>
                      <TouchableOpacity onPress={() => toggleExpand(idx)}>
                        <Text style={styles.expandCollapseText}>
                          {expandedDiagnoses[idx] ? 'Collapse' : 'Expand'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.historyItemDate}>{item.date} • {item.language}</Text>
                    <Text style={styles.historyItemText} numberOfLines={expandedDiagnoses[idx] ? undefined : 3}>
                      {item.text}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyHistoryText}>No previous diagnoses</Text>
              )}

              {history.length > 0 && (
                <TouchableOpacity style={styles.clearHistoryButton} onPress={handleClearHistory}>
                  <Ionicons name="trash-outline" size={20} color="white" style={styles.clearHistoryIcon} />
                  <Text style={styles.clearHistoryText}>Clear History</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    zIndex: -1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingTop: 20,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 8,
  },
  imageSection: {
    marginBottom: 24,
  },
  imageSelectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    ...theme.shadows.md,
  },
  imagePickerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    width: '45%',
  },
  imagePickerText: {
    marginTop: 8,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    ...theme.shadows.md,
  },
  imagePreview: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  changeImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
  },
  changeImageText: {
    color: 'white',
    marginLeft: 8,
    fontWeight: '500',
  },
  languageSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    ...theme.shadows.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: theme.colors.text,
  },
  languageButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  languageButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  languageButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  languageButtonText: {
    color: theme.colors.text,
    fontWeight: '500',
  },
  languageButtonTextActive: {
    color: 'white',
  },
  classifySection: {
    marginBottom: 24,
  },
  classifyButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.md,
  },
  classifyButtonDisabled: {
    backgroundColor: theme.colors.textLight,
  },
  classifyIcon: {
    marginRight: 8,
  },
  classifyText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginVertical: 16,
  },
  errorIcon: {
    marginRight: 8,
  },
  errorText: {
    color: theme.colors.error,
    flex: 1,
  },
  resultContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    ...theme.shadows.md,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultIcon: {
    marginRight: 8,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  diagnosisText: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
  },
  historySection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    ...theme.shadows.md,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  toggleHistoryText: {
    color: theme.colors.primary,
    fontWeight: '500',
  },
  historyList: {
    marginTop: 8,
  },
  historyItem: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  historyItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  expandCollapseText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  historyItemDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  historyItemText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  emptyHistoryText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    padding: 16,
  },
  clearHistoryButton: {
    backgroundColor: theme.colors.error,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  clearHistoryIcon: {
    marginRight: 8,
  },
  clearHistoryText: {
    color: 'white',
    fontWeight: '500',
  },
  debugButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
  },
  debugIcon: {
    marginRight: 4,
  },
  debugText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  treatmentButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  treatmentIcon: {
    marginRight: 8,
  },
  treatmentButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 500,
  },
});

export default PlantDetectorScreen;
