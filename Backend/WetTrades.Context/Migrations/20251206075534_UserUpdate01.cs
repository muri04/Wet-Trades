using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class UserUpdate01 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "avatar",
                table: "User");

            migrationBuilder.DropColumn(
                name: "name",
                table: "User");

            migrationBuilder.DropColumn(
                name: "phone",
                table: "User");

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEDYcak4S+wfo5PhfPILMm4nSWJepwDzgy9axGNRpF3/J5sM0+dGLaBPzI5C4vU2tzg==", new DateTime(2025, 12, 6, 7, 55, 34, 41, DateTimeKind.Utc).AddTicks(5898), new DateTime(2025, 12, 6, 7, 55, 34, 41, DateTimeKind.Utc).AddTicks(5902) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEIHtfvgsAv0UPTInnAeHQ1fC4odT01oduN2VN4YYm06vnEigCQgr9CshwEWzen191A==", new DateTime(2025, 12, 6, 7, 55, 34, 41, DateTimeKind.Utc).AddTicks(5904), new DateTime(2025, 12, 6, 7, 55, 34, 41, DateTimeKind.Utc).AddTicks(5905) });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "avatar",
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

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "avatar", "createdAt", "lastLogin", "name", "phone" },
                values: new object[] { "AQAAAAIAAYagAAAAECKs4hPLn72MVIrLr85FBJ8Qz4aACDpensIQwV73hH0Fkee+qoaYBEwwWM4p0nGQQA==", "", new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9932), new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9936), "Test Administrator", "555-0001" });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "avatar", "createdAt", "lastLogin", "name", "phone" },
                values: new object[] { "AQAAAAIAAYagAAAAEExacUqFrtdynOMmsrF8iyGEcG5Vqv8cnRjm0Cs8rL4xWELClZZlwjMl6e5EPoCO2Q==", "", new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9939), new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9940), "Test User", "555-0002" });
        }
    }
}
