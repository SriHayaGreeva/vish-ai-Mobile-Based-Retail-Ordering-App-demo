import React from 'react';
import { X, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AamadmiLogo from '../AamadmiLogo';

const reportDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const weeklyData = [
  { day: 'Mon', baskets: 1245, revenue: 43575 },
  { day: 'Tue', baskets: 1380, revenue: 48300 },
  { day: 'Wed', baskets: 1190, revenue: 41650 },
  { day: 'Thu', baskets: 1520, revenue: 53200 },
  { day: 'Fri', baskets: 2100, revenue: 73500 },
  { day: 'Sat', baskets: 1850, revenue: 64750 },
  { day: 'Sun', baskets: 1430, revenue: 50050 },
];

const totalRevenue = weeklyData.reduce((s, d) => s + d.revenue, 0);
const totalBaskets = weeklyData.reduce((s, d) => s + d.baskets, 0);
const peakDay = weeklyData.reduce((a, b) => a.baskets > b.baskets ? a : b);

export default function AnalyticsSummaryReport({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal toolbar */}
        <div className="no-print sticky top-0 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between rounded-t-2xl z-10">
          <span className="font-semibold text-gray-800">Analytics Summary Report</span>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-2" onClick={() => window.print()}>
              <Download className="w-4 h-4" /> Save as PDF
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Printable report content */}
        <div className="px-10 py-8 text-sm text-gray-700 font-body" id="analytics-report">

          {/* Header */}
          <div className="flex items-start justify-between border-b-2 border-orange-400 pb-5 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <AamadmiLogo className="h-10 w-auto rounded-lg" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">VISH Analytics Summary</h1>
                  <p className="text-xs text-gray-500">Example Retail · AI Shopping Assistant</p>
                </div>
              </div>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p><strong>Report Date:</strong> {reportDate}</p>
              <p><strong>Period:</strong> Last 7 Days</p>
              <p><strong>Prepared for:</strong> Management</p>
            </div>
          </div>

          {/* KPI Summary */}
          <h2 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wider text-orange-600">Key Performance Indicators</h2>
          <div className="grid grid-cols-2 gap-4 mb-8">
            {[
              { label: 'Weekly Active Baskets', value: '10,715', change: '+18% vs prior week', note: 'North Star Metric' },
              { label: 'Average Order Value', value: 'AED 287', change: '+5.2% vs prior week', note: '+AED 14 vs manual orders' },
              { label: 'Active Users (7 days)', value: '78,420', change: '+24% vs prior week', note: '68% activation rate' },
              { label: 'Avg. Time to Basket', value: '1.8 minutes', change: '-42% vs manual', note: 'Down from 20+ min manual' },
            ].map((kpi, i) => (
              <div key={i} className="border border-gray-200 rounded-xl p-4">
                <p className="text-xs text-gray-500 mb-1">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                <p className="text-xs text-green-600 font-medium mt-1">▲ {kpi.change}</p>
                <p className="text-xs text-gray-400 mt-0.5">{kpi.note}</p>
              </div>
            ))}
          </div>

          {/* Weekly breakdown table */}
          <h2 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wider text-orange-600">Weekly Basket & Revenue Breakdown</h2>
          <table className="w-full text-sm border-collapse mb-2">
            <thead>
              <tr className="bg-orange-50">
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">Day</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Assisted Baskets</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Revenue (AED)</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Avg. Value (AED)</th>
              </tr>
            </thead>
            <tbody>
              {weeklyData.map((row, i) => (
                <tr key={row.day} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-200 px-3 py-2 font-medium">{row.day}{row.day === peakDay.day ? ' 🔥' : ''}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{row.baskets.toLocaleString()}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{row.revenue.toLocaleString()}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{Math.round(row.revenue / row.baskets)}</td>
                </tr>
              ))}
              <tr className="bg-orange-50 font-semibold">
                <td className="border border-gray-200 px-3 py-2">Total / Avg</td>
                <td className="border border-gray-200 px-3 py-2 text-right">{totalBaskets.toLocaleString()}</td>
                <td className="border border-gray-200 px-3 py-2 text-right">{totalRevenue.toLocaleString()}</td>
                <td className="border border-gray-200 px-3 py-2 text-right">{Math.round(totalRevenue / totalBaskets)}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-gray-400 mb-8">🔥 Peak day: {peakDay.day} with {peakDay.baskets.toLocaleString()} baskets</p>

          {/* AARRR */}
          <h2 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wider text-orange-600">AARRR Growth Funnel</h2>
          <table className="w-full text-sm border-collapse mb-8">
            <thead>
              <tr className="bg-orange-50">
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">Stage</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">Current Performance</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">MVP Target</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                { stage: 'Acquisition', perf: '12,400 new users/week', target: '15% of loyalty base by M3', status: '✅ On Track' },
                { stage: 'Activation', perf: '68% complete first basket', target: '≥ 60%', status: '✅ Exceeding' },
                { stage: 'Retention', perf: '54% return in 7 days', target: '≥ 50%', status: '✅ Exceeding' },
                { stage: 'Revenue', perf: 'AED 3.1M GMV/week', target: '+12% AOV uplift', status: '✅ On Track' },
                { stage: 'Referral', perf: '22% refer a friend', target: '20% of active users', status: '✅ Exceeding' },
              ].map((row, i) => (
                <tr key={row.stage} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="border border-gray-200 px-3 py-2 font-semibold text-gray-800">{row.stage}</td>
                  <td className="border border-gray-200 px-3 py-2">{row.perf}</td>
                  <td className="border border-gray-200 px-3 py-2 text-gray-500">{row.target}</td>
                  <td className="border border-gray-200 px-3 py-2 text-green-600 font-medium">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Category */}
          <h2 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wider text-orange-600">Top Categories by Basket Frequency</h2>
          <div className="flex flex-wrap gap-3 mb-8">
            {[
              { name: 'Dairy & Eggs', value: '28%' },
              { name: 'Meat & Poultry', value: '22%' },
              { name: 'Fruits & Veg', value: '20%' },
              { name: 'Pantry', value: '15%' },
              { name: 'Beverages', value: '15%' },
            ].map((cat, i) => (
              <div key={i} className="border border-gray-200 rounded-lg px-4 py-2 text-center">
                <p className="text-lg font-bold text-gray-900">{cat.value}</p>
                <p className="text-xs text-gray-500">{cat.name}</p>
              </div>
            ))}
          </div>

          {/* Key Insights */}
          <h2 className="text-base font-bold text-gray-900 mb-3 uppercase tracking-wider text-orange-600">Key Insights & Recommendations</h2>
          <ul className="space-y-2 mb-8">
            {[
              'Friday is the highest-traffic day — consider extending delivery slots and adding picker capacity.',
              'Activation rate (68%) exceeds the 60% MVP target — VISH onboarding is resonating with users.',
              'Retention at 54% is above target; loyalty nudges could push this toward 60% by end of month.',
              'Dairy & Eggs (28%) and Meat & Poultry (22%) dominate baskets — ensure stock levels on these categories.',
              'Referral rate of 22% is strong; a formal referral incentive program could amplify this further.',
            ].map((insight, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-orange-500 font-bold mt-0.5">→</span>
                <span>{insight}</span>
              </li>
            ))}
          </ul>

          {/* Footer */}
          <div className="border-t border-gray-200 pt-4 text-xs text-gray-400 flex justify-between">
            <span>VISH by Example Retail · Analytics Summary · {reportDate}</span>
            <span>Confidential — Management Use Only</span>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body > *:not(#analytics-report) { display: none; }
          .no-print { display: none !important; }
          @page { margin: 1.5cm; size: A4; }
        }
      `}</style>
    </div>
  );
}