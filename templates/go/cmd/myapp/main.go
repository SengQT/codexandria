package main

import (
	"fmt"

	"example.com/{{name}}/internal/greeting"
)

func main() {
	fmt.Println(greeting.For("{{name}}"))
}
