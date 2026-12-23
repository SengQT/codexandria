#include <iostream>

#include "greeting.hpp"

int main() {
  std::cout << greet("{{name}}") << '\n';
}
