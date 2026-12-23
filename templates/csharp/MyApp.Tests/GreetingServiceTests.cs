using MyApp.Services;
using Xunit;

namespace MyApp.Tests;

public class GreetingServiceTests
{
    [Fact]
    public void GreetsByName()
    {
        Assert.Equal("Welcome to Sam", new GreetingService().Greet("Sam"));
    }
}
