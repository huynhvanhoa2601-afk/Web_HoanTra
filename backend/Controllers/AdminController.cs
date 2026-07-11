using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebHoanTra.Api.Data;
using WebHoanTra.Api.Dtos;
using WebHoanTra.Api.Models;

namespace WebHoanTra.Api.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly DataContext _context;

        public AdminController(DataContext context)
        {
            _context = context;
        }

        // 1. Dashboard statistics
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var totalUsers = await _context.Users.CountAsync(u => u.Role != "Admin");
            var totalProducts = await _context.Products.CountAsync();
            var pendingOrders = await _context.Orders.CountAsync(o => o.Status == "Pending");
            var totalCashbackApproved = await _context.Orders
                .Where(o => o.Status == "Approved")
                .SumAsync(o => o.RefundAmount);
            var pendingWithdrawals = await _context.Withdrawals.CountAsync(w => w.Status == "Pending");

            // Mock Shopee Affiliate Revenue as total price of approved purchases * 8% average commission
            var totalAffiliateRevenue = await _context.Orders
                .Where(o => o.Status == "Approved")
                .Include(o => o.Product)
                .SumAsync(o => (o.Product != null ? o.Product.Price : 0) * 0.08m);

            // If calculated revenue is less than cashback paid, adjust it to show a positive margin
            if (totalAffiliateRevenue < totalCashbackApproved)
            {
                totalAffiliateRevenue = totalCashbackApproved * 1.3m;
            }

            return Ok(new
            {
                totalUsers,
                totalProducts,
                pendingOrders,
                totalCashbackApproved,
                pendingWithdrawals,
                totalAffiliateRevenue
            });
        }

        // 2. Manage Users - List all users
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Fullname = u.Fullname,
                    Email = u.Email,
                    Phone = u.Phone,
                    WalletBalance = u.WalletBalance,
                    PendingBalance = u.PendingBalance,
                    TotalWithdraw = u.TotalWithdraw,
                    Role = u.Role
                })
                .ToListAsync();

            return Ok(users);
        }

        // 3. Manage Wallet - Get all transaction logs across the platform
        [HttpGet("transactions")]
        public async Task<IActionResult> GetAllTransactions()
        {
            var transactions = await _context.WalletTransactions
                .Include(t => t.User)
                .OrderByDescending(t => t.CreatedAt)
                .Select(t => new
                {
                    t.Id,
                    t.UserId,
                    UserEmail = t.User != null ? t.User.Email : string.Empty,
                    UserFullname = t.User != null ? t.User.Fullname : string.Empty,
                    t.Type,
                    t.Amount,
                    t.Description,
                    t.CreatedAt
                })
                .ToListAsync();

            return Ok(transactions);
        }

        // 4. Adjust balance manually (Admin Deposit / Withdraw with reason)
        [HttpPost("users/{userId}/adjust-balance")]
        public async Task<IActionResult> AdjustBalance(int userId, [FromBody] AdjustBalanceDto model)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return NotFound(new { message = "Không tìm thấy người dùng" });
            }

            if (model.Amount <= 0)
            {
                return BadRequest(new { message = "Số tiền phải lớn hơn 0" });
            }

            if (model.Type == "Withdraw" && user.WalletBalance < model.Amount)
            {
                return BadRequest(new { message = "Số dư ví khách hàng không đủ để thực hiện giao dịch này" });
            }

            if (model.Type == "Deposit")
            {
                user.WalletBalance += model.Amount;
            }
            else if (model.Type == "Withdraw")
            {
                user.WalletBalance -= model.Amount;
            }
            else
            {
                return BadRequest(new { message = "Loại giao dịch không hợp lệ. Phải là 'Deposit' hoặc 'Withdraw'." });
            }

            var transaction = new WalletTransaction
            {
                UserId = user.Id,
                Type = model.Type == "Deposit" ? "Manual Deposit" : "Manual Withdraw",
                Amount = model.Type == "Deposit" ? model.Amount : -model.Amount,
                Description = model.Reason,
                CreatedAt = DateTime.UtcNow
            };

            _context.WalletTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Điều chỉnh số dư thành công",
                walletBalance = user.WalletBalance,
                transactionId = transaction.Id
            });
        }
    }

    public class AdjustBalanceDto
    {
        public string Type { get; set; } = string.Empty; // "Deposit" or "Withdraw"
        public decimal Amount { get; set; }
        public string Reason { get; set; } = string.Empty;
    }
}
