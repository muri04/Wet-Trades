using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class SyncDb02 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEMmtidCtNaWKSGUu2efSQfTbPD0wIU63s5F4MYLiXSZpsv8+l5t8L72dR4DtI2u7MA==", new DateTime(2025, 11, 2, 9, 57, 9, 531, DateTimeKind.Utc).AddTicks(6400), new DateTime(2025, 11, 2, 9, 57, 9, 531, DateTimeKind.Utc).AddTicks(6402) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEIDneictsgq/maHU6avF/j/14qF9YyvfTTvpwmHY8hMb9JzWtOwu3hKdVRDdrxUS0A==", new DateTime(2025, 11, 2, 9, 57, 9, 531, DateTimeKind.Utc).AddTicks(6406), new DateTime(2025, 11, 2, 9, 57, 9, 531, DateTimeKind.Utc).AddTicks(6406) });
        }
    }
}
