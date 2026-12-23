#[test]
fn greets_by_name() {
    assert_eq!(app::greeting::greet("Sam"), "Welcome to Sam");
}
