package main

import (
	_ "custom-jwt/cmd/custom-jwt/module"

	routercmd "github.com/wundergraph/cosmo/router/cmd"
)

func main() {
	routercmd.Main()
}
