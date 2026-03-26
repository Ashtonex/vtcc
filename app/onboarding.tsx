import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, TextInput, 
  ScrollView, Image, KeyboardAvoidingView, Platform 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, User, Mail, Phone, Calendar, Check, Heart, Users } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const MINISTRIES = [
  { id: '1', name: 'Choir', icon: '🎵', description: 'Music ministry' },
  { id: '2', name: 'Media', icon: '📸', description: 'Audio/Visual' },
  { id: '3', name: 'Ushering', icon: '🚪', description: 'Welcome team' },
  { id: '4', name: 'Security', icon: '🛡️', description: 'Safety team' },
  { id: '5', name: 'Sunday School', icon: '📚', description: 'Children ministry' },
  { id: '6', name: 'Youth', icon: '⚡', description: 'Youth fellowship' },
  { id: '7', name: "Women's Ministry", icon: '👩', description: 'Women fellowship' },
  { id: '8', name: "Men's Ministry", icon: '👨', description: 'Men fellowship' },
  { id: '9', name: 'Drama', icon: '🎭', description: 'Performing arts' },
  { id: '10', name: 'Hospitality', icon: '🏠', description: 'Welcome & care' },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    birthday: '',
    address: '',
    selectedMinistries: [] as string[],
  });

  const toggleMinistry = (id: string) => {
    setFormData(prev => ({
      ...prev,
      selectedMinistries: prev.selectedMinistries.includes(id)
        ? prev.selectedMinistries.filter(m => m !== id)
        : [...prev.selectedMinistries, id]
    }));
  };

  const canProceed = () => {
    if (step === 1) return formData.fullName && formData.email;
    return true;
  };

  const handleComplete = () => {
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.content, { paddingTop: insets.top + 40 }]}>
          {step === 1 && (
            <>
              <View style={styles.header}>
                <Text style={styles.logoText}>VTCC</Text>
                <Text style={styles.title}>Welcome to Victory Tabernacle City Church</Text>
                <Text style={styles.subtitle}>Let's get you set up</Text>
              </View>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name *</Text>
                  <View style={styles.inputContainer}>
                    <User size={18} color="#999" />
                    <TextInput 
                      style={styles.input}
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChangeText={(text) => setFormData(prev => ({ ...prev, fullName: text }))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Email Address *</Text>
                  <View style={styles.inputContainer}>
                    <Mail size={18} color="#999" />
                    <TextInput 
                      style={styles.input}
                      placeholder="Enter your email"
                      value={formData.email}
                      onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <View style={styles.inputContainer}>
                    <Phone size={18} color="#999" />
                    <TextInput 
                      style={styles.input}
                      placeholder="+263 ___ ___ ____"
                      value={formData.phone}
                      onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
                      keyboardType="phone-pad"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Birthday</Text>
                  <View style={styles.inputContainer}>
                    <Calendar size={18} color="#999" />
                    <TextInput 
                      style={styles.input}
                      placeholder="DD/MM/YYYY"
                      value={formData.birthday}
                      onChangeText={(text) => setFormData(prev => ({ ...prev, birthday: text }))}
                    />
                  </View>
                </View>
              </View>
            </>
          )}

          {step === 2 && (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Select Your Ministries</Text>
                <Text style={styles.subtitle}>Choose where you'd like to serve (optional)</Text>
              </View>

              <View style={styles.ministryGrid}>
                {MINISTRIES.map((ministry) => (
                  <TouchableOpacity 
                    key={ministry.id}
                    style={[
                      styles.ministryCard,
                      formData.selectedMinistries.includes(ministry.id) && styles.ministryCardSelected
                    ]}
                    onPress={() => toggleMinistry(ministry.id)}
                  >
                    <Text style={styles.ministryIcon}>{ministry.icon}</Text>
                    <Text style={styles.ministryName}>{ministry.name}</Text>
                    <Text style={styles.ministryDesc}>{ministry.description}</Text>
                    {formData.selectedMinistries.includes(ministry.id) && (
                      <View style={styles.checkmark}>
                        <Check size={16} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {step === 3 && (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>You're All Set!</Text>
                <Text style={styles.subtitle}>Here's a summary of your profile</Text>
              </View>

              <View style={styles.summaryCard}>
                <View style={styles.summaryAvatar}>
                  <Text style={styles.summaryAvatarText}>
                    {formData.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.summaryName}>{formData.fullName}</Text>
                <Text style={styles.summaryEmail}>{formData.email}</Text>

                {formData.selectedMinistries.length > 0 && (
                  <View style={styles.summarySection}>
                    <Text style={styles.summaryLabel}>Serving In:</Text>
                    <View style={styles.summaryTags}>
                      {formData.selectedMinistries.map(id => {
                        const ministry = MINISTRIES.find(m => m.id === id);
                        return (
                          <View key={id} style={styles.summaryTag}>
                            <Text style={styles.summaryTagText}>{ministry?.name}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.welcomeMessage}>
                <Text style={styles.welcomeTitle}>Welcome to the Family!</Text>
                <Text style={styles.welcomeText}>
                  You can now access sermons, events, connect with other members, 
                  and stay updated with what's happening at {CHURCH?.name || 'our church'}.
                </Text>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        {step < 3 && (
          <TouchableOpacity 
            style={[styles.nextBtn, !canProceed() && styles.nextBtnDisabled]}
            onPress={() => setStep(step + 1)}
            disabled={!canProceed()}
          >
            <Text style={styles.nextBtnText}>Continue</Text>
            <ChevronRight size={20} color="#000" />
          </TouchableOpacity>
        )}

        {step === 3 && (
          <TouchableOpacity style={styles.completeBtn} onPress={handleComplete}>
            <Text style={styles.completeBtnText}>Get Started</Text>
          </TouchableOpacity>
        )}

        {step > 1 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const CHURCH = { name: 'Victory Tabernacle City Church' };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B1B1B',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 20,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: 4,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#FFF',
  },
  ministryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  ministryCard: {
    width: '47%',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  ministryCardSelected: {
    borderColor: '#FFD700',
    backgroundColor: '#3A3A2A',
  },
  ministryIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  ministryName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  ministryDesc: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryCard: {
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  summaryAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryAvatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  summaryName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  summaryEmail: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  summarySection: {
    marginTop: 20,
    width: '100%',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  summaryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  summaryTag: {
    backgroundColor: '#FFD70020',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  summaryTagText: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '600',
  },
  welcomeMessage: {
    marginTop: 24,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 12,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 30,
  },
  nextBtnDisabled: {
    backgroundColor: '#3A3A3A',
  },
  nextBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  completeBtn: {
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  completeBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  backBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  backBtnText: {
    fontSize: 14,
    color: '#999',
  },
});
