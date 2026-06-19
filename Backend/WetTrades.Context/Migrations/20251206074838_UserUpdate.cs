using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class UserUpdate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Alerts");

            migrationBuilder.DropColumn(
                name: "department",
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
                columns: new[] { "PasswordHashed", "RoleID", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAECKs4hPLn72MVIrLr85FBJ8Qz4aACDpensIQwV73hH0Fkee+qoaYBEwwWM4p0nGQQA==", null, new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9932), new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9936) });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "RoleID", "createdAt", "lastLogin" },
                values: new object[] { "AQAAAAIAAYagAAAAEExacUqFrtdynOMmsrF8iyGEcG5Vqv8cnRjm0Cs8rL4xWELClZZlwjMl6e5EPoCO2Q==", null, new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9939), new DateTime(2025, 12, 6, 7, 48, 36, 999, DateTimeKind.Utc).AddTicks(9940) });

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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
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
                name: "department",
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

            migrationBuilder.CreateTable(
                name: "Alerts",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    projectId = table.Column<int>(type: "int", nullable: true),
                    subcontractID = table.Column<int>(type: "int", nullable: true),
                    subcontractorId = table.Column<int>(type: "int", nullable: true),
                    CreatedBy = table.Column<string>(type: "nvarchar(max)", maxLength: 64, nullable: true),
                    CreatedOn = table.Column<DateTime>(type: "datetime2(3)", nullable: true),
                    UpdatedBy = table.Column<string>(type: "nvarchar(max)", maxLength: 64, nullable: true),
                    UpdatedOn = table.Column<DateTime>(type: "datetime2(3)", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    isDismissed = table.Column<bool>(type: "bit", nullable: false),
                    isRead = table.Column<bool>(type: "bit", nullable: false),
                    message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    thresholdAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    totalAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    updatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Alerts", x => x.ID);
                    table.ForeignKey(
                        name: "FK_Alerts_Projects_projectId",
                        column: x => x.projectId,
                        principalTable: "Projects",
                        principalColumn: "ID");
                    table.ForeignKey(
                        name: "FK_Alerts_Subcontractors_subcontractorId",
                        column: x => x.subcontractorId,
                        principalTable: "Subcontractors",
                        principalColumn: "ID");
                    table.ForeignKey(
                        name: "FK_Alerts_Subcontracts_subcontractID",
                        column: x => x.subcontractID,
                        principalTable: "Subcontracts",
                        principalColumn: "ID");
                });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1,
                columns: new[] { "PasswordHashed", "createdAt", "department", "lastLogin", "role", "status" },
                values: new object[] { "AQAAAAIAAYagAAAAEOoJ/WHZ4ukhOGPZgbzF7lJp3Wv6PVsXpeRYR8J8/Kl8ZKlSYGzbNf1TAvpSb5+QVQ==", new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4091), "Management", new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4094), "Admin", "Active" });

            migrationBuilder.UpdateData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2,
                columns: new[] { "PasswordHashed", "createdAt", "department", "lastLogin", "role", "status" },
                values: new object[] { "AQAAAAIAAYagAAAAEFEYfqh81WXHfGfCyJ6n7k2+1d1KJNcpsO9Zgwk6393/zUKlBAPnrfFTJpGaMgU7ZQ==", new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4098), "Operations", new DateTime(2025, 12, 1, 13, 33, 58, 921, DateTimeKind.Utc).AddTicks(4098), "User", "Active" });

            migrationBuilder.CreateIndex(
                name: "IX_Alerts_projectId",
                table: "Alerts",
                column: "projectId");

            migrationBuilder.CreateIndex(
                name: "IX_Alerts_subcontractID",
                table: "Alerts",
                column: "subcontractID");

            migrationBuilder.CreateIndex(
                name: "IX_Alerts_subcontractorId",
                table: "Alerts",
                column: "subcontractorId");
        }
    }
}
