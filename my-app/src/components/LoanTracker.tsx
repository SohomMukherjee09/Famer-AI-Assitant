import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import theme from '../theme/theme';
import { LoanDetails, fetchLoanDetails } from '../services/GovernmentService';

const { width } = Dimensions.get('window');

const LoanTracker: React.FC = () => {
  const [loans, setLoans] = useState<LoanDetails[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedLoan, setExpandedLoan] = useState<string | null>(null);

  // Load loans
  useEffect(() => {
    loadLoans();
  }, []);

  // Load loans from API
  const loadLoans = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchLoanDetails();
      setLoans(data);
    } catch (err) {
      console.error('Error fetching loans:', err);
      setError('Failed to load loan details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadLoans();
  };

  // Toggle expanded view
  const toggleExpanded = (id: string) => {
    setExpandedLoan(expandedLoan === id ? null : id);
  };

  // Format date
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Disbursed':
        return theme.colors.success;
      case 'Approved':
        return theme.colors.info;
      case 'Applied':
        return theme.colors.secondary;
      case 'Rejected':
        return theme.colors.error;
      case 'Closed':
        return theme.colors.textSecondary;
      default:
        return theme.colors.textSecondary;
    }
  };

  // Get loan type icon
  const getLoanTypeIcon = (loanType: string) => {
    switch (loanType) {
      case 'Crop Loan':
        return 'leaf-outline';
      case 'Equipment Loan':
        return 'construct-outline';
      case 'Land Development':
        return 'earth-outline';
      case 'Farm Mechanization':
        return 'cog-outline';
      default:
        return 'cash-outline';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  // Calculate total loan amount
  const totalLoanAmount = loans.reduce((sum, loan) => sum + loan.loanAmount, 0);

  // Calculate total remaining amount
  const totalRemainingAmount = loans.reduce((sum, loan) => sum + (loan.remainingAmount || 0), 0);

  // Calculate total subsidy amount
  const totalSubsidyAmount = loans.reduce((sum, loan) => sum + (loan.subsidyAmount || 0), 0);

  // Calculate progress percentage
  const calculateProgress = (loan: LoanDetails) => {
    if (!loan.remainingAmount) return 100;
    const progress = ((loan.loanAmount - loan.remainingAmount) / loan.loanAmount) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

  // Render loan item
  const renderLoanItem = ({ item }: { item: LoanDetails }) => {
    const isExpanded = expandedLoan === item.id;
    const statusColor = getStatusColor(item.status);
    const loanTypeIcon = getLoanTypeIcon(item.loanType);
    const progress = calculateProgress(item);

    return (
      <Animated.View
        entering={FadeInDown.duration(400).delay(parseInt(item.id) * 100)}
        style={styles.loanCard}
      >
        <TouchableOpacity
          style={styles.loanHeader}
          onPress={() => toggleExpanded(item.id)}
          activeOpacity={0.7}
        >
          <View style={styles.loanTypeContainer}>
            <View style={[styles.loanTypeIconContainer, { backgroundColor: statusColor }]}>
              <Ionicons name={loanTypeIcon as any} size={20} color="white" />
            </View>
            <View style={styles.loanInfoContainer}>
              <Text style={styles.loanType}>{item.loanType}</Text>
              <Text style={styles.bankName}>{item.bankName}</Text>
            </View>
          </View>
          <View style={styles.loanAmountContainer}>
            <Text style={styles.loanAmount}>{formatCurrency(item.loanAmount)}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%`, backgroundColor: statusColor },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {item.remainingAmount
              ? `${formatCurrency(item.remainingAmount)} remaining`
              : 'No remaining amount'}
          </Text>
        </View>

        {isExpanded && (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.loanDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Loan Amount:</Text>
              <Text style={styles.detailValue}>{formatCurrency(item.loanAmount)}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Interest Rate:</Text>
              <Text style={styles.detailValue}>{item.interestRate}% per annum</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Start Date:</Text>
              <Text style={styles.detailValue}>{formatDate(item.startDate)}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>End Date:</Text>
              <Text style={styles.detailValue}>{formatDate(item.endDate)}</Text>
            </View>

            {item.emiAmount && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>EMI Amount:</Text>
                <Text style={styles.detailValue}>{formatCurrency(item.emiAmount)}</Text>
              </View>
            )}

            {item.subsidyAmount && (
              <View style={styles.subsidyContainer}>
                <View style={styles.subsidyHeader}>
                  <Ionicons name="gift-outline" size={18} color={theme.colors.secondary} />
                  <Text style={styles.subsidyTitle}>Subsidy Details</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Subsidy Amount:</Text>
                  <Text style={[styles.detailValue, { color: theme.colors.secondary }]}>
                    {formatCurrency(item.subsidyAmount)}
                  </Text>
                </View>
                {item.subsidyStatus && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Subsidy Status:</Text>
                    <View
                      style={[
                        styles.subsidyStatusBadge,
                        { backgroundColor: getStatusColor(item.subsidyStatus) },
                      ]}
                    >
                      <Text style={styles.subsidyStatusText}>{item.subsidyStatus}</Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            {item.description && (
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionLabel}>Description:</Text>
                <Text style={styles.descriptionText}>{item.description}</Text>
              </View>
            )}

            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.viewDetailsButton}>
                <Ionicons name="document-text-outline" size={16} color={theme.colors.primary} />
                <Text style={styles.viewDetailsText}>View Details</Text>
              </TouchableOpacity>

              {item.status === 'Disbursed' && (
                <TouchableOpacity style={styles.payEmiButton}>
                  <Ionicons name="card-outline" size={16} color="white" />
                  <Text style={styles.payEmiText}>Pay EMI</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        )}
      </Animated.View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading loan details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color={theme.colors.error} />
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadLoans}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Summary Cards */}
      <Animated.View entering={FadeInDown.duration(400)} style={styles.summaryContainer}>
        <View style={styles.summaryRow}>
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.primaryDark]}
            style={[styles.summaryCard, { flex: 2 }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.summaryLabel}>Total Loan Amount</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(totalLoanAmount)}</Text>
          </LinearGradient>

          <LinearGradient
            colors={[theme.colors.info, theme.colors.infoLight]}
            style={[styles.summaryCard, { flex: 1 }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.summaryLabel}>Subsidy</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(totalSubsidyAmount)}</Text>
          </LinearGradient>
        </View>

        <LinearGradient
          colors={[theme.colors.warning, '#FFD54F']}
          style={styles.remainingCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.remainingContent}>
            <View>
              <Text style={styles.summaryLabel}>Remaining Amount</Text>
              <Text style={styles.summaryAmount}>{formatCurrency(totalRemainingAmount)}</Text>
            </View>
            <View style={styles.remainingIconContainer}>
              <Ionicons name="time-outline" size={24} color="white" />
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Loans List */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.listContainer}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Your Loans</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="filter-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.filterButtonText}>Filter</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={loans}
          renderItem={renderLoanItem}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="cash-outline" size={60} color={theme.colors.textSecondary} />
              <Text style={styles.emptyTitle}>No Loans Found</Text>
              <Text style={styles.emptyMessage}>
                You don't have any active loans. Apply for a loan to see it here.
              </Text>
            </View>
          }
        />
      </Animated.View>

      {/* Apply Button */}
      <TouchableOpacity style={styles.applyButton}>
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.primaryDark]}
          style={styles.applyButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Ionicons name="add-circle-outline" size={20} color="white" style={styles.applyButtonIcon} />
          <Text style={styles.applyButtonText}>Apply for New Loan</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 16,
  },
  errorMessage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  summaryContainer: {
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  summaryCard: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    ...theme.shadows.md,
  },
  summaryLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  remainingCard: {
    borderRadius: 12,
    padding: 16,
    ...theme.shadows.md,
  },
  remainingContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  remainingIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    ...theme.shadows.md,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButtonText: {
    fontSize: 14,
    color: theme.colors.primary,
    marginLeft: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 80, // Extra padding for the apply button
  },
  loanCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  loanTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loanTypeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  loanInfoContainer: {
    flex: 1,
  },
  loanType: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  bankName: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  loanAmountContainer: {
    alignItems: 'flex-end',
  },
  loanAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  progressBackground: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'right',
  },
  loanDetails: {
    padding: 16,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  subsidyContainer: {
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  subsidyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  subsidyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.secondary,
    marginLeft: 6,
  },
  subsidyStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  subsidyStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  descriptionContainer: {
    marginTop: 8,
    marginBottom: 12,
  },
  descriptionLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 8,
  },
  viewDetailsText: {
    fontSize: 14,
    color: theme.colors.primary,
    marginLeft: 6,
  },
  payEmiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
  },
  payEmiText: {
    fontSize: 14,
    color: 'white',
    marginLeft: 6,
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
    marginTop: 16,
  },
  emptyMessage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
  applyButton: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 12,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  applyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  applyButtonIcon: {
    marginRight: 8,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default LoanTracker;
