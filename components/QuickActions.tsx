import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Heart, BookOpen, Users, Calendar, Video, MessageCircle, DollarSign, Settings, Bell, Shield } from 'lucide-react-native';
import { Link } from 'expo-router';
import { CHURCH } from '@/constants/church';

export default function QuickActions() {
  const isAdmin = false;
  const isLeader = false;

  const actions = [
    { id: 'give', label: 'Give', icon: Heart, color: '#FFD700', href: '/finance/pos', public: true },
    { id: 'devotional', label: 'Devotional', icon: BookOpen, color: '#4D96FF', href: '/devotional', public: true },
    { id: 'groups', label: 'Groups', icon: Users, color: '#6BCB77', href: '/groups', public: true },
    { id: 'events', label: 'Events', icon: Calendar, color: '#FF6B6B', href: '/events', public: true },
    { id: 'sermons', label: 'Sermons', icon: Video, color: '#9B59B6', href: '/sermons', public: true },
    { id: 'prayer', label: 'Prayer', icon: MessageCircle, color: '#E74C3C', href: '/prayer', public: true },
  ];

  const adminActions = [
    { id: 'members', label: 'Members', icon: Users, color: '#4D96FF', href: '/admin/members', admin: true },
    { id: 'finances', label: 'Finances', icon: DollarSign, color: '#27AE60', href: '/finance/pos', admin: true },
    { id: 'announcements', label: 'Announcements', icon: Bell, color: '#F39C12', href: '/admin/announcements', admin: true },
    { id: 'settings', label: 'Settings', icon: Settings, color: '#666', href: '/admin/settings', admin: true },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quick Actions</Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <Link key={action.id} href={action.href as any} asChild>
            <TouchableOpacity style={styles.actionCard}>
              <View style={[styles.iconCircle, { backgroundColor: action.color + '15' }]}>
                <action.icon size={22} color={action.color} />
              </View>
              <Text style={styles.label}>{action.label}</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>

      {(isAdmin || isLeader) && (
        <>
          <Text style={[styles.title, styles.adminTitle]}>Admin</Text>
          <View style={styles.grid}>
            {adminActions.filter(a => a.admin || a.id === 'members' && isLeader).map((action) => (
              <Link key={action.id} href={action.href as any} asChild>
                <TouchableOpacity style={styles.actionCard}>
                  <View style={[styles.iconCircle, { backgroundColor: action.color + '15' }]}>
                    <action.icon size={22} color={action.color} />
                  </View>
                  <Text style={styles.label}>{action.label}</Text>
                </TouchableOpacity>
              </Link>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#FFF',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  adminTitle: {
    marginTop: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  actionCard: {
    width: '30%',
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
});
