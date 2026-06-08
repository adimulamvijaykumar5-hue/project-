import { Sparkles, ShoppingBag, UserCircle, RefreshCw, Layers } from "lucide-react";

interface NavbarProps {
  currentRole: string;
  setCurrentRole: (role: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onToggleSimulator: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const ROLES = [
  { id: "Customer", label: "Customer Portal", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { id: "Corporate", label: "Corporate Buyer", color: "bg-sky-100 text-sky-800 border-sky-300" },
  { id: "Inventory", label: "Inventory Manager", color: "bg-amber-100 text-amber-800 border-amber-300" },
  { id: "Dispatch", label: "Dispatch Team", color: "bg-indigo-100 text-indigo-800 border-indigo-300" },
  { id: "Support", label: "Support Team", color: "bg-rose-100 text-rose-800 border-rose-300" },
  { id: "Admin", label: "Administrator", color: "bg-purple-100 text-purple-800 border-purple-300" }
];

export default function Navbar({
  currentRole,
  setCurrentRole,
  cartCount,
  onOpenCart,
  onToggleSimulator,
  activeTab,
  setActiveTab
}: NavbarProps) {
  return (
    <nav className="bg-white border-b border-orange-100 sticky top-0 z-50 shadow-sm" id="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("browse")}>
            <div className="bg-orange-500 text-white p-2 rounded-xl shadow-md shadow-orange-200 flex items-center justify-center">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-gray-900 font-sans">
                Sharadha <span className="text-orange-600">Stores</span>
              </span>
              <p className="text-[10px] text-gray-500 font-mono tracking-wider uppercase font-medium">Combo Studio</p>
            </div>
          </div>

          {/* Quick Role Switcher */}
          <div className="hidden lg:flex items-center space-x-2 bg-gray-50 p-1 rounded-xl border border-gray-100">
            <span className="text-xs text-gray-500 px-2 font-medium flex items-center gap-1">
              <Layers className="h-3 w-3 text-orange-500" /> Mode:
            </span>
            {ROLES.map((r) => {
              const isSelected = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  id={`role-btn-${r.id.toLowerCase()}`}
                  onClick={() => {
                    setCurrentRole(r.id);
                    if (r.id === "Admin") {
                      setActiveTab("dashboard");
                    } else if (r.id === "Inventory") {
                      setActiveTab("stock");
                    } else if (r.id === "Dispatch") {
                      setActiveTab("shipments");
                    } else if (r.id === "Support") {
                      setActiveTab("tickets");
                    } else {
                      setActiveTab("browse");
                    }
                  }}
                  className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 border cursor-pointer ${
                    isSelected
                      ? `${r.color} shadow-sm font-semibold scale-102`
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* Mobile Role Dropdown Accent */}
          <div className="lg:hidden flex items-center">
            <select
              value={currentRole}
              onChange={(e) => {
                const val = e.target.value;
                setCurrentRole(val);
                if (val === "Admin") setActiveTab("dashboard");
                else if (val === "Inventory") setActiveTab("stock");
                else if (val === "Dispatch") setActiveTab("shipments");
                else if (val === "Support") setActiveTab("tickets");
                else setActiveTab("browse");
              }}
              className="text-xs font-semibold bg-orange-50 text-orange-850 hover:bg-orange-100 border border-orange-200 rounded-lg p-1.5 rounded-md focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Actions: Cart & Notifications Log */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onToggleSimulator}
              id="btn-simulation-logs"
              className="bg-gray-50 border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-gray-700 px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
              title="View simulated email and WhatsApp notifications history"
            >
              <RefreshCw className="h-3.5 w-3.5 animate-spin-slow text-orange-500" />
              <span className="hidden sm:inline">Comms Logs</span>
            </button>

            {(currentRole === "Customer" || currentRole === "Corporate") && (
              <button
                onClick={onOpenCart}
                id="btn-cart-drawer"
                className="relative bg-orange-50 hover:bg-orange-100 text-orange-700 p-2 rounded-xl transition duration-200 cursor-pointer flex items-center justify-center border border-orange-200/50"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            <div className="flex items-center space-x-1.5">
              <UserCircle className="h-5 w-5 text-gray-400" />
              <span className="text-xs font-semibold text-gray-700 hidden md:inline-block truncate max-w-[120px]">
                {currentRole === "Corporate" ? "Priya (Zenith)" : currentRole === "Customer" ? "Guest User" : `Sharadha ${currentRole}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
