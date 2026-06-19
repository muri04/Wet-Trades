using WetTrades.Service.Services;
using Microsoft.OpenApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http.Json;
using System.Text.Json.Serialization;
using WetTrades.API.Shared;
using WetTrades.API;
using WetTrades.API.BFF;
using WetTrades.Context;
using WetTrades.Context.Model;

using Auth;

var builder = WebApplication.CreateBuilder(args);

// ---- CORS Configuration (Production-safe) ----
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowedOrigins", builderP =>
    {
        builderP
            .SetIsOriginAllowed(IsAllowedCorsOrigin)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// ---- JSON Options ----
builder.Services.Configure<JsonOptions>(options =>
{
    options.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    options.SerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    options.SerializerOptions.WriteIndented = false;
});

// ---- Response Compression ----
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
});

// ---- Swagger/OpenAPI ----
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "WetTrades API",
        Version = "v1",
        Description = "API for WetTrades Application"
    });
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ---- Output Caching ----
builder.Services.AddOutputCache();

// ---- Add Services ----
builder.Services.AddScoped<WetTradesCRUDService>();
builder.Services.AddScoped<BffService>();

builder.Services.AddDbContext<WetTradesDbContext>(options =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString("Default"));
});

builder.Services.AddSingleton<AuthService<User, UserRole>>();

var JWTiss = builder.Configuration.GetSection("JWTIssuer").Get<string>() ?? throw new InvalidOperationException("JWTIssuer is missing from configuration.");
var JWTaud = builder.Configuration.GetSection("JWTAudience").Get<string>() ?? throw new InvalidOperationException("JWTAudience is missing from configuration.");
var EnableAuth = bool.Parse(builder.Configuration.GetSection("EnableAuth").Get<string>() ?? "false");

if (EnableAuth)
{
    builder.RnD_AddAuthentication(JWTiss, JWTaud, (builder.Configuration.GetSection("SecretKey").Value) ?? throw new InvalidOperationException("SecretKey is missing from configuration."));
    builder.RnD_AddAuthorization();
}

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<WetTradesDbContext>();
    dbContext.Database.EnsureCreated();
}

// ---- Apply CORS ----
app.UseCors("AllowedOrigins");

// ---- HTTP Request Pipeline ----
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "WetTrades API v1");
        c.RoutePrefix = "swagger";
    });
}
else
{
    app.UseHttpsRedirection();
}

// Output caching + compression apply in ALL environments
app.UseOutputCache();
app.UseResponseCompression();

if (EnableAuth)
{
    app.RnD_EnableAuth<User, UserRole, WetTradesDbContext>(JWTiss, JWTaud, builder.Configuration.GetSection("SecretKey").Value ?? throw new InvalidOperationException("SecretKey is missing from configuration."), null, null, "", "./Shared/Relations.json", true);
}

// ---- Map Endpoints ----
app.RnD_MapPing();
app.RnD_MapEndPoints(builder);
app.MapBffEndpoints();


try
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<WetTradesDbContext>();
    var conn = db.Database.GetDbConnection();
    Console.WriteLine($"🔍 Connected to: {conn.DataSource} / {conn.Database}");
}
catch (Exception ex)
{
    Console.WriteLine("❌ DB Connection Error: " + ex.Message);
}



app.Run();

static bool IsAllowedCorsOrigin(string origin)
{
    if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri))
    {
        return false;
    }

    if (uri.Scheme is not ("http" or "https"))
    {
        return false;
    }

    if (origin.Equals("https://preview--wet-trade-net-sql-server.lovable.app", StringComparison.OrdinalIgnoreCase))
    {
        return true;
    }

    var host = uri.Host;
    if (host.Equals("localhost", StringComparison.OrdinalIgnoreCase) || host.Equals("127.0.0.1"))
    {
        return true;
    }

    if (!System.Net.IPAddress.TryParse(host, out var ip) ||
        ip.AddressFamily != System.Net.Sockets.AddressFamily.InterNetwork)
    {
        return false;
    }

    var bytes = ip.GetAddressBytes();
    return bytes[0] == 10 ||
           (bytes[0] == 172 && bytes[1] >= 16 && bytes[1] <= 31) ||
           (bytes[0] == 192 && bytes[1] == 168);
}
