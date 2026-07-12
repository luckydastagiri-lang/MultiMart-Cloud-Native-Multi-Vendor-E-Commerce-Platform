import React, { useState, useEffect } from "react";
import { User, UserRole } from "./types";
import { LoginPage } from "./components/LoginPage";
import { CustomerPortal } from "./components/CustomerPortal";
import { VendorPortal } from "./components/VendorPortal";
import { AdminPortal } from "./components/AdminPortal";
import DocsHub from "./components/DocsHub";
import { 
  Bell, Check, RefreshCw, ShoppingBag, Store, ShieldAlert,
  ArrowRight, Landmark, Tag, Users, Code, ExternalLink, Moon, Sun, LogOut, Presentation
} from "lucide-react";

export default function App() {
  // Preset list of personas directly matching backend initial data
  const presetUsers: User[] = [
    { id: "u_customer1", name: "Customer", email: "customer1@gmail.com", role: UserRole.CUSTOMER, isBlocked: false },
    { id: "u_tech", name: "Alex (TechGalaxy)", email: "tech@multimart.com", role: UserRole.VENDOR, isBlocked: false, storeId: "store_tech" },
    { id: "u_style", name: "Sarah (StyleStudio)", email: "style@multimart.com", role: UserRole.VENDOR, isBlocked: false, storeId: "store_style" },
    { id: "u_admin", name: "System Admin", email: "admin@multimart.com", role: UserRole.ADMIN, isBlocked: false }
  ];

  // Active session states
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Notifications
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Standalone Registration Modal
  const [showRegisterMenu, setShowRegisterMenu] = useState(false);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authRole, setAuthRole] = useState(UserRole.CUSTOMER);
  const [authStoreName, setAuthStoreName] = useState("");
  const [authStoreDesc, setAuthStoreDesc] = useState("");
  
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [showDocsHub, setShowDocsHub] = useState(false);

  // Sync to backend custom session checking
  const checkSession = async (targetUserId: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", {
        headers: { "Authorization": `Bearer ${targetUserId}` }
      });
      const data = await res.json();
      if (res.ok) {
        setActiveUser(data.user);
        localStorage.setItem("multimart_user_id", targetUserId);
      } else {
        // Fallback to preset mapping
        const matchingPreset = presetUsers.find(u => u.id === targetUserId);
        if (matchingPreset) {
          setActiveUser(matchingPreset);
          localStorage.setItem("multimart_user_id", targetUserId);
        }
      }
    } catch (err) {
      console.warn("Express backend might be booting up... using local state.");
      // Fallback in case server is refreshing
      const matchingPreset = presetUsers.find(u => u.id === targetUserId);
      if (matchingPreset) setActiveUser(matchingPreset);
    } finally {
      setLoading(false);
    }
  };

  // Sync notifications
  const loadNotifications = async () => {
    if (!activeUser) return;
    try {
      const res = await fetch("/api/notifications", {
        headers: { "Authorization": `Bearer ${activeUser.id}` }
      });
      if (res.ok) {
        setNotifications(await res.json());
      }
    } catch (err) {
      console.warn("Could not read credentials of notifications.");
    }
  };

  const markNotificationsRead = async () => {
    if (!activeUser || notifications.length === 0) return;
    try {
      const res = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Authorization": `Bearer ${activeUser.id}` }
      });
      if (res.ok) {
        loadNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Initialize checks
  useEffect(() => {
    const savedUserId = localStorage.getItem("multimart_user_id");
    if (savedUserId) {
      checkSession(savedUserId);
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    
    // Maintain a relaxed background poll as a safe fallback
    const interval = setInterval(loadNotifications, 30000); 
    return () => clearInterval(interval);
  }, [activeUser]);

  // Establish WebSocket connection for real-time notifications
  useEffect(() => {
    if (!activeUser) return;

    // Determine secure or unsecure WS protocol based on window.location
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/ws?userId=${activeUser.id}`;
    
    console.log(`[WS CLIENT] Attempting connection to: ${wsUrl}`);
    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;
    let isCleanup = false;

    function connect() {
      if (isCleanup) return;
      try {
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log(`[WS CLIENT SUCCESS] Connected to MultiMart Real-time Server. User identity associated: ${activeUser?.id}`);
          ws?.send(JSON.stringify({ type: "auth", userId: activeUser?.id }));
        };

        ws.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.type === "notification" && payload.data) {
              console.log("[WS CLIENT MESSAGE] Received real-time live notification:", payload.data);
              
              setNotifications(prev => {
                const exists = prev.some(n => n.id === payload.data.id);
                if (exists) return prev;
                return [payload.data, ...prev];
              });
            }
          } catch (e) {
            console.error("[WS CLIENT ERROR Parsing packet]", e);
          }
        };

        ws.onclose = (event) => {
          console.log(`[WS CLIENT TERMINATED] Closed. Code: ${event.code}, Reason: ${event.reason || "None"}`);
          if (!isCleanup) {
            console.log("[WS CLIENT] Scheduling automatic reconnection logic in 4000ms...");
            reconnectTimeout = setTimeout(connect, 4000);
          }
        };

        ws.onerror = (err) => {
          console.error("[WS CLIENT ERROR]", err);
        };
      } catch (e) {
        console.error("[WS CLIENT CONNECT ERROR]", e);
        if (!isCleanup) {
          reconnectTimeout = setTimeout(connect, 4000);
        }
      }
    }

    connect();

    return () => {
      isCleanup = true;
      if (ws) {
        ws.close();
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, [activeUser]);

  // Select Persona Toolbar
  const handleSelectPersona = (userId: string) => {
    setShowNotifications(false);
    checkSession(userId);
  };

  // Handle custom user registration submit
  const handleCustomRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!authName || !authEmail || !authPassword) {
      setAuthError("Please fill out name, email, and security password.");
      return;
    }

    try {
      const payload: any = {
        name: authName,
        email: authEmail,
        password: authPassword,
        role: authRole
      };

      if (authRole === UserRole.VENDOR) {
        if (!authStoreName) {
          setAuthError("Vendors must specify a Store Name.");
          return;
        }
        payload.storeName = authStoreName;
        payload.storeDescription = authStoreDesc;
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        setAuthSuccess(`Registration successful! User registered as ${authRole}.`);
        setAuthName("");
        setAuthEmail("");
        setAuthPassword("");
        setAuthStoreName("");
        setAuthStoreDesc("");
        
        // Auto sign in to newly registered user
        setActiveUser(data.user);
        localStorage.setItem("multimart_user_id", data.user.id);
        setShowRegisterMenu(false);
      } else {
        setAuthError(data.error || "Could not register user.");
      }
    } catch (err) {
      setAuthError("Network failure submitting registration coordinates.");
    }
  };

  const handleSignOut = () => {
    setActiveUser(null);
    localStorage.removeItem("multimart_user_id");
  };

  // Notifications status checks
  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div id="multimart-loading-frame" className="min-h-screen bg-neutral-100 flex flex-col items-center justify-center py-32 space-y-4 font-sans">
        <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
        <div className="text-sm font-mono text-neutral-450 uppercase animate-pulse">
          Authenticating credentials...
        </div>
      </div>
    );
  }

  if (!activeUser) {
    return (
      <LoginPage 
        presetUsers={presetUsers} 
        onLoginSuccess={(user, store) => {
          setActiveUser(user);
        }} 
      />
    );
  }

  return (
    <div id="multimart-app-frame" className="min-h-screen bg-neutral-100 flex flex-col font-sans antialiased text-neutral-850">

      {/* 2. MAIN HEADER BAR */}
      <header id="main-application-header" className="bg-white border-b border-neutral-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo / Branding */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-700 text-white p-2 rounded-xl shadow-sm flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-neutral-900 block font-sans">
                Multi<span className="text-blue-600">Mart</span>
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-450 block font-semibold leading-none">
                Core Marketplace Engine
              </span>
            </div>
          </div>

          {/* Right Header Operations */}
          <div className="flex items-center gap-4">

            {/* Project Docs Hub Button */}
            <button
              onClick={() => setShowDocsHub(true)}
              className="cursor-pointer flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold py-1.5 px-3 rounded-xl border border-blue-200 transition-all shadow-sm shrink-0"
              title="Open Academic Lab Project Documentation and PPT slides viewer"
            >
              <Presentation className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              <span className="hidden md:inline">Lab Docs & Repo</span>
            </button>

            {/* Notification bell menu dropdown with counts badge */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) {
                    markNotificationsRead();
                  }
                }}
                className="cursor-pointer p-2 rounded-full hover:bg-neutral-100 transition-all text-neutral-600 relative border border-neutral-100"
                title="Notifications Stream"
              >
                <Bell className="w-4 h-4 text-neutral-700" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Panel Box */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 bg-white border border-neutral-150 p-4 rounded-xl shadow-2xl w-80 z-50 text-neutral-850">
                  <div className="flex items-center justify-between pb-2 border-b border-neutral-100 mb-3 text-xs">
                    <span className="font-bold text-neutral-900 uppercase tracking-wide">Live updates</span>
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-[10px] hover:text-black text-neutral-400"
                    >
                      CLOSE
                    </button>
                  </div>

                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-neutral-400 text-xs italic">
                        No notifications received yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div 
                          key={n.id} 
                          className={`p-2.5 rounded-lg text-xs leading-normal border transition-colors ${
                            n.read 
                              ? "bg-white border-neutral-100 text-neutral-500" 
                              : "bg-blue-50/50 border-blue-100 font-medium text-neutral-900"
                          }`}
                        >
                          <div className="mb-0.5">{n.message}</div>
                          <span className="text-[9px] text-neutral-400 block font-mono">
                            {new Date(n.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logged user badge */}
            <div className="hidden sm:flex items-center gap-2 bg-neutral-50 border border-neutral-150 py-1.5 px-3 rounded-xl text-xs">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-neutral-500">Active mode:</span>
              <span className="font-bold text-neutral-950 font-mono text-[11px] block shrink-0">
                {activeUser.name.split(" ")[0]} ({activeUser.role})
              </span>
            </div>

            {/* Header Sign Out Action */}
            <button
              id="header-signout-btn"
              onClick={handleSignOut}
              className="cursor-pointer flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold py-1.5 px-3 rounded-xl border border-red-200/60 transition-all shadow-sm shrink-0"
              title="End session and return to authorization page"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>

          </div>

        </div>
      </header>

      {/* 3. COLLAPSIBLE CUSTOM REGISTRATION FORM OVERLAY */}
      {showRegisterMenu && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 shadow-2xl border border-neutral-100 max-w-md w-full scrollbar-none transform scale-100 transition-all">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-neutral-950 flex items-center gap-1">
                <Users className="w-4 h-4 text-blue-600" />
                New Participant Registration
              </h3>
              <button 
                onClick={() => {
                  setShowRegisterMenu(false);
                  setAuthError("");
                  setAuthSuccess("");
                }}
                className="cursor-pointer text-xs font-semibold text-neutral-400 hover:text-black font-mono"
              >
                DISMISS
              </button>
            </div>

            {authError && (
              <div className="bg-red-50 text-red-800 p-2.5 rounded-lg text-xs leading-normal mb-3 font-semibold text-center border border-red-100">
                ⚠️ {authError}
              </div>
            )}

            {authSuccess && (
              <div className="bg-emerald-50 text-emerald-800 p-2.5 rounded-lg text-xs leading-normal mb-3 font-semibold text-center border border-emerald-100">
                ✅ {authSuccess}
              </div>
            )}

            <form onSubmit={handleCustomRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Carter"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                  Email coords
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. dastha@gmail.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-1000 uppercase tracking-widest mb-1.5">
                  Security Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Create password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                  Account Participant Role
                </label>
                <select
                  value={authRole}
                  onChange={(e) => setAuthRole(e.target.value as UserRole)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none text-neutral-850 font-mono"
                >
                  <option value={UserRole.CUSTOMER}>👨‍💼 CUSTOMER BUYER</option>
                  <option value={UserRole.VENDOR}>🏪 VENDOR SELLER (Requires approval)</option>
                  <option value={UserRole.ADMIN}>🛡️ SYSTEM ADMINISTRATOR</option>
                </select>
              </div>

              {authRole === UserRole.VENDOR && (
                <div className="bg-amber-100/30 p-3 rounded-xl border border-amber-500/20 space-y-3 mt-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1">
                      Shop / Store Outlet Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Galaxy Gadget House"
                      value={authStoreName}
                      onChange={(e) => setAuthStoreName(e.target.value)}
                      className="w-full bg-white border border-neutral-200 rounded-xl py-1.5 px-3 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-805"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1">
                      Store Description
                    </label>
                    <textarea
                      placeholder="e.g. Pure premium consumer electronic widgets."
                      rows={2}
                      value={authStoreDesc}
                      onChange={(e) => setAuthStoreDesc(e.target.value)}
                      className="w-full bg-white border border-neutral-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:border-blue-500 transition-all text-neutral-805"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider py-2.5 rounded-xl flex items-center justify-center gap-1 hover:scale-102 transition-transform"
              >
                Register Coordinates
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. MAIN BODY CONTAINER (Render portals according to active User Role) */}
      <main id="main-content-viewport" className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
            <div className="text-sm font-mono text-neutral-450 uppercase animate-pulse">
              Authenticating credentials...
            </div>
          </div>
        ) : activeUser ? (
          <>
            {activeUser.role === UserRole.CUSTOMER && (
              <CustomerPortal 
                activeUser={activeUser} 
                onRefreshUser={() => checkSession(activeUser.id)}
              />
            )}
            {activeUser.role === UserRole.VENDOR && (
              <VendorPortal activeUser={activeUser} />
            )}
            {activeUser.role === UserRole.ADMIN && (
              <AdminPortal activeUser={activeUser} />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-neutral-100 rounded-2xl m-6 max-w-md mx-auto text-center p-6 space-y-4 shadow">
            <ShoppingBag className="w-12 h-12 text-neutral-300" />
            <h3 className="text-lg font-bold text-neutral-900">Sign-In or Select a Persona</h3>
            <p className="text-xs text-neutral-500 leading-normal">
              You are currently signed out. Click on any persona in the black toolbar above or create a custom profile to unlock marketplace operations.
            </p>
          </div>
        )}
      </main>

      {/* 5. FOOTER */}
      <footer id="main-application-footer" className="bg-white border-t border-neutral-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-450 font-mono">
          <div className="flex items-center gap-1">
            <span>🛒 MultiMart Marketplace Co.</span>
          </div>

          <div className="flex items-center gap-3 text-neutral-500">
            <span className="flex items-center gap-1 bg-neutral-100 p-1.5 rounded text-[10px] uppercase font-bold text-neutral-600">
              <Code className="w-3.5 h-3.5" />
              Express API persistency
            </span>
            <span>•</span>
            <span>AWS EC2 deployment ready</span>
          </div>
        </div>
      </footer>

      {showDocsHub && (
        <DocsHub onClose={() => setShowDocsHub(false)} />
      )}

    </div>
  );
}
