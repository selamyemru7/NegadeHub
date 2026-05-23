import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, ArrowRight, ShieldCheck, MessageSquare, AlertCircle } from 'lucide-react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import logo from '../../asset/logo.png';

const normalizeEthiopianPhone = (value: string): string => {
  const digits = value.replace(/[^\d+]/g, '').trim();
  if (!digits) return '';
  if (digits.startsWith('+251')) return digits;
  if (digits.startsWith('251')) return `+${digits}`;
  if (digits.startsWith('0')) return `+251${digits.substring(1)}`;
  return `+251${digits}`;
};

const isValidEthiopianMobile = (value: string): boolean => /^\+2519\d{8}$/.test(value);

const Login: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaContainerId = 'recaptcha-container';

  const clearRecaptcha = () => {
    if (verifierRef.current) {
      verifierRef.current.clear();
      verifierRef.current = null;
    }
    const container = document.getElementById(recaptchaContainerId);
    if (container) {
      container.innerHTML = '';
    }
  };

  useEffect(() => {
    const state = location.state as { phoneNumber?: string; from?: string } | null;
    if (state?.phoneNumber) {
      setPhoneNumber(state.phoneNumber);
      setSuccess('Registration draft found. Login with OTP to complete account activation.');
    }
  }, [location.state]);

  useEffect(() => {
    if (step !== 'phone') {
      clearRecaptcha();
      return;
    }

    clearRecaptcha();
    try {
      verifierRef.current = new RecaptchaVerifier(auth, recaptchaContainerId, {
        size: 'normal',
        callback: () => {
          console.log('Recaptcha resolved');
        },
        'expired-callback': () => {
           setError('Verification expired. Please try again.');
        }
      });
      verifierRef.current.render();
    } catch (err: any) {
      console.error('Recaptcha init error:', err);
      if (err.code === 'auth/configuration-not-found') {
        setError('Firebase Configuration Error: Your domain is not authorized. Please add this domain to "Authorized domains" in your Firebase console.');
      } else {
        setError('Verification system initialization failed. Please retry after refreshing the page.');
      }
    }

    return () => {
      clearRecaptcha();
    };
  }, [step]);

  useEffect(() => {
    return () => {
      clearRecaptcha();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Optional: show a small transient "Copied" indicator
    setError(`Domain copied: ${text}. Please add it to your Firebase console.`);
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccess(null);
    
    const formattedPhone = normalizeEthiopianPhone(phoneNumber);
    if (!isValidEthiopianMobile(formattedPhone)) {
      setError('Please enter a valid Ethiopian phone number (09XXXXXXXX).');
      return;
    }

    setLoading(true);
    try {
      if (!verifierRef.current) {
        throw new Error('Verification system is not ready yet. Please wait a second and try again.');
      }
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, verifierRef.current);
      setConfirmationResult(confirmation);
      setStep('otp');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/network-request-failed') {
        setError('Network block detected: Ensure your browser allows connections to firebaseapp.com and try again.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Phone Authentication is disabled in Firebase Console. Please enable it under Authentication > Sign-in method.');
      } else if (err.code === 'auth/billing-not-allowed' || err.code === 'auth/billing-not-enabled') {
        setError('SMS service requires the Blaze Plan or "Test Phone Numbers". Go to Firebase Console > Authentication > Phone to add a test number.');
      } else {
        setError(err.message || 'Failed to send OTP.');
      }
      clearRecaptcha();
      if (step === 'phone') {
        try {
          verifierRef.current = new RecaptchaVerifier(auth, recaptchaContainerId, {
            size: 'normal',
            callback: () => {
              console.log('Recaptcha resolved');
            },
            'expired-callback': () => {
              setError('Verification expired. Please try again.');
            }
          });
          verifierRef.current.render();
        } catch {
          setError('Verification system reset failed. Please refresh and try again.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) return;
    setError(null);
    setLoading(true);
    try {
      if (confirmationResult) {
        await confirmationResult.confirm(otp);
        const state = location.state as { from?: string } | null;
        const target = state?.from === '/register' ? '/register' : '/';
        navigate(target, { replace: true });
      } else {
        setError('Session expired. Please request a new code.');
        setStep('phone');
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/network-request-failed') {
        setError('Network error: Please check your internet connection and try again.');
      } else {
        setError('Invalid OTP code. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 pb-28 bg-[var(--bg)] relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[var(--accent)] opacity-[0.03] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500 opacity-[0.03] rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card p-8 shadow-2xl space-y-8 relative z-10 border border-white/40"
      >
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <img src={logo} alt="NegadeHub Logo" className="h-24 w-auto drop-shadow-xl" />
          </div>
          <p className="text-[var(--muted)]">B2B Wholesale Application — Addis Ababa</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600 text-xs shadow-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-widest text-[9px]">
                {error.includes('Operation not allowed') || error.includes('disabled') ? "Configuration Error" : "Connection Warning"}
              </p>
              <p className="leading-relaxed">
                {error.includes('network-request-failed') 
                  ? "Your network/VPN is blocking Firebase. Check firewall/VPN restrictions and try again." 
                  : error}
              </p>
              {(error.includes('disabled') || error.includes('operation-not-allowed') || error.includes('configuration-not-found') || error.includes('unauthorized-domain') || error.includes('Blaze') || error.includes('billing')) && (
                <div className="mt-2 pt-2 border-t border-red-200">
                  <p className="font-bold text-[10px] uppercase tracking-tighter mb-1 font-mono text-red-800">Required Console Steps:</p>
                  <ol className="list-decimal list-inside space-y-1 text-[10px] text-red-700">
                    {(error.includes('configuration-not-found') || error.includes('unauthorized-domain')) ? (
                      <>
                        <li>Add this exact domain to **Auth → Settings → Authorized domains**:</li>
                        <li 
                          onClick={() => copyToClipboard(window.location.hostname)}
                          className="bg-red-50 p-2 mt-1 font-mono break-all select-all border border-red-200 rounded cursor-pointer relative group" title="Click to copy domain"
                        >
                          {window.location.hostname}
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] bg-red-100 px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">CLICK TO COPY</span>
                        </li>
                      </>
                    ) : (
                      <>
                        <li>Enable **Phone Authentication** in Auth Sign-in methods</li>
                        <li>Add **Test Phone Numbers** for instant login (+251...)</li>
                      </>
                    )}
                    <li>Ensure **Firestore Database** is created in your console</li>
                    <li>Update to **Blaze Plan** for real non-test SMS</li>
                  </ol>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center gap-3 text-green-600 text-xs shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 text-green-500" />
            {success}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {step === 'phone' ? (
            <motion.div
              key="phone"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-[var(--ink)] uppercase tracking-wider">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
                    <input
                      type="tel"
                      placeholder="09XXXXXXXX"
                      required
                      autoFocus
                      className="input-field pl-12"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-[var(--muted)]">Enter your number (e.g. 09...) to receive your real 6-digit access code.</p>
                </div>

                <div id={recaptchaContainerId} className="flex justify-center"></div>

                <button
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending SMS...' : (
                    <>
                      Send Real OTP <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
              <div className="text-center text-xs text-[var(--muted)]">
                New business? <Link to="/register" className="text-[var(--accent)] font-semibold hover:underline">Register first</Link>
              </div>

            </motion.div>
          ) : (
            <motion.form
              key="otp"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleOtpSubmit}
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-[var(--border)]">
                  <MessageSquare className="w-5 h-5 text-[var(--accent)]" />
                  <div>
                    <p className="text-sm font-medium">SMS Sent</p>
                    <p className="text-xs text-[var(--muted)]">Checking code sent to your phone</p>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="6-digit code"
                  required
                  autoFocus
                  className="input-field text-center text-2xl tracking-[1em] font-bold"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>

              <button
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? 'Verifying...' : (
                  <>
                    Verify & Enter <ShieldCheck className="w-4 h-4" />
                  </>
                )}
              </button>
              
              <button 
                type="button"
                onClick={() => setStep('phone')}
                className="w-full text-sm text-[var(--muted)] hover:text-[var(--ink)]"
              >
                Change Phone Number
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="pt-6 border-t border-[var(--border)] flex justify-between text-[10px] text-[var(--muted)] uppercase tracking-tight font-mono text-center">
          <span>REAL AUTH ACTIVATED</span>
          <span className="hidden sm:inline">ADDIS ABABA, ET</span>
          <span>V1.1</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;

