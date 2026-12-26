import React, { useState } from 'react';
import { Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';

export default function DeleteAccountModal() {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await base44.functions.invoke('deleteAccount', { confirm: 'DELETE' });
      await base44.auth.logout('/login');
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to delete account. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="w-full rounded-xl text-destructive border-destructive/30 hover:bg-destructive/5"
        onClick={() => { setConfirmText(''); setError(''); setOpen(true); }}
      >
        <Trash2 className="w-4 h-4 mr-2" /> Delete Account
      </Button>

      <Dialog open={open} onOpenChange={(v) => !deleting && setOpen(v)}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-1">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <DialogTitle className="text-center">Delete your account?</DialogTitle>
            <DialogDescription className="text-center text-xs">
              This will permanently delete your account, orders, loyalty coins, support tickets and all personal data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground block">
              Type <span className="font-mono text-destructive">DELETE</span> to confirm
            </label>
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="rounded-xl"
              disabled={deleting}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <DialogFooter className="flex-col sm:flex-col gap-2">
            <Button
              variant="destructive"
              className="w-full rounded-xl"
              disabled={confirmText !== 'DELETE' || deleting}
              onClick={handleDelete}
            >
              {deleting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Deleting…</> : 'Permanently Delete Account'}
            </Button>
            <Button variant="outline" className="w-full rounded-xl" disabled={deleting} onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}