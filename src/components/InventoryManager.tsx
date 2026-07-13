import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Package, Plus, Search, Filter, AlertTriangle, ArrowUpDown, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function InventoryManager() {
  const { stats, addNotification } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');

  // Mock inventory data
  const inventory = [
    { id: '1', name: 'Premium Office Chair', sku: 'OFF-CHR-001', stock: 12, minStock: 5, price: 299, category: 'Furniture' },
    { id: '2', name: 'Wireless Mechanical Keyboard', sku: 'TEC-KYB-042', stock: 4, minStock: 10, price: 159, category: 'Electronics' },
    { id: '3', name: '4K Productivity Monitor', sku: 'TEC-MON-108', stock: 25, minStock: 8, price: 449, category: 'Electronics' },
    { id: '4', name: 'Bamboo Standing Desk', sku: 'OFF-DSK-99', stock: 8, minStock: 3, price: 899, category: 'Furniture' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#272B25]">Inventory & Assets</h1>
          <p className="text-gray-500 text-sm">Track company equipment, supplies, and stock levels.</p>
        </div>
        <button 
          className="flex items-center justify-center gap-2 bg-[#272B25] text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg active:scale-95"
        >
          <Plus className="w-5 h-5 text-[#77F81E]" />
          Add Item
        </button>
      </header>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Stock Value</p>
            <h3 className="text-2xl font-bold text-[#272B25]">$24,580</h3>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-xl">
            <Package className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Low Stock Alerts</p>
            <h3 className="text-2xl font-bold text-orange-500">2 Items</h3>
          </div>
          <div className="p-3 bg-orange-50 text-orange-50 rounded-xl">
            <AlertTriangle className="w-6 h-6 text-orange-500" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Unique SKUs</p>
            <h3 className="text-2xl font-bold text-[#272B25]">{inventory.length}</h3>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <ArrowUpDown className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search by name, SKU or category..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#77F81E] transition-all"
          />
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            Category
          </button>
          <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            Export
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Item Name & SKU</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Stock Level</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Unit Price</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {inventory.map((item, i) => {
              const isLow = item.stock <= item.minStock;
              return (
                <motion.tr 
                  key={item.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-gray-50/50 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm text-[#272B25] group-hover:text-[#77F81E] transition-colors">{item.name}</span>
                      <span className="text-[10px] font-mono text-gray-400">{item.sku}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded-md text-gray-600">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full ${isLow ? 'bg-orange-500' : 'bg-[#77F81E]'}`}
                          style={{ width: `${Math.min((item.stock / 20) * 100, 100)}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold ${isLow ? 'text-orange-600' : 'text-gray-500'}`}>
                        {item.stock} units
                      </span>
                      {isLow && <AlertTriangle className="w-3 h-3 text-orange-500" />}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-[#272B25]">${item.price}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-blue-500">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-[#272B25] p-8 rounded-2xl text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold mb-2">Inventory Audit Required</h2>
            <p className="text-gray-400 text-sm max-w-md">Your last full stock audit was 3 months ago. We recommend a monthly check to maintain 100% accuracy.</p>
          </div>
          <button className="whitespace-nowrap bg-[#77F81E] text-[#272B25] px-8 py-3 rounded-xl font-black hover:bg-[#68e019] transition-all transform active:scale-95 shadow-xl shadow-[#77F81E]/20">
            Start Audit
          </button>
        </div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#77F81E]/5 rounded-full -mb-32 -mr-32 blur-3xl" />
      </div>
    </div>
  );
}
