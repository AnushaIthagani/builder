import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BusinessTabBar } from '../../../vendor/components/TabBars';
import { fetchVendorRequests } from '../../../services/maintenanceApi.js';

const P = {
  teal: '#1A7A7A',
  tealSoft: '#E8F5F5',
  tealMid: '#D0EEEE',
  bg: '#E8F5F5',
  surface: '#FFFFFF',
  text: '#1A2E2E',
  textMuted: '#7A9E9E',
  border: '#D0EEEE',
  amber: '#B45309',
  amberBg: '#FEF3C7',
  green: '#15803D',
  greenBg: '#DCFCE7',
  purple: '#6D28D9',
  purpleBg: '#EDE9FE',
};

const TABS = [
  { key: 'new', label: 'New Requests' },
  { key: 'active', label: 'Active Jobs' },
  { key: 'completed', label: 'Done' },
];

const STATUS_BADGE = {
  quote_requested: { label: 'Quote Requested', color: '#0891B2', bg: '#E0F7FA' },
  quote_sent_to_resident: { label: 'Quote Sent', color: '#0D9488', bg: '#CCFBF1' },
  quote_accepted: { label: 'Accepted', color: P.green, bg: P.greenBg },
  vendor_assigned: { label: 'Assigned', color: P.purple, bg: P.purpleBg },
  scheduled: { label: 'Scheduled', color: '#0D9488', bg: '#CCFBF1' },
  in_progress: { label: 'In Progress', color: P.amber, bg: P.amberBg },
  completed: { label: 'Completed', color: P.green, bg: P.greenBg },
  verified: { label: 'Verified', color: P.green, bg: P.greenBg },
  payment_received: { label: 'Paid', color: P.green, bg: P.greenBg },
  closed: { label: 'Closed', color: P.textMuted, bg: '#F5F5F5' },
};

function Badge({ status }) {
  const b = STATUS_BADGE[status] || { label: status || 'Unknown', color: P.textMuted, bg: '#F5F5F5' };
  return (
    <View style={[s.badge, { backgroundColor: b.bg }]}>
      <Text style={[s.badgeText, { color: b.color }]}>{b.label}</Text>
    </View>
  );
}

function matchesTab(req, key) {
  if (key === 'new') return ['quote_requested', 'vendor_assigned'].includes(req.status);
  if (key === 'active') return ['quote_sent_to_resident', 'quote_accepted', 'scheduled', 'in_progress'].includes(req.status);
  if (key === 'completed') return ['completed', 'verified', 'payment_received', 'closed'].includes(req.status);
  return false;
}

