import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import theme from '../theme/theme';
import { BookingDetails, BookingStatus } from '../utils/ApiFeatures';

interface BookingDetailsModalProps {
  visible: boolean;
  booking: BookingDetails;
  onClose: () => void;
  onUpdateStatus: (bookingId: string, newStatus: BookingStatus) => Promise<void>;
  onCancelBooking: (bookingId: string) => void;
  loading: boolean;
}

const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({
  visible,
  booking,
  onClose,
  onUpdateStatus,
  onCancelBooking,
  loading
}) => {
  // Format date string for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Handle status update
  const handleStatusUpdate = (newStatus: BookingStatus) => {
    Alert.alert(
      'Update Status',
      `Are you sure you want to update the status to ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: () => onUpdateStatus(booking.id.toString(), newStatus)
        }
      ]
    );
  };

  // Get status badge color
  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.PENDING:
        return '#FFF0C2';
      case BookingStatus.CONFIRMED:
        return '#D1F2EB';
      case BookingStatus.IN_TRANSIT:
        return '#D4E6F1';
      case BookingStatus.DELIVERED:
        return '#D5F5E3';
      case BookingStatus.CANCELLED:
        return '#FADBD8';
      default:
        return '#E5E7E9';
    }
  };

  // Render status update buttons based on current status
  const renderStatusButtons = () => {
    if (booking.status === BookingStatus.CANCELLED) {
      return null; // No status updates for cancelled bookings
    }

    return (
      <View style={styles.statusButtons}>
        <Text style={styles.sectionTitle}>Update Status</Text>

        {booking.status === BookingStatus.PENDING && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: '#D1F2EB' }]}
            onPress={() => handleStatusUpdate(BookingStatus.CONFIRMED)}
            disabled={loading}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#16A085" />
            <Text style={[styles.statusButtonText, { color: '#16A085' }]}>Confirm Booking</Text>
          </TouchableOpacity>
        )}

        {(booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED) && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: '#D4E6F1' }]}
            onPress={() => handleStatusUpdate(BookingStatus.IN_TRANSIT)}
            disabled={loading}
          >
            <Ionicons name="car-outline" size={20} color="#2874A6" />
            <Text style={[styles.statusButtonText, { color: '#2874A6' }]}>Mark as In Transit</Text>
          </TouchableOpacity>
        )}

        {booking.status !== BookingStatus.DELIVERED && booking.status !== BookingStatus.PENDING && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: '#D5F5E3' }]}
            onPress={() => handleStatusUpdate(BookingStatus.DELIVERED)}
            disabled={loading}
          >
            <Ionicons name="checkmark-done-outline" size={20} color="#27AE60" />
            <Text style={[styles.statusButtonText, { color: '#27AE60' }]}>Mark as Delivered</Text>
          </TouchableOpacity>
        )}

        {booking.status !== BookingStatus.DELIVERED && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: '#FADBD8' }]}
            onPress={() => onCancelBooking(booking.id.toString())}
            disabled={loading}
          >
            <Ionicons name="close-circle-outline" size={20} color="#C0392B" />
            <Text style={[styles.statusButtonText, { color: '#C0392B' }]}>Cancel Booking</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Booking Details</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        ) : (
          <ScrollView style={styles.content}>
            <View style={styles.bookingHeader}>
              <Text style={styles.bookingId}>Booking #{booking.id}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
                <Text style={styles.statusText}>{booking.status}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Booking Information</Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Created On:</Text>
                <Text style={styles.infoValue}>{formatDate(booking.creationDate)}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Crop:</Text>
                <Text style={styles.infoValue}>{booking.cropName}</Text>
              </View>

              {booking.batchCode && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Batch Code:</Text>
                  <Text style={styles.infoValue}>{booking.batchCode}</Text>
                </View>
              )}

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Quantity:</Text>
                <Text style={styles.infoValue}>{booking.quantity} kg</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Price:</Text>
                <Text style={styles.infoValue}>₹{booking.price}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Delivery Information</Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Delivery Date:</Text>
                <Text style={styles.infoValue}>{formatDate(booking.deliveryDate)}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Pickup Location:</Text>
                <Text style={styles.infoValue}>{booking.pickupLocation}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Delivery Location:</Text>
                <Text style={styles.infoValue}>{booking.deliveryLocation}</Text>
              </View>
            </View>

            {booking.additionalInfo && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Additional Information</Text>
                <Text style={styles.additionalInfo}>{booking.additionalInfo}</Text>
              </View>
            )}

            {booking.traderInfo && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trader Information</Text>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Name:</Text>
                  <Text style={styles.infoValue}>{booking.traderInfo.name}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Phone:</Text>
                  <Text style={styles.infoValue}>{booking.traderInfo.phone}</Text>
                </View>

                {booking.traderInfo.address && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Address:</Text>
                    <Text style={styles.infoValue}>{booking.traderInfo.address}</Text>
                  </View>
                )}
              </View>
            )}

            {renderStatusButtons()}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: theme.colors.textSecondary,
  },
  content: {
    flex: 1,
    padding: 16,
    paddingBottom: 40,
  },
  bookingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  bookingId: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    width: 120,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
  },
  additionalInfo: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  statusButtons: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  statusButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default BookingDetailsModal;
