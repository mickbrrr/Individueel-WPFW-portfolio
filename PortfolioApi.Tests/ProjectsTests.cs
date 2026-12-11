
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using PortfolioApi.DTOs;
using Xunit;

namespace PortfolioApi.Tests;

public class ProjectsTests
{
    // Test 1: GET routes
    [Fact]
    public async Task GetProjects_ReturnsOkAnd404()
    {
        // Arrange
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        // Act
        var all = await client.GetAsync("/api/projects");
        var unknown = await client.GetAsync("/api/projects/999999");

        // Assert
        Assert.Equal(HttpStatusCode.OK, all.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);
    }

    // Test 2: POST, GET by ID, PUT and DELETE
    [Fact]
    public async Task Crud_AsEditor_Works()
    {
        // Arrange
        using var factory = new CustomWebApplicationFactory();
        using var client = await LoginAsAsync(factory, "Editor");

        // Act + Assert: Create
        var create = await client.PostAsJsonAsync(
            "/api/projects", NewProject("Original"));

        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var project = await create.Content
            .ReadFromJsonAsync<ProjectReadDto>();

        Assert.NotNull(project);
        Assert.Equal("Original", project.Titel);

        // GET by ID
        var get = await client.GetAsync(
            $"/api/projects/{project.Id}");

        Assert.Equal(HttpStatusCode.OK, get.StatusCode);

        // Update
        var update = await client.PutAsJsonAsync(
            $"/api/projects/{project.Id}", NewProject("Updated"));

        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);

        var updated = await client.GetFromJsonAsync<ProjectReadDto>(
            $"/api/projects/{project.Id}");

        Assert.NotNull(updated);
        Assert.Equal("Updated", updated.Titel);

        // Delete
        var delete = await client.DeleteAsync(
            $"/api/projects/{project.Id}");

        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        var afterDelete = await client.GetAsync(
            $"/api/projects/{project.Id}");

        Assert.Equal(HttpStatusCode.NotFound, afterDelete.StatusCode);
    }

    // Test 3: Admin can write
    [Fact]
    public async Task Post_AsAdmin_Returns201()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = await LoginAsAsync(factory, "Admin");

        var response = await client.PostAsJsonAsync(
            "/api/projects", NewProject("Admin Test"));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    // Test 4: No login
    [Fact]
    public async Task Post_WithoutLogin_Returns401()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();
        await AddCsrfTokenAsync(client);

        var response = await client.PostAsJsonAsync(
            "/api/projects", NewProject("Test"));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // Test 5: Gast cannot write
    [Fact]
    public async Task Post_AsGast_Returns403()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = await LoginAsAsync(factory, "Gast");

        var response = await client.PostAsJsonAsync(
            "/api/projects", NewProject("Gast Test"));

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    // Test 6: Invalid input
    [Fact]
    public async Task Post_InvalidJson_Returns400()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = await LoginAsAsync(factory, "Editor");

        using var content = new StringContent(
            "{ invalid json",
            System.Text.Encoding.UTF8,
            "application/json");

        var response = await client.PostAsync(
            "/api/projects", content);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    
    
    
    
    // Helper: Test project data
    private static object NewProject(string title)
    {
        return new
        {
            titel = title,
            beschrijving = "Test description",
            categorie = "Testing",
            gitHubUrl = "https://github.com/example/test",
            datum = DateTime.UtcNow
        };
    }

    // Helper: Register and login with a role
    private static async Task<HttpClient> LoginAsAsync( CustomWebApplicationFactory factory, string role)
    {
        var client = factory.CreateClient();
        var email = $"test-{Guid.NewGuid()}@example.com";
        var password = "Test123!";
        await AddCsrfTokenAsync(client);

        var register = await client.PostAsJsonAsync(
            "/api/Auth/register", new { email, password });

        Assert.Equal(HttpStatusCode.OK, register.StatusCode);

        if (role != "Gast")
        {
            using var scope = factory.Services.CreateScope();

            var manager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();

            var user = await manager.FindByEmailAsync(email);
            Assert.NotNull(user);

            var result = await manager.AddToRoleAsync(user, role);
            Assert.True(result.Succeeded);
        }

        var login = await client.PostAsJsonAsync(
            "/api/Auth/login", new { email, password });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);


        await AddCsrfTokenAsync(client);


        

        return client;
    }
    private static async Task AddCsrfTokenAsync(HttpClient client)
{
    var response = await client.GetAsync("/api/security/csrf");

    Assert.Equal(HttpStatusCode.OK, response.StatusCode);

    var csrf = await response.Content.ReadFromJsonAsync<CsrfResponse>();

    Assert.NotNull(csrf);

    client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
    client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", csrf.Token);
}

private record CsrfResponse(string Token);
}