export default function RequestListScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('new');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRequests = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    const result = await fetchVendorRequests();
    if (result.ok) {
      setRequests(result.data || []);
    } else {
      Alert.alert('Error', result.error || 'Failed to load requests.');
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  const tabCount = (key) => requests.filter(r => matchesTab(r, key)).length;
  const filteredRequests = requests.filter(r => matchesTab(r, activeTab));

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('RequestDetails', { requestId: item.id })}
      activeOpacity={0.85}
      style={s.card}
    >
      <View style={s.avatar}>
        <Text style={s.avatarText}>{(item.category || 'S').slice(0, 1).toUpperCase()}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <View style={s.topRow}>
          <Text style={s.name} numberOfLines={1}>{item.title || 'Maintenance Request'}</Text>
          <Badge status={item.status} />
        </View>
        <Text style={s.sub}>{item.category || 'Service'} - Unit {item.unit || '-'} - {item.residentName || '-'}</Text>
        <Text style={s.date}>
          {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '-'} - #{item.id}
        </Text>

        {item.quote?.amount && (
          <View style={s.quoteChip}>
            <Text style={s.quoteChipText}>Rs {Number(item.quote.amount).toLocaleString('en-IN')} quoted</Text>
          </View>
        )}

        {item.status === 'quote_requested' && (
          <TouchableOpacity
            style={s.actionBtn}
            onPress={() => navigation.navigate('SendQuote', { requestId: item.id })}
          >
            <Text style={s.actionBtnText}>Submit Quote</Text>
          </TouchableOpacity>
        )}

        {['vendor_assigned', 'scheduled', 'in_progress'].includes(item.status) && (
          <TouchableOpacity
            style={[s.actionBtn, { backgroundColor: P.purple }]}
            onPress={() => navigation.navigate('RequestDetails', { requestId: item.id })}
          >
            <Text style={s.actionBtnText}>Open Job</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.screen}>
      <StatusBar barStyle="light-content" backgroundColor={P.teal} />

      <View style={s.header}>
        <TouchableOpacity style={s.backBtnCircle} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={s.backBtnArrow}>{'<'}</Text>
        </TouchableOpacity>
        <View style={s.headerRow}>
          <View>
            <Text style={s.headerTitle}>My Requests</Text>
            <Text style={s.headerSub}>{requests.length} total - {tabCount('new')} need quote</Text>
          </View>
          <TouchableOpacity style={s.bellBtn} onPress={() => navigation.navigate('VendorNotifications')}>
            <Text style={s.bellText}>!</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.tabBar}>
        {TABS.map(t => {
          const cnt = tabCount(t.key);
          return (
            <TouchableOpacity
              key={t.key}
              style={[s.tab, activeTab === t.key && s.tabActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[s.tabText, activeTab === t.key && s.tabTextActive]}>
                {t.label}{cnt > 0 ? ` (${cnt})` : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={s.loading}>
          <ActivityIndicator size="large" color={P.teal} />
          <Text style={s.loadingText}>Loading requests...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          onRefresh={() => loadRequests(true)}
          refreshing={refreshing}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyTitle}>No requests here</Text>
              <Text style={s.emptySub}>
                {activeTab === 'new' ? 'Admin will invite you when a quote is needed.' : 'Nothing in this category yet.'}
              </Text>
            </View>
          }
        />
      )}

      <BusinessTabBar
        activeTab="Requests"
        onTabPress={(tab) => {
          if (tab === 'Home') navigation.navigate('BusinessHome');
          if (tab === 'Jobs') navigation.navigate('JobsList');
          if (tab === 'Earnings') navigation.navigate('Earnings');
          if (tab === 'Profile') navigation.navigate('VendorProfile');
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  header: { backgroundColor: P.teal, paddingTop: 40, paddingBottom: 16, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtnCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  backBtnArrow: { fontSize: 18, color: '#FFFFFF', fontWeight: '800' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#FFF' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 1 },
  bellBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  bellText: { fontSize: 18, color: '#FFF', fontWeight: '800' },
  tabBar: { flexDirection: 'row', backgroundColor: P.surface, borderBottomWidth: 1, borderBottomColor: P.border },
  tab: { flex: 1, paddingVertical: 11, alignItems: 'center' },
  tabActive: { borderBottomWidth: 3, borderBottomColor: P.teal },
  tabText: { fontSize: 10, fontWeight: '600', color: P.textMuted },
  tabTextActive: { color: P.teal, fontWeight: '800' },
  list: { padding: 14, paddingBottom: 100 },
  card: { backgroundColor: P.surface, borderRadius: 8, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderWidth: 1, borderColor: P.border },
  avatar: { width: 44, height: 44, borderRadius: 8, backgroundColor: P.tealSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800', color: P.teal },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4, gap: 8 },
  name: { fontSize: 14, fontWeight: '800', color: P.text, flex: 1 },
  sub: { fontSize: 12, color: P.textMuted, marginTop: 1 },
  date: { fontSize: 11, color: P.tealMid, marginTop: 3 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 14 },
  badgeText: { fontSize: 10, fontWeight: '800' },
  quoteChip: { marginTop: 6, alignSelf: 'flex-start', backgroundColor: P.greenBg, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: '#BBF7D0' },
  quoteChipText: { fontSize: 11, fontWeight: '700', color: P.green },
  actionBtn: { marginTop: 8, alignSelf: 'flex-start', backgroundColor: P.teal, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  actionBtnText: { fontSize: 12, color: '#FFF', fontWeight: '700' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: P.textMuted, marginTop: 10 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 8, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: P.text },
  emptySub: { fontSize: 14, color: P.textMuted, textAlign: 'center', lineHeight: 20 },
});
