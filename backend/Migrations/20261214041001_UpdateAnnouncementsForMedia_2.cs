using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DogWalkingApp.Api.Migrations
{
    /// <inheritdoc />
    public partial class UpdateAnnouncementsForMedia_2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MediaBase64",
                table: "Announcements");

            migrationBuilder.AddColumn<List<string>>(
                name: "ImageUrls",
                table: "Announcements",
                type: "text[]",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ImageUrls",
                table: "Announcements");

            migrationBuilder.AddColumn<string>(
                name: "MediaBase64",
                table: "Announcements",
                type: "text",
                nullable: true);
        }
    }
}
