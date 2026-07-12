import React, { useState } from "react";
import { 
  Mail, Phone, Lock, Key, ArrowRight, Sparkles, LogIn, 
  UserCheck2, HelpCircle, Eye, EyeOff, ShieldAlert, Store, ShoppingBag,
  Smile
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LoginPageProps {
  onLoginSuccess: (user: any, store?: any) => void;
  presetUsers: any[];
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, presetUsers }) => {
  // Tabs: 'password' | 'otp' | 'google' | 'register'
  const [activeTab, setActiveTab] = useState<'password' | 'otp' | 'google' | 'register'>('password');
  
  // Custom name personalization
  const [prefName, setPrefName] = useState("");
  
  // Custom Registration Fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("CUSTOMER"); // "CUSTOMER" | "VENDOR" | "ADMIN"
  const [regStoreName, setRegStoreName] = useState("");
  const [regStoreDesc, setRegStoreDesc] = useState("");

  // Email & Password Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP Fields
  const [otpType, setOtpType] = useState<'mobile' | 'email'>('mobile');
  const [otpTarget, setOtpTarget] = useState(""); // Holds email or mobile
  const [otpCode, setOtpCode] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [simulatedReceivedOtp, setSimulatedReceivedOtp] = useState<string | null>(null);
  const [otpLogs, setOtpLogs] = useState<string[]>([]);

  // Google Accounts List (Simulator)
  const [showGoogleAccounts, setShowGoogleAccounts] = useState(false);

  // Feedback notifications
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Helper trigger action notification
  const triggerFeedback = (msg: string, isErr = false) => {
    if (isErr) {
      setError(msg);
      setSuccess("");
    } else {
      setSuccess(msg);
      setError("");
    }
  };

  // 1. Password Login Handler
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email || !password) {
      triggerFeedback("Please fill out your email and password.", true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, personalizedName: prefName })
      });
      const data = await res.json();
      if (res.ok) {
        triggerFeedback(`Welcome back, ${data.user.name}!`);
        localStorage.setItem("multimart_user_id", data.user.id);
        setTimeout(() => {
          onLoginSuccess(data.user, data.store);
        }, 800);
      } else {
        triggerFeedback(data.error || "Authentication failed. Check your password.", true);
      }
    } catch (err) {
      triggerFeedback("Server connection lost. Retrying backend session.", true);
    } finally {
      setLoading(false);
    }
  };

  // 2. Request OTP Code Handler
  const handleRequestOtp = async () => {
    setError("");
    setSuccess("");
    if (!otpTarget) {
      triggerFeedback(`Please enter your ${otpType === 'email' ? 'email' : 'mobile number'} first.`, true);
      return;
    }

    // Basic regex check
    if (otpType === 'email' && !otpTarget.includes("@")) {
      triggerFeedback("Invalid email format.", true);
      return;
    }
    if (otpType === 'mobile' && otpTarget.length < 8) {
      triggerFeedback("Please enter a valid mobile number.", true);
      return;
    }

    setLoading(true);
    setOtpLogs([
      `[${new Date().toLocaleTimeString()}] [CLIENT] Initiating connection handshake to authentication server...`,
      `[${new Date().toLocaleTimeString()}] [CLIENT] Request packet transmitted: payloadType=${otpType}, destination=${otpTarget}`
    ]);
    try {
      const body = otpType === 'email' ? { email: otpTarget } : { mobile: otpTarget };
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        setIsOtpSent(true);
        setSimulatedReceivedOtp(data.otp);
        if (data.logs) {
          setOtpLogs(data.logs);
        } else {
          setOtpLogs(prev => [
            ...prev,
            `[${new Date().toLocaleTimeString()}] [SIMULATOR] Stored verification token code in key/redis structure: ${data.otp}`,
            `[${new Date().toLocaleTimeString()}] [SIMULATOR] Dispatched mock SMTP message successfully.`
          ]);
        }
        triggerFeedback(`OTP generated! Check simulation bubble above or enter ${data.otp}.`);
      } else {
        setOtpLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [API ERROR] Could not dispatch OTP: ${data.error || "Internal Error"}`]);
        triggerFeedback(data.error || "Could not generate OTP.", true);
      }
    } catch (err: any) {
      setOtpLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [NETWORK ERROR] Connection timed out: ${err.message}`]);
      triggerFeedback("Error dispatching OTP credentials.", true);
    } finally {
      setLoading(false);
    }
  };

  // 3. OTP Login Verification Handler
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!otpCode) {
      triggerFeedback("Please enter the 6-digit OTP code.", true);
      return;
    }

    setLoading(true);
    setOtpLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [CLIENT] Verifying security OTP token: ${otpCode}...`]);
    try {
      const body: any = { otp: otpCode, personalizedName: prefName };
      if (otpType === 'email') body.email = otpTarget;
      else body.mobile = otpTarget;

      const res = await fetch("/api/auth/otp-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        setOtpLogs(prev => [
          ...prev, 
          `[${new Date().toLocaleTimeString()}] [DB/REDIS] Token verified. Found matching TTL record.`,
          `[${new Date().toLocaleTimeString()}] [DB/REDIS] Cleared OTP record from dynamic store memory.`,
          `[${new Date().toLocaleTimeString()}] [CLIENT] Verification successful! Authenticating user session as: ${data.user.name}`
        ]);
        triggerFeedback(`Verified! Welcome to MultiMart!`);
        localStorage.setItem("multimart_user_id", data.user.id);
        setTimeout(() => {
          onLoginSuccess(data.user, data.store);
        }, 800);
      } else {
        setOtpLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [VERIFY FAIL] Master mismatch or expired token error: ${data.error}`]);
        triggerFeedback(data.error || "Incorrect OTP code. Please match the generated code.", true);
      }
    } catch (err: any) {
      setOtpLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [NETWORK ERROR] Handshake failed on verification: ${err.message}`]);
      triggerFeedback("Unstable link. Failed to process OTP verify keys.", true);
    } finally {
      setLoading(false);
    }
  };

  // 4. Google Login Handler
  const handleGoogleLogin = async (gmailEmail: string, gmailName: string) => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: gmailEmail, name: gmailName, personalizedName: prefName })
      });
      const data = await res.json();
      if (res.ok) {
        triggerFeedback(`Authenticated with Google! Logged in as ${data.user.name}.`);
        localStorage.setItem("multimart_user_id", data.user.id);
        setShowGoogleAccounts(false);
        setTimeout(() => {
          onLoginSuccess(data.user, data.store);
        }, 850);
      } else {
        triggerFeedback(data.error || "Google Authenticator rejected request.", true);
      }
    } catch (err) {
      triggerFeedback("System connectivity fault. Google OAuth simulation failed.", true);
    } finally {
      setLoading(false);
    }
  };

  // 5. Registration Handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!regName || !regEmail || !regPassword) {
      triggerFeedback("Please fill out full name, email, and password.", true);
      return;
    }

    if (regRole === "VENDOR" && !regStoreName) {
      triggerFeedback("Vendors must specify their Store Name.", true);
      return;
    }

    setLoading(true);
    try {
      const body = {
        name: regName,
        email: regEmail,
        password: regPassword,
        role: regRole,
        storeName: regRole === "VENDOR" ? regStoreName : undefined,
        storeDescription: regRole === "VENDOR" ? regStoreDesc : undefined
      };

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) {
        triggerFeedback(`Successfully registered! Session initiated for ${data.user.name}.`);
        localStorage.setItem("multimart_user_id", data.user.id);
        setTimeout(() => {
          onLoginSuccess(data.user, data.store);
        }, 1000);
      } else {
        triggerFeedback(data.error || "Could not register details.", true);
      }
    } catch (err) {
      triggerFeedback("Registration failure. Retry credentials sync.", true);
    } finally {
      setLoading(false);
    }
  };

  // Quick Account Bypasses helper
  const triggerQuickLogin = async (presetEmail: string, presetPass: string) => {
    setEmail(presetEmail);
    setPassword(presetPass);
    setActiveTab('password');
    triggerFeedback("Loaded quick credentials. Press Sign In...");
  };

  // Configuration for dynamic color profiles based on active panel
  const activeStyle = {
    password: {
      themeColor: "from-violet-500 to-indigo-600",
      accentBorder: "border-indigo-400 focus:border-indigo-600 focus:ring-indigo-200/50",
      accentText: "text-indigo-600",
      buttonBg: "bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-700 hover:via-indigo-700 hover:to-blue-700 shadow-indigo-200/50",
      cardHighlight: "ring-2 ring-indigo-500/20",
      glowingSphere: "bg-indigo-400/25",
      quickBadge: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200",
      logoGlow: "shadow-violet-500/30"
    },
    otp: {
      themeColor: "from-amber-500 to-rose-600",
      accentBorder: "border-rose-450 focus:border-rose-600 focus:ring-rose-200/50",
      accentText: "text-rose-500",
      buttonBg: "bg-gradient-to-r from-amber-500 via-pink-600 to-rose-600 hover:from-amber-600 hover:via-pink-700 hover:to-rose-750 shadow-rose-200/50",
      cardHighlight: "ring-2 ring-rose-500/20",
      glowingSphere: "bg-rose-400/25",
      quickBadge: "bg-rose-50 text-rose-700 hover:bg-rose-100 border-rose-200",
      logoGlow: "shadow-rose-500/30"
    },
    google: {
      themeColor: "from-sky-400 via-blue-500 to-indigo-600",
      accentBorder: "border-sky-400 focus:border-sky-600 focus:ring-sky-200/50",
      accentText: "text-sky-600",
      buttonBg: "bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 hover:from-sky-500 hover:via-blue-600 hover:to-indigo-700 shadow-sky-200/50",
      cardHighlight: "ring-2 ring-sky-500/20",
      glowingSphere: "bg-sky-400/25",
      quickBadge: "bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200",
      logoGlow: "shadow-sky-500/30"
    },
    register: {
      themeColor: "from-emerald-450 to-teal-600",
      accentBorder: "border-emerald-400 focus:border-emerald-600 focus:ring-emerald-200/50",
      accentText: "text-emerald-600",
      buttonBg: "bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-600 hover:via-teal-700 hover:to-cyan-700 shadow-emerald-200/50",
      cardHighlight: "ring-2 ring-emerald-500/20",
      glowingSphere: "bg-emerald-400/25",
      quickBadge: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200",
      logoGlow: "shadow-emerald-500/30"
    }
  }[activeTab];

  return (
    <div 
      id="login-viewport-wrapper" 
      className="min-h-screen bg-slate-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans relative overflow-hidden transition-all duration-700"
    >
      {/* Inject custom visual animations for background fluid auroras */}
      <style>{`
        @keyframes floatSlow1 {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(45px, -60px) scale(1.15); }
          66% { transform: translate(-30px, 30px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes floatSlow2 {
          0% { transform: translate(0px, 0px) scale(1.1); }
          50% { transform: translate(-50px, 50px) scale(0.85); }
          100% { transform: translate(0px, 0px) scale(1.1); }
        }
        @keyframes floatSlow3 {
          0% { transform: translate(0px, 0px) scale(0.9); }
          33% { transform: translate(50px, 20px) scale(1.1); }
          66% { transform: translate(-15px, -45px) scale(0.95); }
          100% { transform: translate(0px, 0px) scale(0.9); }
        }
        .animate-float-1 {
          animation: floatSlow1 16s infinite ease-in-out;
        }
        .animate-float-2 {
          animation: floatSlow2 20s infinite ease-in-out;
        }
        .animate-float-3 {
          animation: floatSlow3 24s infinite ease-in-out;
        }
      `}</style>

      {/* Floating immersive background glowing gradient circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className={`absolute top-[-15%] left-[-10%] w-[60vw] h-[60vw] rounded-full filter blur-[110px] opacity-40 transition-all duration-1000 animate-float-1 ${activeStyle.glowingSphere}`} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[65vw] h-[65vw] rounded-full bg-gradient-to-tr from-pink-300/35 to-rose-300/25 filter blur-[120px] animate-float-2" />
        <div className="absolute top-[25%] right-[-15%] w-[45vw] h-[45vw] rounded-full bg-amber-200/25 filter blur-[95px] animate-float-3" />
        <div className="absolute bottom-[15%] left-[-20%] w-[55vw] h-[55vw] rounded-full bg-cyan-300/20 filter blur-[100px] animate-float-1" />
      </div>

      {/* Top Brand Block with Dynamic Colorful Hover Glow */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8 max-w-sm z-10"
      >
        <div className={`mx-auto bg-gradient-to-tr ${activeStyle.themeColor} text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-center w-16 h-16 mb-4 transition-all duration-500 scale-100 hover:scale-105 active:scale-95 ${activeStyle.logoGlow} cursor-pointer`}>
          <ShoppingBag className="w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-4xl font-extrabold tracking-tight text-neutral-900 drop-shadow-sm font-sans">
          Multi<span className={`bg-gradient-to-r ${activeStyle.themeColor} bg-clip-text text-transparent transition-all duration-700`}>Mart</span>
        </h2>
        <p className="mt-2 text-[10px] font-black font-mono text-neutral-500 uppercase tracking-widest bg-white/65 backdrop-blur-xs px-3 py-1 rounded-full border border-neutral-250 inline-block">
          ✨ Premium Multi-Channel authorization Center
        </p>
      </motion.div>

      {/* Simulated Device Push-Notification Block with colourful layout */}
      <AnimatePresence>
        {simulatedReceivedOtp && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -15 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -15 }}
            className="w-full max-w-md bg-slate-900 text-neutral-100 rounded-2xl p-4 shadow-2xl mb-4 border border-rose-500/30 overflow-hidden z-10"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-amber-400 to-rose-500 text-white rounded-xl shadow-md shrink-0">
                <Lock className="w-4 h-4 animate-bounce" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <span className="block text-[9px] uppercase font-bold text-rose-450 tracking-widest font-mono leading-none mb-1">REAL-TIME SIMULATION BEACON</span>
                <span className="block text-xs font-semibold mt-0.5 text-neutral-200">
                  Secured OTP Packet: Use code <strong className="text-white text-base font-mono tracking-widest bg-black/50 px-2 py-0.5 rounded font-black border border-neutral-750 select-all mx-1">{simulatedReceivedOtp}</strong> to verify {otpTarget}.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Glassmorphic Card Frame */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={`w-full max-w-md bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/50 overflow-hidden transform shrink-0 transition-all duration-500 z-10 ${activeStyle.cardHighlight}`}
      >
        
        {/* Core Colorful Screen Selection Toggles with animated active indicator backdrop */}
        <div className="flex border-b border-neutral-100/60 bg-neutral-50/50 p-2 gap-1.5 select-none relative">
          <button
            onClick={() => { setActiveTab('password'); setError(""); setSuccess(""); }}
            className={`flex-1 text-center py-3 rounded-xl text-xs font-black transition-all uppercase tracking-wider shrink-0 cursor-pointer relative z-10 ${
              activeTab === 'password'
                ? "bg-white text-indigo-700 shadow-sm border border-neutral-100"
                : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100/50"
            }`}
          >
            Password
          </button>
          <button
            onClick={() => { setActiveTab('otp'); setError(""); setSuccess(""); }}
            className={`flex-1 text-center py-3 rounded-xl text-xs font-black transition-all uppercase tracking-wider shrink-0 cursor-pointer relative z-10 ${
              activeTab === 'otp'
                ? "bg-white text-rose-600 shadow-sm border border-neutral-100"
                : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100/50"
            }`}
          >
            OTP Code
          </button>
          <button
            onClick={() => { setActiveTab('google'); setError(""); setSuccess(""); }}
            className={`flex-1 text-center py-3 rounded-xl text-xs font-black transition-all uppercase tracking-wider shrink-0 cursor-pointer relative z-10 ${
              activeTab === 'google'
                ? "bg-white text-sky-600 shadow-sm border border-neutral-100"
                : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100/50"
            }`}
          >
            Google
          </button>
        </div>

        {/* Dynamic Forms Body Area */}
        <div className="p-6 sm:p-7">
          
          {/* Global Alert Notification with colorful banners */}
          <AnimatePresence mode="wait">
            {(error || success) && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`p-3.5 rounded-2xl text-xs font-bold leading-relaxed mb-5 text-center border shadow-xs ${
                  error 
                    ? "bg-red-50 text-red-800 border-red-200" 
                    : "bg-emerald-50 text-emerald-800 border-emerald-200"
                }`}
              >
                {error ? "⚠️ " + error : "✨ " + success}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Name Personalization input block so they can enter custom greeting name */}
          {activeTab !== 'register' && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/55 hover:bg-amber-50/90 transition-all text-left animate-pulse-once"
            >
              <label className="block text-[10px] font-black text-amber-900 uppercase tracking-widest font-mono mb-1 flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                Personalize your visit
              </label>
              <p className="text-[10px] text-amber-750 font-medium mb-2 leading-relaxed">
                Enter your name/nickname below so MultiMart can call you by it!
              </p>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter your name / nickname here..."
                  value={prefName}
                  onChange={(e) => setPrefName(e.target.value)}
                  className="w-full bg-white border border-amber-300 text-neutral-850 placeholder-neutral-400 rounded-xl py-1.5 px-3 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
              </div>
            </motion.div>
          )}

          {/* TAB 1: EMAIL & PASSWORD ACCESS WITH VIBRANT HIGHLIGHTS */}
          {activeTab === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                  Registered Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-neutral-400" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="e.g. customer1@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`pl-9 w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                    Security Passkey
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-neutral-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter account password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`pl-9 pr-9 w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`cursor-pointer w-full text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-98 disabled:opacity-50 ${activeStyle.buttonBg}`}
              >
                {loading ? "Decrypting authorization..." : "Authorize Credentials"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* TAB 2: OTP LOGINS (EMAIL / MOBILE NUMBER) OVERLAID WITH GOLDEN AURORAS */}
          {activeTab === 'otp' && (
            <>
              <form onSubmit={handleVerifyOtp} className="space-y-4">
              
              {/* Delivery method toggle */}
              <div className="flex justify-center p-1 border border-neutral-200/50 rounded-xl bg-neutral-50/70 backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => { setOtpType('mobile'); setOtpTarget(""); setIsOtpSent(false); setSimulatedReceivedOtp(null); }}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    otpType === 'mobile'
                      ? "bg-white text-rose-600 shadow-xs border border-neutral-200/40"
                      : "text-neutral-400"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Mobile OTP
                </button>
                <button
                  type="button"
                  onClick={() => { setOtpType('email'); setOtpTarget(""); setIsOtpSent(false); setSimulatedReceivedOtp(null); }}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    otpType === 'email'
                      ? "bg-white text-rose-600 shadow-xs border border-neutral-200/40"
                      : "text-neutral-400"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Email OTP
                </button>
              </div>

              {/* Number / address input */}
              <div className="space-y-1 text-left">
                <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                  {otpType === 'email' ? "Gmail / Account Email Address" : "Registered Contact Mobile"}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {otpType === 'email' ? <Mail className="h-4 w-4 text-neutral-400" /> : <Phone className="h-4 w-4 text-neutral-400" />}
                    </div>
                    {otpType === 'mobile' ? (
                      <div className="flex">
                        <span className="bg-neutral-100 border border-r-0 border-neutral-200 px-3 py-2 text-sm rounded-l-xl font-mono text-neutral-550 select-none flex items-center shrink-0">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="9876543210"
                          value={otpTarget}
                          onChange={(e) => setOtpTarget(e.target.value.replace(/\D/g, ""))}
                          className={`w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-r-xl py-2.5 px-3 text-sm focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                        />
                      </div>
                    ) : (
                      <input
                        type="email"
                        required
                        placeholder="yourname@gmail.com"
                        value={otpTarget}
                        onChange={(e) => setOtpTarget(e.target.value)}
                        className={`pl-9 w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                      />
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={loading || !otpTarget}
                    onClick={handleRequestOtp}
                    className="cursor-pointer bg-neutral-900 border border-neutral-855 text-white font-extrabold text-[10px] uppercase tracking-wider py-2 px-4 rounded-xl hover:bg-black hover:scale-103 transition-all shrink-0"
                  >
                    {isOtpSent ? "Resend" : "Send OTP"}
                  </button>
                </div>
              </div>

              {/* Match Verification code */}
              {isOtpSent && (
                <div className="space-y-4 pt-3 border-t border-dashed border-neutral-200 animate-fadeIn text-left">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black text-rose-500 uppercase tracking-widest font-mono">
                      6-Digit Security Verification OTP
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Key className="h-4 w-4 text-neutral-400" />
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        placeholder="Enter 6-digit verification code"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        className={`pl-9 w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2.5 px-3 text-sm focus:outline-none transition-all tracking-widest font-mono font-extrabold text-neutral-850 ${activeStyle.accentBorder}`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !otpCode}
                    className={`cursor-pointer w-full text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-98 disabled:opacity-50 ${activeStyle.buttonBg}`}
                  >
                    Confirm & Complete Access
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              </form>
              
              {/* REAL-TIME SMTP EMAIL & REDIS LOGS TERMINAL MONITOR */}
              <div className="mt-6 p-4 bg-slate-900 rounded-2xl border border-slate-800 text-white shadow-2xl relative overflow-hidden text-left">
                <style>{`
                  .glow-line {
                    background: linear-gradient(90deg, transparent, rgba(52, 211, 153, 0.4), transparent);
                    height: 1px;
                    width: 100%;
                    position: absolute;
                    top: 0;
                    left: -100%;
                    animation: scan 3s infinite linear;
                  }
                  @keyframes scan {
                    0% { left: -100%; }
                    100% { left: 100%; }
                  }
                `}</style>
                <div className="glow-line" />

                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[10px] uppercase tracking-widest font-mono font-black text-slate-400">
                      SMTP & Redis Delivery Pipeline
                    </span>
                  </div>
                  <span className="text-[8px] font-black px-2 py-0.5 rounded bg-slate-950 font-mono text-emerald-400 border border-slate-800 tracking-wider">
                    TELEMETRY ONLINE
                  </span>
                </div>

                {/* Graphical ASCII & Icon Pipeline Flowchart with colourful accents */}
                <div className="grid grid-cols-5 gap-1 text-center py-2 mb-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/60 relative overflow-hidden select-none items-center">
                  <div className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all duration-300 ${otpLogs.length > 0 ? 'bg-slate-900 border border-rose-500/30 text-rose-400 shadow-xs' : 'text-slate-650'}`}>
                    <ShoppingBag className="w-4 h-4 mb-1" />
                    <span className="text-[7.5px] font-black uppercase font-mono tracking-tight leading-none">React UI</span>
                  </div>
                  <div className={`flex items-center justify-center font-bold font-mono text-xs transition-colors duration-300 ${otpLogs.length > 0 ? "text-indigo-400 animate-pulse" : "text-slate-700"}`}>──▶</div>
                  <div className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all duration-300 ${otpLogs.length > 2 ? 'bg-slate-900 border border-indigo-500/30 text-indigo-400 shadow-xs' : 'text-slate-650'}`}>
                    <LogIn className="w-4 h-4 mb-1" />
                    <span className="text-[7.5px] font-black uppercase font-mono tracking-tight leading-none">Express</span>
                  </div>
                  <div className={`flex items-center justify-center font-bold font-mono text-xs transition-colors duration-300 ${otpLogs.length > 2 ? "text-emerald-400 animate-pulse" : "text-slate-700"}`}>──▶</div>
                  <div className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all duration-300 ${otpLogs.length > 4 ? 'bg-slate-900 border border-emerald-500/30 text-emerald-400 shadow-xs' : 'text-slate-650'}`}>
                    <Key className="w-4 h-4 mb-1" />
                    <span className="text-[7.5px] font-black uppercase font-mono tracking-tight leading-none">SMTP Mail</span>
                  </div>
                </div>

                {/* Console logs output */}
                <div className="bg-black/95 rounded-xl p-3 border border-slate-800 font-mono text-[9px] leading-relaxed max-h-36 overflow-y-auto space-y-1.5 text-slate-300 shadow-inner">
                  {otpLogs.length === 0 ? (
                    <div className="text-slate-550 italic py-4 text-center font-mono select-none">
                      [STANDBY] Request verification credential to trigger telemetry pipeline mapping...
                    </div>
                  ) : (
                    otpLogs.map((log, idx) => {
                      let color = "text-slate-400";
                      if (log.includes("[SMTP SUCCESS]") || log.includes("[CLIENT] Verification successful!")) color = "text-emerald-400 font-black";
                      else if (log.includes("[ALGORITHM]")) color = "text-sky-400 font-bold";
                      else if (log.includes("[DB/REDIS]")) color = "text-amber-400";
                      else if (log.includes("[CLIENT]")) color = "text-indigo-350";
                      else if (log.includes("[SMTP WARNING]") || log.includes("[DEV FALLBACK]")) color = "text-amber-500/90";
                      else if (log.includes("[SMTP FAIL]") || log.includes("[VERIFY FAIL]")) color = "text-rose-450 font-bold";

                      return (
                        <div key={idx} className={`${color} break-all whitespace-pre-wrap flex gap-1 items-start`}>
                          <span className="text-slate-550 select-none">›</span>
                          <span>{log}</span>
                        </div>
                      );
                    })
                  )}
                </div>

                {simulatedReceivedOtp && (
                  <div className="mt-3 p-3 bg-rose-950/40 border border-rose-500/20 rounded-xl text-[10px] leading-snug text-neutral-200 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-450 animate-ping px-0.5" />
                    <span>
                      <strong>DECODER KEY:</strong> Code retrieved successfully: 
                      <span className="bg-slate-950 text-emerald-400 font-mono px-2 py-0.5 rounded border border-slate-800 font-black tracking-widest mx-1.5 select-all">
                        {simulatedReceivedOtp}
                      </span> 
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 3: GMAIL/GOOGLE ACCREDITED FAST POPUP */}
          {activeTab === 'google' && (
            <div className="space-y-5 text-center py-4">
              <div className="flex justify-center mb-1">
                <div className="bg-gradient-to-tr from-sky-300 via-blue-500 to-indigo-600 text-white p-3 rounded-full shadow-lg">
                  <svg className="w-8 h-8 filter drop-shadow-md text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.25.61 4.47 1.635l2.427-2.428C17.38 1.613 14.94 1 12.24 1 6.57 1 2 5.57 2 11.24s4.57 10.24 10.24 10.24c5.92 0 9.85-4.162 9.85-10.027 0-.675-.06-1.18-.135-1.18H12.24z"/>
                  </svg>
                </div>
              </div>
              <div className="text-center">
                <h4 className="font-extrabold text-neutral-900 text-base">Sign in with Google</h4>
                <p className="text-[11px] text-neutral-500 leading-relaxed mt-1.5 px-4">
                  Connect instantly via Google credentials coordinates. Simulated auth profiles register on the fly.
                </p>
              </div>

              {!showGoogleAccounts ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowGoogleAccounts(true);
                    triggerFeedback("Opening G-OAuth credential portal...");
                  }}
                  className={`cursor-pointer mx-auto flex items-center justify-center gap-2 border hover:bg-neutral-50/50 rounded-xl px-5 py-3 font-black transition-all text-xs font-sans text-neutral-700 shadow-xs border-neutral-350 ${activeStyle.accentBorder}`}
                >
                  Confirm Google Single Sign-On
                </button>
              ) : (
                <div className="bg-neutral-50/70 backdrop-blur-xs border border-neutral-200 rounded-2xl p-4 text-left max-h-56 overflow-y-auto space-y-2.5 animate-fadeIn">
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-200/60 mb-2">
                    <span className="text-[9px] font-black text-neutral-450 uppercase font-mono tracking-widest">Select simulated account</span>
                    <button 
                      type="button"
                      onClick={() => setShowGoogleAccounts(false)}
                      className="text-[9px] hover:text-red-500 text-neutral-400 font-extrabold cursor-pointer"
                    >
                      X CLOSE
                    </button>
                  </div>

                  {presetUsers.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleGoogleLogin(p.email, p.name)}
                      className="w-full bg-white hover:bg-neutral-50 border border-neutral-200/50 hover:border-sky-300 py-2.5 px-3 rounded-xl flex items-center gap-2.5 text-xs text-left transition-all cursor-pointer shadow-2xs hover:shadow-sm"
                    >
                      <div className="w-7 h-7 rounded-full bg-sky-100 flex items-center justify-center text-[10px] font-black text-sky-700 uppercase shrink-0 border border-sky-200">
                        {p.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="font-extrabold text-neutral-850 block truncate leading-none">{p.name}</span>
                        <span className="text-[9px] text-neutral-400 font-mono block truncate mt-1">{p.email}</span>
                      </div>
                      <span className="text-[8px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono font-black border border-slate-200/60 uppercase shrink-0">
                        {p.role}
                      </span>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      const randEmail = `newgoogler_${Math.floor(100 + Math.random() * 900)}@gmail.com`;
                      handleGoogleLogin(randEmail, "Google Guest Buyer");
                    }}
                    className="w-full text-center hover:bg-sky-50 hover:text-sky-700 border-t border-dashed border-neutral-250 pt-3 text-[10px] uppercase font-black text-sky-600 tracking-wider font-sans block cursor-pointer transition-colors"
                  >
                    ✨ Create & Sign-In New Google Customer
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: DIRECT SIGN UP REGISTRATION */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                  Full Account Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Customer"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className={`w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none transition-all text-neutral-850 ${activeStyle.accentBorder}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. user@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className={`w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2 px-3 text-xs focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                    Mobile Contact
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="9876543210"
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ""))}
                    className={`w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2 px-3 text-xs focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Create security lock"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className={`w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2 px-3 text-xs focus:outline-none transition-all font-mono text-neutral-850 ${activeStyle.accentBorder}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-black text-neutral-450 uppercase tracking-widest font-mono">
                    System Role
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    className={`w-full bg-white/60 hover:bg-white border border-neutral-200 rounded-xl py-2 px-3 text-xs focus:outline-none text-neutral-850 font-mono ${activeStyle.accentBorder}`}
                  >
                    <option value="CUSTOMER">👨‍💼 CUSTOMER BUYER</option>
                    <option value="VENDOR">🏪 VENDOR MERCH</option>
                    <option value="ADMIN">🛡️ SYSTEM ADMIN</option>
                  </select>
                </div>
              </div>

              {regRole === "VENDOR" && (
                <div className="bg-amber-500/10 p-3 rounded-2xl border border-amber-500/20 space-y-2.5 mt-1 text-left">
                  <div>
                    <label className="block text-[9px] font-black text-amber-800 uppercase tracking-wider mb-1">
                      Store Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tech Spark House"
                      value={regStoreName}
                      onChange={(e) => setRegStoreName(e.target.value)}
                      className={`w-full bg-white border border-neutral-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none text-neutral-850 ${activeStyle.accentBorder}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-amber-800 uppercase tracking-wider mb-1">
                      Short Description
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Best handcrafted computer mechanical gear"
                      value={regStoreDesc}
                      onChange={(e) => setRegStoreDesc(e.target.value)}
                      className={`w-full bg-white border border-neutral-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none text-neutral-850 ${activeStyle.accentBorder}`}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`cursor-pointer w-full text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 shadow-md active:scale-98 disabled:opacity-50 ${activeStyle.buttonBg}`}
              >
                {loading ? "Transmitting details..." : "Register & Complete Login"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

        </div>

        {/* Footer Link: Alternate Signup Switch with colourful background accents */}
        <div className="bg-neutral-50/50 border-t border-neutral-100 p-4 text-center">
          {activeTab === 'register' ? (
            <button
              onClick={() => { setActiveTab('password'); setError(""); setSuccess(""); }}
              className={`text-xs font-bold tracking-normal underline transition-colors cursor-pointer ${activeStyle.accentText}`}
            >
              Already have an account? Sign in here
            </button>
          ) : (
            <button
              onClick={() => { setActiveTab('register'); setError(""); setSuccess(""); }}
              className={`text-xs font-bold tracking-normal underline transition-colors cursor-pointer ${activeStyle.accentText}`}
            >
              First time here? Register a new account on-the-fly
            </button>
          )}
        </div>

      </motion.div>

      {/* QUICK WORKSPACE CREDENTIALS SHORTCUTS WITH COLORFUL ACCENTS */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md mt-6 bg-white/70 backdrop-blur-md border border-neutral-200 rounded-3xl p-5 shadow-xl text-neutral-850 z-10 text-left"
      >
        <h4 className="text-[10px] font-black text-neutral-500 uppercase tracking-widest font-mono mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse shrink-0" />
          Interactive Demo Bypass Row (Role-Safe)
        </h4>
        <p className="text-[11px] text-neutral-550 mb-4 leading-relaxed">
          Bypass authorization instantly! Select an pre-registered demonstrator identity node to populate credential profiles:
        </p>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <button
            onClick={() => triggerQuickLogin("customer1@gmail.com", "customer123")}
            className="flex items-center gap-2 bg-gradient-to-br from-blue-50 to-indigo-50/60 hover:from-blue-100/85 hover:to-indigo-100/70 text-indigo-900 py-2.5 px-3 rounded-xl border border-indigo-200/50 transition-all font-black uppercase truncate cursor-pointer shadow-3xs"
            title="Login as Buyer: Customer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Buyer Client</span>
          </button>
          <button
            onClick={() => triggerQuickLogin("tech@multimart.com", "vendor123")}
            className="flex items-center gap-2 bg-gradient-to-br from-amber-50 to-orange-50/60 hover:from-amber-100/85 hover:to-orange-100/70 text-amber-900 py-2.5 px-3 rounded-xl border border-amber-200/50 transition-all font-black uppercase truncate cursor-pointer shadow-3xs"
            title="Login as Tech Vendor"
          >
            <Store className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Tech Vendor</span>
          </button>
          <button
            onClick={() => triggerQuickLogin("style@multimart.com", "vendor123")}
            className="flex items-center gap-2 bg-gradient-to-br from-emerald-50 to-teal-50/60 hover:from-emerald-100/85 hover:to-teal-100/70 text-emerald-900 py-2.5 px-3 rounded-xl border border-emerald-200/50 transition-all font-black uppercase truncate cursor-pointer shadow-3xs"
            title="Login as Brand Style Vendor"
          >
            <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Style Vendor</span>
          </button>
          <button
            onClick={() => triggerQuickLogin("admin@multimart.com", "admin123")}
            className="flex items-center gap-2 bg-gradient-to-br from-rose-50 to-red-50/60 hover:from-rose-100/85 hover:to-red-100/70 text-rose-900 py-2.5 px-3 rounded-xl border border-rose-200/50 transition-all font-black uppercase truncate font-sans cursor-pointer shadow-3xs"
            title="Login as Master Admin Controlling dashboard"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>System Admin</span>
          </button>
        </div>
      </motion.div>

    </div>
  );
};
