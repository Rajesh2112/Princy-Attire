import React, { useState } from 'react';
import { X, Lock, User, Mail, Phone, MapPin, Eye, EyeOff, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Login & Register Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  if (!isOpen) return null;

  // Initialize/Seed demo account if not exists
  const getAccounts = (): Record<string, any> => {
    try {
      const accounts = localStorage.getItem('zari_accounts');
      if (accounts) {
        return JSON.parse(accounts);
      }
    } catch (e) {
      console.error(e);
    }
    
    // Seed default demo account
    const defaultAccounts = {
      royalcustomer: {
        username: 'royalcustomer',
        password: 'password123',
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        phone: '+1 (555) 123-4567',
        street: '742 Royal Bazaar Lane',
        city: 'Austin',
        state: 'TX',
        zipCode: '78701',
        loyaltyPoints: 450,
      }
    };
    try {
      localStorage.setItem('zari_accounts', JSON.stringify(defaultAccounts));
    } catch (e) {
      console.error(e);
    }
    return defaultAccounts;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !password.trim()) {
      setError('Please supply both your username and password.');
      return;
    }

    const accounts = getAccounts();
    const cleanUser = username.trim().toLowerCase();
    const userAccount = accounts[cleanUser];

    if (!userAccount || userAccount.password !== password) {
      setError('Invalid username or credentials. Try the default: royalcustomer / password123');
      return;
    }

    setSuccess('Welcome back, Royal Patron!');
    setTimeout(() => {
      onLoginSuccess({
        username: userAccount.username,
        fullName: userAccount.fullName,
        email: userAccount.email,
        phone: userAccount.phone,
        street: userAccount.street,
        city: userAccount.city,
        state: userAccount.state,
        zipCode: userAccount.zipCode,
        loyaltyPoints: userAccount.loyaltyPoints !== undefined ? userAccount.loyaltyPoints : 0,
      });
      onClose();
    }, 1200);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Basic Validations
    if (!username.trim() || !password.trim() || !fullName.trim() || !email.trim()) {
      setError('Please complete all mandatory parameters (Username, Password, Name, Email).');
      return;
    }

    if (username.length < 4) {
      setError('Username must be at least 4 characters.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters for royal grade security.');
      return;
    }

    const accounts = getAccounts();
    const cleanUser = username.trim().toLowerCase();

    if (accounts[cleanUser]) {
      setError('This username is already claimed by another patron. Choose a unique one.');
      return;
    }

    // Save account
    const newAccount = {
      username: cleanUser,
      password,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      zipCode: zipCode.trim(),
      loyaltyPoints: 100, // 100 welcome bonus points
    };

    accounts[cleanUser] = newAccount;
    try {
      localStorage.setItem('zari_accounts', JSON.stringify(accounts));
    } catch (e) {
      setError('Could not save credentials. Out of local storage bounds.');
      return;
    }

    setSuccess('Royal Profile registered successfully! Authenticating...');
    setTimeout(() => {
      onLoginSuccess({
        username: newAccount.username,
        fullName: newAccount.fullName,
        email: newAccount.email,
        phone: newAccount.phone,
        street: newAccount.street,
        city: newAccount.city,
        state: newAccount.state,
        zipCode: newAccount.zipCode,
        loyaltyPoints: newAccount.loyaltyPoints,
      });
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="auth-modal-overlay">
      {/* Background Dim Backdrop */}
      <div 
        className="absolute inset-0 bg-stone-950/75 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
        id="auth-shroud"
      />

      {/* Elegant Modal Box */}
      <div 
        className="relative w-full max-w-lg bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl overflow-hidden animate-fade-in flex flex-col max-h-[90vh]"
        id="auth-modal-card"
      >
        {/* Banner header decoration */}
        <div className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 p-6 flex justify-between items-center relative select-none shrink-0" id="auth-banner">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-100 animate-pulse" />
            <div>
              <h3 className="font-serif text-lg font-semibold uppercase tracking-widest text-stone-100">
                {isRegister ? "Join the Royal Guild" : "Royal Patron Login"}
              </h3>
              <p className="text-[10px] text-amber-100 font-sans tracking-wide uppercase">
                {isRegister ? "Create an account to save orders & addresses" : "Access your secure luxury profile"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-stone-200 hover:text-white hover:bg-stone-800/20 cursor-pointer transition-colors"
            id="btn-close-auth-modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6" id="auth-form-scrollable">
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-950/40 border border-red-500/20 rounded-lg text-red-400 text-xs font-sans" id="auth-error-view">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 p-3 bg-emerald-950/40 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-sans" id="auth-success-view">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {!isRegister ? (
            /* LOGIN CARD */
            <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-form">
              <div id="auth-demo-hint" className="p-3 bg-stone-950/50 border border-amber-500/10 rounded-lg text-stone-400 text-[11px] font-sans leading-relaxed">
                <span className="font-semibold text-amber-500 font-serif uppercase tracking-wider block mb-1">Demo Account Credentials:</span>
                Username: <strong className="text-stone-200 font-mono select-all">royalcustomer</strong><br />
                Password: <strong className="text-stone-200 font-mono select-all">password123</strong>
              </div>

              <div className="space-y-1.5" id="form-group-username">
                <label className="text-xs font-serif uppercase tracking-wider text-stone-400 block font-semibold">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-2.5 w-4 h-4 text-stone-500" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. royalcustomer"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg pl-10 pr-4 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500 transition-all font-sans"
                    id="login-username-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5" id="form-group-password">
                <label className="text-xs font-serif uppercase tracking-wider text-stone-400 block font-semibold">
                  Secret Credentials Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-stone-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter account security key"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg pl-10 pr-10 py-2 text-sm text-stone-200 focus:outline-none focus:border-amber-500 transition-all font-sans"
                    id="login-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-stone-500 hover:text-stone-300 cursor-pointer"
                    id="btn-login-toggle-pw"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 font-serif text-xs font-semibold tracking-widest uppercase bg-amber-500 text-stone-950 py-3 rounded-lg hover:bg-amber-400 transition-colors shadow-lg cursor-pointer"
                id="btn-login-submit"
              >
                Assert Identity & Login
              </button>
            </form>
          ) : (
            /* REGISTER CARD */
            <form onSubmit={handleRegisterSubmit} className="space-y-4" id="register-form">
              {/* Profile Credentials Header Section */}
              <div className="border-b border-stone-800/65 pb-3">
                <span className="text-[10px] uppercase font-sans tracking-widest text-amber-500 block font-semibold mb-2">1. Secure Identity</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5" id="reg-group-username">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">Username *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. janesmith"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-username-input"
                    />
                  </div>
                  <div className="space-y-1.5" id="reg-group-pw">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">Password *</label>
                    <input
                      type="password"
                      required
                      placeholder="Min. 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-password-input"
                    />
                  </div>
                </div>
              </div>

              {/* Personal Contact Particulars Section */}
              <div className="border-b border-stone-800/65 pb-3">
                <span className="text-[10px] uppercase font-sans tracking-widest text-amber-500 block font-semibold mb-2">2. Personal Particulars</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5" id="reg-group-name">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Aarav Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-fullname-input"
                    />
                  </div>
                  <div className="space-y-1.5" id="reg-group-email">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="patron@royalmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-email-input"
                    />
                  </div>
                </div>
                <div className="space-y-1.5 mt-2" id="reg-group-phone">
                  <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">Cell Phone Connection (Optional)</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                    id="reg-phone-input"
                  />
                </div>
              </div>

              {/* Residence Delivery parameters section */}
              <div>
                <span className="text-[10px] uppercase font-sans tracking-widest text-amber-500 block font-semibold mb-2">3. Courier Destination (Optional)</span>
                <div className="space-y-1.5 mb-2" id="reg-group-street">
                  <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">Street Address</label>
                  <input
                    type="text"
                    placeholder="742 Royal Bazaar Lane"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                    id="reg-street-input"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1.5" id="reg-group-city">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">City</label>
                    <input
                      type="text"
                      placeholder="Austin"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-city-input"
                    />
                  </div>
                  <div className="space-y-1.5" id="reg-group-state">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">State</label>
                    <input
                      type="text"
                      placeholder="TX"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-state-input"
                    />
                  </div>
                  <div className="space-y-1.5" id="reg-group-zip">
                    <label className="text-[11px] font-sans text-stone-400 font-semibold uppercase">ZIP</label>
                    <input
                      type="text"
                      placeholder="78701"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-amber-500 font-sans"
                      id="reg-zip-input"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full font-serif text-xs font-semibold tracking-widest uppercase bg-amber-500 text-stone-950 py-3 rounded-lg hover:bg-amber-400 transition-colors shadow-lg cursor-pointer mt-4"
                id="btn-register-submit"
              >
                Register & Establish Identity
              </button>
            </form>
          )}

          {/* Toggle Login or Register options */}
          <div className="text-center shrink-0 border-t border-stone-800/60 pt-4" id="auth-toggle-sec">
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setSuccess('');
              }}
              className="text-xs text-amber-500 hover:text-amber-400 font-sans hover:underline focus:outline-none cursor-pointer"
              id="btn-toggle-auth-state"
            >
              {isRegister 
                ? "Already have a royal profile? Click here to Login" 
                : "New to Zari Royale? Register reference account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
