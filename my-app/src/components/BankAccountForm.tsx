import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import theme from '../theme/theme';
import { BankAccountDetails, fetchBankAccountDetails, saveBankAccountDetails } from '../services/GovernmentService';

interface BankAccountFormProps {
  onSave?: () => void;
}

const BankAccountForm: React.FC<BankAccountFormProps> = ({ onSave }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [formData, setFormData] = useState<BankAccountDetails>({
    accountHolderName: '',
    accountNumber: '',
    bankName: '',
    ifscCode: '',
    branch: '',
    accountType: 'Savings',
    kycVerified: false,
    aadhaarLinked: false,
    panNumber: '',
    mobileNumber: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Load existing bank account details
  useEffect(() => {
    const loadBankAccountDetails = async () => {
      try {
        setLoading(true);
        const details = await fetchBankAccountDetails();
        if (details) {
          setFormData(details);
          setIsEditing(false);
        } else {
          setIsEditing(true);
        }
      } catch (error) {
        console.error('Error loading bank account details:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBankAccountDetails();
  }, []);

  // Handle form input changes
  const handleChange = (field: keyof BankAccountDetails, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when field is edited
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  // Validate form data
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.accountHolderName.trim()) {
      newErrors.accountHolderName = 'Account holder name is required';
    }

    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = 'Account number is required';
    } else if (!/^\d{9,18}$/.test(formData.accountNumber)) {
      newErrors.accountNumber = 'Account number must be 9-18 digits';
    }

    if (!formData.bankName.trim()) {
      newErrors.bankName = 'Bank name is required';
    }

    if (!formData.ifscCode.trim()) {
      newErrors.ifscCode = 'IFSC code is required';
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
      newErrors.ifscCode = 'Invalid IFSC code format';
    }

    if (!formData.branch.trim()) {
      newErrors.branch = 'Branch name is required';
    }

    if (formData.panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panNumber)) {
      newErrors.panNumber = 'Invalid PAN number format';
    }

    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Mobile number must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      const success = await saveBankAccountDetails(formData);
      if (success) {
        Alert.alert('Success', 'Bank account details saved successfully');
        setIsEditing(false);
        if (onSave) {
          onSave();
        }
      } else {
        Alert.alert('Error', 'Failed to save bank account details');
      }
    } catch (error) {
      console.error('Error saving bank account details:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading bank account details...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(400)} style={styles.formContainer}>
          {/* Form Header */}
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.primaryDark]}
            style={styles.formHeader}
          >
            <Ionicons name="card-outline" size={24} color="white" />
            <Text style={styles.formTitle}>Bank Account Details</Text>
            {!isEditing && (
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Ionicons name="create-outline" size={20} color="white" />
              </TouchableOpacity>
            )}
          </LinearGradient>

          {/* Form Fields */}
          <View style={styles.formFields}>
            {/* Account Holder Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Account Holder Name</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.accountHolderName ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.accountHolderName}
                onChangeText={(value) => handleChange('accountHolderName', value)}
                placeholder="Enter account holder name"
                editable={isEditing}
              />
              {errors.accountHolderName ? (
                <Text style={styles.errorText}>{errors.accountHolderName}</Text>
              ) : null}
            </View>

            {/* Account Number */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Account Number</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.accountNumber ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.accountNumber}
                onChangeText={(value) => handleChange('accountNumber', value)}
                placeholder="Enter account number"
                keyboardType="numeric"
                editable={isEditing}
              />
              {errors.accountNumber ? (
                <Text style={styles.errorText}>{errors.accountNumber}</Text>
              ) : null}
            </View>

            {/* Bank Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Bank Name</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.bankName ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.bankName}
                onChangeText={(value) => handleChange('bankName', value)}
                placeholder="Enter bank name"
                editable={isEditing}
              />
              {errors.bankName ? (
                <Text style={styles.errorText}>{errors.bankName}</Text>
              ) : null}
            </View>

            {/* IFSC Code */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>IFSC Code</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.ifscCode ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.ifscCode}
                onChangeText={(value) => handleChange('ifscCode', value.toUpperCase())}
                placeholder="Enter IFSC code"
                autoCapitalize="characters"
                editable={isEditing}
              />
              {errors.ifscCode ? (
                <Text style={styles.errorText}>{errors.ifscCode}</Text>
              ) : null}
            </View>

            {/* Branch */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Branch</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.branch ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.branch}
                onChangeText={(value) => handleChange('branch', value)}
                placeholder="Enter branch name"
                editable={isEditing}
              />
              {errors.branch ? (
                <Text style={styles.errorText}>{errors.branch}</Text>
              ) : null}
            </View>

            {/* Account Type */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Account Type</Text>
              <View style={styles.accountTypeContainer}>
                {['Savings', 'Current', 'Other'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.accountTypeButton,
                      formData.accountType === type && styles.selectedAccountType,
                      !isEditing && styles.disabledButton,
                    ]}
                    onPress={() => isEditing && handleChange('accountType', type as any)}
                    disabled={!isEditing}
                  >
                    <Text
                      style={[
                        styles.accountTypeText,
                        formData.accountType === type && styles.selectedAccountTypeText,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* PAN Number */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>PAN Number (Optional)</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.panNumber ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.panNumber}
                onChangeText={(value) => handleChange('panNumber', value.toUpperCase())}
                placeholder="Enter PAN number"
                autoCapitalize="characters"
                editable={isEditing}
              />
              {errors.panNumber ? (
                <Text style={styles.errorText}>{errors.panNumber}</Text>
              ) : null}
            </View>

            {/* Mobile Number */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Mobile Number</Text>
              <TextInput
                style={[
                  styles.input,
                  errors.mobileNumber ? styles.inputError : null,
                  !isEditing && styles.disabledInput,
                ]}
                value={formData.mobileNumber}
                onChangeText={(value) => handleChange('mobileNumber', value)}
                placeholder="Enter mobile number"
                keyboardType="phone-pad"
                editable={isEditing}
              />
              {errors.mobileNumber ? (
                <Text style={styles.errorText}>{errors.mobileNumber}</Text>
              ) : null}
            </View>

            {/* KYC Verified */}
            <View style={styles.switchGroup}>
              <Text style={styles.switchLabel}>KYC Verified</Text>
              <Switch
                value={formData.kycVerified}
                onValueChange={(value) => isEditing && handleChange('kycVerified', value)}
                trackColor={{ false: '#d1d1d1', true: theme.colors.primaryLight }}
                thumbColor={formData.kycVerified ? theme.colors.primary : '#f4f3f4'}
                disabled={!isEditing}
              />
            </View>

            {/* Aadhaar Linked */}
            <View style={styles.switchGroup}>
              <Text style={styles.switchLabel}>Aadhaar Linked</Text>
              <Switch
                value={formData.aadhaarLinked}
                onValueChange={(value) => isEditing && handleChange('aadhaarLinked', value)}
                trackColor={{ false: '#d1d1d1', true: theme.colors.primaryLight }}
                thumbColor={formData.aadhaarLinked ? theme.colors.primary : '#f4f3f4'}
                disabled={!isEditing}
              />
            </View>

            {/* Form Actions */}
            {isEditing && (
              <View style={styles.formActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    fetchBankAccountDetails().then(details => {
                      if (details) {
                        setFormData(details);
                      }
                      setIsEditing(false);
                      setErrors({});
                    });
                  }}
                  disabled={saving}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSubmit}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <>
                      <Ionicons name="save-outline" size={18} color="white" style={styles.saveIcon} />
                      <Text style={styles.saveButtonText}>Save</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Verification Status */}
        {!isEditing && (
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.verificationCard}>
            <Text style={styles.verificationTitle}>Verification Status</Text>
            <View style={styles.verificationItem}>
              <View style={styles.verificationStatus}>
                <Ionicons
                  name={formData.kycVerified ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={formData.kycVerified ? theme.colors.success : theme.colors.error}
                />
                <Text style={styles.verificationText}>KYC Verification</Text>
              </View>
              <Text
                style={[
                  styles.statusText,
                  { color: formData.kycVerified ? theme.colors.success : theme.colors.error },
                ]}
              >
                {formData.kycVerified ? 'Verified' : 'Not Verified'}
              </Text>
            </View>
            <View style={styles.verificationItem}>
              <View style={styles.verificationStatus}>
                <Ionicons
                  name={formData.aadhaarLinked ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={formData.aadhaarLinked ? theme.colors.success : theme.colors.error}
                />
                <Text style={styles.verificationText}>Aadhaar Linking</Text>
              </View>
              <Text
                style={[
                  styles.statusText,
                  { color: formData.aadhaarLinked ? theme.colors.success : theme.colors.error },
                ]}
              >
                {formData.aadhaarLinked ? 'Linked' : 'Not Linked'}
              </Text>
            </View>
            <View style={styles.verificationItem}>
              <View style={styles.verificationStatus}>
                <Ionicons
                  name={formData.panNumber ? 'checkmark-circle' : 'alert-circle'}
                  size={20}
                  color={formData.panNumber ? theme.colors.success : theme.colors.warning}
                />
                <Text style={styles.verificationText}>PAN Verification</Text>
              </View>
              <Text
                style={[
                  styles.statusText,
                  {
                    color: formData.panNumber
                      ? theme.colors.success
                      : theme.colors.warning,
                  },
                ]}
              >
                {formData.panNumber ? 'Verified' : 'Not Provided'}
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Information Note */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={24} color={theme.colors.info} style={styles.infoIcon} />
          <Text style={styles.infoText}>
            Your bank account details are required for direct benefit transfers of government subsidies and scheme benefits.
            Ensure all information is accurate and up-to-date.
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    ...theme.shadows.md,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 12,
    flex: 1,
  },
  editButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  formFields: {
    padding: 16,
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
    padding: 12,
    fontSize: 16,
    color: theme.colors.text,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  disabledInput: {
    backgroundColor: '#f5f5f5',
    color: theme.colors.textSecondary,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 12,
    marginTop: 4,
  },
  accountTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  accountTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  selectedAccountType: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  disabledButton: {
    opacity: 0.7,
  },
  accountTypeText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  selectedAccountTypeText: {
    color: 'white',
    fontWeight: '600',
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    color: theme.colors.text,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cancelButtonText: {
    fontSize: 16,
    color: theme.colors.text,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveIcon: {
    marginRight: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  verificationCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...theme.shadows.md,
  },
  verificationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 16,
  },
  verificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  verificationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verificationText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
});

export default BankAccountForm;
