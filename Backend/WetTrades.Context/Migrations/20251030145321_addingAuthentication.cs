using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class addingAuthentication : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEKvY2eEQDIqmkU+TOnOCTcytPpWk7JbqsSKnEGZZhQ96beExSOqRVK9QH8PoYpiPkA==", new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2285), new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2287) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEGQpEN0tynGJGGYy7mV6QcX3J8ingHdkzO9pFCr7DyYsVQN91LK+o8aQbSXdAiDwYQ==", new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2291), new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2291) });
        }
    }
}
