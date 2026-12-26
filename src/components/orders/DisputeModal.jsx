import React, { useState } from 'react';
import { AlertTriangle, ChevronRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const DISPUTE_TYPES = [
  { id: 'missing_item', label: '📦 Missing Item', desc: 'An item I ordered was not in the delivery', sla: 'Response within 2 hours' },
  { id: 'wrong_item', label: '🔄 Wrong Item Received', desc: 'I received a different item than ordered', sla: 'Response within 4 hours' },
  { id: 'quality_issue', label: '⚠️ Quality / Damaged Item', desc: 'Item arrived damaged, expired, or poor quality', sla: 'Response within 24 hours' },
  { id: 'unauthorized_charge', label: '💳 Unauthorized Charge', desc: 'I was charged for something I did not buy', sla: 'Finance review within 4 hours' },
  { id: 'other', label: '🗣️ Other Issue', desc: 'Something else went wrong', sla: 'Response within 24 hours' },
];

const RESOLUTIONS = [
  { id: 'refund', label: 'Refund to payment method', desc: '3–5 business days' },
  { id: 'store_credit', label: 'Store credit (faster)', desc: 'Applied within 1 hour' },
  { id: 'replacement', label: 'Replace on next order', desc: 'Next available delivery slot' },
];

export default function DisputeModal({ order, onSubmit, onClose }) {
  const [step, setStep] = useState('type'); // type | details | resolution | done
  const [disputeType, setDisputeType] = useState(null);
  const [affectedItems, setAffectedItems] = useState([]);
  const [description, setDescription] = useState('');
  const [resolution, setResolution] = useState('refund');

  const selected = DISPUTE_TYPES.find(d => d.id === disputeType);

  const toggleItem = (name) => {
    setAffectedItems(prev => prev.includes(name) ? prev.filter(i => i !== name) : [...prev, name]);
  };

  const handleSubmit = () => {
    setStep('done');
    setTimeout(() => onSubmit({ type: disputeType, affectedItems, description, resolution }), 1800);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="bg-amber-50 border-b border-amber-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <div>
              <p className="font-semibold text-amber-800">Raise a Dispute</p>
              <p className="text-xs text-amber-600">#{order.order_number} · AED {order.total_amount?.toFixed(2)}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        {/* Step indicator */}
        {step !== 'done' && (
          <div className="flex px-6 pt-4 gap-1.5 flex-shrink-0">
            {['type', 'details', 'resolution'].map((s, i) => (
              <div key={s} className={`h-1 flex-1 rounded-full transition-all ${['type', 'details', 'resolution'].indexOf(step) >= i ? 'bg-amber-400' : 'bg-gray-200'}`} />
            ))}
          </div>
        )}

        <div className="p-6 overflow-y-auto">
          {step === 'type' && (
            <div>
              <p className="text-sm font-semibold text-gray-800 mb-4">What went wrong?</p>
              <div className="space-y-2 mb-5">
                {DISPUTE_TYPES.map(dt => (
                  <button
                    key={dt.id}
                    onClick={() => setDisputeType(dt.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${disputeType === dt.id ? 'border-amber-400 bg-amber-50' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <p className={`text-sm font-medium ${disputeType === dt.id ? 'text-amber-800' : 'text-gray-800'}`}>{dt.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{dt.desc}</p>
                    {disputeType === dt.id && (
                      <p className="text-[10px] text-amber-600 font-semibold mt-1">⏱ SLA: {dt.sla}</p>
                    )}
                  </button>
                ))}
              </div>
              <Button disabled={!disputeType} onClick={() => setStep('details')} className="w-full bg-amber-500 hover:bg-amber-600">
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}

          {step === 'details' && (
            <div>
              <p className="text-sm font-semibold text-gray-800 mb-1">Which items are affected?</p>
              <p className="text-xs text-gray-500 mb-3">Select all that apply</p>
              <div className="space-y-1.5 mb-4">
                {order.items?.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => toggleItem(item.product_name)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between ${affectedItems.includes(item.product_name) ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <span>{item.product_name}</span>
                    {affectedItems.includes(item.product_name) && <CheckCircle className="w-4 h-4 text-amber-500" />}
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-gray-800 mb-2">Describe the issue</p>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-3 text-sm mb-4 resize-none focus:outline-none focus:border-amber-300"
                rows={3}
                placeholder="e.g. The milk was expired, the chicken pack was open..."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('type')} className="flex-1">Back</Button>
                <Button
                  disabled={affectedItems.length === 0 && !description}
                  onClick={() => setStep('resolution')}
                  className="flex-1 bg-amber-500 hover:bg-amber-600"
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 'resolution' && (
            <div>
              <p className="text-sm font-semibold text-gray-800 mb-1">How would you like this resolved?</p>
              <p className="text-xs text-gray-500 mb-4">Choose your preferred resolution — our team will review and confirm</p>
              <div className="space-y-2 mb-5">
                {RESOLUTIONS.map(r => (
                  <button
                    key={r.id}
                    onClick={() => setResolution(r.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${resolution === r.id ? 'border-amber-400 bg-amber-50' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <p className={`text-sm font-medium ${resolution === r.id ? 'text-amber-800' : 'text-gray-800'}`}>{r.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{r.desc}</p>
                  </button>
                ))}
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-5">
                <p className="text-xs text-blue-700">
                  📋 <strong>Summary:</strong> {selected?.label} · {affectedItems.length > 0 ? affectedItems.length + ' item(s)' : 'General issue'} · {RESOLUTIONS.find(r => r.id === resolution)?.label}
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('details')} className="flex-1">Back</Button>
                <Button onClick={handleSubmit} className="flex-1 bg-amber-500 hover:bg-amber-600">Submit Dispute</Button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center py-6">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
              <p className="font-semibold text-gray-800 mb-1">Dispute Submitted</p>
              <p className="text-xs text-gray-500 mb-4">Case ID: <strong>DSP-{Math.floor(Math.random() * 90000) + 10000}</strong></p>
              <div className="bg-gray-50 rounded-xl p-3 text-left">
                <p className="text-xs text-gray-500 mb-1">Next steps</p>
                <p className="text-xs text-gray-700">• Our team will review your case within <strong>{selected?.sla?.split('within ')[1] || '24 hours'}</strong></p>
                <p className="text-xs text-gray-700 mt-1">• You'll receive a notification in VISH and via email</p>
                <p className="text-xs text-gray-700 mt-1">• If unresolved after 48h, it escalates to a branch manager</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}