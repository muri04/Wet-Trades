using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class afterSomeEdit : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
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
    }
}
