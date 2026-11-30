package main

import "fmt"

type GagalBayar struct{}

func (*GagalBayar) Error() string { return "gagal bayar" }

func proses() error {
	var g *GagalBayar
	return g
}

func main() {
	err := proses()
	fmt.Println(err == nil)
}
