import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useAuth } from '@/context/auth';
import { Settings, CreditCard, Users, LogOut, ChevronRight, ShieldCheck, Cake, Heart, BookOpen, Calendar } from 'lucide-react-native';
import { CHURCH } from '@/constants/church';

export default function ProfileScreen() {
  const { user, signOut, userRole, isAdmin, isPastor, isLeader, hasPermission } = useAuth();
  
  const roleLabels: Record<string, string> = {
    admin: 'Administrator',
    pastor: 'Pastor',
    leader: 'Group Leader',
    member: 'Member',
  };

  const getRoleLabel = () => roleLabels[userRole || 'member'];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileInfo}>
          <Image 
            source={{ uri: user?.user_metadata?.avatar_url || 'https://i.pravatar.cc/150?u=current' }} 
            style={styles.avatar} 
          />
          <View style={styles.textInfo}>
            <Text style={styles.name}>{user?.user_metadata?.full_name || 'Church Member'}</Text>
            <Text style={styles.email}>{user?.email || 'member@church.org'}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{getRoleLabel()}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Profile</Text>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <Cake size={20} color="#666" />
            <Text style={styles.menuItemText}>My Birthday</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <CreditCard size={20} color="#666" />
            <Text style={styles.menuItemText}>My Tithes & Offerings</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <Users size={20} color="#666" />
            <Text style={styles.menuItemText}>My Groups</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Access</Text>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <Heart size={20} color="#FFD700" />
            <Text style={styles.menuItemText}>Give</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <BookOpen size={20} color="#4D96FF" />
            <Text style={styles.menuItemText}>Daily Devotional</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <Calendar size={20} color="#9B59B6" />
            <Text style={styles.menuItemText}>Events</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
      </View>

      {(isAdmin || isPastor || isLeader) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {isAdmin ? 'Administration' : isPastor ? 'Ministry' : 'Leadership'}
          </Text>
          {isAdmin && (
            <>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuItemLeft}>
                  <ShieldCheck size={20} color="#FFD700" />
                  <Text style={[styles.menuItemText, { color: '#FFD700', fontWeight: 'bold' }]}>Admin Panel</Text>
                </View>
                <ChevronRight size={20} color="#CCC" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuItemLeft}>
                  <Users size={20} color="#4D96FF" />
                  <Text style={styles.menuItemText}>Manage Members</Text>
                </View>
                <ChevronRight size={20} color="#CCC" />
              </TouchableOpacity>
            </>
          )}
          {isPastor && (
            <>
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.menuItemLeft}>
                  <Calendar size={20} color="#9B59B6" />
                  <Text style={styles.menuItemText}>Manage Events</Text>
                </View>
                <ChevronRight size={20} color="#CCC" />
              </TouchableOpacity>
            </>
          )}
          {isLeader && (
            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Users size={20} color="#6BCB77" />
                <Text style={styles.menuItemText}>My Group</Text>
              </View>
              <ChevronRight size={20} color="#CCC" />
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuItemLeft}>
            <Settings size={20} color="#666" />
            <Text style={styles.menuItemText}>App Settings</Text>
          </View>
          <ChevronRight size={20} color="#CCC" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.signOutBtn} onPress={signOut}>
        <LogOut size={20} color="#E74C3C" />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>{CHURCH.name}</Text>
        <Text style={styles.footerVersion}>VTCC v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#1B1B1B',
    padding: 32,
    paddingTop: 64,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  textInfo: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  email: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
    textTransform: 'uppercase',
  },
  section: {
    marginTop: 24,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: '#374151',
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 20,
    gap: 10,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E74C3C',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
  footerVersion: {
    fontSize: 10,
    color: '#CCC',
    marginTop: 4,
  },
});
