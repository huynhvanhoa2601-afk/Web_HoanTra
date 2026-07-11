import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Plus, Edit2, Trash2, Tag, Save, X, ListPlus } from 'lucide-react';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  image: string;
  affiliateLink: string;
  price: number;
  cashbackAmount: number;
  commissionAmount?: number;
  cashbackPercent?: number;
  categoryId: number;
  categoryName: string;
  status: string;
}

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  const [newCatName, setNewCatName] = useState('');
  
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodAffLink, setProdAffLink] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCommission, setProdCommission] = useState('');
  const [prodCashbackPercent, setProdCashbackPercent] = useState('60');
  const [prodCatId, setProdCatId] = useState('');
  const [prodStatus, setProdStatus] = useState('Active');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        API.get('/product'),
        API.get('/product/categories')
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch {
      setError('Lỗi khi tải dữ liệu sản phẩm.');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await API.post('/product/categories', { name: newCatName });
      setNewCatName('');
      setSuccess('Thêm danh mục thành công!');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi thêm danh mục');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa danh mục này?')) return;
    try {
      await API.delete(`/product/categories/${id}`);
      setSuccess('Xóa danh mục thành công!');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi xóa danh mục (danh mục còn chứa sản phẩm)');
    }
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdImage('');
    setProdAffLink('');
    setProdPrice('');
    setProdCommission('');
    setProdCashbackPercent('60');
    setProdCatId(categories[0]?.id.toString() || '');
    setProdStatus('Active');
    setIsFormOpen(true);
    setError('');
  };

  const openEditForm = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdImage(prod.image);
    setProdAffLink(prod.affiliateLink);
    setProdPrice(prod.price.toString());
    setProdCommission((prod.commissionAmount ?? prod.cashbackAmount / 0.6).toString());
    setProdCashbackPercent((prod.cashbackPercent ?? 60).toString());
    setProdCatId(prod.categoryId.toString());
    setProdStatus(prod.status);
    setIsFormOpen(true);
    setError('');
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      name: prodName,
      image: prodImage,
      affiliateLink: prodAffLink,
      price: parseFloat(prodPrice),
      commissionAmount: parseFloat(prodCommission || '0'),
      cashbackPercent: parseFloat(prodCashbackPercent || '60'),
      categoryId: parseInt(prodCatId),
      status: prodStatus
    };

    try {
      if (editingProduct) {
        await API.put(`/product/${editingProduct.id}`, payload);
        setSuccess('Cập nhật sản phẩm thành công!');
      } else {
        await API.post('/product', payload);
        setSuccess('Thêm sản phẩm thành công!');
      }
      setIsFormOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm.');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
    try {
      await API.delete(`/product/${id}`);
      setSuccess('Xóa sản phẩm thành công!');
      fetchData();
    } catch {
      setError('Lỗi khi xóa sản phẩm.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý sản phẩm</h1>
          <p className="text-sm text-slate-500">Cập nhật danh sách sản phẩm liên kết Shopee và phân loại danh mục.</p>
        </div>
        {!isFormOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition btn-saas"
          >
            <Plus className="w-5 h-5" />
            <span>Thêm sản phẩm</span>
          </button>
        )}
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-xs font-semibold">{error}</div>}
      {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3.5 rounded-xl text-xs font-semibold">{success}</div>}

      {/* Forms Area */}
      {isFormOpen && (
        <div className="bg-white border border-slate-200/60 p-6 rounded-2xl space-y-6 shadow-soft">
          <h3 className="text-slate-800 font-bold text-lg">
            {editingProduct ? 'Chỉnh sửa thông tin sản phẩm' : 'Thêm sản phẩm hoàn tiền mới'}
          </h3>
          <form onSubmit={handleProductSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-slate-500 text-xs font-semibold mb-2">Tên sản phẩm</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Product Image URL */}
              <div>
                <label className="block text-slate-500 text-xs font-semibold mb-2">Link ảnh sản phẩm (URL)</label>
                <input
                  type="text"
                  required
                  placeholder="https://example.com/image.jpg"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>

              {/* Affiliate Link */}
              <div>
                <label className="block text-slate-500 text-xs font-semibold mb-2">Shopee Affiliate Link</label>
                <input
                  type="url"
                  required
                  placeholder="https://shope.ee/..."
                  value={prodAffLink}
                  onChange={(e) => setProdAffLink(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div className="space-y-4">
              {/* Price, commission and calculated cashback */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-2">Giá bán gốc (VNĐ)</label>
                  <input
                    type="number"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-2">Tiền hoa hồng (VNĐ)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={prodCommission}
                    onChange={(e) => setProdCommission(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-2">Tỷ lệ hoàn trả (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={prodCashbackPercent}
                    onChange={(e) => setProdCashbackPercent(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-2">Tiền hoàn trả (tự tính)</label>
                  <div className="w-full bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl text-emerald-600 text-sm font-extrabold">
                    {(Math.max(0, Number(prodCommission) || 0) * Math.min(100, Math.max(0, Number(prodCashbackPercent) || 0)) / 100).toLocaleString('vi-VN')} VNĐ
                  </div>
                </div>
              </div>

              {/* Category & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-2">Danh mục</label>
                  <select
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-2">Trạng thái hiển thị</label>
                  <select
                    value={prodStatus}
                    onChange={(e) => setProdStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                  >
                    <option value="Active">Hiện (Active)</option>
                    <option value="Inactive">Ẩn (Inactive)</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-6 justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-bold px-4 py-2.5 rounded-xl transition"
                >
                  <X className="w-4 h-4" />
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition btn-saas"
                >
                  <Save className="w-4 h-4" />
                  Lưu sản phẩm
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Categories & Products Panel */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Manage Categories */}
        <div className="w-full lg:w-1/3 bg-white border border-slate-200/60 p-6 rounded-2xl space-y-6 h-fit shadow-soft">
          <h3 className="text-slate-800 font-bold text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <Tag className="w-5 h-5 text-blue-500" />
            Danh mục sản phẩm
          </h3>
          
          {/* Add Category Form */}
          <form onSubmit={handleCreateCategory} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Tên danh mục mới"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
            <button
              type="submit"
              className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 p-2.5 rounded-xl transition btn-saas"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {/* Categories List */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/60">
                <span className="text-sm font-semibold text-slate-700">{cat.name}</span>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Manage Products List */}
        <div className="w-full lg:w-2/3 bg-white border border-slate-200/60 p-6 rounded-2xl space-y-6 shadow-soft">
          <h3 className="text-slate-800 font-bold text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <ListPlus className="w-5 h-5 text-blue-500" />
            Danh sách sản phẩm hoàn tiền
          </h3>

          <div className="overflow-x-auto">
            {products.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">Chưa có sản phẩm nào được tạo.</div>
            ) : (
              <table className="w-full text-left text-sm border-collapse table-saas">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 text-xs">
                    <th className="pb-3 font-bold uppercase tracking-wider">Ảnh</th>
                    <th className="pb-3 font-bold uppercase tracking-wider">Thông tin</th>
                    <th className="pb-3 font-bold uppercase tracking-wider">Hoàn tiền</th>
                    <th className="pb-3 font-bold uppercase tracking-wider">Trạng thái</th>
                    <th className="pb-3 font-bold uppercase tracking-wider text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100 text-slate-700">
                      <td className="py-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&auto=format&fit=crop&q=60';
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-3 pr-4 max-w-[220px]">
                        <div className="font-bold truncate text-slate-800" title={p.name}>{p.name}</div>
                        <div className="text-slate-400 text-[10px] font-semibold">{p.categoryName} • {p.price.toLocaleString('vi-VN')}đ</div>
                      </td>
                      <td className="py-3 font-extrabold text-emerald-600">
                        {p.cashbackAmount.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-3">
                        {p.status === 'Active' ? (
                          <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Hiện</span>
                        ) : (
                          <span className="text-slate-500 bg-slate-100 border border-slate-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Ẩn</span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditForm(p)}
                            className="text-slate-400 hover:text-slate-800 p-1.5 rounded hover:bg-slate-100 transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded hover:bg-slate-100 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;
