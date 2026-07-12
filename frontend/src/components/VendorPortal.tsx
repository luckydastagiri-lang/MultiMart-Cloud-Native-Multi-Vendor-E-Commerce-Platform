import React, { useState, useEffect } from "react";
import { User, Product, Category, Order, OrderStatus } from "../types";
import {
  Store, Plus, Edit, Trash2, ShoppingCart, DollarSign, Package, BadgeAlert,
  Save, RefreshCw, Layers, CheckCircle, Clock, Truck, ShieldCheck, Trash
} from "lucide-react";

interface VendorPortalProps {
  activeUser: User;
}

export const VendorPortal: React.FC<VendorPortalProps> = ({ activeUser }) => {
  // Stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    storeApproved: false,
    storeStatus: "pending",
    storeDetails: null as any
  });

  // Data lists
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  // Modals / Form States
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [prodTitle, setProdTitle] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState<number>(45);
  const [prodStock, setProdStock] = useState<number>(20);
  const [prodCategory, setProdCategory] = useState("Electronics");
  const [prodImageUrl, setProdImageUrl] = useState("");
  const [prodAdditionalImages, setProdAdditionalImages] = useState("");
  const [prodSizes, setProdSizes] = useState("");

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Fetch all stats and resources
  const loadVendorDashboard = async () => {
    setLoading(true);
    try {
      const headers = { "Authorization": `Bearer ${activeUser.id}` };

      // 1. Stats
      const statRes = await fetch("/api/stats/vendor", { headers });
      const statData = await statRes.json();
      if (statRes.ok) {
        setStats(statData);
      }

      const storeId = statData.storeDetails?.id;

      if (storeId) {
        // 2. Products of this store
        const pRes = await fetch(`/api/products?vendorId=${storeId}`);
        if (pRes.ok) {
          setMyProducts(await pRes.json());
        }

        // 3. Orders containing products of this store
        const oRes = await fetch("/api/orders", { headers });
        if (oRes.ok) {
          setMyOrders(await oRes.json());
        }
      }

      // Categories
      const cRes = await fetch("/api/categories");
      if (cRes.ok) {
        const cats = await cRes.json();
        setCategories(cats);
        if (cats.length > 0) {
          setProdCategory(cats[0].name);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendorDashboard();
  }, [activeUser]);

  const triggerFeedback = (text: string, type: "success" | "error" = "success") => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4500);
  };

  // Create Product Fetch
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle || !prodDesc || prodPrice <= 0 || prodStock < 0) {
      triggerFeedback("Please fill out all product details correctly.", "error");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({
          title: prodTitle,
          description: prodDesc,
          price: prodPrice,
          stock: prodStock,
          category: prodCategory,
          imageUrl: prodImageUrl,
          images: prodAdditionalImages ? prodAdditionalImages.split(",").map(i => i.trim()).filter(Boolean) : [],
          sizes: prodSizes ? prodSizes.split(",").map(s => s.trim()).filter(Boolean) : []
        })
      });

      const data = await res.json();
      if (res.ok) {
        triggerFeedback(`Success! Added '${data.title}' to store inventory.`);
        setIsAddingProduct(false);
        // Reset inputs
        setProdTitle("");
        setProdDesc("");
        setProdPrice(45);
        setProdStock(20);
        setProdImageUrl("");
        setProdAdditionalImages("");
        setProdSizes("");
        // Reload dashboard
        loadVendorDashboard();
      } else {
        triggerFeedback(data.error || "Failed to create product listing.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error creating product.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Edit action triggering modal setup
  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setProdTitle(p.title);
    setProdDesc(p.description);
    setProdPrice(p.price);
    setProdStock(p.stock);
    setProdCategory(p.category);
    setProdImageUrl(p.imageUrl);
    setProdAdditionalImages(p.images ? p.images.join(", ") : "");
    setProdSizes(p.sizes ? p.sizes.join(", ") : "");
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setActionLoading(true);
    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({
          title: prodTitle,
          description: prodDesc,
          price: prodPrice,
          stock: prodStock,
          category: prodCategory,
          imageUrl: prodImageUrl,
          images: prodAdditionalImages ? prodAdditionalImages.split(",").map(i => i.trim()).filter(Boolean) : [],
          sizes: prodSizes ? prodSizes.split(",").map(s => s.trim()).filter(Boolean) : []
        })
      });

      if (res.ok) {
        triggerFeedback(`Inventory records for product updated!`);
        setEditingProduct(null);
        // Reset fields
        setProdTitle("");
        setProdDesc("");
        setProdPrice(25);
        setProdStock(20);
        setProdImageUrl("");
        setProdAdditionalImages("");
        setProdSizes("");
        loadVendorDashboard();
      } else {
        const errorData = await res.json();
        triggerFeedback(errorData.error || "Failed to update product.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error updating product catalog.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this product from the marketplace?")) return;

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${activeUser.id}`
        }
      });

      if (res.ok) {
        triggerFeedback("Product removed from platform inventory.");
        loadVendorDashboard();
      } else {
        const errorData = await res.json();
        triggerFeedback(errorData.error || "Failed to delete product.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error deleting product.", "error");
    }
  };

  const handleBulkAction = async (action: string, value?: any) => {
    if (selectedProductIds.length === 0) return;
    
    if (action === "delete") {
      if (!window.confirm(`Are you sure you want to permanently delete these ${selectedProductIds.length} selected products?`)) {
        return;
      }
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/products/bulk-action", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({
          productIds: selectedProductIds,
          action,
          value
        })
      });

      const data = await res.json();
      if (res.ok) {
        triggerFeedback(data.message || "Bulk action executed successfully.");
        setSelectedProductIds([]); // Reset selection
        loadVendorDashboard();
      } else {
        triggerFeedback(data.error || "Failed to execute bulk action.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error executing bulk action.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Update shipment/order status (Vendor updates order flow)
  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      const data = await res.json();
      if (res.ok) {
        triggerFeedback(`Order status upgraded to: ${nextStatus}! Customer has been updated.`);
        loadVendorDashboard();
      } else {
        triggerFeedback(data.error || "Failed to change order shipping status.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error shifting order status.", "error");
    }
  };

  return (
    <div id="vendor-portal-root" className="min-h-screen bg-neutral-50 pb-20 text-neutral-850">
      
      {/* Top Welcome Title Grid */}
      <div className="bg-white border-b border-white-50/10 py-6 px-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-amber-600 font-mono font-semibold uppercase tracking-wider mb-1">
            Vendor Control Console
          </div>
          <h1 className="text-2xl font-bold text-neutral-950 flex items-center gap-2">
            Store: <span className="text-amber-500">{stats.storeDetails?.storeName || "Vendor Outlet"}</span>
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Manage your inventory CRUD, track orders and review generated revenue.
          </p>
        </div>

        <div>
          <button
            onClick={loadVendorDashboard}
            className="cursor-pointer bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border border-neutral-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Dashboard
          </button>
        </div>
      </div>

      {/* Persistent Toast Alert */}
      {statusMessage && (
        <div 
          id="vendor-alert-toast"
          className={`fixed bottom-6 right-6 z-50 rounded-xl p-4 shadow-xl border flex items-start gap-3 max-w-sm transition-all duration-300 transform scale-100 ${
            statusMessage.type === "success" 
              ? "bg-emerald-50 border-emerald-250 text-emerald-950" 
              : "bg-rose-50 border-rose-250 text-rose-950"
          }`}
        >
          <CheckCircle className={`w-5 h-5 shrink-0 mt-0.5 ${statusMessage.type === "success" ? "text-emerald-600" : "text-rose-600"}`} />
          <div>
            <div className="text-xs font-mono font-bold tracking-wider uppercase mb-0.5">
              {statusMessage.type === "success" ? "TRANSACTION CONFIRMED" : "NOTICE"}
            </div>
            <div className="text-sm font-medium">{statusMessage.text}</div>
          </div>
        </div>
      )}

      {/* Core Body Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 mt-8">
        
        {/* IF STORE IS PENDING ADMIN CLEARANCE */}
        {!stats.storeApproved ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 md:p-8 text-neutral-800 shadow-sm max-w-3xl mx-auto space-y-4">
            <div className="flex items-center gap-3">
              <BadgeAlert className="w-8 h-8 text-amber-500 shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Store Authorization Pending Activation</h3>
                <p className="text-xs text-neutral-500">Status: {stats.storeStatus.toUpperCase()}</p>
              </div>
            </div>

            <div className="text-sm font-medium text-amber-900 leading-relaxed md:pl-11">
              Currently, your shop "<span className="font-bold">{stats.storeDetails?.storeName || activeUser.name}'s Shop</span>" is queued for administrator review. 
              Only approved vendors can create product catalogs and process customer orders.
            </div>

            <div className="bg-neutral-900 text-white rounded-xl p-4 text-xs font-mono mt-4 flex items-start gap-3 border border-neutral-850 md:ml-11">
              <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold uppercase text-amber-400 mb-1">DEMO MODE WALKTHROUGH:</div>
                <p className="mb-2 text-neutral-300">
                  You can fast-track registration approval instantly because this demo is live-integrated:
                </p>
                <ol className="list-decimal pl-5 space-y-1 text-neutral-400">
                  <li>Click on the <b>"Admin"</b> persona inside the top live switcher toolbar.</li>
                  <li>In the Administrator Dashboard, navigate to the "Pending Stores Approvals" list.</li>
                  <li>Click <b>"Approve Store"</b>.</li>
                  <li>Swap directly back to this <b>"Vendor"</b> persona. Your active console is unlocked!</li>
                </ol>
              </div>
            </div>
          </div>
        ) : (
          /* OTHERWISE UNLOCKED WORKSPACE */
          <div className="space-y-10">
            
            {/* 1. STATE BENTO METRIC CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              
              <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-neutral-400 block uppercase">
                    Your Catalogue Listings
                  </span>
                  <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1">
                    {stats.totalProducts}
                  </span>
                  <span className="text-xs text-neutral-500">Active market stock items</span>
                </div>
                <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-neutral-400 block uppercase">
                    Store Revenue
                  </span>
                  <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1 text-emerald-600">
                    ₹{stats.totalRevenue.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-neutral-500">Gross sales on your listings</span>
                </div>
                <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-neutral-400 block uppercase">
                    Order Invoices Received
                  </span>
                  <span className="text-3xl font-extrabold text-neutral-950 font-mono block mt-1">
                    {stats.totalOrders}
                  </span>
                  <span className="text-xs text-neutral-500">Fulfillment orders</span>
                </div>
                <div className="bg-amber-50 text-amber-650 p-3.5 rounded-xl">
                  <ShoppingCart className="w-6 h-6" />
                </div>
              </div>

            </div>

            {/* 2. PRODUCT MANAGEMENT CRUD GRID LISTING */}
            <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100 mb-6">
                <div>
                  <h3 className="font-bold text-lg text-neutral-950 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-neutral-600" />
                    Manage Store Catalog Stock
                  </h3>
                  <p className="text-xs text-neutral-450 mt-0.5">Inject, update details, price structures, and stock pools.</p>
                </div>

                <button
                  onClick={() => {
                    setEditingProduct(null); // Cancel edits first
                    setIsAddingProduct(!isAddingProduct);
                  }}
                  className="cursor-pointer bg-neutral-950 hover:bg-neutral-850 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-transform hover:scale-103"
                >
                  <Plus className="w-4 h-4" />
                  {isAddingProduct ? "Collapse Form" : "Add Store Product"}
                </button>
              </div>

              {/* Add or Edit Product Form panel */}
              {(isAddingProduct || editingProduct) && (
                <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-150 mb-7 space-y-4">
                  <h4 className="font-bold text-sm text-neutral-900 border-b border-neutral-200 pb-2 mb-4 uppercase font-mono tracking-wide">
                    {editingProduct ? "✏️ Edit Product Details" : "🆕 New Market Catalog Insertion"}
                  </h4>

                  <form onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Product title / Heading
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Vintage Leather Messenger Bag"
                        value={prodTitle}
                        onChange={(e) => setProdTitle(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Listing Category Tag
                      </label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3 text-sm focus:outline-none text-neutral-850"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Detailed Description & Highlight features
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Features, quality assertions, material specifications, battery life runtime, colors... "
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Price (₹ INR Retail)
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(Number(e.target.value))}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Initial Stock pool quantity
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={prodStock}
                        onChange={(e) => setProdStock(Number(e.target.value))}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-mono"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Product Custom Image URL (Unsplash or direct asset)
                      </label>
                      <input
                        type="url"
                        placeholder="Leave blank for an aesthetic default placeholder image"
                        value={prodImageUrl}
                        onChange={(e) => setProdImageUrl(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-mono"
                      />
                      <span className="text-[10px] text-neutral-450 block mt-1 pl-1">
                        Ensure URLs are fully formed hotlinks (e.g., https://images.unsplash.com/...).
                      </span>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Multiple Additional Image URLs (Optional)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="e.g. https://images.unsplash.com/photo-1, https://images.unsplash.com/photo-2"
                        value={prodAdditionalImages}
                        onChange={(e) => setProdAdditionalImages(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2.5 px-3.5 text-xs focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-mono"
                      />
                      <span className="text-[10px] text-neutral-450 block mt-1 pl-1 font-sans">
                        Enter multiple image URLs separated by commas. These will form an interactive photo gallery for your item.
                      </span>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5">
                        Available Product Sizes / Options (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. S, M, L, XL or 7, 8, 9, 10 or 128 GB, 256 GB"
                        value={prodSizes}
                        onChange={(e) => setProdSizes(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850"
                      />
                      <span className="text-[10px] text-neutral-450 block mt-1 pl-1 font-sans">
                        Enter available size metrics separated by commas (these will render as clickable size chooser options).
                      </span>
                    </div>

                    <div className="md:col-span-2 pt-3 border-t border-neutral-200 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingProduct(false);
                          setEditingProduct(null);
                        }}
                        className="cursor-pointer bg-neutral-200 hover:bg-neutral-300 text-neutral-700 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="cursor-pointer bg-neutral-900 hover:bg-neutral-850 text-white px-5 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 shadow transition-transform hover:scale-[1.02]"
                      >
                        <Save className="w-4 h-4" />
                        {actionLoading ? "Syncing..." : (editingProduct ? "Save Changes" : "Publish Stock Listing")}
                      </button>
                    </div>

                  </form>
                </div>
              )}

              {/* Product catalog listings table view */}
              {myProducts.length === 0 ? (
                <div className="text-center py-16 bg-neutral-50/50 rounded-2xl border border-dashed border-neutral-200">
                  <Package className="w-10 h-10 text-neutral-200 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-neutral-700">No stores products active</p>
                  <p className="text-xs text-neutral-450 max-w-xs mx-auto mt-0.5">
                    Click "Add Store Product" above to craft your absolute first item listing, specify rates and allocate stocks!
                  </p>
                </div>
              ) : (
                <div>
                  {/* Bulk Actions Panel */}
                  {selectedProductIds.length > 0 && (
                    <div id="vendor-bulk-actions-panel" className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-fadeIn">
                      <div className="flex items-center gap-3">
                        <div className="bg-amber-100 text-amber-800 text-xs font-bold font-mono px-2.5 py-1 rounded-full">
                          {selectedProductIds.length} Selected
                        </div>
                        <span className="text-sm text-amber-950 font-medium">Bulk Actions:</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Mark status as Sold Out */}
                        <button
                          onClick={() => handleBulkAction("change-stock-status", "sold_out")}
                          className="cursor-pointer bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold py-1.5 px-3 rounded-lg border border-neutral-200 transition-colors flex items-center gap-1.5"
                        >
                          <Package className="w-3.5 h-3.5 text-neutral-500" />
                          Mark Out of Stock
                        </button>

                        {/* Mark status as In-Stock */}
                        <button
                          onClick={() => {
                            const stockStr = window.prompt("Enter new stock level to apply in bulk:", "20");
                            if (stockStr === null) return;
                            const stockNum = Number(stockStr);
                            if (isNaN(stockNum) || stockNum < 0) {
                              alert("Please enter a valid non-negative number.");
                              return;
                            }
                            handleBulkAction("change-stock-status", stockNum);
                          }}
                          className="cursor-pointer bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold py-1.5 px-3 rounded-lg border border-neutral-200 transition-colors flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                          Update Stock Pool
                        </button>

                        {/* Change Category Dropdown */}
                        <select
                          onChange={(e) => {
                            const catVal = e.target.value;
                            if (catVal) {
                              handleBulkAction("change-category", catVal);
                              e.target.value = ""; // Reset
                            }
                          }}
                          className="cursor-pointer bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-semibold py-1.5 px-3 rounded-lg border border-neutral-200 transition-colors focus:outline-none"
                          defaultValue=""
                        >
                          <option value="" disabled>Change Category To...</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>

                        {/* Delete Selected */}
                        <button
                          onClick={() => handleBulkAction("delete")}
                          className="cursor-pointer bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg shadow-sm transition-transform active:scale-95 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Selected
                        </button>
                        
                        {/* Clear selection */}
                        <button
                          onClick={() => setSelectedProductIds([])}
                          className="cursor-pointer text-neutral-500 hover:text-neutral-700 text-xs font-medium py-1.5 px-2 transition-colors"
                        >
                          Deselect All
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-100 text-[10px] font-mono uppercase text-neutral-450 tracking-wider">
                          <th className="py-3 px-4 w-12 text-center">
                            <input 
                              type="checkbox" 
                              checked={myProducts.length > 0 && selectedProductIds.length === myProducts.length} 
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedProductIds(myProducts.map(p => p.id));
                                } else {
                                  setSelectedProductIds([]);
                                }
                              }}
                              className="w-4 h-4 text-amber-600 rounded border-neutral-300 focus:ring-amber-500 cursor-pointer"
                            />
                          </th>
                          <th className="py-3 px-4">Catalog Item</th>
                          <th className="py-3 px-4">Market Category</th>
                          <th className="py-3 px-4">Price</th>
                          <th className="py-3 px-4">Available Stock</th>
                          <th className="py-3 px-4 text-center">Avg Rating</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {myProducts.map((p) => (
                          <tr key={p.id} className={`hover:bg-neutral-50/40 text-sm group ${selectedProductIds.includes(p.id) ? "bg-amber-50/20" : ""}`}>
                            {/* Checkbox selector column */}
                            <td className="py-3.5 px-4 text-center">
                              <input 
                                type="checkbox" 
                                checked={selectedProductIds.includes(p.id)} 
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedProductIds(prev => [...prev, p.id]);
                                  } else {
                                    setSelectedProductIds(prev => prev.filter(id => id !== p.id));
                                  }
                                }}
                                className="w-4 h-4 text-amber-600 rounded border-neutral-300 focus:ring-amber-500 cursor-pointer"
                              />
                            </td>
                            {/* Title Thumbnail item column */}
                          <td className="py-3.5 px-4 flex items-center gap-3">
                            <img 
                              src={p.imageUrl} 
                              alt={p.title} 
                              className="w-10 h-10 object-cover rounded-lg bg-neutral-100 shrink-0 border border-neutral-100" 
                            />
                            <div className="min-w-0">
                              <h5 className="font-bold text-neutral-900 truncate max-w-[200px]" title={p.title}>
                                {p.title}
                              </h5>
                              <span className="text-[9px] font-mono text-neutral-400 block tracking-tight uppercase">
                                ID: {p.id}
                              </span>
                            </div>
                          </td>

                          {/* Category Tag column */}
                          <td className="py-3.5 px-4">
                            <span className="bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded text-xs font-medium">
                              {p.category}
                            </span>
                          </td>

                          {/* Price columns */}
                          <td className="py-3.5 px-4 font-mono font-bold text-neutral-900">
                            ₹{p.price.toLocaleString('en-IN')}
                          </td>

                          {/* Stock columns */}
                          <td className="py-3.5 px-4">
                            {p.stock === 0 ? (
                              <span className="bg-red-50 text-red-600 font-mono font-bold text-xs uppercase px-2 py-0.5 rounded">
                                Sold Out
                              </span>
                            ) : p.stock < 10 ? (
                              <span className="bg-amber-100 text-amber-850 font-mono font-bold text-xs uppercase px-2 py-0.5 rounded">
                                Low Stock ({p.stock})
                              </span>
                            ) : (
                              <span className="font-mono text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded text-xs">
                                {p.stock} units
                              </span>
                            )}
                          </td>

                          {/* Rating score column */}
                          <td className="py-3.5 px-4 text-center">
                            {p.ratingValue > 0 ? (
                              <div className="flex items-center justify-center gap-1 font-bold text-neutral-805">
                                <span>★</span>
                                <span className="text-xs font-mono">{p.ratingValue}</span>
                                <span className="text-[10px] text-neutral-405 font-normal">({p.ratingCount})</span>
                              </div>
                            ) : (
                              <span className="text-xs text-neutral-405">No reviews</span>
                            )}
                          </td>

                          {/* Actions Column */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex justify-end gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => openEditModal(p)}
                                className="cursor-pointer bg-neutral-100 hover:bg-neutral-200 text-neutral-700 p-1.5 rounded-lg border border-neutral-200 transition-all hover:scale-103"
                                title="Edit Product details"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="cursor-pointer bg-neutral-100 hover:bg-rose-50 text-rose-600 p-1.5 rounded-lg border border-neutral-200 hover:border-rose-100 transition-all hover:scale-103"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </div>
              )}
            </div>

            {/* 3. INCOMING CO-VENDOR ORDER LISTING FULFILLMENTS */}
            <div className="bg-white border border-neutral-100 rounded-2xl p-6 shadow-sm">
              <div className="pb-4 border-b border-neutral-105 mb-6">
                <h3 className="font-bold text-lg text-neutral-950 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-neutral-600" />
                  Received Store Fulfillment Orders
                </h3>
                <p className="text-xs text-neutral-450 mt-0.5">
                  Update customer dispatch, and monitor transaction lines belonging to your shop.
                </p>
              </div>

              {myOrders.length === 0 ? (
                <div className="text-center py-16 bg-neutral-100/30 rounded-2xl border border-dashed border-neutral-200">
                  <ShoppingCart className="w-10 h-10 text-neutral-250 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-neutral-700">No store order logs found</p>
                  <p className="text-xs text-neutral-450 max-w-sm mx-auto mt-0.5">
                    Orders placed on your specific products will stream here with shipment controls (Pending Confirmation &rarr; Transition &rarr; Success).
                  </p>
                </div>
              ) : (
                <div id="vendor-orders-fulfillment" className="space-y-6">
                  {myOrders.map((ord) => {
                    // Match items that belong to THIS VENDOR shop in this order
                    const currentVendorItems = ord.items.filter(it => it.vendorId === stats.storeDetails?.id);
                    const subtotalValue = currentVendorItems.reduce((acc, it) => acc + it.price * it.quantity, 0);

                    return (
                      <div key={ord.id} className="border border-neutral-150 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all bg-white">
                        
                        {/* Order Header */}
                        <div className="bg-neutral-50 px-5 py-4 border-b border-neutral-150 flex flex-wrap items-center justify-between gap-4 text-xs">
                          <div className="flex gap-6">
                            <div>
                              <span className="text-[10px] uppercase font-mono block text-neutral-450 tracking-wider">ORDER INVOICE</span>
                              <span className="font-bold font-mono text-sm text-neutral-900">#{ord.id}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-mono block text-neutral-450 tracking-wider">DELIVERY CUSTOMER</span>
                              <span className="font-semibold text-neutral-800">{ord.customerName}</span>
                              <span className="text-[10px] text-neutral-400 font-mono block">({ord.customerEmail})</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-mono block text-neutral-450 tracking-wider">PLACED AT TIMESTAMP</span>
                              <span className="font-mono text-neutral-600">{new Date(ord.createdAt).toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-mono block text-neutral-450 tracking-wider">YOUR STORE SUB-SHARE</span>
                              <span className="font-mono font-bold text-neutral-900 text-sm">₹{subtotalValue.toLocaleString('en-IN')}</span>
                            </div>
                          </div>

                          {/* Shipment dropdown controls */}
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono font-bold uppercase mr-1">Status Flow:</span>
                            
                            {ord.status === OrderStatus.PENDING && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, OrderStatus.CONFIRMED)}
                                className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-transform active:scale-95"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                Confirm Order
                              </button>
                            )}

                            {ord.status === OrderStatus.CONFIRMED && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, OrderStatus.SHIPPED)}
                                className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-transform active:scale-95"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                Ship Item (Transit)
                              </button>
                            )}

                            {ord.status === OrderStatus.SHIPPED && (
                              <button
                                onClick={() => handleUpdateOrderStatus(ord.id, OrderStatus.DELIVERED)}
                                className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-transform active:scale-95"
                              >
                                <BadgeAlert className="w-3.5 h-3.5" />
                                Mark as Delivered
                              </button>
                            )}

                            {ord.status === OrderStatus.DELIVERED && (
                              <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold font-mono tracking-wider uppercase px-2.5 py-1.5 rounded-lg border border-emerald-250 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3 text-emerald-600" />
                                FULFILLED SUCCESS
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Order items lists belonging to THIS Shop */}
                        <div className="px-5 py-4 space-y-3.5">
                          {currentVendorItems.map((it, idx) => (
                            <div key={idx} className="flex flex-wrap items-center justify-between text-xs py-1.5 border-b border-dotted border-neutral-100 last:border-0 gap-4">
                              <div className="flex items-center gap-2.5">
                                <span className="bg-neutral-150 text-neutral-600 px-1.5 py-0.5 rounded font-mono text-[9px] font-bold">
                                  ITEM UNIT
                                </span>
                                <div>
                                  <h6 className="font-bold text-neutral-850 leading-tight">
                                    {it.title}
                                  </h6>
                                  <span className="text-[10px] text-neutral-400 font-mono">
                                    ID: {it.productId}
                                  </span>
                                </div>
                              </div>

                              <div className="flex gap-8 items-center font-mono">
                                <div className="text-right">
                                  <span className="text-[9px] text-neutral-400 block font-normal leading-none mb-0.5">RETAIL</span>
                                  <span className="font-semibold text-neutral-800">₹{it.price.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[9px] text-neutral-400 block font-normal leading-none mb-0.5">QTY OUT</span>
                                  <span className="font-semibold text-neutral-800">{it.quantity}</span>
                                </div>
                                <div className="text-right min-w-[4rem]">
                                  <span className="text-[9px] text-neutral-400 block font-normal leading-none mb-0.5">SUBTOTAL</span>
                                  <span className="font-bold text-neutral-950">₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
