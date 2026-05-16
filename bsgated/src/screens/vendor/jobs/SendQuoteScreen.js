

// import React, { useState, useEffect } from 'react';
// import {
//   View, Text, ScrollView, TextInput, KeyboardAvoidingView, Platform,
//   StyleSheet, SafeAreaView, StatusBar, Alert, ActivityIndicator,
// } from 'react-native';
// import { Colors, Fonts, Radius } from '../../../vendor/theme';
// import { AppHeader, Card, PrimaryButton } from '../../../vendor/components';
// import { useAuthStore }  from '../../../store/AuthStore';
// import { requestJson }   from '../../../services/apiClient';
// import { useTheme }      from '../../../hooks/useTheme';

// export default function SendQuoteScreen({ navigation, route }) {
//   const theme      = useTheme();
//   const { requestId } = route?.params || {};

//   const token    = useAuthStore(s => s.token);
//   const authUser = useAuthStore(s => s.user);

//   const [request,     setRequest]     = useState(null);
//   const [fetching,    setFetching]    = useState(true);
//   const [amount,      setAmount]      = useState('');
//   const [description, setDescription] = useState('');
//   const [estDays,     setEstDays]     = useState('');
//   const [submitting,  setSubmitting]  = useState(false);

//   // ── Fetch request details from backend ─────────────────────────────────────
//   useEffect(() => {
//     const load = async () => {
//       try {
//         const { response, data } = await requestJson(
//           `/maintenance/${requestId}`,
//           { token }
//         );
//         if (response.ok && data) setRequest(data);
//       } catch (e) {
//         console.error('Fetch request error:', e);
//       } finally {
//         setFetching(false);
//       }
//     };
//     if (requestId) load();
//   }, [requestId, token]);

