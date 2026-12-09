package routes

import (
	"context"
	"errors"
	"math"
	"net/http"
	"strings"
	"time"

	"react-app-golang/models"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func racesRoutes(e *gin.RouterGroup, client *mongo.Client) {
	rg := e.Group("/races", authMiddleware())

	rg.GET("/", func(c *gin.Context) {
		userId, exists := c.Get("userId")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in token"})
			return
		}

		coll, err := client.Database("percent-back-app").Collection("races").Find(context.TODO(), bson.M{"userId": userId})
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		defer coll.Close(context.TODO())

		races := make([]models.Race, 0)
		for coll.Next(context.TODO()) {
			var race models.Race
			if err := coll.Decode(&race); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			races = append(races, race)
		}
		c.JSON(200, races)
	})

	rg.POST("/create", func(c *gin.Context) {
		var race models.CreateRace

		err := c.Bind(&race)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Get userId from context, set by authMiddleware
		userId, exists := c.Get("userId")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in token"})
			return
		}
		race.UserID = userId.(primitive.ObjectID) // Assign the authenticated user's ID

		coll := client.Database("percent-back-app").Collection("races")

		doc := models.CreateRace{RaceName: race.RaceName, RaceDate: race.RaceDate, RaceDistance: race.RaceDistance, PercentBack: race.PercentBack, UserID: race.UserID}
		result, err := coll.InsertOne(context.TODO(), doc)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		c.JSON(200, result)
	})

	rg.DELETE("/delete/:id", func(c *gin.Context) {
		id := c.Param("id")

		userId, exists := c.Get("userId")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in token"})
			return
		}

		objectId, err := primitive.ObjectIDFromHex(id)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid race ID"})
			return
		}

		coll := client.Database("percent-back-app").Collection("races")

		// Verify that the race belongs to the authenticated user
		var race models.Race
		err = coll.FindOne(context.TODO(), bson.M{"_id": objectId, "userId": userId}).Decode(&race)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Race not found or not authorized to delete"})
			return
		}

		result, err := coll.DeleteOne(context.TODO(), bson.M{"_id": objectId})
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		c.JSON(200, result)
	})

	rg.PUT("/update/:id", func(c *gin.Context) {
		id := c.Param("id")

		userId, exists := c.Get("userId")
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in token"})
			return
		}

		objectId, err := primitive.ObjectIDFromHex(id)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid race ID"})
			return
		}

		var payload models.UpdateRace
		if err := c.ShouldBindJSON(&payload); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request payload"})
			return
		}

		trimmedName := strings.TrimSpace(payload.RaceName)
		if trimmedName == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Race name is required"})
			return
		}

		if math.IsNaN(payload.RaceDistance) || math.IsInf(payload.RaceDistance, 0) || payload.RaceDistance <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Race distance must be greater than 0"})
			return
		}

		if math.IsNaN(payload.PercentBack) || math.IsInf(payload.PercentBack, 0) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid percent back value"})
			return
		}

		updateFields := bson.M{
			"raceName":     trimmedName,
			"raceDistance": payload.RaceDistance,
			"percentBack":  payload.PercentBack,
		}
		if trimmedDate := strings.TrimSpace(payload.RaceDate); trimmedDate != "" {
			updateFields["raceDate"] = trimmedDate
		}

		ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
		defer cancel()

		coll := client.Database("percent-back-app").Collection("races")
		opts := options.FindOneAndUpdate().SetReturnDocument(options.After)

		var updatedRace models.Race
		err = coll.FindOneAndUpdate(
			ctx,
			bson.M{"_id": objectId, "userId": userId},
			bson.M{"$set": updateFields},
			opts,
		).Decode(&updatedRace)
		if err != nil {
			if errors.Is(err, mongo.ErrNoDocuments) {
				c.JSON(http.StatusNotFound, gin.H{"error": "Race not found or not authorized to update"})
				return
			}
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update race"})
			return
		}

		c.JSON(http.StatusOK, updatedRace)
	})
}

