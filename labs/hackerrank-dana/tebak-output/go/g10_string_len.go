package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "€5"
	fmt.Println(len(s), utf8.RuneCountInString(s), s[0])
}
