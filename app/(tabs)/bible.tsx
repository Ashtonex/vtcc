import React from 'react';
import { StyleSheet, View } from 'react-native';
import BibleReader from '@/components/BibleReader';

export default function BibleTab() {
  return (
    <View style={styles.container}>
      <BibleReader />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
