package handler

import (
	"context"
	"encoding/json"
	"net/http"
	"os"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

// Mongo reports the number of documents in the example collection.
func Mongo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	uri, db := os.Getenv("MONGODB_URI"), os.Getenv("MONGODB_DB")
	if uri == "" || db == "" {
		http.Error(w, "MongoDB is not configured", http.StatusServiceUnavailable)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Second)
	defer cancel()
	client, err := mongo.Connect(options.Client().ApplyURI(uri))
	if err != nil {
		http.Error(w, "MongoDB connection failed", http.StatusServiceUnavailable)
		return
	}
	defer client.Disconnect(context.Background())
	count, err := client.Database(db).Collection("items").CountDocuments(ctx, bson.D{})
	if err != nil {
		http.Error(w, "MongoDB query failed", http.StatusServiceUnavailable)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]any{"collection": "items", "count": count})
}
