namespace TodoApi.Contracts;

public sealed record UpdateTodoRequest(string? Title, bool IsCompleted);
