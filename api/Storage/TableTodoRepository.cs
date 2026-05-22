using Azure;
using Azure.Data.Tables;
using TodoApi.Models;

namespace TodoApi.Storage;

public sealed class TableTodoRepository(TableClient tableClient) : ITodoRepository
{
    public async Task<IReadOnlyList<TodoItem>> ListAsync(CancellationToken cancellationToken)
    {
        var todos = new List<TodoItem>();

        await foreach (var entity in tableClient.QueryAsync<TodoEntity>(
                           filter: $"PartitionKey eq '{TodoEntity.PartitionKeyValue}'",
                           cancellationToken: cancellationToken))
        {
            todos.Add(Map(entity));
        }

        return todos
            .OrderByDescending(todo => todo.CreatedAt)
            .ToList();
    }

    public async Task<TodoItem?> GetAsync(string id, CancellationToken cancellationToken)
    {
        var entity = await GetEntityOrDefaultAsync(id, cancellationToken);
        return entity is null ? null : Map(entity);
    }

    public async Task<TodoItem> CreateAsync(string title, CancellationToken cancellationToken)
    {
        var entity = new TodoEntity
        {
            RowKey = Guid.NewGuid().ToString("N"),
            Title = title,
            IsCompleted = false,
            CreatedAt = DateTimeOffset.UtcNow,
        };

        await tableClient.AddEntityAsync(entity, cancellationToken);
        return Map(entity);
    }

    public async Task<TodoItem?> UpdateAsync(string id, string title, bool isCompleted, CancellationToken cancellationToken)
    {
        var entity = await GetEntityOrDefaultAsync(id, cancellationToken);
        if (entity is null)
        {
            return null;
        }

        entity.Title = title;
        entity.IsCompleted = isCompleted;
        entity.UpdatedAt = DateTimeOffset.UtcNow;

        await tableClient.UpdateEntityAsync(entity, ETag.All, TableUpdateMode.Replace, cancellationToken);
        return Map(entity);
    }

    public async Task<bool> DeleteAsync(string id, CancellationToken cancellationToken)
    {
        try
        {
            await tableClient.DeleteEntityAsync(TodoEntity.PartitionKeyValue, id, ETag.All, cancellationToken);
            return true;
        }
        catch (RequestFailedException exception) when (exception.Status == 404)
        {
            return false;
        }
    }

    private async Task<TodoEntity?> GetEntityOrDefaultAsync(string id, CancellationToken cancellationToken)
    {
        try
        {
            var response = await tableClient.GetEntityAsync<TodoEntity>(
                TodoEntity.PartitionKeyValue,
                id,
                cancellationToken: cancellationToken);

            return response.Value;
        }
        catch (RequestFailedException exception) when (exception.Status == 404)
        {
            return null;
        }
    }

    private static TodoItem Map(TodoEntity entity) =>
        new(
            entity.RowKey,
            entity.Title,
            entity.IsCompleted,
            entity.CreatedAt,
            entity.UpdatedAt);
}
