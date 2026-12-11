using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using PortfolioApi.DTOs;
using Xunit;

namespace PortfolioApi.Tests;

public class BlogPostsTests
{
    // Test 1: GET routes
    [Fact]
    public async Task GetBlogPosts_ReturnsOkAnd404()
    {
        // Arrange
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        // Act
        var all = await client.GetAsync("/api/blogposts");
        var unknown = await client.GetAsync("/api/blogposts/999999");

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

        // Create
        var create = await client.PostAsJsonAsync(
            "/api/blogposts", NewBlogPost("Original"));

        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var blog = await create.Content
            .ReadFromJsonAsync<BlogPostReadDto>();

        Assert.NotNull(blog);
        Assert.Equal("Original", blog.Titel);

        // GET by ID
        var get = await client.GetAsync(
            $"/api/blogposts/{blog.Id}");

        Assert.Equal(HttpStatusCode.OK, get.StatusCode);

        // Update
        var update = await client.PutAsJsonAsync(
            $"/api/blogposts/{blog.Id}", NewBlogPost("Updated"));

        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);

        var updated = await client.GetFromJsonAsync<BlogPostReadDto>(
            $"/api/blogposts/{blog.Id}");

        Assert.NotNull(updated);
        Assert.Equal("Updated", updated.Titel);

        // Delete
        var delete = await client.DeleteAsync(
            $"/api/blogposts/{blog.Id}");

        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);

        var afterDelete = await client.GetAsync(
            $"/api/blogposts/{blog.Id}");

        Assert.Equal(HttpStatusCode.NotFound, afterDelete.StatusCode);
    }

    // Test 3: Admin can create blogposts
    [Fact]
    public async Task Post_AsAdmin_Returns201()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = await LoginAsAsync(factory, "Admin");

        var response = await client.PostAsJsonAsync(
            "/api/blogposts", NewBlogPost("Admin Test"));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    // Test 4: No login means no write access
    [Fact]
    public async Task Post_WithoutLogin_Returns401()
    {
        using var factory = new CustomWebApplicationFactory();
        using var client = factory.CreateClient();

        await AddCsrfTokenAsync(client);

        var response = await client.PostAsJsonAsync(
            "/api/blogposts", NewBlogPost("Test"));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // Helper: Test blogpost data
    private static object NewBlogPost(string title)
    {
        return new
        {
            titel = title,
            inhoud = "Test content",
            auteur = "Test Author",
            datum = DateTime.UtcNow
        };
    }

    // Helper: Register and login with a role
    private static async Task<HttpClient> LoginAsAsync(
        CustomWebApplicationFactory factory, string role)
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

            var manager = scope.ServiceProvider
                .GetRequiredService<UserManager<IdentityUser>>();

            var user = await manager.FindByEmailAsync(email);
            Assert.NotNull(user);

            var result = await manager.AddToRoleAsync(user, role);
            Assert.True(result.Succeeded);
        }

        await AddCsrfTokenAsync(client);

        var login = await client.PostAsJsonAsync(
            "/api/Auth/login", new { email, password });

        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        await AddCsrfTokenAsync(client);

        return client;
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