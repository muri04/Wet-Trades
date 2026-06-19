using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace WetTrades.Context.Migrations
{
    /// <inheritdoc />
    public partial class AccessSeed : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "description",
                table: "UserRole");

            migrationBuilder.DropColumn(
                name: "roleName",
                table: "UserRole");

            migrationBuilder.InsertData(
                table: "Role",
                columns: new[] { "ID", "CreatedBy", "CreatedOn", "Name", "UpdatedBy", "UpdatedOn" },
                values: new object[,]
                {
                    { 1, null, null, "Admin", null, null },
                    { 2, null, null, "User", null, null }
                });

            migrationBuilder.InsertData(
                table: "User",
                columns: new[] { "ID", "CreatedBy", "CreatedOn", "PasswordHashed", "UpdatedBy", "UpdatedOn", "Username", "avatar", "createdAt", "department", "email", "lastLogin", "name", "phone", "role", "status" },
                values: new object[,]
                {
                    { 1, null, null, "AQAAAAIAAYagAAAAEKvY2eEQDIqmkU+TOnOCTcytPpWk7JbqsSKnEGZZhQ96beExSOqRVK9QH8PoYpiPkA==", null, null, "TestAdmin", "", new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2285), "Management", "admin@wettrades.com", new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2287), "Test Administrator", "555-0001", "Admin", "Active" },
                    { 2, null, null, "AQAAAAIAAYagAAAAEGQpEN0tynGJGGYy7mV6QcX3J8ingHdkzO9pFCr7DyYsVQN91LK+o8aQbSXdAiDwYQ==", null, null, "TestUser", "", new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2291), "Operations", "user@wettrades.com", new DateTime(2025, 10, 30, 0, 15, 0, 892, DateTimeKind.Utc).AddTicks(2291), "Test User", "555-0002", "User", "Active" }
                });

            migrationBuilder.InsertData(
                table: "UserRole",
                columns: new[] { "ID", "CreatedBy", "CreatedOn", "RoleID", "UpdatedBy", "UpdatedOn", "UserID", "mainEntityID" },
                values: new object[,]
                {
                    { 1, null, null, 1, null, null, 1, null },
                    { 2, null, null, 2, null, null, 2, null }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "UserRole",
                keyColumn: "ID",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "UserRole",
                keyColumn: "ID",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Role",
                keyColumn: "ID",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Role",
                keyColumn: "ID",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "User",
                keyColumn: "ID",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "User",
                keyColumn: "ID",
                keyValue: 2);

            migrationBuilder.AddColumn<string>(
                name: "description",
                table: "UserRole",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "roleName",
                table: "UserRole",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
