package main

import "fmt"

func main() {
	ch := make(chan string)
	ch <- "bayar"
	fmt.Println(<-ch)
}
