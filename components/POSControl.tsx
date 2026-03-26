import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { DollarSign, Printer, Save, User as UserIcon } from 'lucide-react-native';

const TYPES = ['Tithe', 'Offering', 'Seed', 'Building Fund', 'Thanksgiving', 'Other'];

export default function POSControl() {
  const [amount, setAmount] = useState('');
  const [selectedType, setSelectedType] = useState('Tithe');
  const [description, setDescription] = useState('');
  const [memberName, setMemberName] = useState('');

  const handleProcess = () => {
    // Logic to save to Supabase and generate receipt
    console.log('Processing Transaction:', { amount, selectedType, description, memberName });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.label}>Member Name</Text>
        <View style={styles.inputContainer}>
          <UserIcon size={20} color="#666" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Search or enter name"
            value={memberName}
            onChangeText={setMemberName}
          />
        </View>

        <Text style={styles.label}>Amount</Text>
        <View style={styles.amountContainer}>
          <DollarSign size={32} color="#2ECC71" />
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <Text style={styles.label}>Transaction Type</Text>
        <View style={styles.chipContainer}>
          {TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.chip,
                selectedType === type && styles.selectedChip
              ]}
              onPress={() => setSelectedType(type)}
            >
              <Text style={[
                styles.chipText,
                selectedType === type && styles.selectedChipText
              ]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Description (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Add notes..."
          multiline
          numberOfLines={3}
          value={description}
          onChangeText={setDescription}
        />

        <View style={styles.actionGroup}>
          <TouchableOpacity style={styles.saveButton} onPress={handleProcess}>
            <Save size={20} color="#FFF" />
            <Text style={styles.buttonText}>Save & Receipt</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.printButton}>
            <Printer size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.recentTransactions}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {/* Placeholder for transaction list */}
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No transactions recorded yet today.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1F2937',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#2ECC71',
    paddingVertical: 12,
    marginBottom: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 40,
    fontWeight: '700',
    color: '#111827',
    marginLeft: 10,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectedChip: {
    backgroundColor: '#2ECC71',
    borderColor: '#2ECC71',
  },
  chipText: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '500',
  },
  selectedChipText: {
    color: '#FFF',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  actionGroup: {
    flexDirection: 'row',
    marginTop: 32,
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2ECC71',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    gap: 10,
  },
  printButton: {
    width: 56,
    height: 56,
    backgroundColor: '#1F2937',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  recentTransactions: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 14,
  },
});
