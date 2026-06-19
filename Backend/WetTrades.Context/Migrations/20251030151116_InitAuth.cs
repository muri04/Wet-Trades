using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class InitAuth : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAECvZWbuBqOaJ1by0u8kfGL5GBOWhCRmpExM6pJlUsIIQOPYB/+Pm+sDmFkf9o9qLBw==", new DateTime(2025, 10, 30, 15, 11, 15, 644, DateTimeKind.Utc).AddTicks(5395), new DateTime(2025, 10, 30, 15, 11, 15, 644, DateTimeKind.Utc).AddTicks(5399) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEHC1WxDauT3C3kWZF49xDeB1e5RZXJcY4aqXcw1RUaCNe8KQivhW8Tf/6oZ/RMfh3w==", new DateTime(2025, 10, 30, 15, 11, 15, 644, DateTimeKind.Utc).AddTicks(5405), new DateTime(2025, 10, 30, 15, 11, 15, 644, DateTimeKind.Utc).AddTicks(5406) });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEEuZuUQW12sdestMY8FFoJQ0aKiVnzhIOxr5l4Lf5rlJG+VaDT+p+7+OvVLx5aayWw==", new DateTime(2025, 10, 30, 14, 53, 18, 446, DateTimeKind.Utc).AddTicks(72), new DateTime(2025, 10, 30, 14, 53, 18, 446, DateTimeKind.Utc).AddTicks(74) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEFmb9iHBUPogoNbnScyk2XmlQyd8BaBRu6lnhA8SlkbxEN0ShN36kU/aH2IcqXBTTw==", new DateTime(2025, 10, 30, 14, 53, 18, 446, DateTimeKind.Utc).AddTicks(77), new DateTime(2025, 10, 30, 14, 53, 18, 446, DateTimeKind.Utc).AddTicks(78) });
        }
    }
}
