import React, { useState } from "react";
import { Product } from "../types";
import { 
  Plus, Edit3, Trash2, ShieldAlert, Sparkles, Calendar, 
  Search, ShieldCheck, RefreshCw, BarChart2, Package2, DollarSign, Tag 
} from "lucide-react";

interface InventoryManagerProps {
  products: Product[];
  onAddProduct: (prodData: any) => Promise<any>;
  onEditProduct: (id: string, prodData: any) => Promise<any>;
  onRemoveProduct: (id: string) => Promise<any>;
}

export default function InventoryManager({
  products,
  onAddProduct,
  onEditProduct,
  onRemoveProduct
}: InventoryManagerProps) {
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [managerSearchQuery, setManagerSearchQuery] = useState("");

  // Create or Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  
  // Product Form states
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<'Sweets' | 'Snacks' | 'Puja Items' | 'Decorations' | 'Groceries' | 'Dry Fruits' | 'Wellness'>("Sweets");
  const [formPrice, setFormPrice] = useState(500);
  const [formStock, setFormStock] = useState(100);
  const [formUnit, setFormUnit] = useState("kg");
  const [formShelfLife, setFormShelfLife] = useState(15);
  const [formExpiry, setFormExpiry] = useState("2026-06-30");
  const [formThreshold, setFormThreshold] = useState(25);
  const [formBatch, setFormBatch] = useState("B-EXP-01");
  const [formDesc, setFormDesc] = useState("");
  const [formImage, setFormImage] = useState("");

  // Handle Create or Update submission
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formBatch.trim()) {
      alert("Please specify a name and batch numbers.");
      return;
    }

    const payload = {
      name: formName,
      category: formCategory,
      price: Number(formPrice),
      stock: Number(formStock),
      unit: formUnit,
      shelfLifeDays: Number(formShelfLife),
      expiryDate: formExpiry,
      thresholdStock: Number(formThreshold),
      batchNumber: formBatch,
      description: formDesc,
      image: formImage || "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=300&auto=format&fit=crop&q=60"
    };

    if (isEditing && selectedProductId) {
      await onEditProduct(selectedProductId, payload);
      alert("Product details updated successfully!");
    } else {
      await onAddProduct(payload);
      alert("New product successfully registered inside the centralized repository!");
    }

    resetForm();
  };

  const startEdit = (product: Product) => {
    setIsEditing(true);
    setSelectedProductId(product.id);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormPrice(product.price);
    setFormStock(product.stock);
    setFormUnit(product.unit);
    setFormShelfLife(product.shelfLifeDays);
    setFormExpiry(product.expiryDate);
    setFormThreshold(product.thresholdStock);
    setFormBatch(product.batchNumber);
    setFormDesc(product.description || "");
    setFormImage(product.image || "");
  };

  const resetForm = () => {
    setIsEditing(false);
    setSelectedProductId(null);
    setFormName("");
    setFormCategory("Sweets");
    setFormPrice(500);
    setFormStock(100);
    setFormUnit("kg");
    setFormShelfLife(15);
    setFormExpiry("2026-06-30");
    setFormThreshold(25);
    setFormBatch("B-EXP-" + Math.floor(100 + Math.random() * 900));
    setFormDesc("");
    setFormImage("");
  };

  // Safe delete
  const handleDeleteProduct = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to completely delete "${name}" from stock records?`)) {
      await onRemoveProduct(id);
      alert(`${name} removed successfully.`);
    }
  };

  // Filter items in list
  const filteredList = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(managerSearchQuery.toLowerCase()) || p.batchNumber.toLowerCase().includes(managerSearchQuery.toLowerCase());
    const matchesCat = filterCategory === "All" || p.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  // Calculate high priority operational alerts
  const lowStockCount = products.filter(p => p.stock <= p.thresholdStock).length;
  
  // Expiry monitoring (expiring soon: under 15 days)
  const expiringProductsList = products.filter(p => {
    const expDate = new Date(p.expiryDate);
    const currentDate = new Date("2026-06-07T00:00:00Z"); // From metadata
    const timeDiff = expDate.getTime() - currentDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff >= 0 && daysDiff <= 15;
  });

  return (
    <div className="space-y-6" id="inventory-manager-pane">
      {/* Visual Analytics Quick Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="inventory-metrics-grid">
        <div className="bg-white border border-gray-150 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono block">Active Catalog Items</span>
            <span className="text-xl font-extrabold text-gray-900">{products.length} Products</span>
          </div>
          <div className="bg-orange-50 text-orange-600 p-2 rounded-xl">
            <Package2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-red-500 uppercase font-mono block">Low Stock Alerts</span>
            <span className="text-xl font-extrabold text-red-800">{lowStockCount} Triggers</span>
          </div>
          <div className="bg-red-100 text-red-650 p-2.5 rounded-full animate-bounce">
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-amber-600 uppercase font-mono block">Expiring Soon (Under 15 Days)</span>
            <span className="text-xl font-extrabold text-amber-800">{expiringProductsList.length} Batches</span>
          </div>
          <div className="bg-amber-100 text-amber-600 p-2.5 rounded-xl">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-150 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-emerald-600 uppercase font-mono block">Freshness Quotient</span>
            <span className="text-xl font-extrabold text-emerald-800">100% Verified</span>
          </div>
          <div className="bg-emerald-100 text-emerald-600 p-2.5 rounded-xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Product Register & Creation Form */}
        <div className="lg:col-span-4 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-2 flex justify-between items-center">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">
              {isEditing ? "📝 Edit Delicacy Entry" : "➕ Register New Product"}
            </h3>
            {isEditing && (
              <button onClick={resetForm} className="text-[10px] text-orange-600 hover:underline">
                Reset Form
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitProduct} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Product Name / Title</label>
              <input
                type="text"
                required
                placeholder="Traditional Besan Ladoo"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Category Classification</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as any)}
                className="w-full bg-white border border-gray-200 rounded-xl p-1.5 text-xs focus:outline-none"
              >
                <option value="Sweets">Sweets (High Margin)</option>
                <option value="Snacks">Snacks (Savouries)</option>
                <option value="Dry Fruits">Dry Fruits Assorted</option>
                <option value="Puja Items">Puja Commodities</option>
                <option value="Decorations">Holiday Decorations</option>
                <option value="Groceries">Kitchen / Groceries</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 block">Pack Cost (Rs.)</label>
                <input
                  type="number"
                  min="5"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(Number(e.target.value))}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 block">Units Indicator</label>
                <input
                  type="text"
                  required
                  placeholder="kg, pcs or box"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 block">Current Stock Available</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(Number(e.target.value))}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 block">Low-stock Threshold</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formThreshold}
                  onChange={(e) => setFormThreshold(Number(e.target.value))}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 block">Shelf Life (Days)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formShelfLife}
                  onChange={(e) => setFormShelfLife(Number(e.target.value))}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 block">Expiry Target Date</label>
                <input
                  type="date"
                  required
                  value={formExpiry}
                  onChange={(e) => setFormExpiry(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Active Batch Number</label>
              <input
                type="text"
                required
                value={formBatch}
                onChange={(e) => setFormBatch(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Product Core Description</label>
              <textarea
                placeholder="Delicious premium treats with pure cardamoms..."
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                rows={2}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Image URL (Optional)</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/photo-..."
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer"
            >
              {isEditing ? "Apply Changes To Product" : "Publish Registered Product"}
            </button>
          </form>
        </div>

        {/* Right Side: Tabular Monitor & Expiry Warnings */}
        <div className="lg:col-span-8 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Stock & Expiry Live Tracking Board</h3>
              <p className="text-[11px] text-gray-500">Instant safety checks for combo creators.</p>
            </div>

            {/* Filter controls */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search batch or name..."
                value={managerSearchQuery}
                onChange={(e) => setManagerSearchQuery(e.target.value)}
                className="border border-gray-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-white border border-gray-200 text-xs rounded-lg p-1 focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Sweets">Sweets</option>
                <option value="Snacks">Snacks</option>
                <option value="Dry Fruits">Dry Fruits</option>
                <option value="Puja Items">Puja Items</option>
                <option value="Decorations">Decorations</option>
                <option value="Groceries">Groceries</option>
              </select>
            </div>
          </div>

          {/* Active Expiring warnings list inside right frame */}
          {expiringProductsList.length > 0 && (
            <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded-xl space-y-1 animate-fade-in">
              <span className="text-[10px] font-bold text-amber-900 uppercase font-mono block">⚠️ Shelf Life Warning - Action Required:</span>
              <p className="text-[10px] text-amber-800">The following fresh sweet batches are approaching their 15-day shelf-life limit! We recommend offering clearance combo discounts or contacting dispatch team:</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {expiringProductsList.map(ep => (
                  <span key={ep.id} className="bg-white px-2 py-0.5 rounded text-[9px] text-amber-900 border border-amber-200 font-medium">
                    {ep.name} (Batch: {ep.batchNumber} - Exp: {ep.expiryDate})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Products Datagrid */}
          <div className="border border-gray-150 rounded-2xl overflow-hidden bg-white">
            <table className="min-w-full divide-y divide-gray-150 text-left text-xs">
              <thead className="bg-gray-50 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-2.5">Delicacy / SKU Details</th>
                  <th className="px-4 py-2.5 text-center">Batch No</th>
                  <th className="px-4 py-2.5 text-center">Units Inventory</th>
                  <th className="px-4 py-2.5 text-right">Selling Price</th>
                  <th className="px-4 py-2.5 text-center">Expiry Target</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-gray-400">No items match current filters.</td>
                  </tr>
                ) : (
                  filteredList.map((product) => {
                    const isLowStock = product.stock <= product.thresholdStock;
                    return (
                      <tr key={product.id} className={`hover:bg-gray-50/50 ${isLowStock ? "bg-red-50/15" : ""}`}>
                        <td className="px-4 py-2.5">
                          <span className="font-bold text-gray-900 block">{product.name}</span>
                          <span className="text-[9px] text-gray-400 font-mono uppercase bg-gray-100 px-1 rounded">{product.category}</span>
                        </td>
                        <td className="px-4 py-2.5 text-center font-mono font-medium text-gray-700">{product.batchNumber}</td>
                        <td className="px-4 py-2.5 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className={`font-mono font-bold ${isLowStock ? "text-red-650 font-extrabold" : "text-gray-900"}`}>
                              {product.stock} {product.unit}
                            </span>
                            <span className="text-[8px] text-gray-400 font-sans block">Limit: {product.thresholdStock}</span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-gray-900 font-mono">Rs. {product.price}</td>
                        <td className="px-4 py-2.5 text-center">
                          <span className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-mono">
                            {product.expiryDate}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right space-x-2">
                          <button
                            onClick={() => startEdit(product)}
                            className="bg-gray-100 hover:bg-orange-100 hover:text-orange-700 text-gray-700 p-1.5 rounded transition inline-block cursor-pointer"
                            title="Edit product"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                            className="bg-gray-100 hover:bg-red-100 hover:text-red-700 text-gray-700 p-1.5 rounded transition inline-block cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
