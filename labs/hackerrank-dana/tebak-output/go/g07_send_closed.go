package main

import "fmt"

func main() {
	ch := make(chan int, 1)
	close(ch)
	fmt.Println("menutup")
	ch <- 1
	fmt.Println("terkirim")
}
