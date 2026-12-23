using Microsoft.AspNetCore.Mvc.RazorPages;
using MyApp.Services;

namespace MyApp.Pages;

public class IndexModel(GreetingService greetings) : PageModel
{
    public string Message => greetings.Greet("{{name}}");
}
