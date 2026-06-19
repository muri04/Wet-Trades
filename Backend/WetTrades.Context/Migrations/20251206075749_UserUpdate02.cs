using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class UserUpdate02 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "createdAt",
                table: "User");

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEBTNPZm8iZIrPdyXGBZ7Ua1MF77FF5okIfpnQIuQhA/o0YR/2aqLwAlau2LUIcKvRg==", new DateTime(2025, 12, 6, 7, 57, 48, 960, DateTimeKind.Utc).AddTicks(3253) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAENr9yR8UOuKLrUJRLV43ZW0lmhuIQ2ktFzX0N9sH2Z7pDilNxORWCCDcdwKbjf9SRg==", new DateTime(2025, 12, 6, 7, 57, 48, 960, DateTimeKind.Utc).AddTicks(3256) });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "createdAt",
                table: "User",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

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
    }
}
