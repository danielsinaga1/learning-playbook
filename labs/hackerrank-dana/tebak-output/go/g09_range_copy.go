package main

import "fmt"

type Akun struct{ Saldo int }

func main() {
	akun := []Akun{{10}, {20}}
	for _, a := range akun {
		a.Saldo += 5
	}
	for i := range akun {
		akun[i].Saldo += 1
	}
	fmt.Println(akun)
}
