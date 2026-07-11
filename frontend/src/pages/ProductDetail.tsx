import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { ArrowLeft, Tag, ShoppingCart, Percent, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import OrderConfirmationModal from '../components/OrderConfirmationModal';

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

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showOrderConfirmation, setShowOrderConfirmation] = useState(false);
  
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { addItem, removeItem, isInCart } = useCart();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/product/${id}`);
      setProduct(res.data);
    } catch (err) {
      setError('Sản phẩm không tồn tại hoặc đã bị ẩn.');
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (!product) return;
    
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Bạn cần đăng nhập để được ghi nhận hoàn tiền!' } });
      return;
    }
    setShowOrderConfirmation(true);
  };

  const confirmOrder = async () => {
    if (!product) return;
    setShowOrderConfirmation(false);

    const shopeeTab = window.open('', '_blank');

    try {
      const res = await API.post(`/order/click/${product.id}`);
      removeItem(product.id);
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
        window.open(product.affiliateLink, '_blank');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-slate-500 text-sm font-medium">Đang tải thông tin sản phẩm...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in">
        <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-800">Lỗi tải sản phẩm</h2>
        <p className="text-slate-500">{error || 'Có lỗi xảy ra'}</p>
        <Link to="/" className="inline-flex items-center gap-2 text-blue-600 font-bold hover:underline">
          <ArrowLeft className="w-4 h-4" /> Quay lại trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Back Link */}
      <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold transition text-sm">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách sản phẩm
      </Link>

      {/* Detail Block */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 sm:p-10 shadow-lg flex flex-col md:flex-row gap-8 lg:gap-12">
        {/* Product Image */}
        <div className="w-full md:w-1/2 aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/60">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop&q=60';
            }}
          />
        </div>

        {/* Product Info */}
        <div className="w-full md:w-1/2 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="inline-block bg-slate-100 text-xs text-slate-600 font-bold px-3 py-1.5 rounded-full border border-slate-200/40">
              {product.categoryName}
            </span>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {product.name}
            </h1>

            {/* Price Information */}
            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-bold text-slate-400 line-through">
                {product.price.toLocaleString('vi-VN')}đ
              </span>
              <span className="text-xs text-slate-500 font-medium">Giá thanh toán gốc tại Shopee</span>
            </div>

            {/* Cashback Showcase */}
            <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl space-y-2.5">
              <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Percent className="w-4 h-4 text-emerald-500" />
                Số tiền hoàn trả độc quyền:
              </span>
              <div className="text-3xl font-black text-emerald-600">
                {product.cashbackAmount.toLocaleString('vi-VN')}đ
              </div>
              <p className="text-[11px] text-slate-500 leading-normal font-medium">
                (*) Sau khi mua hàng, bạn sẽ nhận được số tiền hoàn trả này vào ví của bạn trên website sau khi Admin kiểm tra và duyệt đơn hàng.
              </p>
            </div>
          </div>

          {/* Action and Notes */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            <button
              onClick={handleBuyNow}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-blue-500/10 transition btn-saas flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>MUA NGAY QUA SHOPEE</span>
            </button>
            <button onClick={() => addItem(product)} disabled={isInCart(product.id)} className="w-full py-2.5 border border-blue-200 text-blue-600 hover:bg-blue-50 disabled:text-slate-400 disabled:border-slate-200 font-bold text-sm rounded-2xl transition">
              {isInCart(product.id) ? 'ĐÃ CÓ TRONG GIỎ' : 'THÊM VÀO GIỎ HÀNG'}
            </button>

            {/* Verification guarantees */}
            <div className="flex items-center gap-2 text-xs text-slate-500 justify-center font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Bảo mật giao dịch & Hoàn tiền tự động uy tín</span>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions Accordion */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-6 space-y-4 shadow-soft">
        <h3 className="text-slate-800 font-bold text-base">Hướng dẫn nhận hoàn tiền</h3>
        <ol className="list-decimal list-inside text-sm text-slate-600 space-y-3 leading-relaxed font-medium">
          <li>Nhấn nút <strong className="text-blue-600 font-bold">MUA NGAY QUA SHOPEE</strong> để được ghi nhận lượt mua hàng.</li>
          <li>Hệ thống chuyển hướng bạn đến ứng dụng Shopee để thanh toán đơn hàng.</li>
          <li>Đặt mua và thanh toán đơn hàng như bình thường trên Shopee (không đổi trình duyệt/thiết bị).</li>
          <li>Đợi khoảng 24 - 48h để hệ thống cập nhật đối soát, sau đó tiền hoàn trả sẽ tự động cộng vào Ví của bạn.</li>
          <li>Khi số dư ví đạt tối thiểu **10.000đ**, bạn có thể gửi yêu cầu rút tiền mặt về tài khoản ngân hàng của bạn bất cứ lúc nào!</li>
        </ol>
      </div>
      <OrderConfirmationModal open={showOrderConfirmation} onCancel={() => setShowOrderConfirmation(false)} onConfirm={confirmOrder} />
    </div>
  );
};

export default ProductDetail;
