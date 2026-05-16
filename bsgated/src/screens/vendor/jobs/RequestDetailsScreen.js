/**
 * src/screens/vendor/jobs/RequestDetailsScreen.js
 */
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TextInput,
  StyleSheet, SafeAreaView, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { Colors, Fonts, Radius } from '../../../vendor/theme';
import { AppHeader, Avatar, Card, PrimaryButton } from '../../../vendor/components';
import useSharedStore from '../../../store/appStore';
import {
  vendorAcceptAndSchedule,
  vendorStartWork,
  vendorUpdateProgress,
  vendorMarkWorkComplete,
} from '../../../services/maintenanceApi';
import { useTheme } from '../../../hooks/useTheme';

const STATUS_INFO = {
  quote_requested:               { label: 'Quote Requested — Submit Your Bid',      color: '#6D28D9', bg: '#EDE9FE', icon: '📋' },
  assigned:                      { label: 'Assigned — Submit Your Quote',           color: '#6D28D9', bg: '#EDE9FE', icon: '📋' },
  quoted:                        { label: 'Quote Sent — Awaiting Admin Review',     color: '#B45309', bg: '#FEF3C7', icon: '💬' },
  quote_sent_to_resident:        { label: 'Quote Forwarded to Resident',            color: '#0D9488', bg: '#CCFBF1', icon: '📨' },
  quote_accepted:                { label: 'Quote Accepted — Awaiting Assignment',   color: '#15803D', bg: '#DCFCE7', icon: '✅' },
  quote_rejected:                { label: 'Quote Rejected',                         color: '#B91C1C', bg: '#FEE2E2', icon: '❌' },
  vendor_assigned:               { label: 'You Are Assigned — Accept & Schedule',  color: '#6D28D9', bg: '#EDE9FE', icon: '✅' },
  vendor_accepted:               { label: 'Work Scheduled — Ready to Start',       color: '#0D9488', bg: '#CCFBF1', icon: '📅' },
  work_started:                  { label: 'Work Started — Update Progress',         color: '#B45309', bg: '#FEF3C7', icon: '🔨' },
  work_in_progress:              { label: 'Work In Progress',                       color: '#B45309', bg: '#FEF3C7', icon: '⚙️' },
  work_completed:                { label: 'Work Completed — Awaiting Payment',      color: '#15803D', bg: '#DCFCE7', icon: '🏁' },
  payment_requested_to_resident: { label: 'Payment Requested from Resident',        color: '#EA580C', bg: '#FFEDD5', icon: '💳' },
  payment_received:              { label: 'Payment Received',                       color: '#15803D', bg: '#DCFCE7', icon: '💸' },
  closed:                        { label: 'Job Closed & Paid',                      color: '#15803D', bg: '#DCFCE7', icon: '✔️' },
};

