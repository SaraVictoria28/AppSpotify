using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using AppSpotify.Context;

var builder = WebApplication.CreateBuilder(args);

// === Conexão com o banco ===
builder.Services.AddDbContext<SpotifyContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("ConexaoPadrao"))
);

  builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirTudo", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

// === Configuração do Swagger ===
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "🎵 API MySpotify",
        Version = "v1",
        Description = "API de músicas com upload, login e DTOs (Sara Kerber Edition 💜)"
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "🎵 API MySpotify v1");
        c.RoutePrefix = string.Empty; // 👉 Abre o Swagger direto na raiz (http://localhost:5290)
    });
}

app.UseCors("PermitirTudo");
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseAuthorization();
app.MapControllers();
app.Run();
