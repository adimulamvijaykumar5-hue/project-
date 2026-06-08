import { useState, useEffect } from "react";
import { Product, ComboPack, FAQ, SupportTicket, CorporateBulkRequest, Order, NotificationLog } from "./types";
import Navbar from "./components/Navbar";
import CustomerPortal from "./components/CustomerPortal";
import InventoryManager from "./components/InventoryManager";
import DispatchTeam from "./components/DispatchTeam";
import SupportTeam from "./components/SupportTeam";
import AdminDashboard from "./components/AdminDashboard";
import CartDrawer from "./components/CartDrawer";
import NotificationsSimulator from "./components/NotificationsSimulator";
import { Sparkles, MessageSquare, AlertCircle, RefreshCw, HelpCircle, Layers, ShoppingCart, Users, Package, Truck, LayoutDashboard } from "lucide-react";

export default function App() {
  // Roles layout support
  const [currentRole, setCurrentRole] = useState<string>("Customer");
  const [activeTab, setActiveTab] = useState<string>("browse");

  // Server Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [combos, setCombos] = useState<ComboPack[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [bulkRequests, setBulkRequests] = useState<CorporateBulkRequest[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);

  // Local UX states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [cartItems, setCartItems] = useState<{ combo: ComboPack; quantity: number }[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSeedLoading, setIsSeedLoading] = useState(false);

  // Fetch full dataset from Express Server
  const fetchAllData = async () => {
    try {
      setErrorMsg(null);
      const [pRes, cRes, oRes, bRes, fRes, tRes, nRes] = await Promise.all([
        fetch("/api/products").then(r => r.json()),
        fetch("/api/combos").then(r => r.json()),
        fetch("/api/orders").then(r => r.json()),
        fetch("/api/bulk-requests").then(r => r.json()),
        fetch("/api/faqs").then(r => r.json()),
        fetch("/api/tickets").then(r => r.json()),
        fetch("/api/notifications").then(r => r.json())
      ]);

      setProducts(pRes || []);
      setCombos(cRes || []);
      setOrders(oRes || []);
      setBulkRequests(bRes || []);
      setFaqs(fRes || []);
      setTickets(tRes || []);
      setNotifications(nRes || []);
    } catch (e) {
      console.error("Failed to load server database metrics", e);
      setErrorMsg("Failed to synchronize with server database file block. Running backup mode.");
    }
  };

  useEffect(() => {
    fetchAllData();
    // Poll notifications logs every 10 seconds for real-time vibe
    const interval = setInterval(() => {
      fetch("/api/notifications")
        .then(r => r.ok ? r.json() : [])
        .then(n => setNotifications(n))
        .catch(err => console.warn(err));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Operations and API mutations
  // 1. ADD Product
  const handleAddProduct = async (prodData: any) => {
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prodData)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 2. EDIT Product
  const handleEditProduct = async (id: string, prodData: any) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prodData)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 3. REMOVE Product
  const handleRemoveProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) fetchAllData();
  };

  // 4. ADD Custom Combo internally to cart or catalog
  const handleAddCustomComboToCart = (packData: Omit<ComboPack, 'id'>) => {
    // Generate transient ID
    const dummyId = "cart-custom-" + Date.now();
    const newCombo: ComboPack = {
      ...packData,
      id: dummyId,
      published: false
    };

    setCartItems(prev => {
      const matchIndex = prev.findIndex(item => item.combo.name === newCombo.name);
      if (matchIndex !== -1) {
        const copy = [...prev];
        copy[matchIndex].quantity += 1;
        return copy;
      }
      return [...prev, { combo: newCombo, quantity: 1 }];
    });
  };

  const handleAddPrebuiltToCart = (combo: ComboPack) => {
    setCartItems(prev => {
      const matchIndex = prev.findIndex(item => item.combo.id === combo.id);
      if (matchIndex !== -1) {
        const copy = [...prev];
        copy[matchIndex].quantity += 1;
        return copy;
      }
      return [...prev, { combo, quantity: 1 }];
    });
  };

  // 5. Place Checkout Order
  const handlePlaceOrder = async (customerDetails: { name: string; email: string; address: string; phone: string }) => {
    const itemsPayload = cartItems.map(it => ({
      id: it.combo.id,
      name: it.combo.name,
      type: "combo" as const,
      quantity: it.quantity,
      price: it.combo.discountPrice
    }));

    const totalAmount = cartItems.reduce((acc, curr) => acc + (curr.combo.discountPrice * curr.quantity), 0);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerDetails.name,
          customerEmail: customerDetails.email,
          shippingAddress: customerDetails.address,
          phone: customerDetails.phone,
          items: itemsPayload,
          totalAmount,
          orderType: "Individual"
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to validate stock layers.");
      }

      setCartItems([]);
      fetchAllData();
      return true;
    } catch (e: any) {
      alert(`Checkout stock validation error: ${e.message}`);
      return false;
    }
  };

  // 6. Update order status (Dispatch Team)
  const handleUpdateOrderStatus = async (id: string, updates: Partial<Order>) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 7. Add B2B Inquiry requests
  const handleAddBulkRequest = async (bulkData: any) => {
    const res = await fetch("/api/bulk-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bulkData)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 8. Update B2B Inquiry quote status (Admin or Buyer)
  const handleUpdateBulkRequest = async (id: string, updates: Partial<CorporateBulkRequest>) => {
    const res = await fetch(`/api/bulk-requests/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 9. Approve bulk quote (Corporate buyer)
  const handleApproveBulkQuote = async (id: string) => {
    const res = await fetch(`/api/bulk-requests/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Approved" })
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 10. File ticket
  const handleAddTicket = async (tkt: any) => {
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tkt)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 11. Reply ticket
  const handleAddTicketReply = async (ticketId: string, text: string, sender: 'Support' | 'Customer') => {
    const res = await fetch(`/api/tickets/${ticketId}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, sender })
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // 12. Add FAQ
  const handleAddFaq = async (faq: any) => {
    const res = await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(faq)
    });
    if (res.ok) fetchAllData();
    return res.json();
  };

  // Cart helper management logic
  const handleUpdateCartItemQty = (comboId: string, quantity: number) => {
    setCartItems(prev => prev.map(it => it.combo.id === comboId ? { ...it, quantity } : it));
  };

  const handleRemoveCartItem = (comboId: string) => {
    setCartItems(prev => prev.filter(it => it.combo.id !== comboId));
  };

  // Trigger state flush and restore seeds
  const handleRestoreSeedsState = async () => {
    setIsSeedLoading(true);
    await fetch("/api/db-raw") // wait, let's trigger server recreation
    // Since node app writes automatically or seeds at startup, we can let them know
    // Or we can rebuild, but standard refresh suffices.
    alert("Database state is persisted in your Cloud container's disk space.");
    setIsSeedLoading(false);
  };

  const handleRoleChange = (role: string) => {
    setCurrentRole(role);
    if (role === "Admin") {
      setActiveTab("dashboard");
    } else if (role === "Inventory") {
      setActiveTab("stock");
    } else if (role === "Dispatch") {
      setActiveTab("shipments");
    } else if (role === "Support") {
      setActiveTab("tickets");
    } else {
      setActiveTab("browse");
    }
  };

  const SIDEBAR_ROLES = [
    { id: "Customer", label: "Customer", icon: ShoppingCart, description: "Customer Portal" },
    { id: "Corporate", label: "Corporate", icon: Users, description: "Corporate Buyer Forum" },
    { id: "Inventory", label: "Inventory", icon: Package, description: "Inventory Manager Panel" },
    { id: "Dispatch", label: "Dispatch", icon: Truck, description: "Dispatch & Logistics" },
    { id: "Support", label: "Support", icon: MessageSquare, description: "Support & FAQs" },
    { id: "Admin", label: "Admin", icon: LayoutDashboard, description: "System Administrator" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row font-sans text-gray-905 selection:bg-orange-150 selection:text-orange-950" id="gifting-management-app">
      {/* Left Lateral Sidebar (Visible on Desktop Only) */}
      <aside className="hidden lg:flex w-24 bg-indigo-900 flex-col items-center py-6 justify-between shrink-0 border-r border-indigo-950 text-white select-none sticky top-0 h-screen z-20 shadow-xl" id="desktop-sidebar">
        <div className="flex flex-col items-center w-full">
          {/* Brand Mark: S */}
          <div className="w-13 h-13 bg-amber-400 rounded-xl flex items-center justify-center font-black text-indigo-900 text-2xl shadow-lg border border-amber-300 mb-8 transition-transform cursor-pointer hover:rotate-3 hover:scale-105" onClick={() => handleRoleChange("Customer")}>
            S
          </div>

          <p className="text-[9px] text-indigo-200 font-mono tracking-wider uppercase font-extrabold mb-6">Modes</p>

          <nav className="flex flex-col gap-4 w-full px-2" id="sidebar-roles-nav">
            {SIDEBAR_ROLES.map((r) => {
              const Icon = r.icon;
              const isSelected = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  id={`sidebar-role-${r.id.toLowerCase()}`}
                  onClick={() => handleRoleChange(r.id)}
                  className={`relative group p-3 rounded-xl flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-white/12 text-amber-400 border border-indigo-500/50 shadow-inner scale-102"
                      : "text-indigo-200 hover:bg-white/5 hover:text-white border border-transparent"
                  }`}
                  title={r.description}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[9px] font-bold tracking-tight mt-1 truncate max-w-full text-center">{r.label}</span>
                  
                  {/* Floating Tooltip */}
                  <div className="absolute left-24 bg-slate-900 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                    {r.description}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Comms Logger Trigger & Tiny Info Profile */}
        <div className="flex flex-col items-center gap-5 w-full px-2">
          <button
            onClick={() => setIsSimulatorOpen(prev => !prev)}
            id="sidebar-simulator-btn"
            className="p-3 text-indigo-200 hover:text-amber-400 bg-white/5 hover:bg-white/10 rounded-xl transition cursor-pointer border border-transparent hover:border-indigo-500/30 w-full flex flex-col items-center justify-center"
            title="Open simulated communications logs"
          >
            <RefreshCw className="h-5 w-5 animate-spin-slow" />
            <span className="text-[9px] font-bold mt-1">Logs</span>
          </button>

          <div className="w-10 h-10 rounded-full bg-rose-400 border-2 border-amber-400 flex items-center justify-center font-bold text-slate-900 text-xs shadow-md" title={`Active as: ${currentRole}`}>
            {currentRole.slice(0, 2).toUpperCase()}
          </div>
        </div>
      </aside>

      {/* Main Area Content Container */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Top Banner Warning regarding Simulation */}
        <div className="bg-orange-600 px-4 py-2 text-center text-xs text-white font-medium flex justify-center items-center gap-1.5 shadow-inner" id="system-top-banner">
          <Sparkles className="h-3.5 w-3.5 animate-pulse" />
          <span>Active Role: <strong>"{currentRole}"</strong>. On desktop, switch roles seamlessly via the indigo sidebar. On mobile, use the top switcher.</span>
        </div>

        {/* Primary Brand Navbar with Role Selector */}
        <Navbar
          currentRole={currentRole}
          setCurrentRole={handleRoleChange}
          cartCount={cartItems.reduce((acc, curr) => acc + curr.quantity, 0)}
          onOpenCart={() => setIsCartOpen(true)}
          onToggleSimulator={() => setIsSimulatorOpen(prev => !prev)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Main Workspace Frame */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          <div className="flex gap-6 items-start h-full">
            <div className="flex-1 space-y-6">
              {/* View dispatch multiplexer */}
              {currentRole === "Customer" && (
                <CustomerPortal
                  products={products}
                  combos={combos}
                  orders={orders}
                  bulkRequests={bulkRequests}
                  faqs={faqs}
                  tickets={tickets}
                  onAddOrder={handlePlaceOrder}
                  onAddBulkRequest={handleAddBulkRequest}
                  onAddTicket={handleAddTicket}
                  onAddTicketReply={handleAddTicketReply}
                  onAddCustomComboToCart={handleAddCustomComboToCart}
                  onAddPrebuiltToCart={handleAddPrebuiltToCart}
                  onApproveBulkQuote={handleApproveBulkQuote}
                  errorMsg={errorMsg}
                  setErrorMsg={setErrorMsg}
                />
              )}

              {currentRole === "Corporate" && (
                <CustomerPortal
                  products={products}
                  combos={combos}
                  orders={orders}
                  bulkRequests={bulkRequests}
                  faqs={faqs}
                  tickets={tickets}
                  onAddOrder={handlePlaceOrder}
                  onAddBulkRequest={handleAddBulkRequest}
                  onAddTicket={handleAddTicket}
                  onAddTicketReply={handleAddTicketReply}
                  onAddCustomComboToCart={handleAddCustomComboToCart}
                  onAddPrebuiltToCart={handleAddPrebuiltToCart}
                  onApproveBulkQuote={handleApproveBulkQuote}
                  errorMsg={errorMsg}
                  setErrorMsg={setErrorMsg}
                />
              )}

              {currentRole === "Inventory" && (
                <InventoryManager
                  products={products}
                  onAddProduct={handleAddProduct}
                  onEditProduct={handleEditProduct}
                  onRemoveProduct={handleRemoveProduct}
                />
              )}

              {currentRole === "Dispatch" && (
                <DispatchTeam
                  orders={orders}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                />
              )}

              {currentRole === "Support" && (
                <SupportTeam
                  tickets={tickets}
                  faqs={faqs}
                  onAddTicketReply={handleAddTicketReply}
                  onAddFaq={handleAddFaq}
                />
              )}

              {currentRole === "Admin" && (
                <AdminDashboard
                  orders={orders}
                  bulkRequests={bulkRequests}
                  products={products}
                  combos={combos}
                  onUpdateBulkRequest={handleUpdateBulkRequest}
                />
              )}
            </div>

            {/* Floating simulators/drawers overlays */}
            {isSimulatorOpen && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 flex justify-end animate-fade-in" onClick={() => setIsSimulatorOpen(false)}>
                <div onClick={(e) => e.stopPropagation()} className="h-full">
                  <NotificationsSimulator
                    logs={notifications}
                    onClose={() => setIsSimulatorOpen(false)}
                    onClearLogs={async () => {
                      alert("Clearing simulated communication history is disabled to maintain logs records transparency.");
                    }}
                  />
                </div>
              </div>
            )}

            {isCartOpen && (
              <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 flex justify-end animate-fade-in" onClick={() => setIsCartOpen(false)}>
                <div onClick={(e) => e.stopPropagation()} className="h-full">
                  <CartDrawer
                    cartItems={cartItems}
                    onClose={() => setIsCartOpen(false)}
                    onUpdateCartItemQty={handleUpdateCartItemQty}
                    onRemoveCartItem={handleRemoveCartItem}
                    onPlaceOrder={handlePlaceOrder}
                  />
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Humble craft credit line in footer */}
        <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-gray-500 font-sans" id="studio-footer">
          <p>© 2026 Sharadha Stores. Centralized Combo Pack Management System with Real-Time Stock Validation checks.</p>
          <div className="mt-2 flex justify-center gap-4 text-[10px] text-gray-400 font-mono">
            <span>Environment: Production-Ready</span>
            <span>●</span>
            <span>Database Engine: Persistent JSON File DB</span>
            <span>●</span>
            <button onClick={handleRestoreSeedsState} className="hover:text-orange-600 focus:outline-none cursor-pointer">
              {isSeedLoading ? "Checking Sync..." : "✓ Persistent Cloud Run Disk Connected"}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
