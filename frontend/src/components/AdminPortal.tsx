import React, { useState, useEffect } from "react";
import { User, Category, UserRole, VendorStore } from "../types";
import {
  ShieldAlert, RefreshCw, Users, Store, DollarSign, ShoppingCart, 
  CheckCircle, Ban, ArrowRight, Layers, Plus, Save, Clock, Percent, ListCollapse
} from "lucide-react";

interface AdminPortalProps {
  activeUser: User;
}

interface AdminStats {
  totalVendors: number;
  totalCustomers: number;
  totalOrders: number;
  globalRevenue: number;
  categorySales: { name: string; value: number }[];
  topSelling: { id: string; title: string; count: number; revenue: number }[];
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ activeUser }) => {
  const [stats, setStats] = useState<AdminStats>({
    totalVendors: 0,
    totalCustomers: 0,
    totalOrders: 0,
    globalRevenue: 0,
    categorySales: [],
    topSelling: []
  });

  const [vendorsList, setVendorsList] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Categories Form fields
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const loadAdminDashboard = async () => {
    setLoading(true);
    try {
      const headers = { "Authorization": `Bearer ${activeUser.id}` };

      // 1. Stats
      const statsRes = await fetch("/api/stats/admin", { headers });
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }

      // 2. Vendors List (with store detail mappings)
      const vendRes = await fetch("/api/admin/vendors", { headers });
      if (vendRes.ok) {
        setVendorsList(await vendRes.json());
      }

      // 3. Categories
      const catRes = await fetch("/api/categories");
      if (catRes.ok) {
        setCategories(await catRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminDashboard();
  }, [activeUser]);

  const triggerFeedback = (text: string, type: "success" | "error" = "success") => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4500);
  };

  // Add Category Handler
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) {
      triggerFeedback("Please specify a category name.", "error");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({ name: catName, description: catDesc })
      });

      if (res.ok) {
        triggerFeedback(`Category "${catName}" added successfully to the marketplace!`);
        setCatName("");
        setCatDesc("");
        loadAdminDashboard();
      } else {
        const d = await res.json();
        triggerFeedback(d.error || "Failed to add category.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error creating category.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Vendor approvals & status updates
  const handleUpdateVendorStatus = async (userId: string, targetStatus: "approved" | "rejected" | null, shouldBlock?: boolean) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/vendors/${userId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({
          status: targetStatus,
          isBlocked: shouldBlock
        })
      });

      if (res.ok) {
        triggerFeedback("Vendor authorization and access permissions adjusted.");
        loadAdminDashboard();
      } else {
        const text = await res.json();
        triggerFeedback(text.error || "Failed to update vendor credentials.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error setting vendor permissions.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Determine Category Percentages for visual metrics display
  const totalSalesMapped = stats.categorySales.reduce((acc, c) => acc + c.value, 0) || 1;

  return (
    <div id="admin-portal-root" className="min-h-screen bg-neutral-50 pb-20 text-neutral-850">
      
      {/* Top Welcome Title Grid */}
      <div className="bg-white border-b border-neutral-100 py-6 px-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
        <div>
          <div className="text-xs text-red-650 font-mono font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            Super Administrator Hub
          </div>
          <h1 className="text-2xl font-bold text-neutral-950 flex items-center gap-2">
            Administrator: <span className="text-red-650">{activeUser.name}</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Approve stores requests, suspend/block vendors, define categories and overview marketplace metrics.
          </p>
        </div>

        <div>
          <button
            onClick={loadAdminDashboard}
            className="cursor-pointer bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border border-neutral-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Platform State
          </button>
        </div>
      </div>

      {/* Persistent Toast Alert */}
      {statusMessage && (
        <div 
          id="admin-alert-toast"
          className={`fixed bottom-6 right-6 z-50 rounded-xl p-4 shadow-xl border flex items-start gap-3 max-w-sm transition-all duration-300 transform scale-100 ${
            statusMessage.type === "success" 
              ? "bg-emerald-50 border-emerald-250 text-emerald-950" 
              : "bg-rose-50 border-rose-250 text-rose-950"
          }`}
        >
          <CheckCircle className={`w-5 h-5 shrink-0 mt-0.5 ${statusMessage.type === "success" ? "text-emerald-500" : "text-rose-500"}`} />
          <div>
            <div className="text-xs font-mono font-bold tracking-wider uppercase mb-0.5">
              {statusMessage.type === "success" ? "ADMIN CLEARANCE OK" : "NOTICE"}
            </div>
            <div className="text-sm font-medium">{statusMessage.text}</div>
          </div>
        </div>
      )}

      {/* Core Admin Panel */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 mt-8 space-y-10">
        
        {/* 1. STATE GLOBAL METRICS */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          
          <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono tracking-wider text-neutral-401 block uppercase font-semibold">
                Total Vendors Outlets
              </span>
              <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1">
                {stats.totalVendors}
              </span>
              <span className="text-xs text-neutral-450">Registered store owners</span>
            </div>
            <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl">
              <Store className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono tracking-wider text-neutral-401 block uppercase font-semibold">
                Placements Customers
              </span>
              <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1">
                {stats.totalCustomers}
              </span>
              <span className="text-xs text-neutral-450">Active purchasing profiles</span>
            </div>
            <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono tracking-wider text-neutral-401 block uppercase font-semibold">
                Consolidated Orders
              </span>
              <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1">
                {stats.totalOrders}
              </span>
              <span className="text-xs text-neutral-450">Completed order counts</span>
            </div>
            <div className="bg-purple-50 text-purple-600 p-3.5 rounded-xl">
              <ShoppingCart className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono tracking-wider text-neutral-410 block uppercase font-semibold">
                Global Platform Receipts
              </span>
              <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1 text-emerald-600">
                ₹{stats.globalRevenue.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-neutral-450">Gross marketplace transaction volume</span>
            </div>
            <div className="bg-emerald-50 text-emerald-650 p-3.5 rounded-xl">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

        </div>

        {/* 2. DYNAMIC WORKSPACE APPROVED / BLOCK CHANNELS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Block (8-cols): Vendor Store Audits */}
          <div id="admin-vendor-approvals-table" className="lg:col-span-8 bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-lg text-neutral-950 flex items-center gap-2">
                <Store className="w-5 h-5 text-neutral-600" />
                Stores Verification & Moderation Desk
              </h3>
              <p className="text-xs text-neutral-450 mt-0.5">
                Verify catalog operations, approve pending registrations, and block/unblock vendor entries.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-100 text-[10px] font-mono uppercase text-neutral-450 tracking-wider">
                    <th className="py-3 px-4">Vendor Details</th>
                    <th className="py-3 px-4">Shop Information</th>
                    <th className="py-3 px-4">Verification Check</th>
                    <th className="py-3 px-4 text-right">Moderations Panel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {vendorsList.map((ven) => {
                    const shop = ven.store;
                    return (
                      <tr key={ven.id} className="hover:bg-neutral-50/40 text-sm">
                        {/* Owner data */}
                        <td className="py-4 px-4">
                          <div className="font-bold text-neutral-900">{ven.name}</div>
                          <div className="text-xs font-mono text-neutral-450">{ven.email}</div>
                          <div className="text-[9px] font-mono text-neutral-400 mt-0.5">User ID: {ven.id}</div>
                        </td>

                        {/* Shop description */}
                        <td className="py-4 px-4">
                          {shop ? (
                            <div className="max-w-[240px]">
                              <div className="font-semibold text-neutral-850 flex items-center gap-1.5">
                                <Store className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span className="truncate">{shop.storeName}</span>
                              </div>
                              <p className="text-xs text-neutral-400 mt-0.5 line-clamp-2 leading-relaxed" title={shop.storeDescription}>
                                {shop.storeDescription}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-neutral-400 italic">No shop registered yet</span>
                          )}
                        </td>

                        {/* Status Check badge */}
                        <td className="py-4 px-4">
                          <div className="space-y-1.5 flex flex-col justify-start">
                            {/* Block status */}
                            {ven.isBlocked ? (
                              <span className="bg-red-100 text-red-800 text-[10px] font-bold uppercase py-0.5 px-2 rounded-full w-fit">
                                🛑 Active Blocked
                              </span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase py-0.5 px-2 rounded-full w-fit">
                                ✅ Account Active
                              </span>
                            )}

                            {/* Store approval status status */}
                            {shop && (
                              <div>
                                {shop.status === "pending" && (
                                  <span className="bg-amber-100 text-amber-850 text-[10px] font-semibold uppercase py-0.5 px-2 rounded-full border border-amber-200">
                                    ⏳ Verification Request
                                  </span>
                                )}
                                {shop.status === "approved" && (
                                  <span className="bg-blue-100 text-blue-800 text-[10px] font-semibold uppercase py-0.5 px-2 rounded-full border border-blue-200">
                                    ★ Approved Seller
                                  </span>
                                )}
                                {shop.status === "rejected" && (
                                  <span className="bg-neutral-100 text-neutral-500 text-[10px] font-semibold uppercase py-0.5 px-2 rounded-full">
                                    Dismissed
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Control Actions buttons */}
                        <td className="py-4 px-4 text-right">
                          <div className="flex flex-col gap-1.5 items-end justify-center">
                            
                            {/* Store approvals */}
                            {shop && shop.status === "pending" && (
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleUpdateVendorStatus(ven.id, "approved")}
                                  className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold uppercase py-1 px-2.5 rounded-lg shadow-sm transition-transform hover:scale-103"
                                >
                                  Approve Shop
                                </button>
                                <button
                                  onClick={() => handleUpdateVendorStatus(ven.id, "rejected")}
                                  className="cursor-pointer bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-[10px] font-bold uppercase py-1 px-2 rounded-lg"
                                >
                                  Reject
                                </button>
                              </div>
                            )}

                            {/* Suspend / Block toggles */}
                            <div className="flex gap-1">
                              {ven.isBlocked ? (
                                <button
                                  onClick={() => handleUpdateVendorStatus(ven.id, null, false)}
                                  className="cursor-pointer text-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold uppercase py-1 px-3 rounded border border-emerald-200 transition-colors"
                                >
                                  Clear Block (Unblock)
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleUpdateVendorStatus(ven.id, null, true)}
                                  className="cursor-pointer text-red-600 bg-red-50 hover:bg-red-100 text-[10px] font-bold uppercase py-1 px-3 rounded border border-red-200 transition-colors"
                                >
                                  Block Account
                                </button>
                              )}
                            </div>

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Block (4-cols): Create Categories of Marketplace */}
          <div id="admin-category-moderation" className="lg:col-span-4 space-y-8">
            
            {/* Category insertion Form */}
            <div className="bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-neutral-900 border-b border-neutral-100 pb-3 mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Declare New Market Category
              </h3>

              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                    Category Identifier Heading
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Health & Wellness"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                    Strategic Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Niche target metrics, scope or highlight lines..."
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-blue-500 transition-all text-neutral-850"
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="cursor-pointer w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold uppercase tracking-wider py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow transition-all hover:scale-102"
                >
                  <Plus className="w-4 h-4" />
                  Register Category
                </button>
              </form>
            </div>

            {/* List of categories */}
            <div className="bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm">
              <h4 className="font-bold text-neutral-900 text-xs uppercase tracking-wider font-mono mb-3.5">
                Marketplace Scope ({categories.length} Categories)
              </h4>
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {categories.map((c) => (
                  <div key={c.id} className="bg-neutral-50 p-3 rounded-xl border border-neutral-150 flex items-start gap-2.5">
                    <span className="bg-blue-105 text-blue-700 text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full font-mono shrink-0">
                      C
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-neutral-900">{c.name}</h5>
                      <p className="text-[10px] text-neutral-450 mt-0.5 leading-relaxed">{c.description || "No descriptive brief specified."}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* 3. PLATFORM SALES BREAKDOWN & METRICS CHARTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Chart 1: Category wise sales (High-End Visual progress metrics) */}
          <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold text-base text-neutral-950 mb-1">
              Category Sales Share Distribution
            </h3>
            <p className="text-xs text-neutral-450 mb-6">Gross transacted shares belonging to categories.</p>

            {stats.categorySales.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-400">
                No orders compiled yet to generate analytics.
              </div>
            ) : (
              <div id="category-metrics-bars" className="space-y-4">
                {stats.categorySales.map((c) => {
                  const pct = Math.round((c.value / totalSalesMapped) * 100);
                  return (
                    <div key={c.name} className="space-y-1.5 text-xs">
                      <div className="flex justify-between items-center text-neutral-800">
                        <span className="font-semibold">{c.name}</span>
                        <div className="font-mono text-neutral-500 font-medium">
                          <span>₹{c.value.toLocaleString('en-IN')}</span>
                          <span className="ml-2 bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold text-[10px]">{pct}%</span>
                        </div>
                      </div>
                      {/* Percent bars */}
                      <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full transition-all duration-550"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* List 2: Top Selling Products analytics */}
          <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold text-base text-neutral-950 mb-1">
              Top-Selling Products Catalog Leaders
            </h3>
            <p className="text-xs text-neutral-450 mb-6">Catalog leaders organized by order checkouts count volume.</p>

            {stats.topSelling.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-400">
                No purchases captured yet to evaluate top products.
              </div>
            ) : (
              <div id="top-selling-products-list" className="space-y-4">
                {stats.topSelling.map((it, idx) => (
                  <div key={it.id} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 border border-neutral-120 hover:scale-101 transition-transform">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold bg-neutral-900 text-white p-2 rounded-lg leading-none">
                        #{idx + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-xs text-neutral-900 truncate max-w-[180px]" title={it.title}>
                          {it.title}
                        </h4>
                        <span className="text-[10px] font-mono text-neutral-450">ID: {it.id}</span>
                      </div>
                    </div>

                    <div className="flex gap-6 text-xs text-right font-mono">
                      <div>
                        <span className="text-[9px] text-neutral-404 block uppercase font-sans">QUANTITY</span>
                        <span className="font-bold text-neutral-850">{it.count} sold</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral-404 block uppercase font-sans">REVENUE</span>
                        <span className="font-bold text-emerald-650">₹{it.revenue.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
