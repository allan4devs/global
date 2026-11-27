package main

import (
	"log"
	"net/http"

	handler "ejemplo-web/api"
	"github.com/joho/godotenv"
)

func main() {
	_ = godotenv.Load()
	http.HandleFunc("/api/hola", handler.Handler)
	http.HandleFunc("/api/mongo", handler.Mongo)
	http.Handle("/", http.FileServer(http.Dir("./dist")))

	log.Println("Servidor disponible en http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
