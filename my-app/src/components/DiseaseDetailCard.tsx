import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import theme from '../theme/theme';

interface DiseaseDetailCardProps {
  diseaseName: string;
  severity: 'low' | 'medium' | 'high';
  organicTreatments: string[];
  chemicalTreatments: string[];
  preventiveMeasures: string[];
  recoveryTimeline: string;
  onClose: () => void;
}

const DiseaseDetailCard: React.FC<DiseaseDetailCardProps> = ({
  diseaseName,
  severity,
  organicTreatments,
  chemicalTreatments,
  preventiveMeasures,
  recoveryTimeline,
  onClose
}) => {
  // Get severity color
  const getSeverityColor = () => {
    switch (severity) {
      case 'low':
        return theme.colors.success;
      case 'medium':
        return theme.colors.warning;
      case 'high':
        return theme.colors.error;
      default:
        return theme.colors.warning;
    }
  };

  // Get severity icon
  const getSeverityIcon = () => {
    switch (severity) {
      case 'low':
        return 'checkmark-circle';
      case 'medium':
        return 'alert-circle';
      case 'high':
        return 'warning';
      default:
        return 'alert-circle';
    }
  };

  return (
    <Animated.View entering={FadeInDown.duration(500)} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Treatment Plan</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.diseaseNameContainer}>
        <Text style={styles.diseaseName}>{diseaseName}</Text>
        <View style={[styles.severityBadge, { backgroundColor: `${getSeverityColor()}20` }]}>
          <Ionicons name={getSeverityIcon() as any} size={16} color={getSeverityColor()} />
          <Text style={[styles.severityText, { color: getSeverityColor() }]}>
            {severity.charAt(0).toUpperCase() + severity.slice(1)} Severity
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="leaf-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Organic Treatments</Text>
        </View>
        {organicTreatments.map((treatment, index) => (
          <View key={`organic-${index}`} style={styles.listItem}>
            <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
            <Text style={styles.listItemText}>{treatment}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="flask-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Chemical Treatments</Text>
        </View>
        {chemicalTreatments.map((treatment, index) => (
          <View key={`chemical-${index}`} style={styles.listItem}>
            <Ionicons name="warning" size={16} color={theme.colors.warning} />
            <Text style={styles.listItemText}>{treatment}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="shield-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Preventive Measures</Text>
        </View>
        {preventiveMeasures.map((measure, index) => (
          <View key={`preventive-${index}`} style={styles.listItem}>
            <Ionicons name="shield-checkmark" size={16} color={theme.colors.info} />
            <Text style={styles.listItemText}>{measure}</Text>
          </View>
        ))}
      </View>

      <View style={styles.timelineContainer}>
        <View style={styles.sectionHeader}>
          <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Recovery Timeline</Text>
        </View>
        <Text style={styles.timelineText}>{recoveryTimeline}</Text>
      </View>

      <TouchableOpacity style={styles.saveButton}>
        <Ionicons name="save-outline" size={20} color="white" style={styles.buttonIcon} />
        <Text style={styles.buttonText}>Save Treatment Plan</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 20,
    marginVertical: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  closeButton: {
    padding: 5,
  },
  diseaseNameContainer: {
    marginBottom: 15,
  },
  diseaseName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 5,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  severityText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 5,
  },
  section: {
    marginBottom: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginLeft: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingLeft: 8,
  },
  listItemText: {
    fontSize: 14,
    color: theme.colors.text,
    marginLeft: 8,
    flex: 1,
  },
  timelineContainer: {
    marginBottom: 20,
  },
  timelineText: {
    fontSize: 14,
    color: theme.colors.text,
    marginLeft: 28,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DiseaseDetailCard;
