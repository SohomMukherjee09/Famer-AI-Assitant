import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import theme from '../theme/theme';
import { SubsidyDetails, fetchSubsidyDetails } from '../services/GovernmentService';

const SubsidyTracker: React.FC = () => {
  const [subsidies, setSubsidies] = useState<SubsidyDetails[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedSubsidy, setExpandedSubsidy] = useState<string | null>(null);

  // Load subsidies
  useEffect(() => {
    loadSubsidies();
  }, []);

  // Load subsidies from API
  const loadSubsidies = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchSubsidyDetails();
      setSubsidies(data);
    } catch (err) {
      console.error('Error fetching subsidies:', err);
      setError('Failed to load subsidy details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadSubsidies();
  };

  // Toggle expanded view
  const toggleExpanded = (id: string) => {
    setExpandedSubsidy(expandedSubsidy === id ? null : id);
  };

  // Format date
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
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
      case 'Processing':
        return theme.colors.warning;
      case 'Applied':
        return theme.colors.secondary;
      case 'Rejected':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Disbursed':
        return 'checkmark-circle';
      case 'Approved':
        return 'checkmark-done-circle';
      case 'Processing':
        return 'time';
      case 'Applied':
        return 'hourglass';
      case 'Rejected':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  // Calculate total disbursed amount
  const totalDisbursed = subsidies
    .filter(subsidy => subsidy.status === 'Disbursed')
    .reduce((sum, subsidy) => sum + subsidy.amount, 0);

  // Calculate total approved amount
  const totalApproved = subsidies
    .filter(subsidy => subsidy.status === 'Approved' || subsidy.status === 'Disbursed')
    .reduce((sum, subsidy) => sum + subsidy.amount, 0);

  // Calculate total pending amount
  const totalPending = subsidies
    .filter(subsidy => subsidy.status === 'Applied' || subsidy.status === 'Processing')
    .reduce((sum, subsidy) => sum + subsidy.amount, 0);

  // Render subsidy item
  const renderSubsidyItem = ({ item }: { item: SubsidyDetails }) => {
    const isExpanded = expandedSubsidy === item.id;
    const statusColor = getStatusColor(item.status);
    const statusIcon = getStatusIcon(item.status);

    return (
      <Animated.View
        entering={FadeInDown.duration(400).delay(parseInt(item.id) * 100)}
        style={styles.subsidyCard}
      >
        <TouchableOpacity
          style={styles.subsidyHeader}
          onPress={() => toggleExpanded(item.id)}
          activeOpacity={0.7}
        >
          <View style={styles.subsidyTitleContainer}>
            <Text style={styles.subsidyTitle}>{item.subsidyName}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
              <Ionicons name={statusIcon as any} size={12} color="white" style={styles.statusIcon} />
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
          <View style={styles.subsidyAmountContainer}>
            <Text style={styles.subsidyAmount}>{formatCurrency(item.amount)}</Text>
            <Ionicons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={theme.colors.textSecondary}
            />
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.subsidyDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Application Date:</Text>
              <Text style={styles.detailValue}>{formatDate(item.applicationDate)}</Text>
            </View>

            {item.approvalDate && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Approval Date:</Text>
                <Text style={styles.detailValue}>{formatDate(item.approvalDate)}</Text>
              </View>
            )}

            {item.disbursementDate && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Disbursement Date:</Text>
                <Text style={styles.detailValue}>{formatDate(item.disbursementDate)}</Text>
              </View>
            )}

            {item.relatedScheme && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Related Scheme:</Text>
                <Text style={styles.detailValue}>{item.relatedScheme}</Text>
              </View>
            )}

            {item.description && (
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionLabel}>Description:</Text>
                <Text style={styles.descriptionText}>{item.description}</Text>
              </View>
            )}

            {(item.status === 'Applied' || item.status === 'Processing') && (
              <TouchableOpacity style={styles.trackButton}>
                <Ionicons name="git-branch-outline" size={16} color="white" style={styles.trackButtonIcon} />
                <Text style={styles.trackButtonText}>Track Status</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        )}
      </Animated.View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading subsidy details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color={theme.colors.error} />
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadSubsidies}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Summary Cards */}
      <Animated.View entering={FadeInDown.duration(400)} style={styles.summaryContainer}>
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.primaryDark]}
          style={styles.summaryCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.summaryContent}>
            <View>
              <Text style={styles.summaryLabel}>Total Disbursed</Text>
              <Text style={styles.summaryAmount}>{formatCurrency(totalDisbursed)}</Text>
            </View>
            <View style={styles.summaryIconContainer}>
              <Ionicons name="cash-outline" size={24} color="white" />
            </View>
          </View>
        </LinearGradient>

        <View style={styles.smallSummaryContainer}>
          <LinearGradient
            colors={[theme.colors.info, theme.colors.infoLight]}
            style={styles.smallSummaryCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.smallSummaryLabel}>Approved</Text>
            <Text style={styles.smallSummaryAmount}>{formatCurrency(totalApproved)}</Text>
          </LinearGradient>

          <LinearGradient
            colors={[theme.colors.warning, '#FFD54F']}
            style={styles.smallSummaryCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.smallSummaryLabel}>Pending</Text>
            <Text style={styles.smallSummaryAmount}>{formatCurrency(totalPending)}</Text>
          </LinearGradient>
        </View>
      </Animated.View>

      {/* Subsidies List */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.listContainer}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Your Subsidies</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="filter-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.filterButtonText}>Filter</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={subsidies}
          renderItem={renderSubsidyItem}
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
              <Ionicons name="document-outline" size={60} color={theme.colors.textSecondary} />
              <Text style={styles.emptyTitle}>No Subsidies Found</Text>
              <Text style={styles.emptyMessage}>
                You don't have any subsidies yet. Apply for government schemes to receive subsidies.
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
          <Text style={styles.applyButtonText}>Apply for New Subsidy</Text>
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
  summaryCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.md,
  },
  summaryContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallSummaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  smallSummaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    ...theme.shadows.md,
    marginHorizontal: 4,
  },
  smallSummaryLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  smallSummaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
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
  subsidyCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  subsidyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  subsidyTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  subsidyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  subsidyAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subsidyAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 8,
  },
  subsidyDetails: {
    padding: 16,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  trackButton: {
    backgroundColor: theme.colors.info,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  trackButtonIcon: {
    marginRight: 6,
  },
  trackButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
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

export default SubsidyTracker;
