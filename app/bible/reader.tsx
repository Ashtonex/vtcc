import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import LiveCompanion from '@/components/LiveCompanion';

export default function BibleScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Bible & Live Stream',
          headerShown: false,
        }} 
      />
      <LiveCompanion />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
