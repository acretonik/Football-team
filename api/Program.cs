using Azure.Data.Tables;
using Microsoft.Extensions.Options;
using TodoApi.Contracts;
using TodoApi.Options;
using TodoApi.Storage;

const int TitleMaxLength = 200;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddCors(options =>
{
    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

    options.AddDefaultPolicy(policy =>
    {
        if (allowedOrigins.Length == 0)
        {
            policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
            return;
        }

        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
    });
});

builder.Services
    .AddOptions<AzureTableStorageOptions>()
    .Bind(builder.Configuration.GetSection(AzureTableStorageOptions.SectionName))
    .ValidateDataAnnotations()
    .Validate(
        options => !string.IsNullOrWhiteSpace(options.ConnectionString),
        "Azure Table Storage connection string must be configured.")
    .ValidateOnStart();

builder.Services.AddSingleton(sp =>
{
    var options = sp.GetRequiredService<IOptions<AzureTableStorageOptions>>().Value;
    return new TableClient(options.ConnectionString, options.TableName);
});
builder.Services.AddSingleton<ITodoRepository, TableTodoRepository>();

var app = builder.Build();

await app.Services.GetRequiredService<TableClient>().CreateIfNotExistsAsync();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();

var todos = app.MapGroup("/api/todos").WithTags("Todos");

todos.MapGet("/", async (ITodoRepository repository, CancellationToken cancellationToken) =>
    Results.Ok(await repository.ListAsync(cancellationToken)));

todos.MapGet("/{id}", async (string id, ITodoRepository repository, CancellationToken cancellationToken) =>
{
    var todo = await repository.GetAsync(id, cancellationToken);
    return todo is null ? Results.NotFound() : Results.Ok(todo);
});

todos.MapPost("/", async (CreateTodoRequest request, ITodoRepository repository, CancellationToken cancellationToken) =>
{
    var titleErrors = ValidateTitle(request.Title);
    if (titleErrors is not null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["title"] = titleErrors,
        });
    }

    var createdTodo = await repository.CreateAsync(request.Title!.Trim(), cancellationToken);
    return Results.Created($"/api/todos/{createdTodo.Id}", createdTodo);
});

todos.MapPut("/{id}", async (string id, UpdateTodoRequest request, ITodoRepository repository, CancellationToken cancellationToken) =>
{
    var titleErrors = ValidateTitle(request.Title);
    if (titleErrors is not null)
    {
        return Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["title"] = titleErrors,
        });
    }

    var updatedTodo = await repository.UpdateAsync(id, request.Title!.Trim(), request.IsCompleted, cancellationToken);
    return updatedTodo is null ? Results.NotFound() : Results.Ok(updatedTodo);
});

todos.MapDelete("/{id}", async (string id, ITodoRepository repository, CancellationToken cancellationToken) =>
    await repository.DeleteAsync(id, cancellationToken) ? Results.NoContent() : Results.NotFound());

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.Run();

static string[]? ValidateTitle(string? title)
{
    if (string.IsNullOrWhiteSpace(title))
    {
        return ["Title is required."];
    }

    if (title.Trim().Length > TitleMaxLength)
    {
        return [$"Title must be {TitleMaxLength} characters or fewer."];
    }

    return null;
}
