package main

import "fmt"

func main() {
	saldo := []int{10, 20, 30, 40}
	awal := saldo[:2]
	awal = append(awal, 99)
	fmt.Println(saldo, awal, len(awal), cap(awal))
}
