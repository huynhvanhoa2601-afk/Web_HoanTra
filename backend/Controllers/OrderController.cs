using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebHoanTra.Api.Data;
using WebHoanTra.Api.Dtos;
using WebHoanTra.Api.Models;

namespace WebHoanTra.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly DataContext _context;

        public OrderController(DataContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return userIdClaim != null ? int.Parse(userIdClaim.Value) : 0;
        }

        // ==================== USER ENDPOINTS ====================

        [HttpPost("click/{productId}")]
        public async Task<IActionResult> RecordClick(int productId)
        {
            var userId = GetCurrentUserId();
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return Unauthorized(new { message = "Người dùng không hợp lệ" });
            }

            var pendingCount = await _context.Orders.CountAsync(o => o.UserId == userId && o.Status == "Pending");
            if (pendingCount >= 3)
            {
                return BadRequest(new { message = "Bạn đang có quá nhiều đơn hàng chờ xác nhận. Vui lòng chờ cửa hàng xử lý trước khi đặt đơn mới." });
            }

            var product = await _context.Products.FindAsync(productId);
            if (product == null)
            {
                return NotFound(new { message = "Sản phẩm không tồn tại" });
            }

            var order = new Order
            {
                UserId = userId,
                ProductId = productId,
                Cashback = product.CashbackAmount,
                OriginalAmount = product.CashbackAmount / 0.60m,
                RefundAmount = product.CashbackAmount,
                Status = "Pending",
                ClickTime = DateTime.UtcNow
            };

            user.PendingBalance += product.CashbackAmount;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Ghi nhận lượt click thành công", 
                affiliateLink = product.AffiliateLink,
                orderId = order.Id
            });
        }

        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = GetCurrentUserId();
            var orders = await _context.Orders
                .Include(o => o.Product)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.ClickTime)
                .Select(o => new OrderDto
                {
                    Id = o.Id,
                    UserId = o.UserId,
                    ProductId = o.ProductId,
                    ProductName = o.Product != null ? o.Product.Name : string.Empty,
                    ProductImage = o.Product != null ? o.Product.Image : string.Empty,
                    Price = o.Product != null ? o.Product.Price : 0,
                    Cashback = o.Cashback,
                    RefundAmount = o.RefundAmount,
                    Status = o.Status,
                    ClickTime = o.ClickTime,
                    ApprovedAt = o.ApprovedAt
                })
                .ToListAsync();

            return Ok(orders);
        }

        // ==================== ADMIN ONLY ENDPOINTS ====================

        [Authorize(Roles = "Admin")]
        [HttpGet("all")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.Product)
                .Include(o => o.User)
                .OrderByDescending(o => o.ClickTime)
                .Select(o => new OrderDto
                {
                    Id = o.Id,
                    UserId = o.UserId,
                    UserEmail = o.User != null ? o.User.Email : string.Empty,
                    UserFullname = o.User != null ? o.User.Fullname : string.Empty,
                    ProductId = o.ProductId,
                    ProductName = o.Product != null ? o.Product.Name : string.Empty,
                    ProductImage = o.Product != null ? o.Product.Image : string.Empty,
                    Price = o.Product != null ? o.Product.Price : 0,
                    Cashback = o.Cashback,
                    RefundAmount = o.RefundAmount,
                    Status = o.Status,
                    ClickTime = o.ClickTime,
                    ApprovedAt = o.ApprovedAt
                })
                .ToListAsync();

            return Ok(orders);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("approve/{id}")]
        public async Task<IActionResult> ApproveOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { message = "Đơn hàng không tồn tại" });
            }

            if (order.Status != "Pending")
            {
                return BadRequest(new { message = "Đơn hàng này đã được duyệt hoặc từ chối trước đó" });
            }

            var user = order.User;
            if (user == null)
            {
                return BadRequest(new { message = "Không tìm thấy khách hàng cho đơn này" });
            }

            order.Status = "Approved";
            order.ApprovedAt = DateTime.UtcNow;

            // Deduct from pending, add to wallet balance
            user.PendingBalance = Math.Max(0, user.PendingBalance - order.RefundAmount);
            user.WalletBalance += order.RefundAmount;

            // Log wallet transaction
            var transaction = new WalletTransaction
            {
                UserId = user.Id,
                Type = "Cashback",
                Amount = order.RefundAmount,
                Description = $"Hoàn tiền cho sản phẩm: {order.Product?.Name ?? "Sản phẩm Shopee"}",
                CreatedAt = DateTime.UtcNow
            };

            _context.WalletTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Duyệt đơn hàng thành công, đã cộng tiền vào ví khách hàng" });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("reject/{id}")]
        public async Task<IActionResult> RejectOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.User)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound(new { message = "Đơn hàng không tồn tại" });
            }

            if (order.Status != "Pending")
            {
                return BadRequest(new { message = "Đơn hàng này đã được duyệt hoặc từ chối trước đó" });
            }

            var user = order.User;
            if (user == null)
            {
                return BadRequest(new { message = "Không tìm thấy khách hàng cho đơn này" });
            }

            order.Status = "Rejected";

            // Deduct from pending balance
            user.PendingBalance = Math.Max(0, user.PendingBalance - order.RefundAmount);

            await _context.SaveChangesAsync();

            return Ok(new { message = "Đơn hàng đã bị từ chối và trừ số dư đang xử lý" });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/refund")]
        public async Task<IActionResult> UpdateRefund(int id, [FromBody] UpdateOrderRefundDto model)
        {
            var order = await _context.Orders.Include(o => o.User).FirstOrDefaultAsync(o => o.Id == id);
            if (order == null) return NotFound(new { message = "Đơn hàng không tồn tại" });
            if (order.Status != "Pending") return BadRequest(new { message = "Chỉ có thể cập nhật hoàn tiền cho đơn đang chờ xác nhận" });

            var refundAmount = decimal.Round(model.OriginalAmount * 0.60m, 0, MidpointRounding.AwayFromZero);
            var difference = refundAmount - order.RefundAmount;
            order.OriginalAmount = model.OriginalAmount;
            order.RefundAmount = refundAmount;
            order.Cashback = refundAmount;
            if (order.User != null) order.User.PendingBalance = Math.Max(0, order.User.PendingBalance + difference);

            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã cập nhật tiền hoàn trả", refundAmount });
        }
    }
}
