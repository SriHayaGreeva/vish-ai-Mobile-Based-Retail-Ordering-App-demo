import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Plug } from 'lucide-react';
import SapInterfaceCards from '@/components/admin/sap/SapInterfaceCards';
import SapCpiConfig from '@/components/admin/sap/SapCpiConfig';
import SapSimulator from '@/components/admin/sap/SapSimulator';
import SapLogs from '@/components/admin/sap/SapLogs';

export default function SapIntegration() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(() => {
    base44.entities.IntegrationLog.list('-created_date', 50).then(l => {
      setLogs(l);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { loadLogs(); }, [loadLogs]);

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Plug className="w-4 h-4 text-primary" />
        <h2 className="font-heading font-bold text-accent">SAP S/4HANA Integration</h2>
      </div>
      <SapInterfaceCards logs={logs} />
      <SapCpiConfig />
      <SapSimulator onDone={loadLogs} />
      <SapLogs logs={logs} onRefresh={loadLogs} />
    </div>
  );
}