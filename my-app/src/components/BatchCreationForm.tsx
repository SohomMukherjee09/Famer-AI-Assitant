import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';
import QRCodeGenerator from './QRCodeGenerator';

interface BatchCreationFormProps {
  cropId: number;
  cropName: string;
  farmerAddress: string;
  onCreateBatch: (batchData: {
    quantity: string;
    initialLocation: string;
    additionalInfo: string;
  }) => Promise<{ batchId: string; batchCode: string } | null>;
  onClose: () => void;
}

const BatchCreationForm: React.FC<BatchCreationFormProps> = ({
  cropId,
  cropName,
  farmerAddress,
  onCreateBatch,
  onClose
}) => {
  const [quantity, setQuantity] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [additionalInfo, setAdditionalInfo] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBatch, setCreatedBatch] = useState<{ batchId: string; batchCode: string } | null>(null);

  const handleSubmit = async () => {
    if (!quantity || !location) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await onCreateBatch({
        quantity,
        initialLocation: location,
        additionalInfo
      });

      if (result) {
        setCreatedBatch(result);
        Alert.alert(
          'Success',
          `Batch created successfully with ID: ${result.batchId}`,
          [{ text: 'OK' }]
        );
      }
    } catch (err: any) {
      console.error('Error creating batch:', err);
      setError(err.message || 'Failed to create batch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Batch for Supply Chain</Text>
      </View>

      <View style={styles.cropInfo}>
        <Text style={styles.cropName}>{cropName}</Text>
        <Text style={styles.cropId}>Crop ID: {cropId}</Text>
      </View>

      {!createdBatch ? (
        <View style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Quantity (kg) *</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Enter quantity in kg"
              keyboardType="numeric"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Initial Location *</Text>
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="Enter harvest location"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Additional Information</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={additionalInfo}
              onChangeText={setAdditionalInfo}
              placeholder="Enter any additional information about this batch"
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Ionicons name="cube-outline" size={20} color="white" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Create Batch</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.successContainer}>
          <View style={styles.successHeader}>
            <Ionicons name="checkmark-circle" size={60} color={theme.colors.success} />
            <Text style={styles.successTitle}>Batch Created!</Text>
            <Text style={styles.successText}>
              Your batch has been created successfully. Use this QR code for supply chain tracking.
            </Text>
          </View>

          <QRCodeGenerator
            value={createdBatch.batchCode}
            title="Batch Tracking Code"
            description="Scan this code to track this batch through the supply chain"
          />

          <View style={styles.batchDetails}>
            <Text style={styles.batchDetailLabel}>Batch ID:</Text>
            <Text style={styles.batchDetailValue}>{createdBatch.batchId}</Text>
            
            <Text style={styles.batchDetailLabel}>Batch Code:</Text>
            <Text style={styles.batchDetailValue}>{createdBatch.batchCode}</Text>
            
            <Text style={styles.batchDetailLabel}>Quantity:</Text>
            <Text style={styles.batchDetailValue}>{quantity} kg</Text>
            
            <Text style={styles.batchDetailLabel}>Location:</Text>
            <Text style={styles.batchDetailValue}>{location}</Text>
          </View>

          <TouchableOpacity style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButton: {
    padding: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 10,
  },
  cropInfo: {
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  cropName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  cropId: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  form: {
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.error}20`,
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  errorText: {
    color: theme.colors.error,
    marginLeft: 8,
    flex: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    padding: 15,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  successContainer: {
    alignItems: 'center',
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 10,
    marginBottom: 10,
  },
  successText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  batchDetails: {
    width: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    padding: 15,
    marginTop: 20,
    marginBottom: 20,
  },
  batchDetailLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 5,
  },
  batchDetailValue: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: 15,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  doneButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    padding: 15,
    width: '100%',
    alignItems: 'center',
  },
  doneButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default BatchCreationForm;