export default function RequestDetailsScreen({ navigation, route }) {
  const theme = useTheme();
  const { requestId } = route?.params || {};

  const requests = useSharedStore(s => s.maintenanceRequests);
  const request  = requests.find(r => r.id === requestId);

  const [scheduledDate, setScheduledDate] = useState(request?.scheduledDate || '');
  const [progressNote,  setProgressNote]  = useState('');
  const [loading,       setLoading]       = useState(false);

  if (!request) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: Colors.bg }]}>
        <AppHeader title="Request Details" onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={{ color: Colors.text2 }}>Request not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusInfo = STATUS_INFO[request.status] || {
    label: request.status?.replace(/_/g, ' ') || 'Unknown',
    color: Colors.text2, bg: '#F5F5F5', icon: '📋',
  };

  const handleAcceptSchedule = () => {
    if (!scheduledDate.trim()) {
      Alert.alert('Required', 'Please enter a date/time for the visit.');
      return;
    }
    setLoading(true);
    vendorAcceptAndSchedule(request.id, scheduledDate.trim());
    setTimeout(() => {
      setLoading(false);
      Alert.alert('Accepted!', 'Work scheduled for ' + scheduledDate + '. Resident and admin notified.');
    }, 400);
  };

  const handleStartWork = () => {
    Alert.alert('Start Work', 'Mark work as started?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start Now', onPress: () => {
        vendorStartWork(request.id);
        Alert.alert('Work Started!', 'Resident and admin have been notified.');
      }},
    ]);
  };

  const handleUpdateProgress = () => {
    vendorUpdateProgress(request.id, progressNote || 'Work ongoing');
    setProgressNote('');
    Alert.alert('Updated', 'Progress has been noted.');
  };

  const handleMarkComplete = () => {
    Alert.alert('Mark Work Complete', 'Confirm all work is done?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Mark Complete', onPress: () => {
        vendorMarkWorkComplete(request.id);
        Alert.alert('Done!', 'Work marked complete. Admin will request payment from resident.');
      }},
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: Colors.bg }]}>
      <StatusBar barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'} backgroundColor={theme.header} />
      <AppHeader title="Request Details" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Customer */}
        <Card style={styles.customerCard}>
          <View style={styles.customerRow}>
            <Avatar name={request.residentName || 'Resident'} size={50} color={Colors.purple} />
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{request.residentName}</Text>
              <Text style={styles.customerLoc}>Unit {request.unit}</Text>
              <Text style={styles.customerTime}>
                {new Date(request.createdAt).toLocaleDateString()} · {request.id}
              </Text>
            </View>
          </View>
        </Card>

        {/* Status */}
        <Card>
          <Text style={styles.detailLabel}>Current Status</Text>
          <View style={[styles.statusBadgeRow, { backgroundColor: statusInfo.bg }]}>
            <Text style={{ fontSize: 18, marginRight: 8 }}>{statusInfo.icon}</Text>
            <Text style={[styles.statusBadgeText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
          </View>
        </Card>

        {/* Scheduled date */}
        {!!request.scheduledDate && (
          <Card>
            <Text style={styles.detailLabel}>Scheduled Date</Text>
            <Text style={[styles.detailValue, { color: Colors.teal || '#1A7A7A', fontWeight: '700' }]}>
              {request.scheduledDate}
            </Text>
          </Card>
        )}

        {/* Job details */}
        {[
          { label: 'Service Category', value: request.category },
          { label: 'Issue Title',      value: request.title },
          { label: 'Description',      value: request.description },
          { label: 'Priority',         value: request.priority },
        ].map((row, i) => (
          <Card key={i}>
            <Text style={styles.detailLabel}>{row.label}</Text>
            <Text style={styles.detailValue}>{row.value || '-'}</Text>
          </Card>
        ))}

        {/* Quote */}
        {request.quote && (
          <Card>
            <Text style={styles.detailLabel}>Your Quote</Text>
            <Text style={styles.quoteAmount}>
              Rs {Number(request.quote.amount || 0).toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.detailValue, { marginTop: 4 }]}>{request.quote.description}</Text>
            <Text style={[styles.detailLabel, { marginTop: 6 }]}>
              Estimated: {request.quote.estimatedDays} day(s)
            </Text>
          </Card>
        )}

        {/* STEP 7: Accept & Schedule */}
        {request.status === 'vendor_assigned' && (
          <Card>
            <Text style={styles.sectionTitle}>Step 7: Accept and Schedule Visit</Text>
            <Text style={styles.detailLabel}>Enter your visit date and time</Text>
            <TextInput
              value={scheduledDate}
              onChangeText={setScheduledDate}
              placeholder="e.g. 15 Jan 2026, Morning 9 AM"
              placeholderTextColor={Colors.text3}
              style={styles.input}
            />
            <PrimaryButton
              title={loading ? 'Saving...' : 'Confirm and Schedule'}
              onPress={handleAcceptSchedule}
              color={Colors.purple || '#6D28D9'}
              disabled={loading}
            />
          </Card>
        )}

        {/* STEP 8: Start Work */}
        {request.status === 'vendor_accepted' && (
          <Card>
            <Text style={styles.sectionTitle}>Step 8: Start Work</Text>
            <Text style={[styles.detailLabel, { marginBottom: 12 }]}>
              Scheduled for {request.scheduledDate || 'agreed date'}. Start when you arrive.
            </Text>
            <PrimaryButton
              title="Mark Work as Started"
              onPress={handleStartWork}
              color={Colors.teal || '#1A7A7A'}
            />
          </Card>
        )}

        {/* STEPS 9 & 10: Progress + Complete */}
        {(request.status === 'work_started' || request.status === 'work_in_progress') && (
          <Card>
            <Text style={styles.sectionTitle}>Steps 9 to 10: Progress and Completion</Text>
            <Text style={styles.detailLabel}>Progress Note (optional)</Text>
            <TextInput
              value={progressNote}
              onChangeText={setProgressNote}
              placeholder="e.g. Wiring checked, motor replaced..."
              placeholderTextColor={Colors.text3}
              multiline
              style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            />
            <PrimaryButton
              title="Update Progress"
              onPress={handleUpdateProgress}
              color="#B45309"
            />
            <View style={{ height: 10 }} />
            <PrimaryButton
              title="Mark All Work as Complete"
              onPress={handleMarkComplete}
              color="#15803D"
            />
          </Card>
        )}

        {/* Work complete waiting */}
        {request.status === 'work_completed' && (
          <View style={styles.doneCard}>
            <Text style={{ fontSize: 36 }}>🏁</Text>
            <Text style={styles.doneTitle}>Work Completed!</Text>
            <Text style={styles.doneSub}>
              Admin will request payment from the resident. You will be paid once received.
            </Text>
          </View>
        )}

        {/* Closed */}
        {request.status === 'closed' && (
          <View style={[styles.doneCard, { borderColor: '#DCFCE7', backgroundColor: '#F0FDF4' }]}>
            <Text style={{ fontSize: 36 }}>✔️</Text>
            <Text style={[styles.doneTitle, { color: '#15803D' }]}>Job Closed and Paid!</Text>
            <Text style={styles.doneSub}>
              Rs {request.quote?.amount?.toLocaleString('en-IN') || '-'} has been paid. Thank you!
            </Text>
          </View>
        )}

        {/* Timeline */}
        {request.timeline?.length > 0 && (
          <Card>
            <Text style={styles.detailLabel}>Timeline</Text>
            {[...request.timeline].reverse().map((t, i) => (
              <View key={i} style={styles.timelineItem}>
                <View style={[styles.timelineDot, {
                  backgroundColor: i === 0 ? (Colors.teal || '#1A7A7A') : '#D0EEEE',
                }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.timelineAction}>{t.action}</Text>
                  <Text style={styles.timelineAt}>
                    {new Date(t.at).toLocaleString()} · {t.by}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Footer: Submit Quote button */}
      {(request.status === 'quote_requested' || request.status === 'assigned') && (
        <View style={styles.footer}>
          <PrimaryButton
            title="Submit Your Quote"
            onPress={() => navigation.navigate('SendQuote', { requestId: request.id })}
            color={Colors.purple}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: Colors.bg },
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll:         { padding: 16, paddingBottom: 120 },

  customerCard:   { marginBottom: 10 },
  customerRow:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  customerName:   { fontSize: 17, fontWeight: Fonts.extraBold, color: Colors.text },
  customerLoc:    { fontSize: 13, color: Colors.text2, marginTop: 2 },
  customerTime:   { fontSize: 11, color: Colors.text3, marginTop: 3 },

  detailLabel:    { fontSize: 12, fontWeight: Fonts.semiBold, color: Colors.text2, marginBottom: 5 },
  detailValue:    { fontSize: 14, color: Colors.text, lineHeight: 20 },
  quoteAmount:    { fontSize: 22, fontWeight: Fonts.extraBold, color: Colors.purple },

  statusBadgeRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, padding: 12 },
  statusBadgeText:{ fontSize: 14, fontWeight: Fonts.bold },

  sectionTitle:   { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: 12 },

  input: {
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: Colors.text, marginBottom: 12,
  },

  doneCard: {
    backgroundColor: '#F0FDF4', borderRadius: 16, padding: 24,
    alignItems: 'center', marginBottom: 12,
    borderWidth: 1.5, borderColor: '#BBF7D0', gap: 8,
  },
  doneTitle:      { fontSize: 20, fontWeight: '800', color: Colors.text },
  doneSub:        { fontSize: 13, color: Colors.text2, textAlign: 'center', lineHeight: 20 },

  timelineItem:   { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 12 },
  timelineDot:    { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  timelineAction: { fontSize: 13, fontWeight: '600', color: Colors.text },
  timelineAt:     { fontSize: 11, color: Colors.text3, marginTop: 2 },

  footer: {
    padding: 16, backgroundColor: Colors.white || '#FFF',
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
});