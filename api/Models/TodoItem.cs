namespace TodoApi.Models;

public sealed record TodoItem(
    string Id,
    string Title,
    bool IsCompleted,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt);
