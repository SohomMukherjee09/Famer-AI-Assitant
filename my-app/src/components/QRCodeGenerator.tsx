import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme/theme';

interface QRCodeGeneratorProps {
  value: string;
  size?: number;
  title?: string;
  description?: string;
  showShareButton?: boolean;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
  value,
  size = 200,
  title = 'Scan QR Code',
  description = 'Scan this code to verify product authenticity',
  showShareButton = true,
}) => {
  // Function to share the QR code value
  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `Product Verification Code: ${value}`,
        url: `https://farmerassistant.com/verify?code=${encodeURIComponent(value)}`,
      });
    } catch (error) {
      console.error('Error sharing QR code:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      
      <View style={styles.qrContainer}>
        <QRCode
          value={value}
          size={size}
          color={theme.colors.text}
          backgroundColor={theme.colors.card}
          logo={require('../assets/farmer-assistant-logo.jpg')}
          logoSize={size * 0.2}
          logoBackgroundColor="white"
          logoBorderRadius={10}
        />
      </View>
      
      <Text style={styles.codeText}>{value}</Text>
      
      {showShareButton && (
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={20} color="white" />
          <Text style={styles.shareButtonText}>Share Code</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    margin: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  qrContainer: {
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  codeText: {
    marginTop: 15,
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginTop: 15,
  },
  shareButtonText: {
    color: 'white',
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default QRCodeGenerator;
