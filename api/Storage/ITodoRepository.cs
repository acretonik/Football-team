using TodoApi.Models;

namespace TodoApi.Storage;

public interface ITodoRepository
{
    Task<IReadOnlyList<TodoItem>> ListAsync(CancellationToken cancellationToken);

    Task<TodoItem?> GetAsync(string id, CancellationToken cancellationToken);

    Task<TodoItem> CreateAsync(string title, CancellationToken cancellationToken);

    Task<TodoItem?> UpdateAsync(string id, string title, bool isCompleted, CancellationToken cancellationToken);

    Task<bool> DeleteAsync(string id, CancellationToken cancellationToken);
}
