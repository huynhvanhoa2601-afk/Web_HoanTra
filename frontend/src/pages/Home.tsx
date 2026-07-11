import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { Search, Tag, ArrowRight, Star, Percent, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import OrderConfirmationModal from '../components/OrderConfirmationModal';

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
  categoryId: number;
  categoryName: string;
  status: string;
}

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingOrder, setPendingOrder] = useState<{ productId: number; affiliateLink: string } | null>(null);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { addItem, removeItem, isInCart } = useCart();

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await API.get('/product/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Lỗi khi tải danh mục', err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = '/product';
      const params: string[] = [];
      if (selectedCategory) params.push(`categoryId=${selectedCategory}`);
      if (searchTerm) params.push(`search=${encodeURIComponent(searchTerm)}`);
      
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }

      const res = await API.get(url);
      setProducts(res.data);
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm.');
    } finally {
      // Small artificial delay to showcase the premium shimmer loading skeleton
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleBuyNow = (productId: number, affiliateLink: string) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Bạn cần đăng nhập để được ghi nhận hoàn tiền!' } });
      return;
    }
    setPendingOrder({ productId, affiliateLink });
  };

  const confirmOrder = async () => {
    if (!pendingOrder) return;
    const { productId, affiliateLink } = pendingOrder;
    setPendingOrder(null);

    // Mở tab trong thao tác click của người dùng để trình duyệt không chặn popup.
    const shopeeTab = window.open('', '_blank');

    try {
      const res = await API.post(`/order/click/${productId}`);
      removeItem(productId);
      if (shopeeTab) {
        shopeeTab.location.href = res.data.affiliateLink;
        navigate('/my-orders');
      } else {
        window.location.href = res.data.affiliateLink;
      }
      window.setTimeout(() => alert('Đặt hàng thành công! Đơn hàng của bạn đang chờ xác nhận.'), 0);
    } catch (err: any) {
      shopeeTab?.close();
      if (err.response?.data?.message) {
        alert(err.response.data.message);
      } else {
        window.open(affiliateLink, '_blank');
      }
    }
  };

  // Helper component for loading state skeleton
  const SkeletonGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="bg-white border border-slate-200/60 rounded-2xl p-4 space-y-4 shadow-soft">
          <div className="aspect-square w-full rounded-xl shimmer"></div>
          <div className="space-y-2">
            <div className="h-4 w-3/4 rounded shimmer"></div>
            <div className="h-3 w-1/2 rounded shimmer"></div>
          </div>
          <div className="h-10 w-full rounded-xl shimmer mt-4"></div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-fade-in">
      
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-500 rounded-3xl p-8 sm:p-14 shadow-lg shadow-blue-500/10 text-white border border-blue-400/10">
        <div className="relative z-10 max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-1 bg-white/15 text-white text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
            Hoàn tiền Shopee Affiliate 2026
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.15]">
            Mua Sắm Shopee <br />
            Nhận Hoàn Tiền <span className="text-yellow-300">Tối Đa</span>
          </h1>
          <p className="text-blue-100 text-sm sm:text-base leading-relaxed font-medium">
            Liên kết trực tiếp với Shopee Affiliate. Click chọn sản phẩm trên CashbackShopee, mua hàng trên Shopee và nhận tiền mặt hoàn lại ví cực lớn rút thẳng về tài khoản ngân hàng!
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5 bg-white/10 px-4 py-2 rounded-xl border border-white/5">
              <Percent className="w-4 h-4 text-yellow-300" />
              <span>Giá không đổi so với Shopee</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-4 py-2 rounded-xl border border-white/5">
              <Star className="w-4 h-4 text-yellow-300 fill-current" />
              <span>Duyệt đối soát tự động 24h</span>
            </div>
          </div>
        </div>
        
        {/* Abstract shapes */}
        <div className="absolute top-1/2 right-0 transform translate-x-20 -translate-y-1/2 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white border border-slate-200/60 p-5 rounded-2xl shadow-soft">
        {/* Category List */}
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition btn-saas ${
              selectedCategory === null
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/15'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition whitespace-nowrap btn-saas ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/15'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="relative w-full md:max-w-xs">
          <input
            type="text"
            placeholder="Tìm sản phẩm hoàn tiền..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
          <button type="submit" className="absolute left-3 top-3 text-slate-400 hover:text-slate-600 transition">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Products Grid */}
      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <div className="text-center py-20 text-rose-500 font-semibold">{error}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-slate-400 bg-white border border-dashed border-slate-200 rounded-2xl">
          Chưa có sản phẩm nào thuộc danh mục này.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((prod) => (
            <div
              key={prod.id}
              onClick={() => navigate(`/product/${prod.id}`)}
              className="group bg-white border border-slate-200/60 rounded-2xl overflow-hidden shadow-card shadow-card-hover flex flex-col h-full cursor-pointer"
            >
              {/* Image box */}
              <div className="relative aspect-square w-full overflow-hidden bg-slate-50 border-b border-slate-100">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60';
                  }}
                />
                
                {/* Category label */}
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[10px] text-slate-600 font-bold px-2.5 py-1 rounded-full border border-slate-200/40">
                  {prod.categoryName}
                </span>
              </div>

              {/* Body */}
              <div className="p-4.5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-slate-800 group-hover:text-blue-600 transition-colors font-bold text-sm line-clamp-2 min-h-[40px] leading-snug">
                    {prod.name}
                  </h3>
                  
                  {/* Price */}
                  <div className="text-slate-400 text-xs font-semibold">
                    Giá gốc: <span className="line-through">{prod.price.toLocaleString('vi-VN')}đ</span>
                  </div>
                </div>

                {/* Cashback Tag & Buy button */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100/60 p-2.5 rounded-xl">
                    <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      Nhận hoàn tiền:
                    </span>
                    <span className="text-sm font-extrabold text-emerald-600">
                      {prod.cashbackAmount.toLocaleString('vi-VN')}đ
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBuyNow(prod.id, prod.affiliateLink);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition btn-saas"
                  >
                    <span>MUA NGAY</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); addItem(prod); }}
                    disabled={isInCart(prod.id)}
                    className="w-full text-xs font-bold text-blue-600 border border-blue-200 hover:bg-blue-50 disabled:text-slate-400 disabled:border-slate-200 py-2 rounded-xl transition"
                  >
                    {isInCart(prod.id) ? 'ĐÃ CÓ TRONG GIỎ' : 'THÊM VÀO GIỎ'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <OrderConfirmationModal open={pendingOrder !== null} onCancel={() => setPendingOrder(null)} onConfirm={confirmOrder} />
    </div>
  );
};

export default Home;
