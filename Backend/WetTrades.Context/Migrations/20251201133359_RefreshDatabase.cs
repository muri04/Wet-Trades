using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class RefreshDatabase : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEOoJ/WHZ4ukhOGPZgbzF7lJp3Wv6PVsXpeRYR8J8/Kl8ZKlSYGzbNf1TAvpSb5+QVQ==", new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4091), new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4094) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEFEYfqh81WXHfGfCyJ6n7k2+1d1KJNcpsO9Zgwk6393/zUKlBAPnrfFTJpGaMgU7ZQ==", new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4098), new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4098) });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEI/0S51ZKapuI6XmHXXCaeaSNBxuOIqIwPboVvy41EzJZQ/lHUbKeY/xYQ0l3S40jA==", new DateTime(2025, 11, 2, 10, 2, 8, 613, DateTimeKind.Utc).AddTicks(9733), new DateTime(2025, 11, 2, 10, 2, 8, 613, DateTimeKind.Utc).AddTicks(9736) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEIlQpOKnOQy8DzEZ8OLUZR+d5hmbZ7wkZMgNOxM4S5rSu069H+5Rri9ji69ijmiPZQ==", new DateTime(2025, 11, 2, 10, 2, 8, 613, DateTimeKind.Utc).AddTicks(9753), new DateTime(2025, 11, 2, 10, 2, 8, 613, DateTimeKind.Utc).AddTicks(9754) });
        }
    }
}
