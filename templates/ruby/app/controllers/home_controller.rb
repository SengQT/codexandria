class HomeController < ApplicationController
  def index
    @message = Greeting.for("{{name}}")
  end
end
