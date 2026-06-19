using WetTrades.Context;
using WetTrades.Services.BaseServices;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WetTrades.Context.Model;
using Auth;
namespace WetTrades.Service.Services
{
    public class WetTradesCRUDService : TCRUDService<WetTradesDbContext, User, UserRole>
    {
        public WetTradesCRUDService(WetTradesDbContext context, AuthService<User, UserRole> authService) : base(context, authService) { }
    }
}