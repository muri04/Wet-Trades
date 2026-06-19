using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class FixProjectGuid : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Responsibilities",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    category = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Responsibilities", x => x.ID);
                });

            migrationBuilder.CreateTable(
                name: "Subcontracts",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    parentSubcontractId = table.Column<int>(type: "int", nullable: true),
                    projectId = table.Column<int>(type: "int", nullable: true),
                    subcontractorId = table.Column<int>(type: "int", nullable: true),
                    contractNumber = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    totalValue = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: true),
                    startDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    endDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    dateOfIssuing = table.Column<DateTime>(type: "datetime2", nullable: true),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    contractType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    addendumNumber = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    pdfUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Subcontracts", x => x.ID);
                    table.ForeignKey(
                        name: "FK_Subcontracts_Projects_projectId",
                        column: x => x.projectId,
                        principalTable: "Projects",
                        principalColumn: "ID");
                    table.ForeignKey(
                        name: "FK_Subcontracts_Subcontractors_subcontractorId",
                        column: x => x.subcontractorId,
                        principalTable: "Subcontractors",
                        principalColumn: "ID");
                    table.ForeignKey(
                        name: "FK_Subcontracts_Subcontracts_parentSubcontractId",
                        column: x => x.parentSubcontractId,
                        principalTable: "Subcontracts",
                        principalColumn: "ID");
                });

            migrationBuilder.CreateTable(
                name: "Trades",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    category = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Trades", x => x.ID);
                });

            migrationBuilder.CreateTable(
                name: "Alerts",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    projectId = table.Column<int>(type: "int", nullable: true),
                    subcontractorId = table.Column<int>(type: "int", nullable: true),
                    totalAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    thresholdAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    isRead = table.Column<bool>(type: "bit", nullable: false),
                    isDismissed = table.Column<bool>(type: "bit", nullable: false),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    subcontractID = table.Column<int>(type: "int", nullable: true)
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

            migrationBuilder.CreateTable(
                name: "SubcontractResponsibilities",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    subcontractId = table.Column<int>(type: "int", nullable: true),
                    responsibilityId = table.Column<int>(type: "int", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SubcontractResponsibilities", x => x.ID);
                    table.ForeignKey(
                        name: "FK_SubcontractResponsibilities_Responsibilities_responsibilityId",
                        column: x => x.responsibilityId,
                        principalTable: "Responsibilities",
                        principalColumn: "ID");
                    table.ForeignKey(
                        name: "FK_SubcontractResponsibilities_Subcontracts_subcontractId",
                        column: x => x.subcontractId,
                        principalTable: "Subcontracts",
                        principalColumn: "ID");
                });

            migrationBuilder.CreateTable(
                name: "TradeItems",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    tradeId = table.Column<int>(type: "int", nullable: true),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    unit = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TradeItems", x => x.ID);
                    table.ForeignKey(
                        name: "FK_TradeItems_Trades_tradeId",
                        column: x => x.tradeId,
                        principalTable: "Trades",
                        principalColumn: "ID");
                });

            migrationBuilder.CreateTable(
                name: "SubcontractTradeItems",
                columns: table => new
                {
                    ID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    subcontractId = table.Column<int>(type: "int", nullable: true),
                    tradeItemId = table.Column<int>(type: "int", nullable: true),
                    quantity = table.Column<decimal>(type: "decimal(18,4)", precision: 18, scale: 4, nullable: true),
                    unitPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: true),
                    totalPrice = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: true),
                    wastagePercentage = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    createdAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SubcontractTradeItems", x => x.ID);
                    table.ForeignKey(
                        name: "FK_SubcontractTradeItems_Subcontracts_subcontractId",
                        column: x => x.subcontractId,
                        principalTable: "Subcontracts",
                        principalColumn: "ID");
                    table.ForeignKey(
                        name: "FK_SubcontractTradeItems_TradeItems_tradeItemId",
                        column: x => x.tradeItemId,
                        principalTable: "TradeItems",
                        principalColumn: "ID");
                });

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

            migrationBuilder.CreateIndex(
                name: "IX_SubcontractResponsibilities_responsibilityId",
                table: "SubcontractResponsibilities",
                column: "responsibilityId");

            migrationBuilder.CreateIndex(
                name: "IX_SubcontractResponsibilities_subcontractId",
                table: "SubcontractResponsibilities",
                column: "subcontractId");

            migrationBuilder.CreateIndex(
                name: "IX_Subcontracts_parentSubcontractId",
                table: "Subcontracts",
                column: "parentSubcontractId");

            migrationBuilder.CreateIndex(
                name: "IX_Subcontracts_projectId",
                table: "Subcontracts",
                column: "projectId");

            migrationBuilder.CreateIndex(
                name: "IX_Subcontracts_subcontractorId",
                table: "Subcontracts",
                column: "subcontractorId");

            migrationBuilder.CreateIndex(
                name: "IX_SubcontractTradeItems_subcontractId",
                table: "SubcontractTradeItems",
                column: "subcontractId");

            migrationBuilder.CreateIndex(
                name: "IX_SubcontractTradeItems_tradeItemId",
                table: "SubcontractTradeItems",
                column: "tradeItemId");

            migrationBuilder.CreateIndex(
                name: "IX_TradeItems_tradeId",
                table: "TradeItems",
                column: "tradeId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Alerts");

            migrationBuilder.DropTable(
                name: "SubcontractResponsibilities");

            migrationBuilder.DropTable(
                name: "SubcontractTradeItems");

            migrationBuilder.DropTable(
                name: "Responsibilities");

            migrationBuilder.DropTable(
                name: "Subcontracts");

            migrationBuilder.DropTable(
                name: "TradeItems");

            migrationBuilder.DropTable(
                name: "Trades");
        }
    }
}
