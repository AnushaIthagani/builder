// import useAuthStore from '../store/AuthStore';
// import { requestJson } from './apiClient';

// function token() {
//   return useAuthStore.getState().token;
// }

// function normalizeStatus(status) {
//   return typeof status === 'string' ? status.toLowerCase() : status;
// }

// function etaToEstimatedDays(eta) {
//   if (eta == null) return null;
//   const match = String(eta).match(/\d+/);
//   return match ? Number(match[0]) : eta;
// }

// export function normalizeMaintenanceRequest(req) {
//   if (!req || typeof req !== 'object') return req;

//   return {
//     ...req,
//     status: normalizeStatus(req.status),
//     assignedVendorId: req.vendorId,
//     assignedVendorName: req.vendorName,
//     quote: req.quote || (
//       req.quoteAmount != null
//         ? {
//             amount: req.quoteAmount,
//             description: req.quoteDescription,
//             estimatedDays: etaToEstimatedDays(req.quoteEta),
//             eta: req.quoteEta,
//           }
//         : null
//     ),
//   };
// }

// function normalizePayload(data) {
//   if (Array.isArray(data)) return data.map(normalizeMaintenanceRequest);
//   return normalizeMaintenanceRequest(data);
// }

// function okData(data) {
//   return { ok: true, data: normalizePayload(data?.data ?? data), error: null };
// }

// function failData(error, fallback = 'Network error. Check your connection.') {
//   return { ok: false, data: [], error: error || fallback };
// }

// function fail(error, fallback = 'Network error. Check your connection.') {
//   return { ok: false, error: error || fallback };
// }

// export async function fetchAllMaintenanceRequests() {
//   try {
//     const { response, data } = await requestJson('/maintenance/all', { token: token() });
//     if (!response.ok) return failData(data?.message || 'Failed to load requests');
//     return okData(data);
//   } catch (e) {
//     return failData();
//   }
// }

// export async function fetchMaintenanceRequest(id) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}`, { token: token() });
//     if (!response.ok) return { ok: false, data: null, error: data?.message || 'Failed to load request' };
//     return okData(data);
//   } catch (e) {
//     return { ok: false, data: null, error: 'Network error. Check your connection.' };
//   }
// }

// export async function adminRequestQuote(id, vendorData) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/request-quote`, {
//       method: 'PUT',
//       token: token(),
//       body: vendorData,
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to request quote');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function adminAssignVendor(id, vendorData) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/assign-vendor`, {
//       method: 'PUT',
//       token: token(),
//       body: vendorData,
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to assign vendor');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function adminPaymentReceived(id, amount) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/payment-received`, {
//       method: 'PUT',
//       token: token(),
//       body: { amount },
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to confirm payment');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function adminCloseRequest(id) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/close`, {
//       method: 'PUT',
//       token: token(),
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to close request');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function adminRejectRequest(id, reason) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/reject`, {
//       method: 'PUT',
//       token: token(),
//       body: { reason },
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to reject request');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function submitMaintenanceRequest(form) {
//   try {
//     const user = useAuthStore.getState().user;
//     const { response, data } = await requestJson('/maintenance/submit', {
//       method: 'POST',
//       token: token(),
//       body: {
//         residentId: user?.id,
//         residentName: user?.name,
//         unit: user?.unit || user?.flat || form.unit || '',
//         title: form.title,
//         description: form.description,
//         category: form.category,
//         priority: form.priority,
//         preferredSlot: form.preferredSlot,
//         contactPref: form.contactPref,
//       },
//     });
//     if (!response.ok) return fail(data?.message || 'Submission failed');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function fetchMyMaintenanceRequests() {
//   try {
//     const { response, data } = await requestJson('/maintenance/my', { token: token() });
//     if (!response.ok) return failData(data?.message || 'Failed to load');
//     return okData(data);
//   } catch (e) {
//     return failData();
//   }
// }

// export async function respondToQuote(id, accept) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/respond-quote`, {
//       method: 'PUT',
//       token: token(),
//       body: { accept },
//     });
//     if (!response.ok) return fail(data?.message || 'Failed');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function verifyWork(id) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/verify`, {
//       method: 'PUT',
//       token: token(),
//     });
//     if (!response.ok) return fail(data?.message || 'Failed');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function fetchVendorRequests() {
//   try {
//     const { response, data } = await requestJson('/maintenance/vendor/my', { token: token() });
//     if (!response.ok) return failData(data?.message || 'Failed to load vendor requests');
//     return okData(data);
//   } catch (e) {
//     return failData();
//   }
// }

// export async function vendorSendQuote(id, quoteData) {
//   try {
//     const estimatedDays = quoteData.estimatedDays ?? quoteData.days;
//     const { response, data } = await requestJson(`/maintenance/${id}/send-quote`, {
//       method: 'PUT',
//       token: token(),
//       body: {
//         amount: quoteData.amount ?? quoteData.quoteAmount,
//         description: quoteData.description ?? quoteData.quoteDescription,
//         eta: quoteData.eta ?? (estimatedDays ? `${estimatedDays} days` : ''),
//       },
//     });
//     if (!response.ok) return fail(data?.message || 'Quote submission failed');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function vendorScheduleWork(id, scheduledDate) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/schedule`, {
//       method: 'PUT',
//       token: token(),
//       body: { scheduledDate },
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to schedule work');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function vendorStartWork(id) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/start`, {
//       method: 'PUT',
//       token: token(),
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to start work');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

