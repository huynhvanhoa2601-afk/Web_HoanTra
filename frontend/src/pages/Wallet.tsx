import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Send, AlertCircle, CheckCircle } from 'lucide-react';

interface Transaction {
  id: number;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
}

interface Withdrawal {
  id: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  amount: number;
  status: string;
  createdAt: string;
}

const Wallet: React.FC = () => {
  const { user, updateUserStats } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  
  const [bankName, setBankName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  
  const [activeTab, setActiveTab] = useState<'transactions' | 'withdrawals'>('transactions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      const [statsRes, transRes, withdrawsRes] = await Promise.all([
        API.get('/wallet/stats'),
        API.get('/wallet/transactions'),
        API.get('/wallet/my-withdrawals')
      ]);
      
      updateUserStats(statsRes.data);
      setTransactions(transRes.data);
      setWithdrawals(withdrawsRes.data);
    } catch (err) {
      console.error('Lỗi khi tải thông tin ví', err);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const withdrawAmount = parseFloat(amount);
    if (isNaN(withdrawAmount) || withdrawAmount < 10000) {
      setError('Số tiền rút tối thiểu là 10.000đ.');
      setLoading(false);
      return;
    }

    try {
      const res = await API.post('/wallet/withdraw', {
        bankName,
        accountName,
        accountNumber,
        amount: withdrawAmount
      });

      setSuccess(res.data.message || 'Gửi yêu cầu rút tiền thành công!');
      setAmount('');
      await fetchWalletData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể thực hiện yêu cầu rút tiền.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Page Title */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
        <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
          <WalletIcon className="w-5 h-5" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Ví của tôi</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Wallet Balance */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 relative overflow-hidden shadow-soft">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Số dư khả dụng</span>
            <div className="text-3xl font-black text-blue-600">
              {user?.walletBalance.toLocaleString('vi-VN')}đ
            </div>
            <p className="text-[10px] text-slate-500 font-medium">Số tiền hoàn trả có thể yêu cầu rút về ngân hàng.</p>
          </div>
          <div className="absolute top-5 right-5 bg-blue-50 p-2.5 rounded-xl text-blue-600 border border-blue-100/50">
            <WalletIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Pending Balance */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 relative overflow-hidden shadow-soft">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Đang chờ duyệt</span>
            <div className="text-3xl font-black text-orange-500">
              {user?.pendingBalance.toLocaleString('vi-VN')}đ
            </div>
            <p className="text-[10px] text-slate-500 font-medium">Tiền hoàn của đơn hàng đang đối soát.</p>
          </div>
          <div className="absolute top-5 right-5 bg-orange-50 p-2.5 rounded-xl text-orange-500 border border-orange-100/50">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        {/* Total Withdrawn */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 relative overflow-hidden shadow-soft">
          <div className="space-y-1">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Đã rút thành công</span>
            <div className="text-3xl font-black text-slate-700">
              {user?.totalWithdraw.toLocaleString('vi-VN')}đ
            </div>
            <p className="text-[10px] text-slate-500 font-medium">Tổng tiền đã được chuyển khoản ngân hàng thành công.</p>
          </div>
          <div className="absolute top-5 right-5 bg-slate-100 p-2.5 rounded-xl text-slate-600 border border-slate-200/40">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Withdrawal Form */}
        <div className="w-full lg:w-2/5 bg-white border border-slate-200/60 p-6 rounded-2xl space-y-6 h-fit shadow-soft">
          <h3 className="text-slate-800 font-bold text-base border-b border-slate-100 pb-3 flex items-center gap-2">
            <Send className="w-4 h-4 text-blue-600" />
            Yêu cầu rút tiền mặt
          </h3>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded-lg flex items-center gap-2 text-xs font-semibold">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            {/* Bank Name */}
            <div>
              <label className="block text-slate-500 text-xs font-bold mb-1.5 pl-0.5">Ngân hàng</label>
              <input
                type="text"
                required
                placeholder="VD: Vietcombank, Techcombank..."
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>

            {/* Account Number */}
            <div>
              <label className="block text-slate-500 text-xs font-bold mb-1.5 pl-0.5">Số tài khoản</label>
              <input
                type="text"
                required
                placeholder="Nhập số tài khoản ngân hàng"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>

            {/* Account Name */}
            <div>
              <label className="block text-slate-500 text-xs font-bold mb-1.5 pl-0.5">Tên chủ tài khoản (Viết hoa không dấu)</label>
              <input
                type="text"
                required
                placeholder="VD: NGUYEN VAN A"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>

            {/* Amount */}
            <div>
              <label className="block text-slate-500 text-xs font-bold mb-1.5 pl-0.5">Số tiền muốn rút (VNĐ)</label>
              <input
                type="number"
                required
                min="10000"
                placeholder="Tối thiểu 10.000đ"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading || (user?.walletBalance ?? 0) < 10000}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition shadow-md shadow-blue-500/10 disabled:opacity-50 disabled:cursor-not-allowed btn-saas"
            >
              {loading ? 'Đang gửi yêu cầu...' : 'Yêu cầu rút tiền'}
            </button>
          </form>
        </div>

        {/* History Area */}
        <div className="w-full lg:w-3/5 bg-white border border-slate-200/60 p-6 rounded-2xl space-y-6 shadow-soft">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`pb-3 px-4 font-bold text-sm border-b-2 transition ${
                activeTab === 'transactions'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Biến động số dư
            </button>
            <button
              onClick={() => setActiveTab('withdrawals')}
              className={`pb-3 px-4 font-bold text-sm border-b-2 transition ${
                activeTab === 'withdrawals'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Yêu cầu rút tiền
            </button>
          </div>

          {/* Transactions Tab Content */}
          {activeTab === 'transactions' && (
            <div className="overflow-x-auto">
              {transactions.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">Chưa có giao dịch ví nào phát sinh.</div>
              ) : (
                <table className="w-full text-left text-sm border-collapse table-saas">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-xs">
                      <th className="pb-3 font-bold uppercase tracking-wider">Thời gian</th>
                      <th className="pb-3 font-bold uppercase tracking-wider">Mô tả</th>
                      <th className="pb-3 font-bold uppercase tracking-wider text-right">Số tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t.id} className="border-b border-slate-100 text-slate-700">
                        <td className="py-3.5 text-slate-400 text-xs whitespace-nowrap font-medium">
                          {new Date(t.createdAt).toLocaleDateString('vi-VN')} {new Date(t.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3.5 max-w-[200px] truncate font-semibold" title={t.description}>
                          {t.description}
                        </td>
                        <td className={`py-3.5 text-right font-extrabold ${t.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.amount >= 0 ? '+' : ''}{t.amount.toLocaleString('vi-VN')}đ
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Withdrawals Tab Content */}
          {activeTab === 'withdrawals' && (
            <div className="overflow-x-auto">
              {withdrawals.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">Bạn chưa gửi yêu cầu rút tiền nào.</div>
              ) : (
                <table className="w-full text-left text-sm border-collapse table-saas">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-xs">
                      <th className="pb-3 font-bold uppercase tracking-wider">Thời gian</th>
                      <th className="pb-3 font-bold uppercase tracking-wider">Ngân hàng / Số TK</th>
                      <th className="pb-3 font-bold uppercase tracking-wider">Số tiền</th>
                      <th className="pb-3 font-bold uppercase tracking-wider text-right">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withdrawals.map((w) => (
                      <tr key={w.id} className="border-b border-slate-100 text-slate-700">
                        <td className="py-3.5 text-slate-400 text-xs whitespace-nowrap font-medium">
                          {new Date(w.createdAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="py-3.5">
                          <div className="font-bold text-slate-800 text-xs">{w.bankName}</div>
                          <div className="text-slate-400 text-[10px] font-bold font-mono">{w.accountNumber}</div>
                        </td>
                        <td className="py-3.5 font-extrabold">
                          {w.amount.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-3.5 text-right">
                          {w.status === 'Approved' ? (
                            <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Thành công</span>
                          ) : w.status === 'Rejected' ? (
                            <span className="text-rose-600 bg-rose-50 border border-rose-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Từ chối</span>
                          ) : (
                            <span className="text-amber-600 bg-amber-50 border border-amber-200 text-[10px] px-2.5 py-0.5 rounded-full font-bold">Chờ duyệt</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wallet;
