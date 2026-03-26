import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform, Modal, Pressable, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { User, Menu, X, Play, ExternalLink } from 'lucide-react-native';
import { Link } from 'expo-router';
import { useAuth } from '@/context/auth';
import { CHURCH } from '@/constants/church';
import * as Linking from 'expo-linking';

const logoImg = require('../assets/images/icon.png');

export default function Navbar() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const socialLinks = [
    { key: 'youtube', label: 'YouTube' },
    { key: 'x', label: 'X (Twitter)' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'facebook', label: 'Facebook' },
  ];

  return (
    <>
      <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
        <View style={styles.content}>
          <Link href="/" asChild>
            <TouchableOpacity style={styles.logoContainer}>
              {logoImg ? (
                <Image source={logoImg} style={styles.logoImage} />
              ) : (
                <Text style={styles.logoText}>VTCC</Text>
              )}
            </TouchableOpacity>
          </Link>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.liveBtn}>
              <Play size={14} color="#fff" fill="red" />
              <Text style={styles.liveText}>LIVE</Text>
            </TouchableOpacity>
            
            {!user ? (
              <>
                <Link href="/sign-in" asChild>
                  <TouchableOpacity style={styles.textButton}>
                    <Text style={styles.textButtonLabel}>Sign In</Text>
                  </TouchableOpacity>
                </Link>
                <Link href="/sign-up" asChild>
                  <TouchableOpacity style={styles.signUpButton}>
                    <Text style={styles.signUpLabel}>Register</Text>
                  </TouchableOpacity>
                </Link>
              </>
            ) : (
              <Link href="/profile" asChild>
                <TouchableOpacity style={styles.profileButton}>
                  <User size={20} color="#FFD700" />
                </TouchableOpacity>
              </Link>
            )}
            <TouchableOpacity style={styles.menuButton} onPress={() => setMenuOpen(true)}>
              <Menu size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Modal visible={menuOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{CHURCH.name}</Text>
              <TouchableOpacity onPress={() => setMenuOpen(false)}>
                <X size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.menuLinks}>
              <TouchableOpacity style={styles.menuLink} onPress={() => { setMenuOpen(false) }}><Text style={styles.menuLinkText}>Home</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuLink} onPress={() => { setMenuOpen(false) }}><Text style={styles.menuLinkText}>Watch Live</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuLink} onPress={() => { setMenuOpen(false) }}><Text style={styles.menuLinkText}>Sermons</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuLink} onPress={() => { setMenuOpen(false) }}><Text style={styles.menuLinkText}>Groups</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuLink} onPress={() => { setMenuOpen(false) }}><Text style={styles.menuLinkText}>Events</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuLink} onPress={() => { setMenuOpen(false) }}><Text style={styles.menuLinkText}>Devotional</Text></TouchableOpacity>
            </View>

            <View style={styles.socialSection}>
              <Text style={styles.socialTitle}>Follow Us</Text>
              <View style={styles.socialLinks}>
                {socialLinks.map((item) => {
                  const url = CHURCH.social[item.key as keyof typeof CHURCH.social];
                  return (
                    <TouchableOpacity key={item.key} style={styles.socialBtn} onPress={() => { Linking.openURL(url); setMenuOpen(false); }}>
                      <Text style={styles.socialBtnText}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.contactSection}>
              <Text style={styles.contactTitle}>Contact</Text>
              <Text style={styles.contactText}>{CHURCH.contact.email}</Text>
              <Text style={styles.contactText}>{CHURCH.contact.phone}</Text>
              <Text style={styles.contactText}>{CHURCH.location.city}, {CHURCH.location.country}</Text>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  logoText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  liveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'red',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  liveText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  textButton: {
    paddingHorizontal: 12,
  },
  textButtonLabel: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  signUpButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  signUpLabel: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  menuLinks: {
    gap: 8,
    marginBottom: 24,
  },
  menuLink: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuLinkText: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  socialSection: {
    marginBottom: 24,
  },
  socialTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  socialLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialBtn: {
    backgroundColor: '#1B1B1B',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  socialBtnText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '600',
  },
  contactSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
});