// export async function vendorCompleteWork(id) {
//   try {
//     const { response, data } = await requestJson(`/maintenance/${id}/complete`, {
//       method: 'PUT',
//       token: token(),
//     });
//     if (!response.ok) return fail(data?.message || 'Failed to complete work');
//     return okData(data);
//   } catch (e) {
//     return fail();
//   }
// }

/**
 * src/services/maintenanceApi.js
 *
 * Maintenance API service — appStore actions కి wrapper.
 * SendQuoteScreen import చేస్తుంది కాబట్టి ఈ file కావాలి.
 * Backend ready అయినప్పుడు ఇక్కడే fetch() calls add చేయవచ్చు.
 */
import useAppStore from '../store/appStore';

/**
 * Vendor submits a quote for a maintenance request.
 * appStore.submitQuote() కి delegate చేస్తుంది.
 *
 * @param {string} requestId
 * @param {{ amount: number, description: string, estimatedDays: number }} quote
 */
export const vendorSendQuote = (requestId, quote) => {
  useAppStore.getState().submitQuote(requestId, quote);
};

/**
 * Resident responds to a quote (accept or reject).
 */
export const residentRespondToQuote = (requestId, accepted) => {
  useAppStore.getState().residentRespondToQuote(requestId, accepted);
};

/**
 * Admin sends quote request to selected vendors.
 */
export const adminSendQuoteRequest = (requestId, vendorList) => {
  useAppStore.getState().adminSendQuoteRequest(requestId, vendorList);
};

/**
 * Admin forwards best quote to resident.
 */
export const adminApproveQuote = (requestId) => {
  useAppStore.getState().adminApproveQuote(requestId);
};

/**
 * Admin assigns & confirms vendor after resident accepts.
 */
export const adminConfirmWorkStart = (requestId) => {
  useAppStore.getState().adminConfirmWorkStart(requestId);
};

/**
 * Vendor accepts job and schedules work date.
 */
export const vendorAcceptAndSchedule = (requestId, scheduledDate) => {
  useAppStore.getState().vendorAcceptAndSchedule(requestId, scheduledDate);
};

/**
 * Vendor marks work as started.
 */
export const vendorStartWork = (requestId) => {
  useAppStore.getState().vendorStartWork(requestId);
};

/**
 * Vendor updates work progress.
 */
export const vendorUpdateProgress = (requestId, note) => {
  useAppStore.getState().vendorUpdateProgress(requestId, note);
};

/**
 * Vendor marks work as complete.
 */
export const vendorMarkWorkComplete = (requestId) => {
  useAppStore.getState().vendorMarkWorkComplete(requestId);
};

/**
 * Admin requests payment from resident.
 */
export const adminRequestPaymentFromResident = (requestId) => {
  useAppStore.getState().adminRequestPaymentFromResident(requestId);
};

/**
 * Resident pays for the completed work.
 */
export const residentPay = (requestId) => {
  useAppStore.getState().residentPay(requestId);
};

/**
 * Admin pays vendor and closes the job.
 */
export const adminPayVendor = (requestId) => {
  useAppStore.getState().adminPayVendor(requestId);
};

export default {
  vendorSendQuote,
  residentRespondToQuote,
  adminSendQuoteRequest,
  adminApproveQuote,
  adminConfirmWorkStart,
  vendorAcceptAndSchedule,
  vendorStartWork,
  vendorUpdateProgress,
  vendorMarkWorkComplete,
  adminRequestPaymentFromResident,
  residentPay,
  adminPayVendor,
};

// ── Extra aliases used by some screens ────────────────────────────

/**
 * Fetch a single maintenance request from store (sync, no network).
 * Returns { ok: true, data } always.
 */
export const fetchMaintenanceRequest = (requestId) => {
  const requests = useAppStore.getState().maintenanceRequests;
  const data = requests.find(r => r.id === requestId) || null;
  return { ok: true, data };
};

/**
 * Alias: vendorScheduleWork → vendorAcceptAndSchedule
 */
export const vendorScheduleWork = (requestId, scheduledDate) => {
  useAppStore.getState().vendorAcceptAndSchedule(requestId, scheduledDate);
  return { ok: true, data: useAppStore.getState().maintenanceRequests.find(r => r.id === requestId) };
};

/**
 * Alias: vendorCompleteWork → vendorMarkWorkComplete
 */
export const vendorCompleteWork = (requestId) => {
  useAppStore.getState().vendorMarkWorkComplete(requestId);
  return { ok: true, data: useAppStore.getState().maintenanceRequests.find(r => r.id === requestId) };
};