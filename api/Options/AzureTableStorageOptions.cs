using System.ComponentModel.DataAnnotations;

namespace TodoApi.Options;

public sealed class AzureTableStorageOptions
{
    public const string SectionName = "AzureTableStorage";

    [Required]
    public string ConnectionString { get; set; } = string.Empty;

    [Required]
    public string TableName { get; set; } = "Todos";
}
