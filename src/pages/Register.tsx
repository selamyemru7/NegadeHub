import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { SupplierVerificationStatus, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import { Store, Truck, LayoutDashboard, CheckCircle2, ChevronLeft } from 'lucide-react';

const normalizeEthiopianPhone = (value: string): string => {
  const digits = value.replace(/[^\d+]/g, '').trim();
  if (!digits) return '';
  if (digits.startsWith('+251')) return digits;
  if (digits.startsWith('251')) return `+${digits}`;
  if (digits.startsWith('0')) return `+251${digits.substring(1)}`;
  return `+251${digits}`;
};

const isValidEthiopianMobile = (value: string): boolean => /^\+2519\d{8}$/.test(value);

const Register: React.FC = () => {
  const { updateProfile, user, profile } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useNotification();
  const [role, setRole] = useState<UserRole>(
    profile?.role === UserRole.ADMIN ? UserRole.ADMIN : (profile?.role || UserRole.RETAILER),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) {
      setRole(UserRole.RETAILER);
      return;
    }
    setRole(profile.role === UserRole.ADMIN ? UserRole.ADMIN : profile.role);
  }, [profile]);

  const formatError = (err: any) => {
    try {
      const parsed = JSON.parse(err.message);
      if (parsed.error && parsed.error.includes('permissions')) {
        return 'Permission Denied: You do not have access to update this profile.';
      }
      return parsed.error || err.message;
    } catch (e) {
      return err.message || 'An unknown error occurred';
    }
  };

  const [formData, setFormData] = useState({
    displayName: profile?.displayName || user?.displayName || '',
    phoneNumber: profile?.phoneNumber || user?.phoneNumber || '',
    shopName: profile?.shopName || '',
    address: profile?.address || '',
    businessLicenseUrl: profile?.businessLicenseUrl || '',
  });

  useEffect(() => {
    if (!profile) return;
    setFormData({
      displayName: profile.displayName || user?.displayName || '',
      phoneNumber: profile.phoneNumber || user?.phoneNumber || '',
      shopName: profile.shopName || '',
      address: profile.address || '',
      businessLicenseUrl: profile.businessLicenseUrl || '',
    });
  }, [profile, user]);

  useEffect(() => {
    try {
      const pendingRaw = localStorage.getItem('negadehub_pending_profile');
      if (!pendingRaw || profile) return;
      const pending = JSON.parse(pendingRaw) as Partial<typeof formData>;
      setFormData((prev) => ({
        ...prev,
        displayName: pending.displayName || prev.displayName,
        phoneNumber: pending.phoneNumber || prev.phoneNumber,
        shopName: pending.shopName || prev.shopName,
        address: pending.address || prev.address,
        businessLicenseUrl: pending.businessLicenseUrl || prev.businessLicenseUrl,
      }));
    } catch {
      localStorage.removeItem('negadehub_pending_profile');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const isEditingAdmin = profile?.role === UserRole.ADMIN;
  const selectedRoleForSave = !profile
    ? UserRole.RETAILER
    : isEditingAdmin
      ? UserRole.ADMIN
      : role;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      if (!formData.displayName.trim() || formData.displayName.trim().length < 2) {
        throw new Error('Please enter your full name.');
      }
      const normalizedPhone = normalizeEthiopianPhone(formData.phoneNumber);
      if (!isValidEthiopianMobile(normalizedPhone)) {
        throw new Error('Please enter a valid Ethiopian phone number (09XXXXXXXX).');
      }
      if ((selectedRoleForSave === UserRole.RETAILER || selectedRoleForSave === UserRole.SUPPLIER) && !formData.shopName.trim()) {
        throw new Error('Business / Shop name is required.');
      }
      if ((selectedRoleForSave === UserRole.RETAILER || selectedRoleForSave === UserRole.SUPPLIER) && !formData.address.trim()) {
        throw new Error('Physical address is required.');
      }
      if (selectedRoleForSave === UserRole.SUPPLIER && !formData.businessLicenseUrl.trim()) {
        throw new Error('Business license URL or ID is required for suppliers.');
      }

      if (!user) {
        localStorage.setItem('negadehub_pending_profile', JSON.stringify({
          displayName: formData.displayName.trim(),
          phoneNumber: normalizedPhone,
          shopName: formData.shopName.trim(),
          address: formData.address.trim(),
          businessLicenseUrl: formData.businessLicenseUrl.trim(),
        }));
        showToast('Business details saved. Continue with login OTP to activate your account.', 'success');
        navigate('/login', { replace: true, state: { from: '/register', phoneNumber: normalizedPhone } });
        return;
      }

      const nowIso = new Date().toISOString();
      const isSupplierRole = selectedRoleForSave === UserRole.SUPPLIER;
      const wasSupplierRole = profile?.role === UserRole.SUPPLIER;
      const isTrustedRole = selectedRoleForSave === UserRole.RETAILER || selectedRoleForSave === UserRole.DELIVERY_AGENT;
      const isSwitchingToSupplier = isSupplierRole && !wasSupplierRole;

      const verificationStatus = isSwitchingToSupplier
        ? SupplierVerificationStatus.PENDING
        : (profile?.verificationStatus ?? (isSupplierRole ? SupplierVerificationStatus.PENDING : null));
      const verificationNote = isSwitchingToSupplier
        ? 'Awaiting admin verification.'
        : (profile?.verificationNote ?? (isSupplierRole ? 'Awaiting admin verification.' : null));
      const verificationRequestedAt = isSwitchingToSupplier
        ? nowIso
        : (profile?.verificationRequestedAt ?? (isSupplierRole ? nowIso : null));
      const nextIsVerified = isSwitchingToSupplier
        ? false
        : (profile?.isVerified ?? isTrustedRole);

      const profilePayload: any = {
        ...formData,
        displayName: formData.displayName.trim(),
        phoneNumber: normalizedPhone,
        shopName: formData.shopName.trim(),
        address: formData.address.trim(),
        businessLicenseUrl: formData.businessLicenseUrl.trim(),
        uid: user?.uid,
        role: selectedRoleForSave,
        verificationStatus: isSupplierRole ? verificationStatus : null,
        verificationNote: isSupplierRole ? verificationNote : null,
        verificationRequestedAt: isSupplierRole ? verificationRequestedAt : null,
        isVerified: nextIsVerified,
        createdAt: profile?.createdAt || new Date().toISOString(),
        updatedAt: nowIso,
      };

      await updateProfile(profilePayload);
      localStorage.removeItem('negadehub_pending_profile');
      
      showToast(profile ? 'Profile updated successfully!' : 'Registration complete! Welcome to NegadeHub.', 'success');
      
      // Use a small timeout to ensure state has propagated fully before navigating if needed
      // or just navigate immediately with replace: true to clear history
      navigate('/', { replace: true });
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(formatError(err));
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: UserRole.RETAILER, label: 'Retailer', icon: Store, desc: 'Shop owner / Small business' },
    { id: UserRole.SUPPLIER, label: 'Supplier', icon: LayoutDashboard, desc: 'Wholesaler / Distributor' },
    { id: UserRole.DELIVERY_AGENT, label: 'Delivery', icon: Truck, desc: 'Logistics / Courier' },
  ];

  return (
    <div className="min-h-screen p-6 pb-28 bg-[var(--bg)] flex items-center justify-center">
      <div className="w-full max-w-2xl space-y-8">
        <div className="space-y-4">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--ink)] transition-colors group mb-4"
          >
            <div className="p-2 bg-white rounded-full border border-[var(--border)] group-hover:shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </div>
            Back to Dashboard
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {profile ? 'Account Settings' : 'Complete Your Profile'}
            </h1>
            <p className="text-[var(--muted)]">
              {profile ? 'Manage your shop information and business preferences.' : 'Register your business first, then login with OTP to activate your account.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm">
              <CheckCircle2 className="w-5 h-5 text-red-500 transform rotate-180" />
              {error}
            </div>
          )}

          {!profile && (
            <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600">Onboarding Policy</p>
              <p className="text-sm text-indigo-900 mt-2">
                All new accounts are created as <span className="font-bold">Retailer</span>. Submit business details here first, then continue to login and verify phone OTP.
              </p>
            </div>
          )}

          {profile && !isEditingAdmin && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`p-6 text-left border rounded-2xl transition-all relative overflow-hidden ${
                    role === r.id 
                      ? 'border-[var(--accent)] bg-white shadow-lg ring-2 ring-[var(--accent)] ring-opacity-10' 
                      : 'border-[var(--border)] bg-gray-50 hover:bg-white'
                  }`}
                >
                  <r.icon className={`w-8 h-8 mb-4 ${role === r.id ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`} />
                  <h3 className="font-bold">{r.label}</h3>
                  <p className="text-xs text-[var(--muted)] mt-1">{r.desc}</p>
                  {role === r.id && (
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1"
                    >
                      <CheckCircle2 className="w-6 h-6 text-green-500 fill-white" />
                    </motion.div>
                  )}
                </button>
              ))}
            </div>
          )}

          {profile && (
            <div className="bg-white p-6 rounded-3xl border border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                  {role === UserRole.RETAILER && <Store className="w-6 h-6" />}
                  {role === UserRole.SUPPLIER && <LayoutDashboard className="w-6 h-6" />}
                  {role === UserRole.DELIVERY_AGENT && <Truck className="w-6 h-6" />}
                  {role === UserRole.ADMIN && <LayoutDashboard className="w-6 h-6" />}
                </div>
                <div>
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">Account Role</p>
                  <p className="text-xl font-black italic serif capitalize">{role.replace('_', ' ')}</p>
                </div>
              </div>
              <div className="text-right hidden sm:block">
                <p className="text-[10px] text-[var(--muted)] uppercase tracking-widest">User ID</p>
                <p className="text-[10px] font-mono text-gray-400">{user?.uid}</p>
              </div>
            </div>
          )}

          <div className="glass-card p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <input
                required
                className="input-field"
                placeholder="John Doe"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number</label>
              <input
                required
                className="input-field"
                placeholder="09XXXXXXXX or +2519XXXXXXXX"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              />
            </div>

            {(role === UserRole.RETAILER || role === UserRole.SUPPLIER) && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Business / Shop Name</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Abyssinia Wholesale"
                    value={formData.shopName}
                    onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Physical Address (Addis Ababa)</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Merkato, Subcity X, House Y"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
                {role === UserRole.SUPPLIER && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Business License URL / ID</label>
                    <input
                      required
                      className="input-field"
                      placeholder="https://example.com/license.pdf or License #123456"
                      value={formData.businessLicenseUrl}
                      onChange={(e) => setFormData({ ...formData, businessLicenseUrl: e.target.value })}
                    />
                  </div>
                )}
              </>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving Profile...
                </>
              ) : (
                profile ? 'Save Changes' : 'Complete Setup'
              )}
            </button>
            {!profile && (
              <p className="text-center text-sm text-[var(--muted)]">
                Already registered your business?{' '}
                <Link to="/login" className="font-semibold text-[var(--accent)] hover:underline">
                  Login to your account
                </Link>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
