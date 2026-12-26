import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowDownToLine, ArrowUpFromLine, Tag, Boxes, FileBarChart } from 'lucide-react';

const INTERFACES = [
  { key: 'price_update', name: 'RSP Sales Price Updates', dir: 'inbound', icon: Tag, fn: 'sapReceivePriceUpdate', desc: 'SAP pushes regular & promotional price changes per store (matched by barcode / SAP item no.)' },
  { key: 'stock_update', name: 'Stock Data', dir: 'inbound', icon: Boxes, fn: 'sapReceiveStockUpdate', desc: 'SAP pushes store-level stock quantities; availability updates automatically' },
  { key: 'daily_summary', name: 'Day-wise Transactional Summary', dir: 'outbound', icon: FileBarChart, fn: 'sapPostDailySummary', desc: 'Daily sales totals per store (gross, net, VAT, cash/card/wallet) posted to SAP for FI posting' },
];

const STATUS_STYLES = {
  success: 'bg-green-100 text-green-800',
  partial: 'bg-amber-100 text-amber-800',
  failed: 'bg-red-100 text-red-800',
  pending: 'bg-blue-100 text-blue-800',
};

export default function SapInterfaceCards({ logs }) {
  return (
    <div className="grid md:grid-cols-3 gap-3">
      {INTERFACES.map(itf => {
        const lastLog = logs.find(l => l.interface === itf.key);
        return (
          <Card key={itf.key} className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <itf.icon className="w-4 h-4 text-primary" />
                </div>
                <Badge variant="outline" className="text-[10px] rounded-lg gap-1">
                  {itf.dir === 'inbound' ? <ArrowDownToLine className="w-3 h-3" /> : <ArrowUpFromLine className="w-3 h-3" />}
                  {itf.dir === 'inbound' ? 'SAP → App' : 'App → SAP'}
                </Badge>
              </div>
              <p className="font-heading font-bold text-accent text-sm">{itf.name}</p>
              <p className="text-[11px] text-muted-foreground mt-1">{itf.desc}</p>
              <p className="text-[10px] text-muted-foreground mt-2 font-mono bg-secondary/60 rounded px-2 py-1">fn: {itf.fn}</p>
              <div className="mt-2 flex items-center gap-2">
                {lastLog ? (
                  <>
                    <Badge className={`text-[10px] rounded-lg ${STATUS_STYLES[lastLog.status] || ''}`}>{lastLog.status}</Badge>
                    <span className="text-[10px] text-muted-foreground">Last run: {(lastLog.created_date || '').slice(0, 16).replace('T', ' ')}</span>
                  </>
                ) : (
                  <span className="text-[10px] text-muted-foreground">Never run</span>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}