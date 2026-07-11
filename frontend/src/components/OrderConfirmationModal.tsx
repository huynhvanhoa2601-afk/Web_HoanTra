import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

interface OrderConfirmationModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({ open, onCancel, onConfirm }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="order-confirmation-title">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl animate-fade-in">
        <div className="flex items-start justify-between bg-amber-50 px-6 py-5 border-b border-amber-100">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-amber-100 p-2.5 text-amber-600"><AlertTriangle className="w-6 h-6" /></div>
            <div><p className="text-xs font-extrabold uppercase tracking-widest text-amber-600">Lưu ý</p><h2 id="order-confirmation-title" className="text-lg font-extrabold text-slate-800">Xác nhận đặt hàng</h2></div>
          </div>
          <button onClick={onCancel} className="rounded-xl p-2 text-slate-400 hover:bg-white hover:text-slate-700" aria-label="Đóng"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3 px-6 py-5 text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-700">Vui lòng kiểm tra kỹ trước khi tiếp tục:</p>
          <div className="space-y-2.5">
            {[
              'Sản phẩm sẽ được xóa khỏi Giỏ hàng sau khi đặt.',
              'Đơn hàng được tạo với trạng thái Chờ xác nhận.',
              'Bạn cần thanh toán thành công trên Shopee để đơn được xử lý.'
            ].map(note => <div key={note} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /><span>{note}</span></div>)}
          </div>
        </div>
        <div className="flex gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onCancel} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">Hủy</button>
          <button onClick={onConfirm} className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700">Xác nhận đặt hàng</button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationModal;
