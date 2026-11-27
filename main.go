package main

import (
	"log"
	"net/http"

	handler "ejemplo-web/api"
)

func main() {
	http.HandleFunc("/api/hola", handler.Handler)
	http.Handle("/", http.FileServer(http.Dir("./static")))

	log.Println("Servidor disponible en http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
