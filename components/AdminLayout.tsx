import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { 
  LayoutDashboard, Users, DollarSign, Bell, Settings, 
  LogOut, BookOpen, Video, Shield, ChevronRight,
  UserCheck, MessageSquare, Calendar
} from 'lucide-react-native';
import { useAuth } from '@/context/auth';
import { CHURCH } from '@/constants/church';

const ADMIN_MENU = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
  { id: 'members', label: 'Members', icon: Users, href: '/admin/members', badge: '24' },
  { id: 'groups', label: 'Groups', icon: UserCheck, href: '/admin/groups' },
  { id: 'announcements', label: 'Announcements', icon: Bell, href: '/admin/announcements' },
  { id: 'testimonies', label: 'Testimonies', icon: MessageSquare, href: '/admin/testimonies' },
  { id: 'prayers', label: 'Prayer Requests', icon: BookOpen, href: '/admin/prayers' },
  { id: 'finances', label: 'Finances', icon: DollarSign, href: '/admin/finances' },
  { id: 'sermons', label: 'Sermons', icon: Video, href: '/admin/sermons' },
  { id: 'events', label: 'Events', icon: Calendar, href: '/admin/events' },
  { id: 'roles', label: 'Role Management', icon: Shield, href: '/admin/roles' },
  { id: 'settings', label: 'Settings', icon: Settings, href: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const currentMenuItem = ADMIN_MENU.find(item => item.href === pathname);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSubtitle}>{CHURCH.name}</Text>
        </View>
        <TouchableOpacity style={styles.profileBtn}>
          <Text style={styles.profileInitial}>
            {user?.user_metadata?.full_name?.charAt(0) || 'A'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <ScrollView style={styles.sidebar}>
          {ADMIN_MENU.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <TouchableOpacity 
                key={item.id}
                style={[styles.menuItem, isActive && styles.menuItemActive]}
                onPress={() => router.push(item.href as any)}
              >
                <item.icon size={20} color={isActive ? '#FFD700' : '#666'} />
                <Text style={[styles.menuLabel, isActive && styles.menuLabelActive]}>
                  {item.label}
                </Text>
                {item.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView style={styles.mainContent}>
          {children}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#1B1B1B',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  profileBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 200,
    backgroundColor: '#FFF',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 12,
  },
  menuItemActive: {
    backgroundColor: '#FFF9E6',
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
  },
  menuLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  menuLabelActive: {
    color: '#333',
    fontWeight: '600',
  },
  badge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  mainContent: {
    flex: 1,
    padding: 20,
  },
});