//   // ── Submit quote to backend ─────────────────────────────────────────────────
//   // POST /api/maintenance/{id}/send-quote
//   // body: { vendorId, quoteAmount, quoteDescription, estimatedDays }
//   const handleSubmit = async () => {
//     if (!amount || !description || !estDays) {
//       Alert.alert('Missing Fields', 'Please fill in all fields before submitting.');
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const { response, data } = await requestJson(
//         `/maintenance/${requestId}/send-quote`,
//         {
//           method: 'PUT',
//           token,
//           body: {
//             vendorId:         authUser?.id,
//             quoteAmount:      parseFloat(amount),
//             quoteDescription: description,
//             estimatedDays:    parseInt(estDays, 10),
//           },
//         }
//       );

//       if (response.ok) {
//         Alert.alert(
//           '✅ Quote Submitted',
//           'Admin will review and forward to the resident.',
//           [{ text: 'OK', onPress: () => navigation.navigate('RequestList') }]
//         );
//       } else {
//         Alert.alert('Error', data?.message || 'Quote submission failed. Try again.');
//       }
//     } catch (e) {
//       Alert.alert('Network Error', 'Check your connection and try again.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   if (fetching) {
//     return (
//       <SafeAreaView style={[styles.safe, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
//         <ActivityIndicator size="large" color={Colors.teal || '#1A7A7A'} />
//       </SafeAreaView>
//     );
//   }

//   const req = request || { id: requestId, category: 'Service', residentName: '' };

//   return (
//     <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
//       <StatusBar barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'} backgroundColor={theme.header} />
//       <AppHeader title="Send Quote" onBack={() => navigation.goBack()} />

//       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
//         <ScrollView
//           contentContainerStyle={styles.scroll}
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//         >

//           {/* Info banner */}
//           <View style={styles.infoBanner}>
//             <Text style={styles.infoBannerText}>
//               #{req.id}  ·  {req.category}  ·  {req.residentName}
//             </Text>
//           </View>

//           {/* Issue title read-only */}
//           <Card>
//             <Text style={styles.label}>Issue</Text>
//             <Text style={styles.issueText}>{req.title || req.description || '—'}</Text>
//           </Card>

//           {/* Amount */}
//           <Card>
//             <Text style={styles.label}>Quote Amount (₹) *</Text>
//             <View style={styles.amountRow}>
//               <View style={styles.currencyBox}>
//                 <Text style={styles.currency}>₹</Text>
//               </View>
//               <TextInput
//                 value={amount}
//                 onChangeText={setAmount}
//                 keyboardType="numeric"
//                 style={styles.amountInput}
//                 placeholderTextColor={Colors.text3}
//                 placeholder="0"
//               />
//             </View>
//           </Card>

//           {/* Work Description */}
//           <Card>
//             <Text style={styles.label}>Work Description *</Text>
//             <TextInput
//               value={description}
//               onChangeText={setDescription}
//               multiline
//               numberOfLines={4}
//               style={styles.textarea}
//               placeholderTextColor={Colors.text3}
//               placeholder="Describe the work you will do..."
//               textAlignVertical="top"
//             />
//           </Card>

//           {/* Estimated Days */}
//           <Card>
//             <Text style={styles.label}>Estimated Days to Complete *</Text>
//             <TextInput
//               value={estDays}
//               onChangeText={setEstDays}
//               keyboardType="numeric"
//               style={styles.input}
//               placeholderTextColor={Colors.text3}
//               placeholder="e.g. 3"
//             />
//           </Card>

//           {/* Summary */}
//           {amount ? (
//             <Card style={styles.summaryCard}>
//               <Text style={styles.summaryTitle}>Quote Summary</Text>
//               {[
//                 ['Category',  req.category || '—'],
//                 ['Amount',    amount ? ('₹' + amount) : '—'],
//                 ['Est. Days', estDays ? (estDays + ' days') : '—'],
//               ].map(([k, v], i) => (
//                 <View key={i} style={[styles.summaryRow, i < 2 && styles.summaryBorder]}>
//                   <Text style={styles.summaryKey}>{k}</Text>
//                   <Text style={styles.summaryVal}>{v}</Text>
//                 </View>
//               ))}
//             </Card>
//           ) : null}

//         </ScrollView>
//       </KeyboardAvoidingView>

//       <View style={styles.footer}>
//         {submitting ? (
//           <ActivityIndicator size="large" color={Colors.purple || '#6D28D9'} />
//         ) : (
//           <PrimaryButton
//             title="Submit Quote to Admin"
//             onPress={handleSubmit}
//             color={Colors.purple}
//           />
//         )}
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safe:   { flex: 1, backgroundColor: Colors.bg },
//   scroll: { padding: 16, paddingBottom: 100 },

//   infoBanner:     { backgroundColor: Colors.tealLight, borderRadius: Radius.md, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: (Colors.teal || '#1A7A7A') + '40' },
//   infoBannerText: { fontSize: 12, color: Colors.purple, fontWeight: Fonts.semiBold },

//   label:     { fontSize: 12, fontWeight: Fonts.semiBold, color: Colors.text2, marginBottom: 8 },
//   issueText: { fontSize: 14, color: Colors.text, lineHeight: 20 },

//   amountRow:   { flexDirection: 'row', alignItems: 'center' },
//   currencyBox: { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: Colors.bg, borderWidth: 1.5, borderColor: Colors.border, borderRightWidth: 0, borderTopLeftRadius: Radius.md, borderBottomLeftRadius: Radius.md },
//   currency:    { fontSize: 16, fontWeight: Fonts.bold, color: Colors.purple },
//   amountInput: { flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderTopRightRadius: Radius.md, borderBottomRightRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontWeight: Fonts.bold, color: Colors.text },

//   input:    { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text },
//   textarea: { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text, minHeight: 90 },

//   summaryCard:   { backgroundColor: Colors.tealLight, borderColor: (Colors.teal || '#1A7A7A') + '30' },
//   summaryTitle:  { fontSize: 14, fontWeight: Fonts.bold, color: Colors.purple, marginBottom: 10 },
//   summaryRow:    { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
//   summaryBorder: { borderBottomWidth: 1, borderBottomColor: (Colors.purple || '#6D28D9') + '20' },
//   summaryKey:    { fontSize: 13, color: Colors.text2 },
//   summaryVal:    { fontSize: 13, fontWeight: Fonts.bold, color: Colors.text },

//   footer: { padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
// });


// import React, { useState, useEffect } from 'react';
// import {
//   View, Text, ScrollView, TextInput, KeyboardAvoidingView, Platform,
//   StyleSheet, SafeAreaView, StatusBar, Alert, ActivityIndicator,
// } from 'react-native';
// import { Colors, Fonts, Radius } from '../../../vendor/theme';
// import { AppHeader, Card, PrimaryButton } from '../../../vendor/components';
// import { useAuthStore }    from '../../../store/AuthStore';
// import { vendorSendQuote } from '../../../services/maintenanceApi';
// import { useTheme }        from '../../../hooks/useTheme';

// export default function SendQuoteScreen({ navigation, route }) {
//   const theme         = useTheme();
//   const { requestId } = route?.params || {};

//   const token    = useAuthStore(s => s.token);
//   const authUser = useAuthStore(s => s.user);

//   const [request,     setRequest]     = useState(null);
//   const [fetching,    setFetching]    = useState(true);
//   const [amount,      setAmount]      = useState('');
//   const [description, setDescription] = useState('');
//   const [estDays,     setEstDays]     = useState('');
//   const [submitting,  setSubmitting]  = useState(false);

//   // ── Fetch request details ─────────────────────────────────────────────────
//   useEffect(() => {
//     const load = async () => {
//       try {
//         const { requestJson } = await import('../../../services/apiClient');
//         const { response, data } = await requestJson(
//           `/maintenance/${requestId}`,
//           { token }
//         );
//         if (response.ok && data) setRequest(data?.data ?? data);
//       } catch (e) {
//         console.error('Fetch request error:', e);
//       } finally {
//         setFetching(false);
//       }
//     };
//     if (requestId) load();
//   }, [requestId, token]);

//   // ── Submit quote ──────────────────────────────────────────────────────────
//   // ✅ FIX: vendorSendQuote వాడుతున్నాం — body keys backend కి match అవుతాయి
//   // { quoteAmount, quoteDescription, estimatedDays } → { amount, description, eta }
//   const handleSubmit = async () => {
//     if (!amount || !description || !estDays) {
//       Alert.alert('Missing Fields', 'Please fill in all fields before submitting.');
//       return;
//     }

//     setSubmitting(true);
//     const result = await vendorSendQuote(requestId, {
//       quoteAmount:      parseFloat(amount),
//       quoteDescription: description,
//       estimatedDays:    parseInt(estDays, 10),
//     });

//     setSubmitting(false);

//     if (result.ok) {
//       Alert.alert(
//         '✅ Quote Submitted',
//         'Admin will review and forward to the resident.',
//         [{ text: 'OK', onPress: () => navigation.navigate('RequestList') }]
//       );
//     } else {
//       Alert.alert('Error', result.error || 'Quote submission failed. Try again.');
//     }
//   };

//   if (fetching) {
//     return (
//       <SafeAreaView style={[styles.safe, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
//         <ActivityIndicator size="large" color={Colors.teal || '#1A7A7A'} />
//       </SafeAreaView>
//     );
//   }

//   const req = request || { id: requestId, category: 'Service', residentName: '' };

//   return (
//     <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
//       <StatusBar barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'} backgroundColor={theme.header} />
//       <AppHeader title="Send Quote" onBack={() => navigation.goBack()} />

//       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
//         <ScrollView
//           contentContainerStyle={styles.scroll}
//           showsVerticalScrollIndicator={false}
//           keyboardShouldPersistTaps="handled"
//         >
//           {/* Info banner */}
//           <View style={styles.infoBanner}>
//             <Text style={styles.infoBannerText}>
//               #{req.id}  ·  {req.category}  ·  {req.residentName}
//             </Text>
//           </View>

//           {/* Issue title read-only */}
//           <Card>
//             <Text style={styles.label}>Issue</Text>
//             <Text style={styles.issueText}>{req.title || req.description || '—'}</Text>
//           </Card>

//           {/* Amount */}
//           <Card>
//             <Text style={styles.label}>Quote Amount (₹) *</Text>
//             <View style={styles.amountRow}>
//               <View style={styles.currencyBox}>
//                 <Text style={styles.currency}>₹</Text>
//               </View>
//               <TextInput
//                 value={amount}
//                 onChangeText={setAmount}
//                 keyboardType="numeric"
//                 style={styles.amountInput}
//                 placeholderTextColor={Colors.text3}
//                 placeholder="0"
//               />
//             </View>
//           </Card>

//           {/* Work Description */}
//           <Card>
//             <Text style={styles.label}>Work Description *</Text>
//             <TextInput
//               value={description}
//               onChangeText={setDescription}
//               multiline
//               numberOfLines={4}
//               style={styles.textarea}
//               placeholderTextColor={Colors.text3}
//               placeholder="Describe the work you will do..."
//               textAlignVertical="top"
//             />
//           </Card>

//           {/* Estimated Days */}
//           <Card>
//             <Text style={styles.label}>Estimated Days to Complete *</Text>
//             <TextInput
//               value={estDays}
//               onChangeText={setEstDays}
//               keyboardType="numeric"
//               style={styles.input}
//               placeholderTextColor={Colors.text3}
//               placeholder="e.g. 3"
//             />
//           </Card>

//           {/* Summary */}
//           {amount ? (
//             <Card style={styles.summaryCard}>
//               <Text style={styles.summaryTitle}>Quote Summary</Text>
//               {[
//                 ['Category',  req.category || '—'],
//                 ['Amount',    amount ? ('₹' + amount) : '—'],
//                 ['Est. Days', estDays ? (estDays + ' days') : '—'],
//               ].map(([k, v], i) => (
//                 <View key={i} style={[styles.summaryRow, i < 2 && styles.summaryBorder]}>
//                   <Text style={styles.summaryKey}>{k}</Text>
//                   <Text style={styles.summaryVal}>{v}</Text>
//                 </View>
//               ))}
//             </Card>
//           ) : null}

//         </ScrollView>
//       </KeyboardAvoidingView>

//       <View style={styles.footer}>
//         {submitting ? (
//           <ActivityIndicator size="large" color={Colors.purple || '#6D28D9'} />
//         ) : (
//           <PrimaryButton
//             title="Submit Quote to Admin"
//             onPress={handleSubmit}
//             color={Colors.purple}
//           />
//         )}
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safe:   { flex: 1, backgroundColor: Colors.bg },
//   scroll: { padding: 16, paddingBottom: 100 },

//   infoBanner:     { backgroundColor: Colors.tealLight, borderRadius: Radius.md, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: (Colors.teal || '#1A7A7A') + '40' },
//   infoBannerText: { fontSize: 12, color: Colors.purple, fontWeight: Fonts.semiBold },

//   label:     { fontSize: 12, fontWeight: Fonts.semiBold, color: Colors.text2, marginBottom: 8 },
//   issueText: { fontSize: 14, color: Colors.text, lineHeight: 20 },

//   amountRow:   { flexDirection: 'row', alignItems: 'center' },
//   currencyBox: { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: Colors.bg, borderWidth: 1.5, borderColor: Colors.border, borderRightWidth: 0, borderTopLeftRadius: Radius.md, borderBottomLeftRadius: Radius.md },
//   currency:    { fontSize: 16, fontWeight: Fonts.bold, color: Colors.purple },
//   amountInput: { flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderTopRightRadius: Radius.md, borderBottomRightRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontWeight: Fonts.bold, color: Colors.text },

//   input:    { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text },
//   textarea: { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text, minHeight: 90 },

//   summaryCard:   { backgroundColor: Colors.tealLight, borderColor: (Colors.teal || '#1A7A7A') + '30' },
//   summaryTitle:  { fontSize: 14, fontWeight: Fonts.bold, color: Colors.purple, marginBottom: 10 },
//   summaryRow:    { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
//   summaryBorder: { borderBottomWidth: 1, borderBottomColor: (Colors.purple || '#6D28D9') + '20' },
//   summaryKey:    { fontSize: 13, color: Colors.text2 },
//   summaryVal:    { fontSize: 13, fontWeight: Fonts.bold, color: Colors.text },

//   footer: { padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
// });


import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TextInput, KeyboardAvoidingView, Platform,
  StyleSheet, SafeAreaView, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { Colors, Fonts, Radius } from '../../../vendor/theme';
import { AppHeader, Card, PrimaryButton } from '../../../vendor/components';
import { vendorSendQuote } from '../../../services/maintenanceApi.js';
import { useAuthStore }    from '../../../store/AuthStore';
import { useTheme }        from '../../../hooks/useTheme';

export default function SendQuoteScreen({ navigation, route }) {
  const theme         = useTheme();
  const { requestId } = route?.params || {};

  // ✅ FIX: token hook గా తీస్తున్నాం — maintenanceApi.js లో getState() వాడుతుంది
  //         రెండూ same token, consistent గా ఉంటాయి
  const token = useAuthStore(s => s.token);

  const [request,     setRequest]     = useState(null);
  const [fetching,    setFetching]    = useState(true);
  const [amount,      setAmount]      = useState('');
  const [description, setDescription] = useState('');
  const [estDays,     setEstDays]     = useState('');
  const [submitting,  setSubmitting]  = useState(false);

  // ── Fetch request details ─────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      if (!requestId) { setFetching(false); return; }
      try {
        const { requestJson } = await import('../../../services/apiClient');
        const { response, data } = await requestJson(
          `/maintenance/${requestId}`,
          { token }   // ✅ token here is from hook — passed explicitly
        );
        if (response.ok && data) setRequest(data?.data ?? data);
        else console.warn('Fetch request failed:', data?.message);
      } catch (e) {
        console.error('Fetch request error:', e);
      } finally {
        setFetching(false);
      }
    };
    load();
  }, [requestId, token]);

  // ── Submit quote ──────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!amount || !description || !estDays) {
      Alert.alert('Missing Fields', 'Please fill in all fields before submitting.');
      return;
    }

    setSubmitting(true);

    // ✅ vendorSendQuote internally uses useAuthStore.getState().token
    //    which is the same token — no mismatch
    const result = await vendorSendQuote(requestId, {
      quoteAmount:      parseFloat(amount),
      quoteDescription: description,
      estimatedDays:    parseInt(estDays, 10),
    });

    setSubmitting(false);

    if (result.ok) {
      Alert.alert(
        '✅ Quote Submitted',
        'Admin will review and forward to the resident.',
        [{ text: 'OK', onPress: () => navigation.navigate('RequestList') }]
      );
    } else {
      Alert.alert('Error', result.error || 'Quote submission failed. Try again.');
    }
  };

  if (fetching) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.teal || '#1A7A7A'} />
      </SafeAreaView>
    );
  }

  const req = request || { id: requestId, category: 'Service', residentName: '' };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'} backgroundColor={theme.header} />
      <AppHeader title="Send Quote" onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Info banner */}
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>
              #{req.id}  ·  {req.category}  ·  {req.residentName}
            </Text>
          </View>

          {/* Issue title read-only */}
          <Card>
            <Text style={styles.label}>Issue</Text>
            <Text style={styles.issueText}>{req.title || req.description || '—'}</Text>
          </Card>

          {/* Amount */}
          <Card>
            <Text style={styles.label}>Quote Amount (₹) *</Text>
            <View style={styles.amountRow}>
              <View style={styles.currencyBox}>
                <Text style={styles.currency}>₹</Text>
              </View>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                style={styles.amountInput}
                placeholderTextColor={Colors.text3}
                placeholder="0"
              />
            </View>
          </Card>

          {/* Work Description */}
          <Card>
            <Text style={styles.label}>Work Description *</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={styles.textarea}
              placeholderTextColor={Colors.text3}
              placeholder="Describe the work you will do..."
              textAlignVertical="top"
            />
          </Card>

          {/* Estimated Days */}
          <Card>
            <Text style={styles.label}>Estimated Days to Complete *</Text>
            <TextInput
              value={estDays}
              onChangeText={setEstDays}
              keyboardType="numeric"
              style={styles.input}
              placeholderTextColor={Colors.text3}
              placeholder="e.g. 3"
            />
          </Card>

          {/* Summary */}
          {amount ? (
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Quote Summary</Text>
              {[
                ['Category',  req.category || '—'],
                ['Amount',    amount ? ('₹' + amount) : '—'],
                ['Est. Days', estDays ? (estDays + ' days') : '—'],
              ].map(([k, v], i) => (
                <View key={i} style={[styles.summaryRow, i < 2 && styles.summaryBorder]}>
                  <Text style={styles.summaryKey}>{k}</Text>
                  <Text style={styles.summaryVal}>{v}</Text>
                </View>
              ))}
            </Card>
          ) : null}

        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        {submitting ? (
          <ActivityIndicator size="large" color={Colors.purple || '#6D28D9'} />
        ) : (
          <PrimaryButton
            title="Submit Quote to Admin"
            onPress={handleSubmit}
            color={Colors.purple}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 16, paddingBottom: 100 },

  infoBanner:     { backgroundColor: Colors.tealLight, borderRadius: Radius.md, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: (Colors.teal || '#1A7A7A') + '40' },
  infoBannerText: { fontSize: 12, color: Colors.purple, fontWeight: Fonts.semiBold },

  label:     { fontSize: 12, fontWeight: Fonts.semiBold, color: Colors.text2, marginBottom: 8 },
  issueText: { fontSize: 14, color: Colors.text, lineHeight: 20 },

  amountRow:   { flexDirection: 'row', alignItems: 'center' },
  currencyBox: { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: Colors.bg, borderWidth: 1.5, borderColor: Colors.border, borderRightWidth: 0, borderTopLeftRadius: Radius.md, borderBottomLeftRadius: Radius.md },
  currency:    { fontSize: 16, fontWeight: Fonts.bold, color: Colors.purple },
  amountInput: { flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderTopRightRadius: Radius.md, borderBottomRightRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontWeight: Fonts.bold, color: Colors.text },

  input:    { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text },
  textarea: { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: Colors.text, minHeight: 90 },

  summaryCard:   { backgroundColor: Colors.tealLight, borderColor: (Colors.teal || '#1A7A7A') + '30' },
  summaryTitle:  { fontSize: 14, fontWeight: Fonts.bold, color: Colors.purple, marginBottom: 10 },
  summaryRow:    { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  summaryBorder: { borderBottomWidth: 1, borderBottomColor: (Colors.purple || '#6D28D9') + '20' },
  summaryKey:    { fontSize: 13, color: Colors.text2 },
  summaryVal:    { fontSize: 13, fontWeight: Fonts.bold, color: Colors.text },

  footer: { padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
});
