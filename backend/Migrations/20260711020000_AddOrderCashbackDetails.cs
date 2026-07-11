using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Infrastructure;
using WebHoanTra.Api.Data;

#nullable disable

namespace backend.Migrations
{
    [DbContext(typeof(DataContext))]
    [Migration("20260711020000_AddOrderCashbackDetails")]
    public partial class AddOrderCashbackDetails : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(name: "OriginalAmount", table: "Orders", type: "TEXT", nullable: false, defaultValue: 0m);
            migrationBuilder.AddColumn<decimal>(name: "RefundAmount", table: "Orders", type: "TEXT", nullable: false, defaultValue: 0m);
            migrationBuilder.Sql("UPDATE Orders SET RefundAmount = Cashback WHERE RefundAmount = 0");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "OriginalAmount", table: "Orders");
            migrationBuilder.DropColumn(name: "RefundAmount", table: "Orders");
        }
    }
}
