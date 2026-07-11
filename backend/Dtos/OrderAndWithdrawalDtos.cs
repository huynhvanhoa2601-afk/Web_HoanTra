using System;
using System.ComponentModel.DataAnnotations;

namespace WebHoanTra.Api.Dtos
{
    public class OrderDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserEmail { get; set; } = string.Empty;
        public string UserFullname { get; set; } = string.Empty;
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string ProductImage { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal Cashback { get; set; }
        public decimal RefundAmount { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime ClickTime { get; set; }
        public DateTime? ApprovedAt { get; set; }
    }

    public class UpdateOrderRefundDto
    {
        [Range(typeof(decimal), "0", "79228162514264337593543950335", ErrorMessage = "Giá trị đơn hàng không được âm")]
        public decimal OriginalAmount { get; set; }
    }

    public class WithdrawRequestDto
    {
        [Required]
        [MaxLength(100)]
        public string BankName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string AccountName { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string AccountNumber { get; set; } = string.Empty;

        [Range(10000, double.MaxValue, ErrorMessage = "Số tiền rút tối thiểu là 10.000đ")]
        public decimal Amount { get; set; }
    }

    public class WithdrawalDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserEmail { get; set; } = string.Empty;
        public string UserFullname { get; set; } = string.Empty;
        public string UserPhone { get; set; } = string.Empty;
        public string BankName { get; set; } = string.Empty;
        public string AccountName { get; set; } = string.Empty;
        public string AccountNumber { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
