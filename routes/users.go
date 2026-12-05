package routes

import (
	"context"
	"fmt"
	"net/http"
	"react-app-golang/models"
	"time"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"golang.org/x/crypto/bcrypt"
)

func usersRoutes(e *gin.RouterGroup, client *mongo.Client) {
	e.POST("/register", RateLimitMiddleware(SensitiveLimiter), func(c *gin.Context) {
		var user models.RegisterUser

		err := c.BindJSON(&user)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
			return
		}

		if user.Username == "" || user.Password == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Username and password are required"})
			return
		}

		// Enforce password strength minimum length (8 characters)
		if len(user.Password) < 8 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Password must be at least 8 characters long"})
			return
		}

		coll := client.Database("percent-back-app").Collection("users")

		// Programmatically verify username uniqueness before registration
		var existingUser models.User
		err = coll.FindOne(context.TODO(), bson.M{"username": user.Username}).Decode(&existingUser)
		if err == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "Username already exists"})
			return
		}

		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
		if err != nil {
			fmt.Println("Failed to hash password:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}

		doc := models.RegisterUser{Username: user.Username, Password: string(hashedPassword)}
		result, err := coll.InsertOne(context.TODO(), doc)
		if err != nil {
			fmt.Println("Failed to insert user:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}

		c.JSON(http.StatusOK, result)
	})

	deleteHandler := handleDeleteAccount(client)
	e.POST("/account/delete", RateLimitMiddleware(SensitiveLimiter), authMiddleware(), deleteHandler)
	e.DELETE("/account", RateLimitMiddleware(SensitiveLimiter), authMiddleware(), deleteHandler)
}

func handleDeleteAccount(client *mongo.Client) gin.HandlerFunc {
	return func(c *gin.Context) {
		userIdVal, exists := c.Get("userId")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in token"})
			return
		}

		objectID, ok := userIdVal.(primitive.ObjectID)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid user ID in token"})
			return
		}

		var body struct {
			Password string `json:"password"`
		}
		if err := c.ShouldBindJSON(&body); err != nil || body.Password == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Password confirmation is required"})
			return
		}

		if client == nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database client is not configured"})
			return
		}

		ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
		defer cancel()

		db := client.Database("percent-back-app")
		usersColl := db.Collection("users")
		racesColl := db.Collection("races")

		var user models.User
		if err := usersColl.FindOne(ctx, bson.M{"_id": objectID}).Decode(&user); err != nil {
			if err == mongo.ErrNoDocuments {
				c.JSON(http.StatusNotFound, gin.H{"error": "Account not found"})
				return
			}
			fmt.Println("Failed to look up user for deletion:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify account"})
			return
		}

		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(body.Password)); err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid password"})
			return
		}

		if _, err := racesColl.DeleteMany(ctx, bson.M{"userId": objectID}); err != nil {
			fmt.Println("Failed to delete user races:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete account data"})
			return
		}

		if _, err := usersColl.DeleteOne(ctx, bson.M{"_id": objectID}); err != nil {
			fmt.Println("Failed to delete user account:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete account"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Account and all associated data deleted"})
	}
}
