import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { DollarSign, TrendingUp, TrendingDown, Calendar, Download, Filter } from 'lucide-react-native';
import AdminLayout from '@/components/AdminLayout';
import { CHURCH } from '@/constants/church';

type Transaction = {
  id: string;
  member: string;
  type: 'tithe' | 'offering' | 'seed' | 'building';
  amount: number;
  date: string;
  method: string;
};

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', member: 'John Doe', type: 'tithe', amount: 50, date: '2024-01-21', method: 'Cash' },
  { id: '2', member: 'Jane Smith', type: 'offering', amount: 25, date: '2024-01-21', method: 'Mobile Money' },
  { id: '3', member: 'Mike Johnson', type: 'seed', amount: 100, date: '2024-01-20', method: 'Bank Transfer' },
  { id: '4', member: 'Sarah Wilson', type: 'building', amount: 200, date: '2024-01-19', method: 'Bank Transfer' },
  { id: '5', member: 'Tom Brown', type: 'tithe', amount: 75, date: '2024-01-19', method: 'Mobile Money' },
];

const STATS = [
  { label: 'Total Giving', value: '$2,450', change: '+12%', trend: 'up' },
  { label: 'Tithes', value: '$1,200', change: '+8%', trend: 'up' },
  { label: 'Offerings', value: '$450', change: '-5%', trend: 'down' },
  { label: 'Building Fund', value: '$800', change: '+25%', trend: 'up' },
];

export default function AdminFinances() {
  const [period, setPeriod] = useState('this_month');

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      tithe: '#FFD700',
      offering: '#4D96FF',
      seed: '#9B59B6',
      building: '#27AE60',
    };
    return colors[type] || '#666';
  };

  return (
    <AdminLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <Text style={styles.pageTitle}>Finances</Text>
              <Text style={styles.pageSubtitle}>Track giving and offerings</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.filterBtn}>
                <Filter size={18} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.exportBtn}>
                <Download size={18} color="#000" />
                <Text style={styles.exportText}>Export</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.periodSelector}>
            {['this_week', 'this_month', 'this_year'].map((p) => (
              <TouchableOpacity 
                key={p}
                style={[styles.periodBtn, period === p && styles.periodBtnActive]}
                onPress={() => setPeriod(p)}
              >
                <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                  {p.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.statsGrid}>
            {STATS.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
                <View style={styles.statChange}>
                  {stat.trend === 'up' ? (
                    <TrendingUp size={14} color="#27AE60" />
                  ) : (
                    <TrendingDown size={14} color="#E74C3C" />
                  )}
                  <Text style={[styles.changeText, { color: stat.trend === 'up' ? '#27AE60' : '#E74C3C' }]}>
                    {stat.change}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <View style={styles.transactionsList}>
              {MOCK_TRANSACTIONS.map((tx) => (
                <View key={tx.id} style={styles.transactionRow}>
                  <View style={[styles.txTypeDot, { backgroundColor: getTypeColor(tx.type) }]} />
                  <View style={styles.txInfo}>
                    <Text style={styles.txMember}>{tx.member}</Text>
                    <Text style={styles.txType}>{tx.type} • {tx.date} • {tx.method}</Text>
                  </View>
                  <Text style={styles.txAmount}>+${tx.amount}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Giving by Type</Text>
            <View style={styles.givingChart}>
              <View style={styles.chartBar}>
                <View style={[styles.barSegment, { flex: 49, backgroundColor: '#FFD700' }]} />
                <View style={[styles.barSegment, { flex: 18, backgroundColor: '#4D96FF' }]} />
                <View style={[styles.barSegment, { flex: 33, backgroundColor: '#27AE60' }]} />
              </View>
              <View style={styles.chartLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#FFD700' }]} />
                  <Text style={styles.legendText}>Tithes 49%</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#4D96FF' }]} />
                  <Text style={styles.legendText}>Offerings 18%</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#27AE60' }]} />
                  <Text style={styles.legendText}>Building 33%</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  exportText: {
    fontWeight: '600',
    color: '#000',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  periodBtnActive: {
    backgroundColor: '#FFD700',
  },
  periodText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  periodTextActive: {
    color: '#000',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  statChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  transactionsList: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  txTypeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txMember: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  txType: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27AE60',
  },
  givingChart: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
  },
  chartBar: {
    flexDirection: 'row',
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
  },
  barSegment: {
    height: '100%',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
});
