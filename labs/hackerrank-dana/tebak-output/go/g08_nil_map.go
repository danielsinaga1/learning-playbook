package main

import "fmt"

func main() {
	var limit map[string]int
	fmt.Println(limit["harian"], len(limit))
	limit["harian"] = 5000000
	fmt.Println("tersimpan")
}
