export const TICKET_CATEGORIES = [
  { id: 'general', label: 'General', color: 'bg-slate-100 text-slate-700' },
  { id: 'billing', label: 'Billing', color: 'bg-amber-100 text-amber-700' },
  { id: 'delivery', label: 'Delivery', color: 'bg-blue-100 text-blue-700' },
  { id: 'product_quality', label: 'Product Quality', color: 'bg-rose-100 text-rose-700' },
  { id: 'technical', label: 'Technical', color: 'bg-violet-100 text-violet-700' },
  { id: 'account', label: 'Account', color: 'bg-teal-100 text-teal-700' },
  { id: 'refund', label: 'Refund', color: 'bg-orange-100 text-orange-700' },
  { id: 'other', label: 'Other', color: 'bg-gray-100 text-gray-700' },
];

export const TICKET_STATUSES = [
  { id: 'open', label: 'Open', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  { id: 'awaiting_customer', label: 'Awaiting Customer', color: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
  { id: 'resolved', label: 'Resolved', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  { id: 'closed', label: 'Closed', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  { id: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-600', dot: 'bg-red-500' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low', color: 'bg-slate-100 text-slate-600', ring: 'border-slate-300' },
  { id: 'medium', label: 'Medium', color: 'bg-blue-100 text-blue-700', ring: 'border-blue-300' },
  { id: 'high', label: 'High', color: 'bg-orange-100 text-orange-700', ring: 'border-orange-300' },
  { id: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-700', ring: 'border-red-400' },
];

export const CALL_OUTCOMES = [
  { id: 'resolved', label: 'Resolved', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'escalated', label: 'Escalated', color: 'bg-orange-100 text-orange-700' },
  { id: 'callback_scheduled', label: 'Callback Scheduled', color: 'bg-blue-100 text-blue-700' },
  { id: 'no_answer', label: 'No Answer', color: 'bg-slate-100 text-slate-600' },
  { id: 'abandoned', label: 'Abandoned', color: 'bg-red-100 text-red-600' },
];

export const CALL_STATUSES = [
  { id: 'queued', label: 'Queued', color: 'bg-slate-100 text-slate-700' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-amber-100 text-amber-700' },
  { id: 'completed', label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'missed', label: 'Missed', color: 'bg-red-100 text-red-600' },
  { id: 'voicemail', label: 'Voicemail', color: 'bg-violet-100 text-violet-700' },
  { id: 'failed', label: 'Failed', color: 'bg-red-100 text-red-600' },
];

export const CALL_CATEGORIES = [
  { id: 'general', label: 'General', color: 'bg-slate-100 text-slate-700' },
  { id: 'billing', label: 'Billing', color: 'bg-amber-100 text-amber-700' },
  { id: 'delivery', label: 'Delivery', color: 'bg-blue-100 text-blue-700' },
  { id: 'technical', label: 'Technical', color: 'bg-violet-100 text-violet-700' },
  { id: 'complaint', label: 'Complaint', color: 'bg-rose-100 text-rose-700' },
  { id: 'refund', label: 'Refund', color: 'bg-orange-100 text-orange-700' },
  { id: 'other', label: 'Other', color: 'bg-gray-100 text-gray-700' },
];

export const SLA_HOURS = { low: 48, medium: 24, high: 8, urgent: 2 };

export const TICKET_TEAMS = [
  { id: 'platform_support', label: 'Platform Support', color: 'bg-indigo-100 text-indigo-700' },
  { id: 'customer_support', label: 'Customer Support', color: 'bg-teal-100 text-teal-700' },
];

export const NOTIFICATION_TYPES = {
  new_ticket: { label: 'New Ticket', color: 'bg-blue-100 text-blue-700', icon: 'TicketPlus' },
  new_reply: { label: 'New Reply', color: 'bg-violet-100 text-violet-700', icon: 'MessageCircle' },
  escalation: { label: 'Escalation', color: 'bg-orange-100 text-orange-700', icon: 'ArrowUpCircle' },
  sla_breach: { label: 'SLA Breach', color: 'bg-red-100 text-red-600', icon: 'AlertOctagon' },
  new_call: { label: 'New Call', color: 'bg-teal-100 text-teal-700', icon: 'PhoneCall' },
  assignment: { label: 'Assignment', color: 'bg-indigo-100 text-indigo-700', icon: 'UserPlus' },
  status_change: { label: 'Status Update', color: 'bg-slate-100 text-slate-700', icon: 'RefreshCcw' },
};

export const findMeta = (list, id) => list.find(x => x.id === id) || { id, label: id, color: 'bg-slate-100 text-slate-600' };

export const formatDuration = (sec) => {
  if (!sec) return '0s';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

export const timeAgo = (iso) => {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
};

export const slaStatus = (deadline) => {
  if (!deadline) return { label: '—', color: 'text-slate-400', breached: false };
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff < 0) return { label: 'Breached', color: 'text-red-600', breached: true };
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return { label: h > 0 ? `${h}h ${m}m left` : `${m}m left`, color: h < 1 ? 'text-amber-600' : 'text-emerald-600', breached: false };
};