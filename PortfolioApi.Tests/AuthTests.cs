using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace PortfolioApi.Tests;

public class AuthTests
{
    [Fact]
    public async Task Register_GivesUserGastRole()
    {
        // Arrange
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        var email = $"gast-{Guid.NewGuid()}@example.com";

        await AddCsrfTokenAsync(client);

        // Act
        var response = await client.PostAsJsonAsync(
            "/api/Auth/register",
            new { email, password = "Test123!" });

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        using var scope = factory.Services.CreateScope();

        var manager = scope.ServiceProvider
            .GetRequiredService<UserManager<IdentityUser>>();

        var user = await manager.FindByEmailAsync(email);

        Assert.NotNull(user);
        Assert.True(await manager.IsInRoleAsync(user, "Gast"));
        Assert.False(await manager.IsInRoleAsync(user, "Editor"));
        Assert.False(await manager.IsInRoleAsync(user, "Admin"));
    }

    [Fact]
    public async Task Login_ReturnsCookie()
    {
        // Arrange
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        var email = $"login-{Guid.NewGuid()}@example.com";
        var password = "Test123!";

        await AddCsrfTokenAsync(client);

        var register = await client.PostAsJsonAsync(
            "/api/Auth/register", new { email, password });

        Assert.Equal(HttpStatusCode.OK, register.StatusCode);

        await AddCsrfTokenAsync(client);

        // Act
        var response = await client.PostAsJsonAsync(
            "/api/Auth/login", new { email, password });

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.TryGetValues(
            "Set-Cookie", out var cookies));

        Assert.Contains(cookies!, c =>
            c.StartsWith("Portfolio.Session="));
    }

    // Helper: Retrieve and attach CSRF token
    private static async Task AddCsrfTokenAsync(HttpClient client)
    {
        var response = await client.GetAsync("/api/security/csrf");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var csrf = await response.Content
            .ReadFromJsonAsync<CsrfResponse>();

        Assert.NotNull(csrf);

        client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", csrf.Token);
    }

    private record CsrfResponse(string Token);
}