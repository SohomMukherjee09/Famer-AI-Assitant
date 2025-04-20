import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import theme from '../theme/theme';
import { checkLoanEligibility } from '../services/GovernmentService';

const loanTypes = [
  { id: 'Crop Loan', name: 'Crop Loan', icon: 'leaf-outline' },
  { id: 'Equipment Loan', name: 'Equipment Loan', icon: 'construct-outline' },
  { id: 'Land Development', name: 'Land Development', icon: 'earth-outline' },
  { id: 'Farm Mechanization', name: 'Farm Mechanization', icon: 'cog-outline' },
  { id: 'Other', name: 'Other Loan', icon: 'cash-outline' },
];

const LoanEligibilityChecker: React.FC = () => {
  const [selectedLoanType, setSelectedLoanType] = useState<string>('');
  const [loanAmount, setLoanAmount] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [eligibilityResult, setEligibilityResult] = useState<{
    eligible: boolean;
    maxAmount?: number;
    interestRate?: number;
    reason?: string;
    subsidyEligible?: boolean;
    subsidyAmount?: number;
  } | null>(null);

  // Handle loan type selection
  const handleLoanTypeSelect = (loanType: string) => {
    setSelectedLoanType(loanType);
    setEligibilityResult(null);
  };

  // Handle loan amount input
  const handleLoanAmountChange = (value: string) => {
    // Allow only numbers
    if (/^\d*$/.test(value)) {
      setLoanAmount(value);
      setEligibilityResult(null);
    }
  };

  // Check eligibility
  const handleCheckEligibility = async () => {
    if (!selectedLoanType) {
      setError('Please select a loan type');
      return;
    }

    if (!loanAmount || parseInt(loanAmount) <= 0) {
      setError('Please enter a valid loan amount');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const result = await checkLoanEligibility(selectedLoanType, parseInt(loanAmount));
      setEligibilityResult(result);
    } catch (err) {
      console.error('Error checking loan eligibility:', err);
      setError('Failed to check eligibility. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  // Get loan type icon
  const getLoanTypeIcon = (loanTypeId: string) => {
    const loanType = loanTypes.find(type => type.id === loanTypeId);
    return loanType ? loanType.icon : 'cash-outline';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInDown.duration(400)} style={styles.card}>
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.primaryDark]}
          style={styles.cardHeader}
        >
          <Ionicons name="calculator-outline" size={24} color="white" />
          <Text style={styles.cardTitle}>Loan Eligibility Checker</Text>
        </LinearGradient>

        <View style={styles.cardContent}>
          <Text style={styles.sectionTitle}>Select Loan Type</Text>
          <View style={styles.loanTypesContainer}>
            {loanTypes.map((loanType) => (
              <TouchableOpacity
                key={loanType.id}
                style={[
                  styles.loanTypeButton,
                  selectedLoanType === loanType.id && styles.selectedLoanType,
                ]}
                onPress={() => handleLoanTypeSelect(loanType.id)}
              >
                <Ionicons
                  name={loanType.icon as any}
                  size={24}
                  color={selectedLoanType === loanType.id ? 'white' : theme.colors.primary}
                  style={styles.loanTypeIcon}
                />
                <Text
                  style={[
                    styles.loanTypeText,
                    selectedLoanType === loanType.id && styles.selectedLoanTypeText,
                  ]}
                >
                  {loanType.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Enter Loan Amount</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.amountInput}
              value={loanAmount}
              onChangeText={handleLoanAmountChange}
              placeholder="Enter amount"
              keyboardType="numeric"
              maxLength={10}
            />
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={18} color={theme.colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.checkButton}
            onPress={handleCheckEligibility}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Ionicons name="search-outline" size={18} color="white" style={styles.checkButtonIcon} />
                <Text style={styles.checkButtonText}>Check Eligibility</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>

      {eligibilityResult && (
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Ionicons
              name={eligibilityResult.eligible ? 'checkmark-circle' : 'close-circle'}
              size={28}
              color={eligibilityResult.eligible ? theme.colors.success : theme.colors.error}
            />
            <Text
              style={[
                styles.resultTitle,
                { color: eligibilityResult.eligible ? theme.colors.success : theme.colors.error },
              ]}
            >
              {eligibilityResult.eligible ? 'Eligible for Loan' : 'Not Eligible'}
            </Text>
          </View>

          {!eligibilityResult.eligible && eligibilityResult.reason && (
            <View style={styles.resultItem}>
              <Text style={styles.resultLabel}>Reason:</Text>
              <Text style={styles.resultValue}>{eligibilityResult.reason}</Text>
            </View>
          )}

          {eligibilityResult.eligible && (
            <>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>Loan Type:</Text>
                <View style={styles.loanTypeTag}>
                  <Ionicons
                    name={getLoanTypeIcon(selectedLoanType) as any}
                    size={16}
                    color={theme.colors.primary}
                    style={styles.loanTypeTagIcon}
                  />
                  <Text style={styles.loanTypeTagText}>{selectedLoanType}</Text>
                </View>
              </View>

              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>Requested Amount:</Text>
                <Text style={styles.resultValue}>{formatCurrency(parseInt(loanAmount))}</Text>
              </View>

              {eligibilityResult.maxAmount && (
                <View style={styles.resultItem}>
                  <Text style={styles.resultLabel}>Maximum Eligible Amount:</Text>
                  <Text style={styles.resultValue}>{formatCurrency(eligibilityResult.maxAmount)}</Text>
                </View>
              )}

              {eligibilityResult.interestRate && (
                <View style={styles.resultItem}>
                  <Text style={styles.resultLabel}>Interest Rate:</Text>
                  <Text style={styles.resultValue}>{eligibilityResult.interestRate}% per annum</Text>
                </View>
              )}

              {eligibilityResult.subsidyEligible && (
                <View style={styles.subsidyContainer}>
                  <View style={styles.subsidyHeader}>
                    <Ionicons name="gift-outline" size={20} color={theme.colors.secondary} />
                    <Text style={styles.subsidyTitle}>Subsidy Eligible</Text>
                  </View>
                  <View style={styles.resultItem}>
                    <Text style={styles.resultLabel}>Subsidy Amount:</Text>
                    <Text style={[styles.resultValue, { color: theme.colors.secondary }]}>
                      {formatCurrency(eligibilityResult.subsidyAmount || 0)}
                    </Text>
                  </View>
                  <Text style={styles.subsidyNote}>
                    *Subsidy is subject to approval by the respective government department
                  </Text>
                </View>
              )}

              <TouchableOpacity style={styles.applyButton}>
                <Ionicons name="arrow-forward" size={18} color="white" style={styles.applyButtonIcon} />
                <Text style={styles.applyButtonText}>Apply for Loan</Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.infoCard}>
        <Ionicons name="information-circle-outline" size={24} color={theme.colors.info} style={styles.infoIcon} />
        <Text style={styles.infoText}>
          This tool provides an estimate of your loan eligibility based on the selected loan type and amount.
          Actual eligibility may vary based on your credit history, existing loans, and other factors.
        </Text>
      </Animated.View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    ...theme.shadows.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 12,
  },
  cardContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 12,
  },
  loanTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  loanTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedLoanType: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  loanTypeIcon: {
    marginRight: 6,
  },
  loanTypeText: {
    fontSize: 14,
    color: theme.colors.primary,
  },
  selectedLoanTypeText: {
    color: 'white',
    fontWeight: '600',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: theme.colors.text,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: theme.colors.error,
    marginLeft: 6,
  },
  checkButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  checkButtonIcon: {
    marginRight: 8,
  },
  checkButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  resultCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...theme.shadows.md,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  resultValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  loanTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  loanTypeTagIcon: {
    marginRight: 4,
  },
  loanTypeTagText: {
    fontSize: 14,
    color: theme.colors.primary,
  },
  subsidyContainer: {
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  subsidyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  subsidyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.secondary,
    marginLeft: 8,
  },
  subsidyNote: {
    fontSize: 12,
    fontStyle: 'italic',
    color: theme.colors.textSecondary,
    marginTop: 8,
  },
  applyButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  applyButtonIcon: {
    marginRight: 8,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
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

export default LoanEligibilityChecker;
