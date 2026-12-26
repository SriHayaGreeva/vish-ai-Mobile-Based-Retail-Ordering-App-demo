import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Cloud, PlugZap, Loader2 } from 'lucide-react';
import SapCpiEndpoints from '@/components/admin/sap/SapCpiEndpoints';

const EMPTY = {
  auth_type: 'oauth2_client_credentials',
  token_url: '', client_id: '', client_secret: '',
  daily_summary_iflow_url: '', inbound_shared_secret: '',
};

export default function SapCpiConfig() {
  const [conn, setConn] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    base44.entities.CpiConnection.list().then(list => {
      if (list[0]) {
        setConn(list[0]);
        setForm({ ...EMPTY, ...list[0] });
      }
    }).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    const data = {
      auth_type: form.auth_type,
      token_url: form.token_url,
      client_id: form.client_id,
      client_secret: form.client_secret,
      daily_summary_iflow_url: form.daily_summary_iflow_url,
      inbound_shared_secret: form.inbound_shared_secret,
      is_active: true,
    };
    const saved = conn
      ? await base44.entities.CpiConnection.update(conn.id, data)
      : await base44.entities.CpiConnection.create({ name: 'SAP CPI (Integration Suite)', ...data });
    setConn(saved);
    setSaving(false);
  };

  const test = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await base44.functions.invoke('sapCpiTestConnection', {});
    setTestResult(res.data);
    setTesting(false);
  };

  const isOAuth = form.auth_type === 'oauth2_client_credentials';

  return (
    <div className="space-y-3">
      <Card className="border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-primary" />
              <p className="font-heading font-bold text-accent text-sm">CPI Connection (SAP Integration Suite)</p>
            </div>
            {conn?.last_test_status && (
              <Badge className={`text-[10px] rounded-lg ${conn.last_test_status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                last test: {conn.last_test_status}
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            {['oauth2_client_credentials', 'basic'].map(t => (
              <button key={t} onClick={() => setForm(f => ({ ...f, auth_type: t }))}
                className={`text-[11px] px-3 py-1.5 rounded-lg border ${form.auth_type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground'}`}>
                {t === 'basic' ? 'Basic Auth' : 'OAuth 2.0 (Client Credentials)'}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-2">
            {isOAuth && (
              <Input className="md:col-span-2 text-xs" placeholder="Token URL — https://<tenant>.authentication.<region>.hana.ondemand.com/oauth/token"
                value={form.token_url || ''} onChange={set('token_url')} />
            )}
            <Input className="text-xs" placeholder="Client ID" value={form.client_id || ''} onChange={set('client_id')} />
            <Input className="text-xs" type="password" placeholder="Client Secret" value={form.client_secret || ''} onChange={set('client_secret')} />
            <Input className="md:col-span-2 text-xs" placeholder="Daily Summary iFlow endpoint URL (outbound, App → SAP)"
              value={form.daily_summary_iflow_url || ''} onChange={set('daily_summary_iflow_url')} />
            <Input className="md:col-span-2 text-xs" placeholder="Inbound shared secret (CPI sends it as x-cpi-secret header)"
              value={form.inbound_shared_secret || ''} onChange={set('inbound_shared_secret')} />
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={save} disabled={saving} className="rounded-xl">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Save Connection
            </Button>
            <Button size="sm" variant="outline" onClick={test} disabled={testing || !conn} className="rounded-xl">
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PlugZap className="w-3.5 h-3.5" />} Test Connection
            </Button>
            {testResult && (
              <span className={`text-[11px] ${testResult.status === 'success' ? 'text-green-700' : 'text-red-600'}`}>{testResult.note}</span>
            )}
          </div>
        </CardContent>
      </Card>
      <SapCpiEndpoints />
    </div>
  );
}