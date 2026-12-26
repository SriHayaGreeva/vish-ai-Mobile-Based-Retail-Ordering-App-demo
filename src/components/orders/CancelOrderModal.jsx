import React, { useState } from 'react';
import { XCircle, AlertTriangle, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const CANCEL_REASONS = [
  'Changed my mind',
  'Ordered by mistake',
  'Found a better deal elsewhere',
  'Delivery slot no longer works',
  'Missing items / out of stock concerns',
  'Other',
];

export default function CancelOrderModal({ order, onConfirm, onClose }) {
  const [step, setStep] = useState('reason'); // reason | confirm | done
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const canAutoCancel = ['building', 'confirmed'].includes(order.status);

  const handleConfirm = () => {
    const finalReason = reason === 'Other' ? customReason || 'Other' : reason;
    setStep('done');
    setTimeout(() => onConfirm(finalReason), 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-red-50 border-b border-red-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <div>
              <p className="font-semibold text-red-800">Cancel Order</p>
              <p className="text-xs text-red-500">#{order.order_number} · AED {order.total_amount?.toFixed(2)}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="p-6">
          {step === 'reason' && (
            <div>
              <p className="text-sm font-semibold text-gray-800 mb-4">Why are you cancelling?</p>
              <div className="space-y-2 mb-4">
                {CANCEL_REASONS.map(r => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${reason === r ? 'border-red-400 bg-red-50 text-red-700 font-medium' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {reason === 'Other' && (
                <textarea
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm mb-4 resize-none focus:outline-none focus:border-red-300"
                  rows={2}
                  placeholder="Please describe your reason..."
                  value={customReason}
                  onChange={e => setCustomReason(e.target.value)}
                />
              )}
              <Button
                disabled={!reason || (reason === 'Other' && !customReason)}
                onClick={() => setStep('confirm')}
                className="w-full bg-red-500 hover:bg-red-600"
              >
                Continue <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}

          {step === 'confirm' && (
            <div>
              {canAutoCancel ? (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-5">
                  <p className="text-sm font-semibold text-green-800 mb-1">✅ Instant Cancellation Available</p>
                  <p className="text-xs text-green-700">Your order hasn't been picked yet. Cancellation will be immediate and a full refund of <strong>AED {order.total_amount?.toFixed(2)}</strong> will be processed within 3–5 business days.</p>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-amber-800 mb-1">Order Already Being Picked</p>
                      <p className="text-xs text-amber-700">Your order is in progress. Our support team will attempt to intercept it. If not possible, you may refuse the delivery at the door for a full refund.</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="bg-gray-50 rounded-xl p-3 mb-5">
                <p className="text-xs text-gray-500 mb-1">Cancellation reason</p>
                <p className="text-sm text-gray-800">{reason === 'Other' ? customReason : reason}</p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('reason')} className="flex-1">Back</Button>
                <Button onClick={handleConfirm} className="flex-1 bg-red-500 hover:bg-red-600">
                  Confirm Cancellation
                </Button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <XCircle className="w-7 h-7 text-green-600" />
              </div>
              <p className="font-semibold text-gray-800 mb-1">Cancellation Submitted</p>
              <p className="text-xs text-gray-500">Your refund will be processed within 3–5 business days.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}