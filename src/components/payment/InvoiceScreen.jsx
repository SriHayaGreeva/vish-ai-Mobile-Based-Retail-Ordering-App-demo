import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, FileType, Mail, CheckCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { downloadInvoicePdf, downloadInvoiceTxt, computeTotals } from '@/lib/invoiceGenerator';

export default function InvoiceScreen({ order, title, subtitle, onClose, continueLabel = 'Done' }) {
  const [emailAddr, setEmailAddr] = useState(order?.customer_email || '');
  const [emailState, setEmailState] = useState({ status: 'idle', message: '' }); // idle | sending | sent | error
  const [downloading, setDownloading] = useState(null);

  if (!order) return null;

  const { total } = computeTotals(order);

  const handleDownloadPdf = async () => {
    setDownloading('pdf');
    try {
      downloadInvoicePdf(order);
    } finally {
      setTimeout(() => setDownloading(null), 600);
    }
  };

  const handleDownloadTxt = async () => {
    setDownloading('txt');
    try {
      downloadInvoiceTxt(order);
    } finally {
      setTimeout(() => setDownloading(null), 600);
    }
  };

  const handleEmail = async () => {
    setEmailState({ status: 'sending', message: '' });
    try {
      const res = await base44.functions.invoke('sendInvoiceEmail', {
        order_id: order.id,
        email: emailAddr || undefined,
      });
      const data = res?.data ?? res;
      if (data?.success) {
        setEmailState({ status: 'sent', message: `Sent to ${data.sent_to}` });
      } else {
        setEmailState({ status: 'error', message: data?.error || 'Failed to send email' });
      }
    } catch (e) {
      setEmailState({ status: 'error', message: e?.message || 'Failed to send email' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="bg-white border border-border rounded-2xl p-5 max-w-md mx-auto shadow-sm"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-accent text-base">{title || 'Order Confirmed!'}</h3>
            <p className="text-xs text-muted-foreground">{subtitle || `Your order has been placed successfully`}</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Order info */}
      <div className="bg-secondary/40 rounded-xl p-3 mb-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Order #</p>
          <p className="text-sm font-bold text-accent">{order.order_number || order.id}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Total Paid</p>
          <p className="text-sm font-bold text-primary">AED {(total || 0).toFixed(2)}</p>
        </div>
      </div>

      {/* Tax Invoice section */}
      <div className="mb-4">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Tax Invoice</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={handleDownloadPdf} disabled={downloading === 'pdf'} className="rounded-xl h-10">
            {downloading === 'pdf' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
            Download PDF
          </Button>
          <Button variant="outline" onClick={handleDownloadTxt} disabled={downloading === 'txt'} className="rounded-xl h-10">
            {downloading === 'txt' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileType className="w-4 h-4 mr-2" />}
            Download TXT
          </Button>
        </div>
      </div>

      {/* Email push option */}
      <div className="mb-4">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Email Invoice</p>
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder={order.customer_email || 'you@email.com'}
            value={emailAddr}
            onChange={e => setEmailAddr(e.target.value)}
            className="rounded-xl h-10 flex-1"
          />
          <Button onClick={handleEmail} disabled={emailState.status === 'sending'} className="rounded-xl">
            {emailState.status === 'sending' ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Mail className="w-4 h-4 mr-1.5" />}
            Send
          </Button>
        </div>
        {emailState.status === 'sent' && (
          <p className="text-[11px] text-emerald-600 mt-1.5 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> {emailState.message}
          </p>
        )}
        {emailState.status === 'error' && (
          <p className="text-[11px] text-red-500 mt-1.5">{emailState.message}</p>
        )}
      </div>

      <Button onClick={onClose} className="w-full rounded-xl h-11">
        {continueLabel}
      </Button>
    </motion.div>
  );
}