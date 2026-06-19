using Microsoft.EntityFrameworkCore;
using WetTrades.Context.Model;
using Auth;
using Auth.Interfaces;
using System.Reflection.Metadata;
using Microsoft.AspNetCore.Identity;
using WetTrades.Context.Shared;

namespace WetTrades.Context
{
    public class WetTradesDbContext : DbContext, IAuthDbContext<User, UserRole>
    {
        public WetTradesDbContext(DbContextOptions<WetTradesDbContext> options) : base(options)
        {
        }

        public DbSet<Project> Projects { get; set; }
        public DbSet<User> User { get; set; }
        public DbSet<Subcontractor> Subcontractors { get; set; }
        public DbSet<Trade> Trades { get; set; }
        public DbSet<TradeItem> TradeItems { get; set; }
        public DbSet<Responsibility> Responsibilities { get; set; }
        public DbSet<Subcontract> Subcontracts { get; set; }
        public DbSet<SubcontractTradeItem> SubcontractTradeItems { get; set; }
        public DbSet<SubcontractResponsibility> SubcontractResponsibilities { get; set; }

        // Auth-related DbSets
        public DbSet<UserRole> UserRole { get; set; }
        public DbSet<Role> Role { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {

            // Foreign Key Relationships

            // TradeItem -> Trade (Many-to-One)
            modelBuilder.Entity<TradeItem>()
                .HasOne(ti => ti.trade)
                .WithMany(t => t.tradeItems)
                .HasForeignKey(ti => ti.tradeId);

            // Subcontract -> Project (Many-to-One)
            modelBuilder.Entity<Subcontract>()
                .HasOne(s => s.project)
                .WithMany(p => p.subcontracts)
                .HasForeignKey(s => s.projectId);

            // Subcontract -> Subcontractor (Many-to-One)
            modelBuilder.Entity<Subcontract>()
                .HasOne(s => s.subcontractor)
                .WithMany(sc => sc.subcontracts)
                .HasForeignKey(s => s.subcontractorId);

            // Subcontract Self-Referencing (Parent-Child)
            modelBuilder.Entity<Subcontract>()
                .HasOne(s => s.parentSubcontract)
                .WithMany(s => s.childSubcontracts)
                .HasForeignKey(s => s.parentSubcontractId);

            // SubcontractTradeItem Junction Table
            modelBuilder.Entity<SubcontractTradeItem>()
                .HasOne(sti => sti.subcontract)
                .WithMany(s => s.subcontractTradeItems)
                .HasForeignKey(sti => sti.subcontractId);

            modelBuilder.Entity<SubcontractTradeItem>()
                .HasOne(sti => sti.tradeItem)
                .WithMany(ti => ti.subcontractTradeItems)
                .HasForeignKey(sti => sti.tradeItemId);

            // SubcontractResponsibility Junction Table
            modelBuilder.Entity<SubcontractResponsibility>()
                .HasOne(sr => sr.subcontract)
                .WithMany(s => s.subcontractResponsibilities)
                .HasForeignKey(sr => sr.subcontractId);

            modelBuilder.Entity<SubcontractResponsibility>()
                .HasOne(sr => sr.responsibility)
                .WithMany(r => r.subcontractResponsibilities)
                .HasForeignKey(sr => sr.responsibilityId);

 
            // Configure decimal precision
            modelBuilder.Entity<Subcontract>()
                .Property(s => s.totalValue)
                .HasPrecision(18, 2);

            modelBuilder.Entity<SubcontractTradeItem>()
                .Property(sti => sti.quantity)
                .HasPrecision(18, 4);

            modelBuilder.Entity<SubcontractTradeItem>()
                .Property(sti => sti.unitPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<SubcontractTradeItem>()
                .Property(sti => sti.totalPrice)
                .HasPrecision(18, 2);
            // ✅ Force all strings to nvarchar(max)
            foreach (var entity in modelBuilder.Model.GetEntityTypes())
            {
                var stringProperties = entity.GetProperties()
                    .Where(p => p.ClrType == typeof(string));

                foreach (var property in stringProperties)
                {
                    if (property.GetColumnType() == null) // only if not set manually
                    {
                        property.SetColumnType("nvarchar(max)");
                    }
                }
            }

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasMany(u => u.UserRole)
                    .WithOne()
                    .HasForeignKey(ur => ur.UserID)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            var testAdmin = new User
            {
                ID = 1,
                Username = "TestAdmin",
                name = "Test Administrator",
                email = "admin@wettrades.com",
                role = "Admin",
                department = "Management",
                status = "Active",
                createdAt = DateTime.UtcNow,
                lastLogin = DateTime.UtcNow,
                phone = "555-0001",
                avatar = ""
            };

            var testUser = new User
            {
                ID = 2,
                Username = "TestUser",
                name = "Test User",
                email = "user@wettrades.com",
                role = "User",
                department = "Operations",
                status = "Active",
                createdAt = DateTime.UtcNow,
                lastLogin = DateTime.UtcNow,
                phone = "555-0002",
                avatar = ""
            };
      
            var passwordHasher = new PasswordHasher<User>();
            
            testAdmin.PasswordHashed = passwordHasher.HashPassword(testAdmin, "Test Admin");
            
            testUser.PasswordHashed = passwordHasher.HashPassword(testUser, "Test User");
          
          
            modelBuilder.Entity<User>().HasData(new List<User> {
            testAdmin,
            testUser
        });

            modelBuilder.Entity<Role>().HasData(new List<Role> {
            new Role { ID = (int)RoleEnum.Admin, Name = "Admin"},
            new Role { ID = (int)RoleEnum.User, Name = "User"},
        });

            modelBuilder.Entity<UserRole>().HasData(new List<UserRole> {
            new UserRole { ID = 1, UserID = 1, mainEntityID = null, RoleID = (int)RoleEnum.Admin },
            new UserRole { ID = 2, UserID = 2, mainEntityID = null, RoleID = (int)RoleEnum.User },
        });

            base.OnModelCreating(modelBuilder);

            // Configure your entity relationships and constraints here
        }
    }
}