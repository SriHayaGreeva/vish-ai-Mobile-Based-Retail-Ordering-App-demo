import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, ArrowDownToLine } from 'lucide-react';

const ENDPOINTS = [
  { name: 'RSP Price Updates iFlow target', fn: 'sapReceivePriceUpdate' },
  { name: 'Stock Data iFlow target', fn: 'sapReceiveStockUpdate' },
];

export default function SapCpiEndpoints() {
  const [copied, setCopied] = useState(null);

  const copy = (url, key) => {
    navigator.clipboard.writeText(url);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-1">
          <ArrowDownToLine className="w-4 h-4 text-primary" />
          <p className="font-heading font-bold text-accent text-sm">Inbound webhook URLs (configure in CPI iFlows)</p>
        </div>
        <p className="text-[11px] text-muted-foreground mb-3">
          Point the CPI HTTP receiver adapters at these URLs. Add the shared secret as an <span className="font-mono">x-cpi-secret</span> header.
        </p>
        <div className="space-y-2">
          {ENDPOINTS.map(ep => {
            const url = `${window.location.origin}/functions/${ep.fn}`;
            return (
              <div key={ep.fn} className="flex items-center gap-2 bg-secondary/60 rounded-lg px-3 py-2">
                <Badge variant="outline" className="text-[10px] rounded-lg shrink-0">{ep.name}</Badge>
                <span className="text-[11px] font-mono text-muted-foreground truncate flex-1 selectable">{url}</span>
                <button onClick={() => copy(url, ep.fn)} className="shrink-0 text-muted-foreground hover:text-primary">
                  {copied === ep.fn ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}