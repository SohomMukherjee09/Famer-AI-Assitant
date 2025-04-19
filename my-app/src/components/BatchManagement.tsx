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
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';
import BatchCreationForm from './BatchCreationForm';
import QRCodeGenerator from './QRCodeGenerator';
import { ethers } from 'ethers';
import {
  getSupplyChainContract,
  createBatch,
  getBatchDetails,
  getStageHistory,
  updateBatchStage,
  BatchDetails,
  StageUpdate,
  BatchData,
  StageUpdateData
} from '../utils/SupplyChainFeatures';
import { SUPPLY_CHAIN_STAGES } from '../services/supplyChainConstants';

interface BatchManagementProps {
  contract: ethers.Contract;
  cropId: number;
  cropName: string;
  farmerAddress: string;
}

const BatchManagement: React.FC<BatchManagementProps> = ({
  contract,
  cropId,
  cropName,
  farmerAddress
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [batches, setBatches] = useState<BatchDetails[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<BatchDetails | null>(null);
  const [stageHistory, setStageHistory] = useState<StageUpdate[]>([]);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [showQRCode, setShowQRCode] = useState<boolean>(false);
  const [showUpdateStage, setShowUpdateStage] = useState<boolean>(false);
  const [newStage, setNewStage] = useState<string>('');
  const [newLocation, setNewLocation] = useState<string>('');
  const [newInfo, setNewInfo] = useState<string>('');

  // Load batches for this crop
  useEffect(() => {
    loadBatches();
  }, [cropId]);

  const loadBatches = async () => {
    if (!contract) return;

    setLoading(true);
    setError(null);

    try {
      const supplyChainContract = await getSupplyChainContract(contract.runner.provider.getSigner());
      
      // In a real implementation, you would have a method to get batches by cropId
      // For now, we'll simulate this with a mock implementation
      const batchCount = await supplyChainContract.batchCount();
      
      const batchesForCrop: BatchDetails[] = [];
      
      // This is a simplified approach - in a real contract you'd have mapping or filtering
      for (let i = 1; i <= batchCount; i++) {
        try {
          const batchDetails = await getBatchDetails(supplyChainContract, i.toString());
          
          // Only include batches for this crop
          if (batchDetails.cropId === cropId) {
            batchesForCrop.push(batchDetails);
          }
        } catch (err) {
          console.error(`Error fetching batch ${i}:`, err);
          // Continue to next batch
        }
      }
      
      setBatches(batchesForCrop);
    } catch (err: any) {
      console.error('Error loading batches:', err);
      setError(err.message || 'Failed to load batches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBatch = async (batchData: {
    quantity: string;
    initialLocation: string;
    additionalInfo: string;
  }): Promise<{ batchId: string; batchCode: string } | null> => {
    if (!contract) {
      setError('Contract not initialized');
      return null;
    }

    try {
      const supplyChainContract = await getSupplyChainContract(contract.runner.provider.getSigner());
      
      const data: BatchData = {
        cropId: cropId.toString(),
        quantity: batchData.quantity,
        initialLocation: batchData.initialLocation,
        additionalInfo: batchData.additionalInfo
      };
      
      const result = await createBatch(supplyChainContract, cropId.toString(), data, farmerAddress);
      
      // Reload batches after creation
      await loadBatches();
      
      return {
        batchId: result.batchId,
        batchCode: result.batchCode
      };
    } catch (err: any) {
      console.error('Error creating batch:', err);
      setError(err.message || 'Failed to create batch');
      return null;
    }
  };

  const handleViewBatch = async (batch: BatchDetails) => {
    if (!contract) return;

    setSelectedBatch(batch);
    setLoading(true);

    try {
      const supplyChainContract = await getSupplyChainContract(contract.runner.provider.getSigner());
      const history = await getStageHistory(supplyChainContract, batch.id.toString());
      setStageHistory(history);
    } catch (err: any) {
      console.error('Error loading stage history:', err);
      setError(err.message || 'Failed to load stage history');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStage = async () => {
    if (!contract || !selectedBatch || !newStage || !newLocation) {
      setError('Missing required information');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supplyChainContract = await getSupplyChainContract(contract.runner.provider.getSigner());
      
      const stageData: StageUpdateData = {
        stage: newStage,
        location: newLocation,
        additionalInfo: newInfo
      };
      
      await updateBatchStage(supplyChainContract, selectedBatch.id.toString(), stageData);
      
      // Reload stage history
      const history = await getStageHistory(supplyChainContract, selectedBatch.id.toString());
      setStageHistory(history);
      
      // Reset form
      setNewStage('');
      setNewLocation('');
      setNewInfo('');
      setShowUpdateStage(false);
      
      Alert.alert('Success', 'Batch stage updated successfully');
    } catch (err: any) {
      console.error('Error updating stage:', err);
      setError(err.message || 'Failed to update stage');
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const renderBatchItem = ({ item }: { item: BatchDetails }) => (
    <TouchableOpacity
      style={styles.batchItem}
      onPress={() => handleViewBatch(item)}
    >
      <View style={styles.batchHeader}>
        <Text style={styles.batchCode}>{item.batchCode}</Text>
        <Text style={styles.batchDate}>{formatTimestamp(item.creationTime)}</Text>
      </View>
      
      <View style={styles.batchDetails}>
        <View style={styles.batchDetail}>
          <Ionicons name="cube-outline" size={16} color={theme.colors.primary} />
          <Text style={styles.batchDetailText}>Batch #{item.id}</Text>
        </View>
        
        <View style={styles.batchDetail}>
          <Ionicons name="scale-outline" size={16} color={theme.colors.primary} />
          <Text style={styles.batchDetailText}>{item.quantity} kg</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Batch Management</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateForm(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.createButtonText}>Create Batch</Text>
        </TouchableOpacity>
      </View>

      {loading && !showCreateForm && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading batches...</Text>
        </View>
      )}

      {error && !loading && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!loading && batches.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="cube-outline" size={60} color={theme.colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Batches Created</Text>
          <Text style={styles.emptyText}>
            Create a batch to start tracking this crop through the supply chain.
          </Text>
        </View>
      )}

      {batches.length > 0 && (
        <FlatList
          data={batches}
          renderItem={renderBatchItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.batchList}
        />
      )}

      {/* Batch Creation Modal */}
      <Modal
        visible={showCreateForm}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowCreateForm(false)}
      >
        <BatchCreationForm
          cropId={cropId}
          cropName={cropName}
          farmerAddress={farmerAddress}
          onCreateBatch={handleCreateBatch}
          onClose={() => setShowCreateForm(false)}
        />
      </Modal>

      {/* Batch Details Modal */}
      <Modal
        visible={!!selectedBatch}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSelectedBatch(null)}
      >
        {selectedBatch && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSelectedBatch(null)}
              >
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Batch Details</Text>
            </View>

            <View style={styles.batchInfoCard}>
              <Text style={styles.batchInfoTitle}>{cropName}</Text>
              <Text style={styles.batchInfoCode}>{selectedBatch.batchCode}</Text>
              
              <View style={styles.batchInfoDetails}>
                <View style={styles.batchInfoRow}>
                  <Text style={styles.batchInfoLabel}>Batch ID:</Text>
                  <Text style={styles.batchInfoValue}>{selectedBatch.id}</Text>
                </View>
                
                <View style={styles.batchInfoRow}>
                  <Text style={styles.batchInfoLabel}>Quantity:</Text>
                  <Text style={styles.batchInfoValue}>{selectedBatch.quantity} kg</Text>
                </View>
                
                <View style={styles.batchInfoRow}>
                  <Text style={styles.batchInfoLabel}>Created:</Text>
                  <Text style={styles.batchInfoValue}>{formatTimestamp(selectedBatch.creationTime)}</Text>
                </View>
                
                {selectedBatch.additionalInfo && (
                  <View style={styles.batchInfoNotes}>
                    <Text style={styles.batchInfoNotesLabel}>Additional Information:</Text>
                    <Text style={styles.batchInfoNotesText}>{selectedBatch.additionalInfo}</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setShowQRCode(true)}
              >
                <Ionicons name="qr-code-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Show QR Code</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.secondary }]}
                onPress={() => setShowUpdateStage(true)}
              >
                <Ionicons name="git-branch-outline" size={20} color="white" />
                <Text style={styles.actionButtonText}>Update Stage</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.historyTitle}>Stage History</Text>
            
            {stageHistory.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Text style={styles.emptyHistoryText}>No stage updates yet</Text>
              </View>
            ) : (
              <FlatList
                data={stageHistory}
                renderItem={({ item }) => (
                  <View style={styles.historyItem}>
                    <View style={styles.historyItemHeader}>
                      <View style={styles.stageTag}>
                        <Text style={styles.stageTagText}>{item.stage}</Text>
                      </View>
                      <Text style={styles.historyItemDate}>{formatTimestamp(item.timestamp)}</Text>
                    </View>
                    
                    <Text style={styles.historyItemLocation}>{item.location}</Text>
                    
                    {item.additionalInfo && (
                      <Text style={styles.historyItemInfo}>{item.additionalInfo}</Text>
                    )}
                  </View>
                )}
                keyExtractor={(item, index) => `${item.stage}-${index}`}
                contentContainerStyle={styles.historyList}
              />
            )}
          </View>
        )}
      </Modal>

      {/* QR Code Modal */}
      <Modal
        visible={showQRCode}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowQRCode(false)}
      >
        <View style={styles.qrModalContainer}>
          <View style={styles.qrModalContent}>
            <TouchableOpacity
              style={styles.qrCloseButton}
              onPress={() => setShowQRCode(false)}
            >
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
            
            {selectedBatch && (
              <QRCodeGenerator
                value={selectedBatch.batchCode}
                title="Batch Tracking Code"
                description="Scan this code to track this batch through the supply chain"
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Update Stage Modal */}
      <Modal
        visible={showUpdateStage}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUpdateStage(false)}
      >
        <View style={styles.stageModalContainer}>
          <View style={styles.stageModalContent}>
            <View style={styles.stageModalHeader}>
              <TouchableOpacity
                style={styles.stageCloseButton}
                onPress={() => setShowUpdateStage(false)}
              >
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
              <Text style={styles.stageModalTitle}>Update Batch Stage</Text>
            </View>
            
            <Text style={styles.stageLabel}>Select Stage:</Text>
            <View style={styles.stageButtons}>
              {Object.values(SUPPLY_CHAIN_STAGES).map((stage) => (
                <TouchableOpacity
                  key={stage}
                  style={[
                    styles.stageButton,
                    newStage === stage && styles.stageButtonSelected
                  ]}
                  onPress={() => setNewStage(stage)}
                >
                  <Text
                    style={[
                      styles.stageButtonText,
                      newStage === stage && styles.stageButtonTextSelected
                    ]}
                  >
                    {stage}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <Text style={styles.stageLabel}>Location:</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="location-outline" size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={newLocation}
                onChangeText={setNewLocation}
                placeholder="Enter current location"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>
            
            <Text style={styles.stageLabel}>Additional Information (optional):</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={newInfo}
                onChangeText={setNewInfo}
                placeholder="Enter any additional details about this stage"
                placeholderTextColor={theme.colors.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
            
            {error && (
              <View style={styles.stageErrorContainer}>
                <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
                <Text style={styles.stageErrorText}>{error}</Text>
              </View>
            )}
            
            <TouchableOpacity
              style={[styles.updateButton, (!newStage || !newLocation || loading) && styles.updateButtonDisabled]}
              onPress={handleUpdateStage}
              disabled={!newStage || !newLocation || loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={20} color="white" style={styles.updateButtonIcon} />
                  <Text style={styles.updateButtonText}>Update Stage</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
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
    fontWeight: '500',
    marginLeft: 5,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: theme.colors.textSecondary,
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: theme.colors.card,
    borderRadius: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 15,
    marginBottom: 5,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  batchList: {
    paddingBottom: 20,
  },
  batchItem: {
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  batchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  batchCode: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  batchDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  batchDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  batchDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batchDetailText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButton: {
    padding: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 10,
  },
  batchInfoCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  batchInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  batchInfoCode: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 15,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  batchInfoDetails: {
    backgroundColor: theme.colors.background,
    borderRadius: 8,
    padding: 10,
  },
  batchInfoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  batchInfoLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    width: 80,
  },
  batchInfoValue: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  batchInfoNotes: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  batchInfoNotesLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 5,
  },
  batchInfoNotesText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    flex: 1,
    marginHorizontal: 5,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '500',
    marginLeft: 5,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 15,
  },
  emptyHistory: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    backgroundColor: theme.colors.card,
    borderRadius: 8,
  },
  emptyHistoryText: {
    color: theme.colors.textSecondary,
  },
  historyList: {
    paddingBottom: 20,
  },
  historyItem: {
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  stageTag: {
    backgroundColor: `${theme.colors.primary}20`,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  stageTagText: {
    color: theme.colors.primary,
    fontWeight: '500',
    fontSize: 12,
  },
  historyItemDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  historyItemLocation: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 5,
  },
  historyItemInfo: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    backgroundColor: theme.colors.background,
    padding: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  qrModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrModalContent: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  qrCloseButton: {
    alignSelf: 'flex-end',
    padding: 5,
  },
  stageModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stageModalContent: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  stageModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stageCloseButton: {
    padding: 5,
  },
  stageModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 10,
  },
  stageLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 10,
  },
  stageButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  stageButton: {
    backgroundColor: theme.colors.card,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  stageButtonSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  stageButtonText: {
    color: theme.colors.text,
    fontSize: 14,
  },
  stageButtonTextSelected: {
    color: 'white',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  stageErrorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.error}20`,
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  stageErrorText: {
    color: theme.colors.error,
    marginLeft: 8,
    flex: 1,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    padding: 15,
  },
  updateButtonDisabled: {
    opacity: 0.7,
  },
  updateButtonIcon: {
    marginRight: 8,
  },
  updateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  TextInput: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
});

export default BatchManagement;
