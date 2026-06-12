import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, ArrowLeft, CreditCard, Lock, Calendar, Key, Mail, Phone, 
  MapPin, CheckCircle, Eye, Printer, ChevronRight, RefreshCw, Send, Sparkles, Building, Play
} from 'lucide-react';
import { CartItem, Address, Order, UserProfile } from '../types';

interface SecureCheckoutProps {
  cartItems: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  onClose: () => void;
  onOrderCompleted: (order: Order, pointsRedeemed?: number, pointsEarned?: number) => void;
  currentUser?: UserProfile | null;
}

export default function SecureCheckout({
  cartItems,
  subtotal,
  deliveryFee,
  total,
  onClose,
  onOrderCompleted,
  currentUser,
}: SecureCheckoutProps) {
  // Navigation Steps
  // 1: Shipping Address Info | 2: Secure Card Info | 3: Secure OTP Verification & Processing | 4: Success Receipt & Tracker
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Address State
  const [address, setAddress] = useState<Address>(() => {
    if (currentUser) {
      return {
        fullName: currentUser.fullName || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        street: currentUser.street || '',
        city: currentUser.city || '',
        state: currentUser.state || '',
        zipCode: currentUser.zipCode || '',
      };
    }
    return {
      fullName: '',
      email: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
    };
  });

  // Card Payment States
  const [cardHolder, setCardHolder] = useState(currentUser?.fullName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [cardType, setCardType] = useState<'visa' | 'mastercard' | 'amex' | 'generic'>('generic');

  // Interactive Payment Gateway Selections
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal' | 'applepay' | 'upi'>('card');
  const [paypalEmail, setPaypalEmail] = useState(currentUser?.email || '');
  const [paypalPassword, setPaypalPassword] = useState('');
  const [paypalAuthorized, setPaypalAuthorized] = useState(false);
  const [paypalError, setPaypalError] = useState('');

  const [upiId, setUpiId] = useState('');
  const [upiAuthorized, setUpiAuthorized] = useState(false);
  const [upiError, setUpiError] = useState('');

  const [applePayStatus, setApplePayStatus] = useState<'idle' | 'prompt' | 'verifying' | 'success'>('idle');

  // OTP State
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(60);
  const [otpError, setOtpError] = useState('');

  // Processing Animation state (triggered during payment confirm)
  const [processingPayment, setProcessingPayment] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');

  // Final Placed Order details
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Address errors
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  // Card errors
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});

  // Points redemption states and helpers
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);
  const [pointsApplied, setPointsApplied] = useState<boolean>(false);
  const [pointsInput, setPointsInput] = useState<string>('');
  const [pointsError, setPointsError] = useState<string>('');

  const earnedPoints = Math.floor(subtotal);
  const maxRedemptionDiscount = total + subtotal * 0.08;
  const maxPossiblePointsToRedeem = Math.min(
    currentUser?.loyaltyPoints || 0,
    Math.floor(maxRedemptionDiscount * 10)
  );

  const handleApplyPoints = (e: React.FormEvent) => {
    e.preventDefault();
    setPointsError('');

    const pts = parseInt(pointsInput);
    if (isNaN(pts) || pts < 0) {
      setPointsError('Please enter a valid amount of loyalty points.');
      return;
    }

    if (pts > (currentUser?.loyaltyPoints || 0)) {
      setPointsError(`You only have ${currentUser?.loyaltyPoints || 0} points.`);
      return;
    }

    if (pts * 0.1 > maxRedemptionDiscount) {
      setPointsError(`Maximum cover is ${maxPossiblePointsToRedeem} points.`);
      return;
    }

    setPointsToRedeem(pts);
    setPointsApplied(true);
  };

  const handleRedeemMax = () => {
    setPointsError('');
    setPointsInput(maxPossiblePointsToRedeem.toString());
    setPointsToRedeem(maxPossiblePointsToRedeem);
    setPointsApplied(true);
  };

  const handleCancelPoints = () => {
    setPointsInput('');
    setPointsToRedeem(0);
    setPointsApplied(false);
    setPointsError('');
  };

  // Card brand detection helper
  useEffect(() => {
    const cleaned = cardNumber.replace(/\s+/g, '');
    if (cleaned.startsWith('4')) {
      setCardType('visa');
    } else if (cleaned.startsWith('5')) {
      setCardType('mastercard');
    } else if (cleaned.startsWith('34') || cleaned.startsWith('37')) {
      setCardType('amex');
    } else {
      setCardType('generic');
    }
  }, [cardNumber]);

  // Card input mask helper (inserts spaces after every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 16) input = input.substring(0, 16);
    
    // Split into chunks of 4
    const parts = [];
    for (let i = 0; i < input.length; i += 4) {
      parts.push(input.substring(i, i + 4));
    }
    setCardNumber(parts.join(' '));
  };

  // Expiry date formatter (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 4) input = input.substring(0, 4);
    
    if (input.length >= 2) {
      setExpiry(`${input.substring(0, 2)}/${input.substring(2)}`);
    } else {
      setExpiry(input);
    }
  };

  // CVV key restriction
  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    const limit = cardType === 'amex' ? 4 : 3;
    if (input.length > limit) input = input.substring(0, limit);
    setCvv(input);
  };

  // OTP Countdown Clock Timer
  useEffect(() => {
    let interval: any;
    if (step === 3 && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, otpTimer]);

  // Generate simulated One-Time Password sent
  const triggerOtpSend = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpTimer(60);
    setOtpError('');
    console.log(`[SECURE SENSITIVE TRACE] SMS OTP Gateway Code: ${code}`);
    alert(`[Zari Royale OTP Gateway Simulator]\n\nA Secure 3-D Secure OTP code has been sent to your registered credentials:\n\nVerification Code: ${code}\n\nThis simulations mimics a highly safe banks multi-factor authentication.`);
  };

  // Step 1: Validate address coordinates
  const handleValidateAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!address.fullName.trim()) errors.fullName = 'Full details name is required';
    if (!address.email.trim() || !/\S+@\S+\.\S+/.test(address.email)) errors.email = 'Valid email coordinates are required';
    if (!address.phone.trim() || address.phone.length < 8) errors.phone = 'Valid telephone connection is required';
    if (!address.street.trim()) errors.street = 'Street physical parameters are required';
    if (!address.city.trim()) errors.city = 'City index parameters are required';
    if (!address.state.trim()) errors.state = 'State / Region code is required';
    if (!address.zipCode.trim() || address.zipCode.length < 4) errors.zipCode = 'Valid zip code boundary is required';

    setAddressErrors(errors);
    if (Object.keys(errors).length === 0) {
      setStep(2);
    }
  };

  // Step 2: Validate credit card credentials
  const handleValidateCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    const cleanNum = cardNumber.replace(/\s+/g, '');
    
    if (!cardHolder.trim()) errors.cardHolder = 'Cardholder name is required';
    if (cleanNum.length < 16) errors.cardNumber = 'Provide a valid 16-digit card coordinate';
    
    // Expiry check
    if (expiry.length < 5) {
      errors.expiry = 'Expiration (MM/YY) is required';
    } else {
      const parts = expiry.split('/');
      const m = parseInt(parts[0]);
      if (m < 1 || m > 12) errors.expiry = 'Month must be 01 - 12';
    }

    const minCvv = cardType === 'amex' ? 4 : 3;
    if (cvv.length < minCvv) errors.cvv = `CVV must be ${minCvv} digits`;

    setCardErrors(errors);
    if (Object.keys(errors).length === 0) {
      setStep(3);
      triggerOtpSend();
    }
  };

  // Step 3: Check OTP and spin up encryption simulator 
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    if (enteredOtp !== generatedOtp) {
      setOtpError('Invalid One-Time Password verification token. Please double check.');
      return;
    }

    // Pass verification, kick off high-end cryptographic transaction log
    setProcessingPayment(true);
    
    const statuses = [
      'Establishing 256-bit encrypted SSL handshake...',
      'Performing PCI-DSS secure token vault validation...',
      'Verifying account assets & dori-tie courier tokens...',
      'Exchanging secure token with Royale Merchant bank...',
      'Creating secure transaction record: Auth_CRD_0x7BD3...',
      'Generating exclusive custom-apparel order invoice...'
    ];

    for (let i = 0; i < statuses.length; i++) {
      setProcessingStatus(statuses[i]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    const discount = pointsToRedeem * 0.1;
    const finalReceiptTotal = Math.max(0, (total + (subtotal * 0.08)) - discount);

    const receipt: Order = {
      id: `ZR-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: 'Processing',
      items: [...cartItems],
      shippingAddress: address,
      subtotal,
      tax: subtotal * 0.08, // 8% luxury artisan tax
      deliveryFee,
      total: finalReceiptTotal,
      trackingStep: 1, // Start at step 1: Placed
      paymentMaskedCard: `•••• •••• •••• ${cardNumber.slice(-4)}`
    };

    setPlacedOrder(receipt);
    setProcessingPayment(false);
    setStep(4);
    onOrderCompleted(receipt, pointsToRedeem, earnedPoints);
  };

  // Step 3 (alt): Process and complete payment for premium web-gateways: PayPal / Apple Pay / UPI
  const handleCompleteAlternativePayment = async (method: 'paypal' | 'applepay' | 'upi') => {
    setStep(3);
    setProcessingPayment(true);
    
    let statuses: string[] = [];
    let methodKey = '';
    let maskedSuffix = '';
    
    if (method === 'paypal') {
      statuses = [
        'Initiating PayPal standard API secure link...',
        'Resolving account token agreement authorization...',
        'Confirming instant capture payload from PayPal billing...',
        'Generating verified transaction receipt from PayPal Express...'
      ];
      methodKey = 'PayPal';
      maskedSuffix = paypalEmail || 'Express Auth';
    } else if (method === 'applepay') {
      statuses = [
        'Contacting secure element mobile token chip reader...',
        'Validating certified Face ID / Touch ID touchpoint token...',
        'Handshaking direct card cryptogram with Apple Gateway...',
        'Registering authorized merchant pass: Apple Royale...'
      ];
      methodKey = 'Apple Pay';
      maskedSuffix = ' Device Account';
    } else {
      statuses = [
        'Generating unique dynamic UPI dynamic string payload...',
        'Awaiting callback confirmation from merchant VPA handler...',
        'Decrypted standard secure response hash from UPI provider...',
        'Verified UPI transfer amount with national payments clear...'
      ];
      methodKey = 'UPI Gateway';
      maskedSuffix = upiId || 'QuickScan';
    }

    for (let i = 0; i < statuses.length; i++) {
      setProcessingStatus(statuses[i]);
      await new Promise((resolve) => setTimeout(resolve, 850));
    }

    const discount = pointsToRedeem * 0.1;
    const finalReceiptTotal = Math.max(0, (total + (subtotal * 0.08)) - discount);

    const receipt: Order = {
      id: `ZR-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: 'Processing',
      items: [...cartItems],
      shippingAddress: address,
      subtotal,
      tax: subtotal * 0.08, // 8% luxury artisan tax
      deliveryFee,
      total: finalReceiptTotal,
      trackingStep: 1, // Start at step 1: Placed
      paymentMaskedCard: `${methodKey} (${maskedSuffix})`
    };

    setPlacedOrder(receipt);
    setProcessingPayment(false);
    setStep(4);
    onOrderCompleted(receipt, pointsToRedeem, earnedPoints);
  };

  // Interactive courier path advance (allow user to see order tick forward manually)
  const advanceCourierPath = () => {
    if (!placedOrder) return;
    const nextStep = Math.min(4, placedOrder.trackingStep + 1);
    const statuses: ('Processing' | 'Dispached' | 'Shipped' | 'Out for Delivery' | 'Delivered')[] = [
      'Processing', 'Dispached', 'Shipped', 'Out for Delivery', 'Delivered'
    ];
    setPlacedOrder({
      ...placedOrder,
      trackingStep: nextStep,
      status: statuses[nextStep - 1]
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950 overflow-y-auto flex items-center justify-center p-4 py-8" id="checkout-gateway">
      <div 
        className="w-full max-w-4xl bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col lg:flex-row relative"
        id="checkout-inner-scaffold"
      >
        
        {/* Left Section: Active Steps form */}
        <div className="w-full lg:w-3/5 p-6 sm:p-8 border-r border-stone-850" id="checkout-active-column">
          
          {/* Header security info */}
          <div className="flex items-center justify-between border-b border-stone-800 pb-5 mb-6" id="checkout-header-bar">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-900/40 text-amber-500 rounded-lg">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-bold text-stone-105 uppercase tracking-wider">
                  Royale Secure Gate
                </h2>
                <p className="text-[10px] text-stone-500 font-sans uppercase tracking-widest leading-tight">
                  PCI-DSS Compliant End-To-End Gateway
                </p>
              </div>
            </div>

            {/* Back button (Only steps 1 and 2) */}
            {step < 3 && (
              <button
                onClick={step === 2 ? () => setStep(1) : onClose}
                className="text-stone-400 hover:text-white text-xs flex items-center gap-1 transition-colors cursor-pointer"
                id="btn-checkout-back"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}
          </div>

          {/* Stepper indicators */}
          {step < 4 && (
            <div className="grid grid-cols-3 gap-2 mb-8 font-serif" id="checkout-stepper">
              <div 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step >= 1 ? 'bg-amber-500' : 'bg-stone-800'
                }`}
              />
              <div 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step >= 2 ? 'bg-amber-500' : 'bg-stone-800'
                }`}
              />
              <div 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step >= 3 ? 'bg-amber-500' : 'bg-stone-800'
                }`}
              />
            </div>
          )}

          {/* ================= STEP 1: SHIPPING DETAILS ================= */}
          {step === 1 && (
            <form onSubmit={handleValidateAddress} className="space-y-4 animate-fade-in" id="form-shipping">
              <h3 className="font-serif text-md font-semibold text-stone-200 tracking-wider uppercase mb-2">
                1. Courier Coordinates
              </h3>

              <div className="space-y-4" id="shipping-fields-group">
                <div className="flex flex-col">
                  <label className="text-[11px] font-medium uppercase text-stone-400 mb-1.5 tracking-wider">Full Sizing Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Maharaja Vikram Singh"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg p-3 focus:outline-none transition-colors placeholder-stone-600"
                    id="ship-fullname"
                  />
                  {addressErrors.fullName && <p className="text-red-500 text-xs mt-1">{addressErrors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <label className="text-[11px] font-medium uppercase text-stone-400 mb-1.5 tracking-wider">Email (Secure Notification)</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 w-4 h-4 text-stone-600" />
                      <input
                        type="email"
                        required
                        placeholder="vikram.singh@chauras.com"
                        value={address.email}
                        onChange={(e) => setAddress({ ...address, email: e.target.value })}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg pl-10 pr-3 py-3 focus:outline-none transition-colors placeholder-stone-600"
                        id="ship-email"
                      />
                    </div>
                    {addressErrors.email && <p className="text-red-500 text-xs mt-1">{addressErrors.email}</p>}
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[11px] font-medium uppercase text-stone-400 mb-1.5 tracking-wider">Mobile Connection (For courier OTP)</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3.5 w-4 h-4 text-stone-600" />
                      <input
                        type="text"
                        required
                        placeholder="+1 (555) 789-1234"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg pl-10 pr-3 py-3 focus:outline-none transition-colors placeholder-stone-600"
                        id="ship-phone"
                      />
                    </div>
                    {addressErrors.phone && <p className="text-red-500 text-xs mt-1">{addressErrors.phone}</p>}
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-medium uppercase text-stone-400 mb-1.5 tracking-wider">Physical Street & Mansion Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-stone-600" />
                    <input
                      type="text"
                      required
                      placeholder="Couture Quarter, Mansion Row, Suite 10"
                      value={address.street}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg pl-10 pr-3 py-3 focus:outline-none transition-colors placeholder-stone-600"
                      id="ship-street"
                    />
                  </div>
                  {addressErrors.street && <p className="text-red-500 text-xs mt-1">{addressErrors.street}</p>}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col">
                    <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider text-ellipsis overflow-hidden">City</label>
                    <input
                      type="text"
                      required
                      placeholder="New York"
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg p-3 focus:outline-none placeholder-stone-600"
                      id="ship-city"
                    />
                    {addressErrors.city && <p className="text-red-500 text-[10px] mt-1">{addressErrors.city}</p>}
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider text-ellipsis overflow-hidden">State</label>
                    <input
                      type="text"
                      required
                      placeholder="NY"
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg p-3 focus:outline-none placeholder-stone-600"
                      id="ship-state"
                    />
                    {addressErrors.state && <p className="text-red-500 text-[10px] mt-1">{addressErrors.state}</p>}
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider text-ellipsis overflow-hidden">Zip Postal</label>
                    <input
                      type="text"
                      required
                      placeholder="10001"
                      value={address.zipCode}
                      onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-sm rounded-lg p-3 focus:outline-none placeholder-stone-600"
                      id="ship-zip"
                    />
                    {addressErrors.zipCode && <p className="text-red-500 text-[10px] mt-1">{addressErrors.zipCode}</p>}
                  </div>
                </div>
              </div>

              <div className="pt-6" id="shipping-btn-wrap">
                <button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700 text-stone-100 py-3.5 rounded-xl font-serif text-xs tracking-widest uppercase font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  id="btn-goto-payment"
                >
                  Proceed to Secure Payment <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* ================= STEP 2: MULTI-GATEWAY PAYMENTS SELECTION ================= */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in" id="payment-gateways-container">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-serif text-md font-semibold text-stone-200 tracking-wider uppercase">
                  2. Select Payment Gateway
                </h3>
                <span className="text-[10px] text-amber-500 font-sans tracking-wider uppercase bg-amber-950/40 border border-amber-900/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> PCI-DSS Compliant Link
                </span>
              </div>

              {/* Secure Payment Gateway Selectable Tabs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-serif text-[10px] font-medium tracking-wide" id="gateway-tabs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-stone-950 border-amber-550 text-amber-400 font-semibold shadow-md'
                      : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-300 hover:border-stone-700'
                  }`}
                  id="tab-card-gateway"
                >
                  <CreditCard className="w-4 h-4 mb-1.5" />
                  <span>Card Vault</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('paypal')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                    paymentMethod === 'paypal'
                      ? 'bg-stone-950 border-amber-550 text-amber-400 font-semibold shadow-md'
                      : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-300 hover:border-stone-700'
                  }`}
                  id="tab-paypal-gateway"
                >
                  <Send className="w-4 h-4 mb-1.5 rotate-45 text-blue-400" />
                  <span>PayPal Gate</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('applepay')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                    paymentMethod === 'applepay'
                      ? 'bg-stone-950 border-amber-550 text-amber-400 font-semibold shadow-md'
                      : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-300 hover:border-stone-700'
                  }`}
                  id="tab-applepay-gateway"
                >
                  <Lock className="w-4 h-4 mb-1.5 text-stone-105" />
                  <span>Apple Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'bg-stone-950 border-amber-550 text-amber-400 font-semibold shadow-md'
                      : 'bg-stone-900/50 border-stone-800 text-stone-400 hover:text-stone-300 hover:border-stone-700'
                  }`}
                  id="tab-upi-gateway"
                >
                  <Sparkles className="w-4 h-4 mb-1.5 text-emerald-400" />
                  <span>UPI Wallet</span>
                </button>
              </div>

              {/* ====== GATEWAY: 1. Credit Card Form ====== */}
              {paymentMethod === 'card' && (
                <form onSubmit={handleValidateCardPayment} className="space-y-4" id="form-payment-card">
                  {/* ====== AMAZING INTERACTIVE CREDIT CARD FRONT/BACK PREVIEW ====== */}
                  <div className="w-full flex justify-center py-2 perspective-1000 select-none" id="credit-card-canvas">
                    <div 
                      className={`w-full max-w-sm h-48 rounded-2xl p-6 text-stone-100 transition-transform duration-500 transform-style-3d relative cursor-pointer flex flex-col justify-between shadow-xl border border-stone-800 ${
                        isCardFlipped ? 'rotate-y-180 bg-stone-950' : 'gold-gradient-animate'
                      }`}
                      onClick={() => setIsCardFlipped(!isCardFlipped)}
                      id="credit-card-box"
                    >
                      {/* ====== FRONT VIEW ====== */}
                      {!isCardFlipped ? (
                        <div className="absolute inset-0 p-6 flex flex-col justify-between backface-hidden" id="card-front">
                          <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                              <span className="font-serif text-[11px] uppercase tracking-widest text-amber-500 font-medium">ZARI ROYALE</span>
                              <span className="text-[7px] font-sans tracking-[0.3em] uppercase text-stone-400">Exclusive Couture Card</span>
                            </div>
                            {/* Dynamic Brand Logo */}
                            <div className="text-right">
                              {cardType === 'visa' && <span className="font-sans font-bold text-lg italic text-amber-500">VISA</span>}
                              {cardType === 'mastercard' && <span className="font-sans font-extrabold text-lg italic text-amber-500">MC</span>}
                              {cardType === 'amex' && <span className="font-sans font-bold text-base tracking-widest text-amber-500">AMEX</span>}
                              {cardType === 'generic' && <span className="font-serif text-sm tracking-wide text-amber-500">ROYALTY</span>}
                            </div>
                          </div>

                          {/* Chip simulation */}
                          <div className="w-9 h-7 bg-stone-850 border border-stone-750/60 rounded-md flex overflow-hidden p-1 gap-1 items-center mb-1 bg-gradient-to-r from-amber-600/30 to-amber-700/10">
                            <div className="w-1.5 h-full bg-amber-600/65 rounded-sm" />
                            <div className="w-2.5 h-full bg-amber-600/65 rounded-sm" />
                          </div>

                          {/* Embedded Numbers */}
                          <p className="font-mono text-base tracking-[0.18em] text-transparent bg-clip-text bg-gradient-to-r from-stone-50 via-stone-100 to-amber-200">
                            {cardNumber || '•••• •••• •••• ••••'}
                          </p>

                          <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-mono">
                            <div>
                              <p className="text-[7px] text-stone-500 mb-0.5">Card Holder</p>
                              <p className="line-clamp-1 max-w-[150px] text-stone-300 font-medium">{cardHolder || 'ROYAL GUEST'}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[7px] text-stone-500 mb-0.5">Expires</p>
                              <p className="text-stone-300 font-medium">{expiry || 'MM/YY'}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* ====== BACK VIEW ====== */
                        <div className="absolute inset-0 p-6 flex flex-col justify-between backface-hidden rotate-y-180" id="card-back">
                          {/* Magnetic stripe simulation */}
                          <div className="h-9 bg-stone-900 -mx-6 mt-2" />
                          
                          {/* Authorized Signature panel & CVV view */}
                          <div className="flex flex-col gap-2">
                            <div className="text-right">
                              <span className="text-[6px] tracking-wide text-stone-500 uppercase font-sans mr-2 mb-1 block">Authorized Signature Not Transferable</span>
                              <div className="flex justify-end gap-2 items-center">
                                <div className="w-48 h-7 bg-stone-850 rounded border border-stone-800 flex items-center pr-2 justify-end" id="card-sig-line">
                                  <span className="font-serif italic text-stone-500 text-[10px] tracking-widest">Royal Guest</span>
                                </div>
                                <div className="w-12 h-7 bg-white text-stone-900 font-mono text-center flex items-center justify-center font-bold text-xs rounded shadow-inner" id="card-cvv-panel">
                                  {cvv || '•••'}
                                </div>
                              </div>
                            </div>
                          </div>

                          <p className="text-[7px] text-stone-600 font-serif leading-tight">
                            Issued solely for exclusive couture transactions at Zari Royale. Powered by verified 128-bit encryption vaults.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Form Input fields */}
                  <div className="space-y-3" id="payment-fields-group">
                    <div className="flex flex-col">
                      <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider">Cardholder Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Maharaja Vikram Singh"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        onFocus={() => setIsCardFlipped(false)}
                        className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg p-2.5 focus:outline-none transition-colors placeholder-stone-700"
                        id="card-holder-input"
                      />
                      {cardErrors.cardHolder && <p className="text-red-500 text-[10px] mt-1">{cardErrors.cardHolder}</p>}
                    </div>

                    <div className="flex flex-col">
                      <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider">Credit Card Number</label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-3 w-4 h-4 text-stone-600" />
                        <input
                          type="text"
                          required
                          placeholder="4000 1234 5678 9010"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          onFocus={() => setIsCardFlipped(false)}
                          className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg pl-10 pr-3 py-2.5 focus:outline-none transition-colors placeholder-stone-700 font-mono tracking-wider"
                          id="card-num-input"
                        />
                      </div>
                      {cardErrors.cardNumber && <p className="text-red-500 text-[10px] mt-1">{cardErrors.cardNumber}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col">
                        <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider">Expiration Code (MM/YY)</label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-3 w-4 h-4 text-stone-600" />
                          <input
                            type="text"
                            required
                            placeholder="12/28"
                            value={expiry}
                            onChange={handleExpiryChange}
                            onFocus={() => setIsCardFlipped(false)}
                            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg pl-10 pr-3 py-2.5 focus:outline-none transition-colors placeholder-stone-700 font-mono"
                            id="card-expiry-input"
                          />
                        </div>
                        {cardErrors.expiry && <p className="text-red-500 text-[10px] mt-1">{cardErrors.expiry}</p>}
                      </div>

                      <div className="flex flex-col">
                        <label className="text-[11px] font-medium uppercase text-stone-400 mb-1 tracking-wider">CVV Security Code</label>
                        <div className="relative">
                          <Key className="absolute left-3 top-3 w-4 h-4 text-stone-600" />
                          <input
                            type="text"
                            required
                            placeholder={cardType === 'amex' ? '1234' : '123'}
                            value={cvv}
                            onChange={handleCvvChange}
                            onFocus={() => setIsCardFlipped(true)}
                            onBlur={() => setIsCardFlipped(false)}
                            className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg pl-10 pr-3 py-2.5 focus:outline-none transition-colors placeholder-stone-700 font-mono"
                            id="card-cvv-input"
                          />
                        </div>
                        {cardErrors.cvv && <p className="text-red-500 text-[10px] mt-1">{cardErrors.cvv}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3" id="payment-btn-wrap">
                    <button
                      type="submit"
                      className="w-full bg-amber-600 hover:bg-amber-700 text-stone-100 py-3 rounded-xl font-serif text-xs tracking-widest uppercase font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-amber-955/20"
                      id="btn-goto-otp"
                    >
                      Authenticate Secure Credentials <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {/* ====== GATEWAY: 2. PayPal Express Checkout ====== */}
              {paymentMethod === 'paypal' && (
                <div className="bg-stone-950 border border-stone-850 p-6 rounded-2xl space-y-4 animate-fade-in" id="paypal-container">
                  <div className="flex items-center justify-between border-b border-stone-900 pb-3">
                    <span className="font-serif italic font-extrabold text-blue-400 text-md tracking-wider">PayPal <span className="text-amber-500 font-sans not-italic text-xs font-semibold">Secure checkout</span></span>
                    <span className="text-[9px] bg-stone-900 text-stone-400 px-2 py-0.5 rounded border border-stone-850">Sandbox Direct Link</span>
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed font-sans">
                    Authenticate via your PayPal account. This ensures rapid payment delivery with absolute buyer protection and Zero-Card liabilities.
                  </p>

                  <div className="space-y-3" id="paypal-simulated-fields">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-medium uppercase text-stone-400 mb-1 tracking-wider">PayPal Email Address</label>
                      <input
                        type="email"
                        placeholder="patron.checkout@paypal.com"
                        value={paypalEmail}
                        onChange={(e) => setPaypalEmail(e.target.value)}
                        className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg p-2.5 focus:outline-none"
                        id="paypal-email"
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="text-[10px] font-medium uppercase text-stone-400 mb-1 tracking-wider">PayPal Password</label>
                      <input
                        type="password"
                        placeholder="••••••••••••••"
                        value={paypalPassword}
                        onChange={(e) => setPaypalPassword(e.target.value)}
                        className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg p-2.5 focus:outline-none font-mono"
                        id="paypal-pass"
                      />
                    </div>
                  </div>

                  {paypalError && <p className="text-red-400 text-xs font-sans">{paypalError}</p>}

                  {paypalAuthorized ? (
                    <div className="bg-emerald-950/30 border border-emerald-900/50 p-3 rounded-lg flex items-center justify-between animate-fade-in">
                      <div className="text-xs text-stone-300 font-sans flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>PayPal account <strong className="text-amber-400">{paypalEmail}</strong> successfully authorized.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPaypalAuthorized(false);
                          setPaypalPassword('');
                        }}
                        className="text-[10px] text-red-400 hover:text-red-300 underline font-semibold transition"
                      >
                        Reset
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!paypalEmail.trim() || !paypalPassword.trim()}
                      onClick={() => {
                        if (!paypalEmail.includes('@')) {
                          setPaypalError('Please provide a legitimate PayPal credential.');
                          return;
                        }
                        setPaypalError('');
                        setPaypalAuthorized(true);
                      }}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 py-2.5 rounded-lg text-xs font-bold transition duration-200 cursor-pointer text-center disabled:opacity-40 disabled:hover:bg-amber-500 flex items-center justify-center gap-1.5"
                      id="btn-paypal-auth"
                    >
                      <Lock className="w-3.5 h-3.5" /> Authorize PayPal Login
                    </button>
                  )}

                  <div className="pt-2 border-t border-stone-900 mt-2">
                    <button
                      type="button"
                      disabled={!paypalAuthorized}
                      onClick={() => handleCompleteAlternativePayment('paypal')}
                      className="w-full bg-amber-600 hover:bg-amber-700 disabled:opacity-30 disabled:cursor-not-allowed text-stone-100 py-3 rounded-xl font-serif text-xs tracking-widest uppercase font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      id="btn-paypal-complete"
                    >
                      Authorize Grand Total of ${Math.max(0, (total + (subtotal * 0.08)) - (pointsToRedeem * 0.1)).toLocaleString('en-US')} <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ====== GATEWAY: 3. Apple Pay (Quick biometric touchpoint) ====== */}
              {paymentMethod === 'applepay' && (
                <div className="bg-stone-950 border border-stone-850 p-6 rounded-2xl space-y-4 animate-fade-in text-center" id="applepay-container">
                  <div className="flex justify-center mb-1">
                    <span className="p-3 bg-stone-900 border border-stone-800 text-stone-200 rounded-full inline-block">
                      <Lock className="w-6 h-6 animate-pulse" />
                    </span>
                  </div>

                  <div>
                    <h4 className="font-serif text-stone-200 text-sm font-semibold tracking-wider"> Pay with Apple Pay</h4>
                    <p className="text-[11px] text-stone-500 font-sans mt-0.5 uppercase tracking-wider">Instant Authenticated Token Checkout</p>
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed font-sans max-w-sm mx-auto">
                    Safely buy with Touch ID / Face ID. Your device card account token is securely generated on Apple's Secure Enclave, keeping actual credentials totally shielded.
                  </p>

                  {applePayStatus === 'idle' && (
                    <button
                      type="button"
                      onClick={() => {
                        setApplePayStatus('prompt');
                      }}
                      className="w-full max-w-xs mx-auto bg-stone-100 hover:bg-stone-200 text-stone-950 py-3 rounded-xl text-xs font-bold tracking-widest uppercase font-serif transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                      id="btn-applepay-start"
                    >
                       Pay with device passcode
                    </button>
                  )}

                  {applePayStatus === 'prompt' && (
                    <div className="p-4 bg-stone-900 rounded-xl border border-amber-900/30 max-w-sm mx-auto space-y-4 animate-slide-in" id="applepay-sheet">
                      <div className="flex items-center justify-between border-b border-stone-950 pb-2">
                        <span className="text-[10px] text-stone-400 font-sans font-medium uppercase"> Apple Pay Prompt</span>
                        <span className="text-[11px] font-sans font-extrabold text-stone-200">${Math.max(0, (total + (subtotal * 0.08)) - (pointsToRedeem * 0.1)).toLocaleString('en-US')}</span>
                      </div>
                      
                      <div className="text-center py-4 space-y-3">
                        <div className="w-12 h-12 rounded-full border border-stone-750 mx-auto flex items-center justify-center bg-stone-950 cursor-pointer animate-pulse"
                          onClick={async () => {
                            setApplePayStatus('verifying');
                            await new Promise((resolve) => setTimeout(resolve, 1200));
                            setApplePayStatus('success');
                            await new Promise((resolve) => setTimeout(resolve, 800));
                            handleCompleteAlternativePayment('applepay');
                          }}
                        >
                          <div className="w-6 h-6 rounded-full bg-amber-500/80 animate-ping absolute" />
                          <ShieldCheck className="w-6 h-6 text-amber-400" />
                        </div>
                        <p className="text-[10px] text-stone-300 font-sans">
                          Touch or Click the shield above to mimic <strong className="text-amber-400 font-sans">Face ID / Fingerprint Auth</strong>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setApplePayStatus('idle')}
                        className="text-[10px] text-stone-500 hover:text-stone-400 underline font-semibold cursor-pointer"
                      >
                        Cancel Prompt
                      </button>
                    </div>
                  )}

                  {applePayStatus === 'verifying' && (
                    <div className="p-4 bg-stone-900 rounded-xl border border-stone-800 text-stone-400 text-xs font-sans max-w-sm mx-auto flex flex-col items-center gap-2 animate-fade-in">
                      <RefreshCw className="w-5 h-5 animate-spin text-amber-500" />
                      <span>Reading secure cryptographic device enclave signatures...</span>
                    </div>
                  )}

                  {applePayStatus === 'success' && (
                    <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-900/50 text-emerald-400 text-xs font-sans max-w-sm mx-auto flex flex-col items-center gap-1.5 animate-fade-in font-medium">
                      <CheckCircle className="w-6 h-6 text-emerald-400" />
                      <span> Apple Pay Authenticated Successfully!</span>
                    </div>
                  )}
                </div>
              )}

              {/* ====== GATEWAY: 4. Universal UPI / QR Transfer ====== */}
              {paymentMethod === 'upi' && (
                <div className="bg-stone-950 border border-stone-850 p-6 rounded-2xl space-y-4 animate-fade-in" id="upi-container">
                  <div className="flex items-center justify-between border-b border-stone-900 pb-3">
                    <span className="font-serif font-bold text-emerald-400 text-xs tracking-wider uppercase flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-amber-500" /> UPI Instant Transfer Gate
                    </span>
                    <span className="text-[9px] bg-stone-900 text-stone-400 px-2 py-0.5 rounded border border-stone-850">UPI Unified Secure</span>
                  </div>

                  <p className="text-xs text-stone-400 leading-relaxed font-sans">
                    Instantly scan clean QR code using BHIM, Google Pay, PhonePe, Paytm, or enter your standard virtual payment address (VPA) descriptor.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {/* QR Code scanned box mockup */}
                    <div className="bg-stone-900 rounded-xl border border-stone-800 p-4 flex flex-col items-center justify-center relative overflow-hidden" id="upi-qr-box">
                      <div className="w-32 h-32 bg-stone-950 p-2 rounded-lg border border-stone-800 relative flex items-center justify-center">
                        {/* Golden laser scanner beam */}
                        <div className="absolute left-0 right-0 h-0.5 bg-amber-500/80 animate-scan-beam top-0 z-10" />
                        {/* High Contrast Mock QR Code vector blocks */}
                        <div className="grid grid-cols-6 gap-0.5 w-full h-full opacity-65 select-none" id="mock-qr-tiles">
                          {Array.from({ length: 36 }).map((_, i) => (
                            <div 
                              key={i} 
                              className={`rounded-sm ${(i % 3 === 0 || i % 7 === 0 || i <= 5 || i >= 30 || i % 6 === 0) ? 'bg-amber-400' : 'bg-transparent'}`} 
                              style={{ opacity: (i % 2 === 0 ? 0.9 : 0.4) }}
                            />
                          ))}
                        </div>
                      </div>

                      <span className="text-[9px] text-stone-500 font-mono mt-3 uppercase tracking-wider">QR Code: Scan via BHIM App</span>
                    </div>

                    {/* VPA Inputs panel */}
                    <div className="space-y-3 flex flex-col justify-center">
                      <div className="flex flex-col">
                        <label className="text-[10px] font-medium uppercase text-stone-400 mb-1 tracking-wider">UPI Address Identifier (VPA)</label>
                        <input
                          type="text"
                          placeholder="maharaja@okaxis"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full bg-stone-900 border border-stone-800 focus:border-amber-500 text-stone-100 text-xs rounded-lg p-2.5 focus:outline-none placeholder-stone-600 font-mono"
                          id="upi-vpa-address"
                        />
                      </div>

                      {upiError && <p className="text-red-400 text-xs font-sans">{upiError}</p>}

                      {upiAuthorized ? (
                        <div className="bg-emerald-950/20 border border-emerald-900/50 p-2.5 rounded-lg flex items-center justify-between text-[11px] text-stone-300 animate-fade-in font-sans">
                          <span>Verified VPA ID: <strong className="text-amber-400 font-mono">{upiId}</strong></span>
                          <button
                            type="button"
                            onClick={() => {
                              setUpiAuthorized(false);
                            }}
                            className="text-red-400 hover:text-red-300 underline font-semibold transition"
                          >
                            Reset
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!upiId.trim() || !upiId.includes('@')}
                          onClick={() => {
                            if (!upiId.includes('@')) {
                              setUpiError('Enter a valid VPA schema e.g., guest@upi');
                              return;
                            }
                            setUpiError('');
                            setUpiAuthorized(true);
                          }}
                          className="w-full bg-stone-900 hover:bg-stone-850 text-amber-500 border border-amber-900/40 py-2.5 rounded-lg text-xs font-bold transition duration-200 cursor-pointer text-center disabled:opacity-40"
                          id="btn-upi-verify"
                        >
                          Verify UPI VPA ID
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-stone-900 mt-2">
                    <button
                      type="button"
                      disabled={!upiAuthorized && !upiId}
                      onClick={() => handleCompleteAlternativePayment('upi')}
                      className="w-full bg-amber-600 hover:bg-amber-700 disabled:opacity-30 disabled:cursor-not-allowed text-stone-100 py-3 rounded-xl font-serif text-xs tracking-widest uppercase font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      id="btn-upi-complete"
                    >
                      Instant UPI Direct Secure Pay <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Secure Trust details Footer bar */}
              <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-850 flex items-center justify-between text-[10px] text-stone-500" id="card-compliance">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> PCI-DSS Authorized
                </span>
                <span className="flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-500" /> Web-Crypt Security
                </span>
                <span className="flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-emerald-500" /> Authorized Merchant
                </span>
              </div>
            </div>
          )}

          {/* ================= STEP 3: OTP AUTHENTICATION & SECURE PROCESSING ================= */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in" id="otp-view">
              
              {!processingPayment ? (
                /* OTP Input Form */
                <form onSubmit={handleVerifyOtp} className="space-y-5" id="form-otp">
                  <div className="text-center" id="otp-intro text">
                    <span className="inline-block p-3 bg-amber-900/30 text-amber-500 rounded-full mb-3">
                      <Key className="w-6 h-6 animate-pulse" />
                    </span>
                    <h3 className="font-serif text-md lg:text-lg font-bold text-stone-150 uppercase tracking-widest">
                      3-D Secure OTP verification
                    </h3>
                    <p className="text-xs text-stone-400 font-sans max-w-sm mx-auto mt-2 leading-relaxed">
                      To complete the transaction of <strong className="text-amber-500">${Math.max(0, (total + (subtotal * 0.08)) - (pointsToRedeem * 0.1)).toLocaleString('en-US')}</strong>, please enter the One-Time Password sent to your credentials.
                    </p>
                  </div>

                  <div className="max-w-xs mx-auto space-y-4" id="otp-input-wrap">
                    <div className="flex flex-col">
                      <input
                        type="text"
                        required
                        placeholder="Enter 6-Digit OTP"
                        value={enteredOtp}
                        onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').substring(0, 6))}
                        className="w-full bg-stone-950 border-2 border-stone-850 focus:border-amber-500 text-center text-white text-lg tracking-[0.25em] font-mono rounded-lg p-3.5 focus:outline-none"
                        id="otp-entered"
                      />
                      {otpError && <p className="text-red-500 text-xs mt-2 text-center font-sans">{otpError}</p>}
                    </div>

                    <p className="text-center text-[11px] text-stone-500 font-sans" id="otp-counter-text">
                      Didn't request code / expires in: <strong className="text-amber-500 font-mono">{otpTimer}s</strong>
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={otpTimer > 0}
                        onClick={triggerOtpSend}
                        className={`flex-1 py-2 text-xs font-serif uppercase tracking-widest rounded border transition-all ${
                          otpTimer > 0
                            ? 'border-stone-800 text-stone-600 bg-stone-950/20'
                            : 'border-amber-900 text-amber-500 hover:bg-stone-950 cursor-pointer'
                        }`}
                        id="btn-otp-resend"
                      >
                        Resend Code
                      </button>

                      <button
                        type="submit"
                        className="flex-1 bg-amber-600 hover:bg-amber-700 text-stone-100 py-2.5 text-xs font-serif uppercase tracking-widest font-semibold rounded cursor-pointer transition-colors"
                        id="btn-otp-validate"
                      >
                        Verify Payment
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* High-fidelity Cryptographic Encryption Log Screen */
                <div className="text-center py-12 flex flex-col items-center justify-center space-y-6" id="payment-process-screen">
                  <div className="p-5 bg-stone-950 rounded-full border border-stone-800 text-amber-500 relative" id="process-spinner">
                    <RefreshCw className="w-10 h-10 animate-spin text-amber-500" />
                    <Sparkles className="w-4 h-4 text-emerald-400 absolute top-2 right-2 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="font-serif text-md uppercase tracking-widest text-stone-100 mb-1">
                      Authorizing Secured Transaction
                    </h3>
                    <p className="text-xs text-stone-500 font-sans uppercase tracking-widest">
                      Do not refresh or close. Exchanging certificates...
                    </p>
                  </div>
                  {/* Status telemetry logs console simulation */}
                  <div className="w-full max-w-sm bg-stone-950 border border-stone-850 rounded-lg p-4 font-mono text-left text-[11px] space-y-1.5 shadow-inner text-emerald-500" id="telemetry-logs-terminal">
                    <span className="text-stone-500 block text-[9px] uppercase tracking-widest mb-1">Vault Status Logs</span>
                    <p className="animate-pulse">▶ {processingStatus}</p>
                    <p className="text-stone-600">Secure link established to NY_RECEPT_GATEWAY</p>
                    <p className="text-stone-600">Standard secure payment token encryption state: VERIFIED</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 4: SUCCESS RECEIPT PRINTABLE DETAILS ================= */}
          {step === 4 && placedOrder && (
            <div className="space-y-6 animate-fade-in" id="receipt-view">
              <div className="text-center mb-6" id="receipt-celebrate">
                <span className="inline-block p-3 bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 rounded-full mb-3">
                  <CheckCircle className="w-8 h-8" />
                </span>
                <h3 className="font-serif text-lg lg:text-xl font-bold text-stone-100 uppercase tracking-widest">
                  Order Successfully Placed!
                </h3>
                <p className="text-xs text-stone-400 font-sans mt-1">
                  Thank you, <strong className="text-amber-400">{placedOrder.shippingAddress.fullName}</strong>. Your premium couture request is authorized.
                </p>
                {pointsToRedeem > 0 && (
                  <p className="text-xs text-stone-400 font-sans mt-1 bg-stone-950/60 py-1.5 px-3 rounded inline-block border border-stone-850">
                    Redeemed <strong className="text-amber-400 font-mono">{pointsToRedeem} Royalty points</strong> for a savings of <strong className="text-amber-400 font-serif">${(pointsToRedeem * 0.1).toFixed(2)}</strong>.
                  </p>
                )}
                <p className="text-xs text-emerald-400 font-sans mt-1">
                  ✨ You earned <strong className="font-semibold font-mono">{earnedPoints} new Royalty points</strong> for this boutique order!
                </p>
              </div>

              {/* COUTURE TRACKER STEPS */}
              <div className="bg-stone-950 border border-stone-850 p-5 rounded-2xl" id="couture-tracker-widget">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] uppercase font-sans tracking-widest text-stone-500">Live Couture Progress</span>
                  <span className="text-xs font-serif font-medium text-amber-500 bg-stone-900 px-2.5 py-1 rounded border border-stone-850">
                    STATUS: {placedOrder.status}
                  </span>
                </div>

                {/* Vertical or Horizontal Progress track timeline */}
                <div className="grid grid-cols-4 gap-2 relative pt-2 pb-4 text-center font-serif text-[9px] tracking-wide" id="tracker-node-bar">
                  <div className="flex flex-col items-center">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-2 border ${
                      placedOrder.trackingStep >= 1 ? 'bg-amber-600 border-amber-500 text-stone-100' : 'bg-stone-900 border-stone-800 text-stone-600'
                    }`}>1</div>
                    <span className={placedOrder.trackingStep >= 1 ? 'text-amber-400 font-medium' : 'text-stone-600'}>Placed</span>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-2 border ${
                      placedOrder.trackingStep >= 2 ? 'bg-amber-600 border-amber-500 text-stone-100' : 'bg-stone-900 border-stone-800 text-stone-600'
                    }`}>2</div>
                    <span className={placedOrder.trackingStep >= 2 ? 'text-amber-400 font-medium' : 'text-stone-600'}>Quality Check</span>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-2 border ${
                      placedOrder.trackingStep >= 3 ? 'bg-amber-600 border-amber-500 text-stone-100' : 'bg-stone-900 border-stone-800 text-stone-600'
                    }`}>3</div>
                    <span className={placedOrder.trackingStep >= 3 ? 'text-amber-400 font-medium' : 'text-stone-600'}>Tailored / Pack</span>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-2 border ${
                      placedOrder.trackingStep >= 4 ? 'bg-amber-600 border-amber-500 text-stone-100' : 'bg-stone-900 border-stone-800 text-stone-600'
                    }`}>4</div>
                    <span className={placedOrder.trackingStep >= 4 ? 'text-amber-400 font-medium' : 'text-stone-600'}>Shipped</span>
                  </div>
                </div>

                {/* Tester simulator control allowing users to manually tick shipping progress forward */}
                <div className="border-t border-stone-900 pt-3 flex items-center justify-between text-[10px] text-stone-500 font-sans" id="tracker-tester-dashboard">
                  <span>Want to test our order pipeline? Advance tracking step:</span>
                  <button
                    onClick={advanceCourierPath}
                    disabled={placedOrder.trackingStep >= 4}
                    className="flex items-center gap-1 text-xs font-serif uppercase tracking-widest text-amber-500 bg-stone-900 border border-amber-900/40 px-3 py-1.5 rounded hover:bg-stone-850/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    id="btn-advance-tracker"
                  >
                    <Play className="w-3 h-3 fill-current" /> Next Step
                  </button>
                </div>
              </div>

              {/* ACTION LINKS IN THE RECEIPT SUCCESS SCREEN */}
              <div className="flex gap-3 justify-center pt-2" id="success-foot-actions">
                <button
                  onClick={handlePrint}
                  className="bg-stone-950 hover:bg-stone-850 text-stone-300 border border-stone-800 transition-colors py-2.5 px-4 rounded-xl text-xs font-serif tracking-widest uppercase font-semibold flex items-center gap-1.5 cursor-pointer"
                  id="btn-print-receipt"
                >
                  <Printer className="w-4 h-4" /> Print Invoice
                </button>

                <button
                  onClick={onClose}
                  className="bg-amber-600 hover:bg-amber-700 text-stone-100 transition-colors py-2.5 px-6 rounded-xl text-xs font-serif tracking-widest uppercase font-semibold cursor-pointer"
                  id="btn-receipt-continue-shop"
                >
                  Continue Boutique Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Section: Order Invoice Summary Card */}
        <div className="w-full lg:w-2/5 p-6 sm:p-8 bg-stone-950 flex flex-col justify-between" id="checkout-invoice-sidebar">
          <div>
            <h3 className="font-serif text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold mb-4 text-center lg:text-left">
              Couture Order Summary
            </h3>

            {/* List items chosen */}
            <div className="space-y-4 max-h-[200px] overflow-y-auto mb-6 pr-1 border-b border-stone-850 pb-5" id="checkout-sidebar-list">
              {cartItems.map((item, id) => (
                <div key={id} className="flex gap-3 items-center" id={`sidebar-item-${id}`}>
                  <div className="w-12 h-16 rounded overflow-hidden bg-stone-900 shrink-0 border border-stone-800">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      id={`sidebar-item-img-${id}`}
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-medium text-stone-200 line-clamp-1">{item.product.name}</h4>
                    <span className="text-[10px] text-stone-500 uppercase font-sans">
                      Size: {item.selectedSize} | Qty: {item.quantity}
                    </span>
                  </div>

                  <span className="text-xs font-serif font-semibold text-stone-300">
                    ${(item.product.price * item.quantity).toLocaleString('en-US')}
                  </span>
                </div>
              ))}
            </div>

            {/* POINT REDEMPTION SECTION FOR REGISTERED / LOGGED-IN USERS */}
            {currentUser && step < 4 && (
              <div className="mb-6 p-4 bg-stone-900 border border-amber-900/40 rounded-xl space-y-3" id="loyalty-redemption-module">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] uppercase tracking-wider text-stone-200 font-semibold font-serif flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Zari Royalty Club
                  </h4>
                  <span className="text-[10px] text-amber-400 bg-amber-950 border border-amber-900/40 px-2 py-0.5 rounded-full font-sans font-medium">
                    {currentUser.loyaltyPoints ?? 0} pts available
                  </span>
                </div>

                <p className="text-[10px] text-stone-400 leading-relaxed font-sans">
                  Redeem balance to discount this order. 10 Royalty Points grant $1.00 USD off your premium bespoke request.
                </p>

                {pointsApplied ? (
                  <div className="flex items-center justify-between bg-stone-950 p-2.5 rounded border border-emerald-950/40">
                    <div className="text-xs text-stone-300 font-sans">
                      Applied <strong className="text-amber-400 font-serif font-bold text-sm">{pointsToRedeem}</strong> points for <strong className="text-emerald-400 font-bold font-serif">${(pointsToRedeem * 0.1).toFixed(2)}</strong> off
                    </div>
                    <button
                      onClick={handleCancelPoints}
                      className="text-[10px] text-red-400 hover:text-red-300 underline font-semibold transition-colors cursor-pointer"
                      id="btn-cancel-redemption"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2" id="pts-apply-form-container">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder={`0 - ${maxPossiblePointsToRedeem}`}
                        value={pointsInput}
                        onChange={(e) => setPointsInput(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-850 text-stone-100 text-xs rounded pl-2.5 pr-2 py-1.5 focus:outline-none focus:border-amber-500 font-mono"
                        id="points-redeem-input"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPoints}
                        disabled={!pointsInput || parseInt(pointsInput) <= 0 || parseInt(pointsInput) > (currentUser.loyaltyPoints || 0)}
                        className="bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:hover:bg-amber-600 text-stone-950 font-sans text-xs font-semibold px-3 py-1.5 rounded cursor-pointer transition-colors whitespace-nowrap"
                        id="btn-apply-points"
                      >
                        Apply
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px]" id="points-preset-buttons">
                      {pointsError ? (
                        <span className="text-red-400 font-sans block max-w-[150px] truncate">{pointsError}</span>
                      ) : (
                        <span className="text-stone-500 italic">Enter points or redeem maximum</span>
                      )}
                      {maxPossiblePointsToRedeem > 0 && (
                        <button
                          type="button"
                          onClick={handleRedeemMax}
                          className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
                          id="btn-redeem-max"
                        >
                          Redeem Max ({maxPossiblePointsToRedeem})
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Price Calculations coordinates */}
            <div className="space-y-2.5 text-xs text-stone-400 font-sans" id="checkout-invoice-math">
              <div className="flex justify-between" id="inv-subtotal">
                <span>Apparel Subtotal</span>
                <span className="text-stone-300 font-serif">${subtotal.toLocaleString('en-US')}</span>
              </div>
              <div className="flex justify-between" id="inv-tax">
                <span>Luxury Artisan Tax (8% default)</span>
                <span className="text-stone-300 font-serif">${(subtotal * 0.08).toLocaleString('en-US')}</span>
              </div>
              <div className="flex justify-between" id="inv-shipping">
                <span>Couture Priority Delivery</span>
                <span className="text-stone-300 uppercase font-sans">
                  {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              
              {/* Point discount saving indicator */}
              {pointsToRedeem > 0 && (
                <div className="flex justify-between text-amber-500 font-medium" id="inv-points-discount">
                  <span className="flex items-center gap-1">🌟 Royalty Points Saving ({pointsToRedeem} pts)</span>
                  <span className="font-serif font-semibold">-${(pointsToRedeem * 0.1).toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-sm font-semibold text-stone-100 border-t border-stone-850 pt-3" id="inv-grand-total">
                <span>Grand Secured Total</span>
                <span className="text-amber-400 font-serif text-base animate-pulse">
                  ${Math.max(0, (total + (subtotal * 0.08)) - (pointsToRedeem * 0.1)).toLocaleString('en-US')}
                </span>
              </div>

              {/* Points earned estimator indicator */}
              {currentUser && step < 4 && (
                <div className="text-[10px] text-emerald-400/90 text-center bg-stone-900/60 p-2 rounded border border-emerald-950/30 mt-1 select-none animate-fade-in" id="points-earned-estim">
                  ✨ Est. earnings on this order: <strong className="font-semibold">{earnedPoints} Royalty Points</strong>
                </div>
              )}
            </div>
          </div>

          {/* Secure gateway seal badges in sidebar */}
          <div className="bg-stone-900/60 p-4 rounded-xl border border-stone-850 mt-8 text-center text-stone-500 space-y-1.5 select-none" id="checkout-certifications-panel">
            <div className="flex justify-center gap-3" id="icon-verifications">
              <span className="text-[9px] bg-stone-950 px-2 py-0.5 rounded border border-stone-850 font-serif tracking-[0.1em] text-stone-400">SSL ENCRYPTED</span>
              <span className="text-[9px] bg-stone-950 px-2 py-0.5 rounded border border-stone-850 font-serif tracking-[0.1em] text-stone-400">PCI LEVEL 1</span>
            </div>
            <p className="text-[9px] font-sans">
              All payment interfaces are tokenized securely. Credit cards are held inside simulated banking vaults and never cached on localized web client buffers.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
