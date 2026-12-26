import React, { useState } from 'react';
import { Mail, Phone, ShieldCheck, X, ArrowRight, RotateCcw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';

// Step: 'idle' | 'enter_new' | 'verify_otp' | 'done'

export default function ChangeContactOTP({ currentEmail, currentMobile, onSaved }) {
  const [mode, setMode] = useState(null); // 'email' | 'mobile'
  const [step, setStep] = useState('idle');
  const [newValue, setNewValue] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const reset = () => {
    setMode(null); setStep('idle'); setNewValue('');
    setOtp(''); setGeneratedOtp(null); setError('');
  };

  const startCooldown = () => {
    setResendCooldown(30);
    const timer = setInterval(() => {
      setResendCooldown(c => { if (c <= 1) { clearInterval(timer); return 0; } return c - 1; });
    }, 1000);
  };

  const sendOtp = async () => {
    if (!newValue.trim()) return;
    setError('');
    setSending(true);
    try {
      // Generate a 6-digit OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);

      const label = mode === 'email' ? 'email address' : 'mobile number';
      const recipient = mode === 'email' ? newValue.trim() : currentEmail;

      await base44.integrations.Core.SendEmail({
        to: recipient,
        subject: `Your VISH verification code`,
        body: `Your one-time code to update your ${label} is: <strong>${code}</strong><br/><br/>This code expires in 10 minutes. If you did not request this, ignore this email.`,
      });

      setStep('verify_otp');
      startCooldown();
    } catch (e) {
      setError('Failed to send OTP. Please try again.');
    }
    setSending(false);
  };

  const verifyAndSave = async () => {
    if (otp.trim() !== generatedOtp) {
      setError('Incorrect code. Please try again.');
      return;
    }
    setError('');
    setVerifying(true);
    try {
      if (mode === 'email') {
        // Email is read-only on the auth system; store as pending_email for admin action
        await base44.auth.updateMe({ pending_email_change: newValue.trim() });
      } else {
        await base44.auth.updateMe({ mobile: newValue.trim() });
      }
      setStep('done');
      onSaved?.();
    } catch (e) {
      setError('Failed to save. Please try again.');
    }
    setVerifying(false);
  };

  if (step === 'done') {
    return (
      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="p-4 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-emerald-700">
              {mode === 'email' ? 'Email change request submitted!' : 'Mobile number updated!'}
            </p>
            {mode === 'email' && <p className="text-xs text-emerald-600 mt-0.5">An admin will confirm the change. Your new email: {newValue}</p>}
          </div>
          <button onClick={reset} className="text-emerald-600 hover:text-emerald-800"><X className="w-4 h-4" /></button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <h3 className="font-heading font-semibold text-accent text-sm">Change Email / Mobile</h3>
        </div>

        {/* Mode selector */}
        {step === 'idle' && !mode && (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => { setMode('email'); setStep('enter_new'); }}
              className="flex items-center gap-2 px-3 py-3 rounded-xl border-2 border-border hover:border-primary/40 transition-all text-left">
              <Mail className="w-4 h-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-accent">Change Email</p>
                <p className="text-[10px] text-muted-foreground truncate">{currentEmail}</p>
              </div>
            </button>
            <button onClick={() => { setMode('mobile'); setStep('enter_new'); }}
              className="flex items-center gap-2 px-3 py-3 rounded-xl border-2 border-border hover:border-primary/40 transition-all text-left">
              <Phone className="w-4 h-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-accent">Change Mobile</p>
                <p className="text-[10px] text-muted-foreground">{currentMobile || 'Not set'}</p>
              </div>
            </button>
          </div>
        )}

        {/* Enter new value */}
        {step === 'enter_new' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              {mode === 'email' ? <Mail className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
              <span>Enter your new {mode === 'email' ? 'email address' : 'mobile number'}</span>
            </div>
            <Input
              type={mode === 'email' ? 'email' : 'tel'}
              placeholder={mode === 'email' ? 'new@email.com' : '+971 50 123 4567'}
              value={newValue}
              onChange={e => setNewValue(e.target.value)}
              className="rounded-xl h-9 text-sm"
              autoFocus
            />
            {mode === 'mobile' && (
              <p className="text-[10px] text-muted-foreground">OTP will be sent to your current email: <strong>{currentEmail}</strong></p>
            )}
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={reset} className="flex-1 rounded-xl">Cancel</Button>
              <Button size="sm" onClick={sendOtp} disabled={!newValue.trim() || sending} className="flex-1 rounded-xl">
                {sending ? 'Sending…' : <>Send OTP <ArrowRight className="w-3.5 h-3.5 ml-1" /></>}
              </Button>
            </div>
          </div>
        )}

        {/* OTP verification */}
        {step === 'verify_otp' && (
          <div className="space-y-3">
            <div className="bg-primary/5 rounded-xl p-3 text-center">
              <p className="text-xs text-muted-foreground">We sent a 6-digit code to</p>
              <p className="text-sm font-semibold text-accent mt-0.5">
                {mode === 'email' ? newValue : currentEmail}
              </p>
            </div>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Enter 6-digit code"
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              className="rounded-xl h-10 text-center text-lg tracking-widest font-mono"
              autoFocus
            />
            {error && <p className="text-xs text-red-500 text-center">{error}</p>}
            <Button onClick={verifyAndSave} disabled={otp.length !== 6 || verifying} className="w-full rounded-xl">
              {verifying ? 'Verifying…' : '✅ Verify & Save'}
            </Button>
            <div className="text-center">
              {resendCooldown > 0 ? (
                <p className="text-xs text-muted-foreground">Resend in {resendCooldown}s</p>
              ) : (
                <button onClick={sendOtp} className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 mx-auto">
                  <RotateCcw className="w-3 h-3" /> Resend code
                </button>
              )}
            </div>
            <button onClick={reset} className="w-full text-xs text-muted-foreground hover:text-accent text-center">Cancel</button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}