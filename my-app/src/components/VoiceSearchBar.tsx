import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import theme from '../theme/theme';

interface VoiceSearchBarProps {
  placeholder?: string;
}

const VoiceSearchBar: React.FC<VoiceSearchBarProps> = ({ placeholder = 'Search or speak...' }) => {
  const [query, setQuery] = useState<string>('');

  const startListening = async () => {
    // Placeholder: Integrate Google Cloud Speech-to-Text or similar
    console.log('Listening...');
    // Simulate voice input
    setQuery('Sample voice query');
  };

  const resetQuery = () => setQuery('');

  const getResponse = () => {
    // Query Firebase or external API with 'query'
    console.log('Searching:', query);
    // Example: Save query to Firestore
    // db.collection('searches').add({ query, timestamp: new Date() });
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Ionicons name="search" size={20} color={theme.colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textSecondary}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={resetQuery} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={startListening} style={styles.voiceButton}>
          <Ionicons name="mic" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    ...theme.shadows.sm,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    padding: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 4,
  },
  voiceButton: {
    padding: 4,
    marginLeft: 8,
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VoiceSearchBar;