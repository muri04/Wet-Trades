using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class UserUpdate03 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_User_Role_RoleID",
                table: "User");

            migrationBuilder.DropIndex(
                name: "IX_User_RoleID",
                table: "User");

            migrationBuilder.DropColumn(
                name: "RoleID",
                table: "User");

            migrationBuilder.AddColumn<string>(
                name: "avatar",
                table: "User",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "createdAt",
                table: "User",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "department",
                table: "User",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "name",
                table: "User",
                type: "nvarchar(max)",
                maxLength: 255,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "phone",
                table: "User",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "role",
                table: "User",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "status",
                table: "User",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "avatar", "createdAt", "department", "lastLogin", "name", "phone", "role", "status" },
                values: new object[] { "AQAAAAIAAYagAAAAEPcEqo6MHbF6G0TY96lpKIfn94p6Qjs0LWPhU2UHZHItgC+hXL3JFz6nqwk4S3M8Ww==", "", new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9990), "Management", new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9993), "Test Administrator", "555-0001", "Admin", "Active" });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "avatar", "createdAt", "department", "lastLogin", "name", "phone", "role", "status" },
                values: new object[] { "AQAAAAIAAYagAAAAECN27X0HHBesdG79jHyNlVVLVjXSsNgphoaqII+QRcd34Ro5jj1x3fs4iGlXuQSUuw==", "", new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9997), "Operations", new DateTime(2025, 12, 6, 8, 44, 19, 125, DateTimeKind.Utc).AddTicks(9997), "Test User", "555-0002", "User", "Active" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "avatar",
                table: "User");

            migrationBuilder.DropColumn(
                name: "createdAt",
                table: "User");

            migrationBuilder.DropColumn(
                name: "department",
                table: "User");

            migrationBuilder.DropColumn(
                name: "name",
                table: "User");

            migrationBuilder.DropColumn(
                name: "phone",
                table: "User");

            migrationBuilder.DropColumn(
                name: "role",
                table: "User");

            migrationBuilder.DropColumn(
                name: "status",
                table: "User");

            migrationBuilder.AddColumn<int>(
                name: "RoleID",
                table: "User",
                type: "int",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "RoleID", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEBTNPZm8iZIrPdyXGBZ7Ua1MF77FF5okIfpnQIuQhA/o0YR/2aqLwAlau2LUIcKvRg==", null, new DateTime(2025, 12, 6, 7, 57, 48, 960, DateTimeKind.Utc).AddTicks(3253) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "RoleID", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAENr9yR8UOuKLrUJRLV43ZW0lmhuIQ2ktFzX0N9sH2Z7pDilNxORWCCDcdwKbjf9SRg==", null, new DateTime(2025, 12, 6, 7, 57, 48, 960, DateTimeKind.Utc).AddTicks(3256) });

            migrationBuilder.CreateIndex(
                name: "IX_User_RoleID",
                table: "User",
                column: "RoleID");

            migrationBuilder.AddForeignKey(
                name: "FK_User_Role_RoleID",
                table: "User",
                column: "RoleID",
                principalTable: "Role",
                principalColumn: "ID");
        }
    }
}
