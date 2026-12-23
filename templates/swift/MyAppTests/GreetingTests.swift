import Testing
@testable import MyApp

@Test func greetsByName() {
    #expect(greet("Sam") == "Welcome to Sam")
}
