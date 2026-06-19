using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
namespace WetTrades.Context;

public class WetTradesDbContextFactory : IDesignTimeDbContextFactory<WetTradesDbContext>
{
    public WetTradesDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<WetTradesDbContext>();
        optionsBuilder.UseSqlServer(
"Server=DESKTOP-D9K2QBU\\MSSQLSERVER01;Database=WetTradesDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=True"
);

        return new WetTradesDbContext(optionsBuilder.Options);
    }
}
