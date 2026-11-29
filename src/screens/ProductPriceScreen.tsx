import React, { useState, useEffect } from 'react';
import { ArrowLeft as ArrowBack, Search, Plus, Edit2, Trash2, Bot, X, Check, Package } from 'lucide-react';
import { ProductPrice } from '../types';
import { getStoredProducts, saveProducts } from '../data/productPrices';

interface ProductPriceScreenProps {
  onBack: () => void;
  onOpenAiChat: () => void;
}

export const ProductPriceScreen: React.FC<ProductPriceScreenProps> = ({ onBack, onOpenAiChat }) => {
  const [products, setProducts] = useState<ProductPrice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');

  // Edit / Add Modal state
  const [editingProduct, setEditingProduct] = useState<ProductPrice | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formCategory, setFormCategory] = useState('น้ำมันเครื่อง');
  const [formName, setFormName] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formRetail, setFormRetail] = useState('');
  const [formInstalled, setFormInstalled] = useState('');
  const [formNote, setFormNote] = useState('');

  useEffect(() => {
    setProducts(getStoredProducts());
  }, []);

  const categories = [
    'ทั้งหมด',
    'น้ำมันเครื่อง',
    'น้ำมัน 2T',
    'น้ำมันเสริมอื่นๆ',
    'อะไหล่เปลี่ยนประจำ',
    'ลูกปืน (Ball Bearing)',
    'งานบริการ/ค่าแรง'
  ];

  const filtered = products.filter(item => {
    const matchesCat = selectedCategory === 'ทั้งหมด' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenEdit = (p: ProductPrice) => {
    setEditingProduct(p);
    setFormCategory(p.category);
    setFormName(p.name);
    setFormCost(p.costPrice.toString());
    setFormRetail(p.retailPrice.toString());
    setFormInstalled(p.installedPrice.toString());
    setFormNote(p.unitNote || '');
  };

  const handleOpenAdd = () => {
    setIsAdding(true);
    setFormCategory(selectedCategory === 'ทั้งหมด' ? 'อะไหล่เปลี่ยนประจำ' : selectedCategory);
    setFormName('');
    setFormCost('');
    setFormRetail('');
    setFormInstalled('');
    setFormNote('');
  };

  const handleSave = () => {
    if (!formName.trim()) return;
    const cost = parseFloat(formCost) || 0;
    const retail = parseFloat(formRetail) || 0;
    const installed = parseFloat(formInstalled) || 0;

    let updatedList = [...products];
    if (editingProduct) {
      updatedList = updatedList.map(item =>
        item.id === editingProduct.id
          ? {
              ...item,
              category: formCategory,
              name: formName.trim(),
              costPrice: cost,
              retailPrice: retail,
              installedPrice: installed,
              unitNote: formNote.trim() || undefined
            }
          : item
      );
    } else {
      const newId = Math.max(0, ...products.map(p => p.id)) + 1;
      updatedList.push({
        id: newId,
        category: formCategory,
        name: formName.trim(),
        costPrice: cost,
        retailPrice: retail,
        installedPrice: installed,
        unitNote: formNote.trim() || undefined
      });
    }

    setProducts(updatedList);
    saveProducts(updatedList);
    setEditingProduct(null);
    setIsAdding(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('ยืนยันลบรายการนี้ออกจากฐานข้อมูล?')) {
      const updatedList = products.filter(p => p.id !== id);
      setProducts(updatedList);
      saveProducts(updatedList);
    }
  };

  return (
    <div className="min-h-full pb-28 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between py-2 border-b border-[#2b303c]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowBack className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-400" />
              <span>รายการสินค้า & ราคาช่าง</span>
            </h1>
            <p className="text-xs text-gray-400">
              ฐานข้อมูลราคาอะไหล่ น้ำมัน และค่าแรงช่าง ({products.length} รายการ)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มสินค้า</span>
          </button>
        </div>
      </div>

      {/* AI Assistant Quick Banner */}
      <div
        onClick={onOpenAiChat}
        className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/40 border border-blue-500/30 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">ต้องการถามราคาด่วน หรือสั่งแก้ไขราคา?</div>
            <div className="text-[11px] text-gray-300">
              พิมพ์บอก "ช่างบอย AI" เช่น "ปะยาง กี่บาท" หรือ "แก้ราคาปะยาง เป็น 60"
            </div>
          </div>
        </div>
        <span className="text-xs text-blue-400 font-bold shrink-0 ml-2">คุยกับ AI →</span>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ค้นหาชื่อสินค้า, อะไหล่, เบอร์ลูกปืน, ค่าแรง..."
          className="w-full bg-[#1c1f26] border border-[#2b303c] focus:border-blue-500 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Horizontal Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition-colors shrink-0 ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-[#1c1f26] text-gray-400 hover:text-white border border-[#2b303c]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            ไม่พบรายการสินค้าที่ตรงกับคำค้นหา
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#1c1f26] border border-[#2b303c] rounded-xl p-3.5 flex flex-col gap-2 hover:border-[#3d4454] transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-1">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-white text-sm leading-snug">
                    {item.name}
                  </h3>
                  {item.unitNote && (
                    <span className="text-[11px] text-gray-400">({item.unitNote})</span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    title="แก้ไขราคา"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    title="ลบรายการ"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Price Row */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#272b36] text-center font-mono">
                <div className="bg-black/30 rounded-lg p-1.5">
                  <div className="text-[10px] text-gray-400 font-sans">ต้นทุน</div>
                  <div className="text-xs font-bold text-gray-300">
                    ฿{item.costPrice.toLocaleString()}
                  </div>
                </div>

                <div className="bg-blue-950/30 border border-blue-900/40 rounded-lg p-1.5">
                  <div className="text-[10px] text-blue-400 font-sans font-semibold">ขายปลีก</div>
                  <div className="text-xs font-bold text-blue-300">
                    ฿{item.retailPrice.toLocaleString()}
                  </div>
                </div>

                <div className="bg-green-950/30 border border-green-900/40 rounded-lg p-1.5">
                  <div className="text-[10px] text-green-400 font-sans font-semibold">พร้อมติดตั้ง</div>
                  <div className="text-xs font-bold text-green-300">
                    {item.installedPrice > 0 ? `฿${item.installedPrice.toLocaleString()}` : '-'}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit / Add Modal */}
      {(editingProduct || isAdding) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#2b303c] pb-3">
              <h2 className="text-base font-bold text-white">
                {editingProduct ? 'แก้ไขข้อมูลสินค้า & ราคา' : 'เพิ่มสินค้าใหม่'}
              </h2>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsAdding(false);
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">หมวดหมู่</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                >
                  {categories.filter(c => c !== 'ทั้งหมด').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">ชื่อสินค้า / บริการ</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="เช่น น้ำมันเครื่อง 4T ฮอนด้า 0.8L"
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-gray-400 mb-1">ราคาทุน (บ.)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    placeholder="0"
                    className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">ขายปลีก (บ.)</label>
                  <input
                    type="number"
                    value={formRetail}
                    onChange={(e) => setFormRetail(e.target.value)}
                    placeholder="0"
                    className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">พร้อมติดตั้ง (บ.)</label>
                  <input
                    type="number"
                    value={formInstalled}
                    onChange={(e) => setFormInstalled(e.target.value)}
                    placeholder="0"
                    className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">หมายเหตุเพิ่มเติม (ถ้ามี)</label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="เช่น ต่อคู่ / กระป๋องทอง"
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#2b303c]">
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsAdding(false);
                }}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>บันทึกข้อมูล</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
