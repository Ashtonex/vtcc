import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Stack } from 'expo-router';
import POSControl from '@/components/POSControl';

export default function POSScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Church POS',
          headerStyle: { backgroundColor: '#1F2937' },
          headerTintColor: '#FFF',
          headerTitleStyle: { fontWeight: 'bold' },
        }} 
      />
      <View style={styles.header}>
        <Text style={styles.title}>Finance Management</Text>
        <Text style={styles.subtitle}>Record Tithes, Offerings & Donations</Text>
      </View>
      <POSControl />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    padding: 24,
    backgroundColor: '#1F2937',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
});
