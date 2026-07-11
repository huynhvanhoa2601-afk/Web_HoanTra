using System;
using System.ComponentModel.DataAnnotations;

namespace WebHoanTra.Api.Models
{
    public class Order
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }

        public int ProductId { get; set; }
        public Product? Product { get; set; }

        // Giá trị hoàn tiền tại thời điểm khách tạo đơn, dùng để lưu tương thích dữ liệu cũ.
        [Range(typeof(decimal), "0", "79228162514264337593543950335")]
        public decimal Cashback { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335")]
        public decimal OriginalAmount { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335")]
        public decimal RefundAmount { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "Pending";

        public DateTime ClickTime { get; set; } = DateTime.UtcNow;

        public DateTime? ApprovedAt { get; set; }

    }
}
