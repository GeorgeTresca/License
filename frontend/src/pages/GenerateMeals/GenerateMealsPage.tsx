"use client"

import type React from "react"
import { useState, useEffect } from "react"
import {
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonButton,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonToast,
    IonGrid,
    IonRow,
    IonCol,
    useIonViewWillEnter,
    IonIcon,
} from "@ionic/react"
import MealDetailComponent from "../MealDetail/MealDetailComponent"
import "./GenerateMealsPage.css"
import { generateMealRecommendation } from "../../services/mealService"
import { informationCircleOutline } from "ionicons/icons"

const CALORIE_RANGES: Record<string, number[]> = {
    pescatarian: Array.from({ length: 13 }, (_, i) => 1600 + i * 100),
    poultry: Array.from({ length: 15 }, (_, i) => 1200 + i * 100),
    vegan: Array.from({ length: 7 }, (_, i) => 800 + i * 100),
    "high-protein": Array.from({ length: 13 }, (_, i) => 1400 + i * 100),
    "low-carb": Array.from({ length: 6 }, (_, i) => 1000 + i * 100),
}

const PROFILE_DESCRIPTIONS: Record<string, string> = {
    pescatarian: "A diet that includes fish and seafood but excludes other animal meats.",
    poultry: "A diet focused on chicken, turkey and other poultry as the main protein sources.",
    vegan: "A plant-based diet that excludes all animal products including meat, dairy, eggs and honey.",
    "high-protein": "A diet with increased protein intake to support muscle growth and recovery. All recipes contain at least 25g of protein.",
    "low-carb": "A diet that restricts carbohydrates in favor of protein and fat for weight management. Each recipe contains less than 40g of carbs.",
}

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

const GenerateMealsPage: React.FC = () => {
    const [profileType, setProfileType] = useState<string>("")
    const [targetCalories, setTargetCalories] = useState<number | null>(null)
    const [recommendation, setRecommendation] = useState<MealRecommendation | null>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const [showDescription, setShowDescription] = useState<string | null>(null)

    useIonViewWillEnter(() => {
        setProfileType("")
        setTargetCalories(null)
        setRecommendation(null)
        setLoading(false)
        setShowToast(false)
        setToastMessage("")
        setToastColor("success")
    })

    useEffect(() => {
        setTargetCalories(null)
    }, [profileType])

    const handleGenerateRecommendation = async () => {
        if (!profileType || !targetCalories) {
            setToastMessage("Please select both profile type and target calories")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        setLoading(true)
        try {
            const data = await generateMealRecommendation(profileType, targetCalories)
            setRecommendation(data)
        } catch (error) {
            console.error("Error fetching recommendations:", error)
            setToastMessage(error instanceof Error ? error.message : "Failed to fetch recommendations")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setLoading(false)
        }
    }

    const handleSearchRecipe = (mealName: string) => {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(mealName)} recipe`, "_blank")
    }

    return (
        <div className="generate-meals-container">
            <IonCard className="selection-card">
                <IonCardHeader>
                    <IonCardTitle style={{ color: "#002147" }}>Generate Meal Recommendations</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                    <div className="selection-form">
                        <div className="form-group">
                            <label>Profile Type</label>
                            <IonSelect
                                value={profileType}
                                placeholder="Select Profile Type"
                                onIonChange={(e) => setProfileType(e.detail.value)}
                                interface="popover"
                                className="custom-select"
                            >
                                {Object.keys(PROFILE_DESCRIPTIONS).map((type) => (
                                    <IonSelectOption key={type} value={type}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </IonSelectOption>
                                ))}
                            </IonSelect>

                            {profileType && (
                                <div className="profile-description">
                                    <p className="description-text">
                                        <IonIcon icon={informationCircleOutline} style={{ marginRight: "5px", color: "#002147" }} />
                                        {PROFILE_DESCRIPTIONS[profileType]}
                                    </p>
                                </div>
                            )}
                        </div>

                        {profileType && (
                            <div className="form-group">
                                <label>Target Calories</label>
                                <IonSelect
                                    value={targetCalories}
                                    placeholder="Select Target Calories"
                                    onIonChange={(e) => setTargetCalories(e.detail.value)}
                                    interface="popover"
                                    className="custom-select"
                                >
                                    {CALORIE_RANGES[profileType as keyof typeof CALORIE_RANGES]?.map((calories) => (
                                        <IonSelectOption key={calories} value={calories}>
                                            {calories} kcal
                                        </IonSelectOption>
                                    ))}
                                </IonSelect>
                            </div>
                        )}

                        <IonButton
                            expand="block"
                            onClick={handleGenerateRecommendation}
                            disabled={loading || !profileType || !targetCalories}
                            style={{ "--background": "#F3C677", "--color": "#002147" }}
                        >
                            {loading ? <IonSpinner name="crescent" /> : "Generate Recommendations"}
                        </IonButton>
                    </div>
                </IonCardContent>
            </IonCard>

            {recommendation && (
                <div className="recommendation-results">
                    <IonCard className="recommendation-header-card">
                        <IonCardHeader>
                            <IonCardTitle style={{ color: "#002147" }}>
                                {recommendation.profile_type.charAt(0).toUpperCase() + recommendation.profile_type.slice(1)} Plan -{" "}
                                {recommendation.target_calories} kcal
                            </IonCardTitle>
                        </IonCardHeader>
                    </IonCard>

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

export default GenerateMealsPage
