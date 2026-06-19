using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class SyncDb01 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEEtmqUfJqjTpfb0AdEAkgKH5OGjbQBYqTZ9W5ujQ9LBQ1Kq9HGrYCP4hS/QOquLW2g==", new DateTime(2025, 11, 2, 9, 40, 42, 841, DateTimeKind.Utc).AddTicks(3608), new DateTime(2025, 11, 2, 9, 40, 42, 841, DateTimeKind.Utc).AddTicks(3611) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEJaMdDGY6M5rwQpBbRQR1PsM4drWR2gmzpelA6+15YcmICPwnzca2eRRSxq4ZbQzaA==", new DateTime(2025, 11, 2, 9, 40, 42, 841, DateTimeKind.Utc).AddTicks(3615), new DateTime(2025, 11, 2, 9, 40, 42, 841, DateTimeKind.Utc).AddTicks(3616) });
        }
    }
}
