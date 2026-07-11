import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2 } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import OrderConfirmationModal from '../components/OrderConfirmationModal';

const Cart: React.FC = () => {
  const { items, removeItem } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<number | null>(null);

  const order = (id: number) => {
    if (!isAuthenticated) return navigate('/login', { state: { message: 'Bạn cần đăng nhập để đặt hàng.' } });
    setPendingOrderId(id);
  };

  const confirmOrder = async () => {
    if (pendingOrderId === null) return;
    const id = pendingOrderId;
    setPendingOrderId(null);
    const shopeeTab = window.open('', '_blank');
    setLoadingId(id);
    try {
      const result = await API.post(`/order/click/${id}`);
      removeItem(id);
      if (shopeeTab) {
        shopeeTab.location.href = result.data.affiliateLink;
        navigate('/my-orders');
      } else {
        window.location.href = result.data.affiliateLink;
      }
      window.setTimeout(() => alert('Đặt hàng thành công! Đơn hàng của bạn đang chờ xác nhận.'), 0);
    } catch (error: any) {
      shopeeTab?.close();
      alert(error.response?.data?.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoadingId(null);
    }
  };

  return <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><ShoppingCart className="text-blue-600" /> Giỏ hàng</h1>
    {items.length === 0 ? <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-slate-500">Giỏ hàng đang trống. <Link className="text-blue-600 font-bold" to="/">Xem sản phẩm</Link></div> :
      <div className="space-y-3">{items.map(item => <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
        <img src={item.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
        <div className="flex-1"><div className="font-bold text-slate-800">{item.name}</div><div className="text-sm text-emerald-600 font-bold">Hoàn {item.cashbackAmount.toLocaleString('vi-VN')}đ</div></div>
        <button onClick={() => removeItem(item.id)} className="p-2 text-rose-500"><Trash2 className="w-5 h-5" /></button>
        <button disabled={loadingId !== null} onClick={() => order(item.id)} className="bg-blue-600 text-white rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50">{loadingId === item.id ? 'Đang xử lý...' : 'Đặt hàng'}</button>
      </div>)}</div>}
    <OrderConfirmationModal open={pendingOrderId !== null} onCancel={() => setPendingOrderId(null)} onConfirm={confirmOrder} />
  </div>;
};

export default Cart;
