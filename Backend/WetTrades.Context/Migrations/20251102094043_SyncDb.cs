using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class SyncDb : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEH5CwZX46A79QRjmg6nnRDG7dRXe0zOxnBmr/Bci91mm6OEFLQezG9vQ7Tult7lgrg==", new DateTime(2025, 11, 1, 19, 29, 21, 472, DateTimeKind.Utc).AddTicks(7184), new DateTime(2025, 11, 1, 19, 29, 21, 472, DateTimeKind.Utc).AddTicks(7187) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEBaWSQ7UGlm9MwCInvQqfibSwZgmUHlY6xr1fwM6HxzDXz11qOwiBoZvqzwiaNX5TA==", new DateTime(2025, 11, 1, 19, 29, 21, 472, DateTimeKind.Utc).AddTicks(7200), new DateTime(2025, 11, 1, 19, 29, 21, 472, DateTimeKind.Utc).AddTicks(7200) });
        }
    }
}
