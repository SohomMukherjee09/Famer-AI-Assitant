import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
  Alert,
  TextInput,
  ScrollView
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import theme from '../theme/theme';
import { ethers } from 'ethers';
import {
  createBooking,
  getBookings,
  updateBookingStatus,
  cancelBooking,
  BookingData,
  BookingDetails,
  BookingStatus
} from '../utils/ApiFeatures';
import BookingDetailsModal from './BookingDetailsModal';

interface CropBookingSystemProps {
  contract: ethers.Contract | null;
  cropId: number;
  cropName: string;
  farmerAddress: string;
  batchId?: string;
  batchCode?: string;
}

const CropBookingSystem: React.FC<CropBookingSystemProps> = ({
  contract,
  cropId,
  cropName,
  farmerAddress,
  batchId,
  batchCode
}) => {
  // State
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingDetails[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<BookingDetails | null>(null);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);

  // Form state
  const [formData, setFormData] = useState<{
    quantity: string;
    deliveryDate: string;
    pickupLocation: string;
    deliveryLocation: string;
    price: string;
    additionalInfo: string;
  }>({
    quantity: '',
    deliveryDate: '',
    pickupLocation: '',
    deliveryLocation: '',
    price: '',
    additionalInfo: ''
  });

  // Load bookings on component mount
  useEffect(() => {
    loadBookings();
  }, [contract, cropId]);

  // Load bookings from the contract
  const loadBookings = async () => {
    if (!contract) return;

    try {
      setLoading(true);
      setError(null);

      const cropBookings = await getBookings(contract, cropId.toString());
      setBookings(cropBookings);
    } catch (err: any) {
      console.error('Error loading bookings:', err);
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  // Handle creating a new booking
  const handleCreateBooking = async () => {
    if (!contract) return;

    // Validate form data
    if (!formData.quantity || !formData.deliveryDate || !formData.pickupLocation || !formData.deliveryLocation || !formData.price) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const bookingData: BookingData = {
        cropId: cropId.toString(),
        batchId: batchId || '0',
        quantity: formData.quantity,
        deliveryDate: formData.deliveryDate,
        pickupLocation: formData.pickupLocation,
        deliveryLocation: formData.deliveryLocation,
        price: formData.price,
        additionalInfo: formData.additionalInfo,
        batchCode: batchCode || ''
      };

      await createBooking(contract, bookingData);

      // Reset form and reload bookings
      setFormData({
        quantity: '',
        deliveryDate: '',
        pickupLocation: '',
        deliveryLocation: '',
        price: '',
        additionalInfo: ''
      });

      setShowCreateForm(false);
      await loadBookings();

      Alert.alert('Success', 'Booking created successfully!');
    } catch (err: any) {
      console.error('Error creating booking:', err);
      setError(err.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  // Handle viewing booking details
  const handleViewBooking = (booking: BookingDetails) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  // Handle updating booking status
  const handleUpdateStatus = async (bookingId: string, newStatus: BookingStatus) => {
    if (!contract) return;

    try {
      setLoading(true);
      setError(null);

      await updateBookingStatus(contract, bookingId, newStatus);

      // Reload bookings after update
      await loadBookings();

      // Close details modal
      setShowDetailsModal(false);
      setSelectedBooking(null);

      Alert.alert('Success', `Booking status updated to ${newStatus}`);
    } catch (err: any) {
      console.error('Error updating booking status:', err);
      setError(err.message || 'Failed to update booking status');
    } finally {
      setLoading(false);
    }
  };

  // Handle canceling a booking
  const handleCancelBooking = async (bookingId: string) => {
    if (!contract) return;

    Alert.alert(
      'Confirm Cancellation',
      'Are you sure you want to cancel this booking? This action cannot be undone.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              setError(null);

              await cancelBooking(contract, bookingId);

              // Reload bookings after cancellation
              await loadBookings();

              // Close details modal
              setShowDetailsModal(false);
              setSelectedBooking(null);

              Alert.alert('Success', 'Booking cancelled successfully');
            } catch (err: any) {
              console.error('Error cancelling booking:', err);
              setError(err.message || 'Failed to cancel booking');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  // Format date string for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Render a booking item in the list
  const renderBookingItem = ({ item }: { item: BookingDetails }) => (
    <TouchableOpacity
      style={styles.bookingItem}
      onPress={() => handleViewBooking(item)}
    >
      <View style={styles.bookingHeader}>
        <View style={styles.bookingIdContainer}>
          <Text style={styles.bookingId}>Booking #{item.id}</Text>
          <View style={[
            styles.statusBadge,
            item.status === BookingStatus.PENDING ? styles.statusPending :
            item.status === BookingStatus.CONFIRMED ? styles.statusConfirmed :
            item.status === BookingStatus.IN_TRANSIT ? styles.statusInTransit :
            item.status === BookingStatus.DELIVERED ? styles.statusDelivered :
            styles.statusCancelled
          ]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.bookingDate}>{formatDate(item.creationDate)}</Text>
      </View>

      <View style={styles.bookingDetails}>
        <View style={styles.bookingDetail}>
          <MaterialCommunityIcons name="weight" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.bookingDetailText}>{item.quantity} kg</Text>
        </View>

        <View style={styles.bookingDetail}>
          <Ionicons name="calendar-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.bookingDetailText}>Delivery: {formatDate(item.deliveryDate)}</Text>
        </View>

        <View style={styles.bookingDetail}>
          <FontAwesome5 name="money-bill-wave" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.bookingDetailText}>₹{item.price}</Text>
        </View>

        {item.batchCode && (
          <View style={styles.bookingDetail}>
            <Ionicons name="barcode-outline" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.bookingDetailText}>Batch: {item.batchCode}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  // Render the booking creation form
  const renderCreateForm = () => (
    <Modal
      visible={showCreateForm}
      animationType="slide"
      transparent={false}
      onRequestClose={() => setShowCreateForm(false)}
    >
      <ScrollView style={styles.formContainer}>
        <View style={styles.formHeader}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowCreateForm(false)}
          >
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.formTitle}>Create Booking for {cropName}</Text>
        </View>

        <View style={styles.cropInfo}>
          <Text style={styles.cropName}>{cropName}</Text>
          <Text style={styles.cropId}>Crop ID: {cropId}</Text>
          {batchCode && <Text style={styles.batchCode}>Batch: {batchCode}</Text>}
        </View>

        <View style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Quantity (kg) *</Text>
            <TextInput
              style={styles.input}
              value={formData.quantity}
              onChangeText={(text) => setFormData({ ...formData, quantity: text })}
              placeholder="Enter quantity in kg"
              keyboardType="numeric"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Delivery Date *</Text>
            <TextInput
              style={styles.input}
              value={formData.deliveryDate}
              onChangeText={(text) => setFormData({ ...formData, deliveryDate: text })}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Pickup Location *</Text>
            <TextInput
              style={styles.input}
              value={formData.pickupLocation}
              onChangeText={(text) => setFormData({ ...formData, pickupLocation: text })}
              placeholder="Enter pickup location"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Delivery Location *</Text>
            <TextInput
              style={styles.input}
              value={formData.deliveryLocation}
              onChangeText={(text) => setFormData({ ...formData, deliveryLocation: text })}
              placeholder="Enter delivery location"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Price (₹) *</Text>
            <TextInput
              style={styles.input}
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              placeholder="Enter price"
              keyboardType="numeric"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Additional Information</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.additionalInfo}
              onChangeText={(text) => setFormData({ ...formData, additionalInfo: text })}
              placeholder="Enter any additional information"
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
            onPress={handleCreateBooking}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Ionicons name="add-circle-outline" size={20} color="white" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Create Booking</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Modal>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Crop Bookings</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateForm(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Create Booking</Text>
        </TouchableOpacity>
      </View>

      {loading && !showCreateForm && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading bookings...</Text>
        </View>
      )}

      {error && !loading && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!loading && bookings.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={60} color={theme.colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Bookings Created</Text>
          <Text style={styles.emptyText}>
            Create a booking to arrange transportation and delivery of your crop.
          </Text>
        </View>
      )}

      {bookings.length > 0 && (
        <FlatList
          data={bookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.bookingList}
        />
      )}

      {/* Create Booking Form Modal */}
      {renderCreateForm()}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <BookingDetailsModal
          visible={showDetailsModal}
          booking={selectedBooking}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedBooking(null);
          }}
          onUpdateStatus={handleUpdateStatus}
          onCancelBooking={handleCancelBooking}
          loading={loading}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 16,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  createButtonText: {
    color: 'white',
    marginLeft: 4,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.errorLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: theme.colors.error,
    marginLeft: 8,
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  bookingList: {
    paddingBottom: 16,
  },
  bookingItem: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPending: {
    backgroundColor: '#FFF0C2',
  },
  statusConfirmed: {
    backgroundColor: '#D1F2EB',
  },
  statusInTransit: {
    backgroundColor: '#D4E6F1',
  },
  statusDelivered: {
    backgroundColor: '#D5F5E3',
  },
  statusCancelled: {
    backgroundColor: '#FADBD8',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  bookingDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  bookingDetails: {
    marginTop: 8,
  },
  bookingDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingDetailText: {
    marginLeft: 8,
    color: theme.colors.textSecondary,
  },
  formContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  closeButton: {
    padding: 8,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 8,
  },
  cropInfo: {
    padding: 16,
    backgroundColor: theme.colors.card,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  cropName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  cropId: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  batchCode: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  form: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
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
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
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
    fontWeight: '500',
  },
});

export default CropBookingSystem;
