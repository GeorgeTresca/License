"use client"

import type React from "react"
import { useState, useEffect } from "react"
import {
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon,
    IonSpinner,
    IonToast,
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonChip,
} from "@ionic/react"
import { trash } from "ionicons/icons"
import MealDetailComponent from "../MealDetail/MealDetailComponent"
import "./SavedRecommendationsPage.css"
import {
    getSavedRecommendations,
    deleteSavedRecommendation,
} from "../../services/mealService"

interface Meal {
    id: number
    name: string
    calories: number
    protein: number
    carbs: number
    fats: number
    photo_url: string
    ingredients: string[]
}

interface MealRecommendation {
    id: number
    user_id: number
    profile_type: string
    target_calories: number
    meals: Meal[]
}

const SavedRecommendationsPage: React.FC = () => {
    const [recommendations, setRecommendations] = useState<MealRecommendation[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")

    useEffect(() => {
        fetchSavedRecommendations()
    }, [])

    const fetchSavedRecommendations = async () => {
        setLoading(true)
        try {
            const data = await getSavedRecommendations()
            setRecommendations(data)
        } catch (error) {
            console.error("Error fetching saved recommendations:", error)
            setToastMessage(error instanceof Error ? error.message : "Failed to fetch saved recommendations")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteRecommendation = async (recommendationId: number) => {
        try {
            await deleteSavedRecommendation(recommendationId)
            setRecommendations(recommendations.filter((rec) => rec.id !== recommendationId))
            setToastMessage("Recommendation deleted successfully")
            setToastColor("success")
            setShowToast(true)
        } catch (error) {
            console.error("Error deleting recommendation:", error)
            setToastMessage(error instanceof Error ? error.message : "Failed to delete recommendation")
            setToastColor("danger")
            setShowToast(true)
        }
    }

    const handleSearchRecipe = (mealName: string) => {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(mealName)} recipe`, "_blank")
    }

    const formatProfileType = (profileType: string) => {
        const profileNames: Record<string, string> = {
            omnivore: "Omnivore",
            pescatarian: "Pescatarian",
            poultry: "Poultry",
            vegan: "Vegan",
            "high-protein": "High Protein",
            "low-carb": "Low Carb",
        }

        return profileNames[profileType] || profileType.charAt(0).toUpperCase() + profileType.slice(1)
    }

    if (loading) {
        return (
            <div className="loading-container">
                <IonSpinner name="crescent" />
                <p>Loading saved recommendations...</p>
            </div>
        )
    }

    return (
        <div className="saved-recommendations-container">
            {recommendations.length === 0 ? (
                <IonCard className="no-recommendations-card">
                    <IonCardContent>
                        <p className="no-recommendations-message">
                            You don't have any saved meal recommendations yet. Generate some recommendations to save them here!
                        </p>
                    </IonCardContent>
                </IonCard>
            ) : (
                <IonAccordionGroup>
                    {recommendations.map((recommendation) => (
                        <IonAccordion key={recommendation.id}>
                            <IonItem slot="header" color="light">
                                <IonLabel>
                                    <h2>{formatProfileType(recommendation.profile_type)} Plan</h2>
                                    <p>{recommendation.target_calories} calories</p>
                                </IonLabel>
                                <IonChip slot="end" color="primary">
                                    {recommendation.meals.length} meals
                                </IonChip>
                            </IonItem>

                            <div className="ion-padding" slot="content">
                                <IonButton color="danger" size="small" onClick={() => handleDeleteRecommendation(recommendation.id)}>
                                    <IonIcon slot="start" icon={trash} />
                                    Delete This Recommendation
                                </IonButton>

                                <IonGrid>
                                    <IonRow>
                                        {recommendation.meals.map((meal) => (
                                            <IonCol size="12" sizeMd="6" key={meal.id}>
                                                <MealDetailComponent meal={meal} onSearchRecipe={() => handleSearchRecipe(meal.name)} />
                                            </IonCol>
                                        ))}
                                    </IonRow>
                                </IonGrid>
                            </div>
                        </IonAccordion>
                    ))}
                </IonAccordionGroup>
            )}

            <IonToast
                isOpen={showToast}
                onDidDismiss={() => setShowToast(false)}
                message={toastMessage}
                duration={3000}
                color={toastColor}
            />
        </div>
    )
}

export default SavedRecommendationsPage
