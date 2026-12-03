using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DogWalkingApp.Api.Migrations
{
    /// <inheritdoc />
    public partial class UpdateOrderAddress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "LocationAddress",
                table: "Orders",
                newName: "Street");

            migrationBuilder.RenameColumn(
                name: "Area",
                table: "Orders",
                newName: "City");

            migrationBuilder.AddColumn<string>(
                name: "HouseNumber",
                table: "Orders",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "HouseNumber",
                table: "Orders");

            migrationBuilder.RenameColumn(
                name: "Street",
                table: "Orders",
                newName: "LocationAddress");

            migrationBuilder.RenameColumn(
                name: "City",
                table: "Orders",
                newName: "Area");
        }
    }
}
