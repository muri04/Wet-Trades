using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class SubcontractorModelUpdate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "secondaryphone",
                table: "Subcontractors",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEE92j0phSUW8Db519CEVaFnhe3FLTuiL2Rg+dzVTu3LMluwKJixYy9PNY+e9kDXhCA==", new DateTime(2026, 2, 1, 6, 14, 42, 570, DateTimeKind.Utc).AddTicks(7220), new DateTime(2026, 2, 1, 6, 14, 42, 570, DateTimeKind.Utc).AddTicks(7222) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEHALzXN2W47ysnGp35gh+XoGUdjExzM0CiOiN40Acpmy4r6jr6Sg0KaEYj+sLCiGWA==", new DateTime(2026, 2, 1, 6, 14, 42, 570, DateTimeKind.Utc).AddTicks(7226), new DateTime(2026, 2, 1, 6, 14, 42, 570, DateTimeKind.Utc).AddTicks(7226) });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "secondaryphone",
                table: "Subcontractors");

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEPcEqo6MHbF6G0TY96lpKIfn94p6Qjs0LWPhU2UHZHItgC+hXL3JFz6nqwk4S3M8Ww==", new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9990), new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9993) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAECN27X0HHBesdG79jHyNlVVLVjXSsNgphoaqII+QRcd34Ro5jj1x3fs4iGlXuQSUuw==", new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9997), new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9997) });
        }
    }
}
