require "test_helper"

class HomeControllerTest < ActionDispatch::IntegrationTest
  test "the home page shows a greeting" do
    get root_path
    assert_response :success
    assert_select "h1", "Welcome to {{name}}"
  end
end
