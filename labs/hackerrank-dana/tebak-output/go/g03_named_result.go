package main

import "fmt"

func hitung() (hasil int) {
	defer func() { hasil *= 2 }()
	hasil = 3
	return hasil + 1
}

func main() {
	fmt.Println(hitung())
}
