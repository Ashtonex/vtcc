import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import * as Linking from 'expo-linking';
import { CHURCH } from '@/constants/church';

export default function SocialLinks() {
  const socialItems = [
    { key: 'youtube', label: 'YouTube', icon: '▶' },
    { key: 'x', label: 'X', icon: '𝕏' },
    { key: 'instagram', label: 'Instagram', icon: '📷' },
    { key: 'facebook', label: 'Facebook', icon: 'f' },
  ];

  const openLink = (url: string) => {
    if (url) Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connect With Us</Text>
      <View style={styles.grid}>
        {socialItems.map((item) => {
          const url = CHURCH.social[item.key as keyof typeof CHURCH.social];
          return (
            <TouchableOpacity 
              key={item.key} 
              style={styles.socialCard}
              onPress={() => openLink(url)}
            >
              <View style={styles.iconCircle}>
                <Text style={styles.icon}>{item.icon}</Text>
              </View>
              <Text style={styles.label}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#1B1B1B',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  socialCard: {
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  icon: {
    fontSize: 20,
    color: '#FFD700',
  },
  label: {
    fontSize: 12,
    color: '#FFF',
  },
});
