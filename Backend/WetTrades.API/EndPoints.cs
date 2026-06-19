using WetTrades.API.Shared;
using WetTrades.Context.Model;
using WetTrades.Context.Shared;

namespace WetTrades.API
{
    public static class EndPoints
    {
        static public WebApplication RnD_MapEndPoints(this WebApplication app, WebApplicationBuilder builder)
        {
            {
                var G = app.RnD_MapGroup<User>();
                G.RnD_MapGet<User>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<User, User>([(int)RoleEnum.Admin]);
                G.RnD_MapPut<User>([(int)RoleEnum.Admin]);
                G.RnD_MapDelete<User>([(int)RoleEnum.Admin]);
            }
            {
                var G = app.RnD_MapGroup<UserRole>();
                G.RnD_MapGet<UserRole>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<UserRole, UserRole>([(int)RoleEnum.Admin]);
                G.RnD_MapPut<UserRole>([(int)RoleEnum.Admin]);
                G.RnD_MapDelete<UserRole>([(int)RoleEnum.Admin]);
            }
            {
                var G = app.RnD_MapGroup<Project>();
                G.RnD_MapGet<Project>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<Project, Project>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPut<Project>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapDelete<Project>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
            }
            {
                var G = app.RnD_MapGroup<Subcontractor>();
                G.RnD_MapGet<Subcontractor>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<Subcontractor, Subcontractor>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPut<Subcontractor>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapDelete<Subcontractor>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
            }

            {
                var G = app.RnD_MapGroup<Responsibility>();
                G.RnD_MapGet<Responsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<Responsibility, Responsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPut<Responsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapDelete<Responsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
            }
            {
                var G = app.RnD_MapGroup<Subcontract>();
                G.RnD_MapGet<Subcontract>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<Subcontract, Subcontract>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPut<Subcontract>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapDelete<Subcontract>([(int)RoleEnum.Admin]);
            }
            {
                var G = app.RnD_MapGroup<SubcontractResponsibility>();
                G.RnD_MapGet<SubcontractResponsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<SubcontractResponsibility, SubcontractResponsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPut<SubcontractResponsibility>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapDelete<SubcontractResponsibility>([(int)RoleEnum.Admin]);
            }
            {
                var G = app.RnD_MapGroup<SubcontractTradeItem>();
                G.RnD_MapGet<SubcontractTradeItem>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<SubcontractTradeItem, SubcontractTradeItem>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPut<SubcontractTradeItem>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapDelete<SubcontractTradeItem>([(int)RoleEnum.Admin]);
            }
            {
                var G = app.RnD_MapGroup<Trade>();
                G.RnD_MapGet<Trade>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<Trade, Trade>([(int)RoleEnum.Admin]);
                G.RnD_MapPut<Trade>([(int)RoleEnum.Admin]);
                G.RnD_MapDelete<Trade>([(int)RoleEnum.Admin]);
            }
            {
                var G = app.RnD_MapGroup<TradeItem>();
                G.RnD_MapGet<TradeItem>([(int)RoleEnum.Admin, (int)RoleEnum.User]);
                G.RnD_MapPost<TradeItem, TradeItem>([(int)RoleEnum.Admin]);
                G.RnD_MapPut<TradeItem>([(int)RoleEnum.Admin]);
                G.RnD_MapDelete<TradeItem>([(int)RoleEnum.Admin]);
            }

            return app;
        }

    }
}
