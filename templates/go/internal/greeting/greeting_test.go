package greeting

import "testing"

func TestFor(t *testing.T) {
	if got := For("Sam"); got != "Welcome to Sam" {
		t.Fatalf("got %q", got)
	}
}
