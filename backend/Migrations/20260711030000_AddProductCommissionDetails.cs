using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using WebHoanTra.Api.Data;

#nullable disable

namespace backend.Migrations
{
    [DbContext(typeof(DataContext))]
    [Migration("20260711030000_AddProductCommissionDetails")]
    public partial class AddProductCommissionDetails : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(name: "CommissionAmount", table: "Products", type: "TEXT", nullable: false, defaultValue: 0m);
            migrationBuilder.AddColumn<decimal>(name: "CashbackPercent", table: "Products", type: "TEXT", nullable: false, defaultValue: 60m);
            migrationBuilder.Sql("UPDATE Products SET CommissionAmount = CashbackAmount / 0.6 WHERE CommissionAmount = 0");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "CommissionAmount", table: "Products");
            migrationBuilder.DropColumn(name: "CashbackPercent", table: "Products");
        }
    }
}
