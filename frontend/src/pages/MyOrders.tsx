import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Calendar, Tag, ShoppingBag, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface Order {
  id: number;
  productId: number;
  productName: string;
  productImage: string;
  price: number;
  cashback: number;
  status: string;
  clickTime: string;
  approvedAt: string | null;
}

const MyOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get('/order/my-orders');
      setOrders(res.data);
    } catch (err) {
      setError('Không thể tải lịch sử đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs px-3 py-1 rounded-full font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã hoàn tiền
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 border border-rose-200 text-xs px-3 py-1 rounded-full font-bold">
            <XCircle className="w-3.5 h-3.5" />
            Bị từ chối
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 border border-amber-200 text-xs px-3 py-1 rounded-full font-bold">
            <Clock className="w-3.5 h-3.5" />
            Đang xử lý
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
        <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Đơn hàng của tôi</h1>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-400 text-sm">Đang tải lịch sử đơn hàng...</span>
        </div>
      ) : error ? (
        <div className="text-center py-20 text-rose-500 font-semibold">{error}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-slate-400 bg-white border border-dashed border-slate-200 rounded-2xl space-y-3 shadow-soft">
          <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" />
          <p className="font-semibold text-slate-500">Bạn chưa thực hiện lượt mua nào.</p>
          <p className="text-xs text-slate-400">Hãy chọn một sản phẩm ở trang chủ và bấm Mua ngay để nhận hoàn tiền mặt!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-slate-200/60 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-soft hover:shadow-md hover:border-slate-300 transition duration-200"
            >
              {/* Product Info */}
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-200/60 shrink-0">
                  <img
                    src={order.productImage}
                    alt={order.productName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&auto=format&fit=crop&q=60';
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <h4 className="text-slate-800 font-bold text-sm line-clamp-2 pr-4 leading-snug">
                    {order.productName}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400 text-xs font-semibold">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Ngày click: {new Date(order.clickTime).toLocaleDateString('vi-VN')} {new Date(order.clickTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {order.approvedAt && (
                      <span className="text-emerald-600">
                        Ngày duyệt: {new Date(order.approvedAt).toLocaleDateString('vi-VN')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status and Cashback details */}
              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t border-slate-100 md:border-none pt-3 md:pt-0 gap-4 shrink-0">
                <div className="space-y-1">
                  <div className="text-slate-400 text-xs md:text-right font-medium">Tiền hoàn trả:</div>
                  <div className="text-lg font-black text-emerald-600 md:text-right flex items-center gap-0.5">
                    <Tag className="w-4 h-4" />
                    {order.cashback.toLocaleString('vi-VN')}đ
                  </div>
                </div>
                <div>{getStatusBadge(order.status)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
