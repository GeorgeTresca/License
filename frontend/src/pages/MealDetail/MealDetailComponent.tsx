"use client"

import type React from "react"
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonButton, IonIcon, IonImg, IonChip } from "@ionic/react"
import { search, flame } from "ionicons/icons"
import "./MealDetailComponent.css"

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

interface MealDetailComponentProps {
    meal: Meal
    onSearchRecipe: () => void
}

const MealDetailComponent: React.FC<MealDetailComponentProps> = ({ meal, onSearchRecipe }) => {
    return (
        <IonCard className="meal-card">
            <div className="meal-image-container">
                <IonImg src={meal.photo_url} alt={meal.name} className="meal-image" />
                <div className="meal-calories">
                    <IonIcon icon={flame} color="danger" />
                    <span>{meal.calories} kcal</span>
                </div>
            </div>

            <IonCardHeader>
                <IonCardTitle className="meal-title">{meal.name}</IonCardTitle>
            </IonCardHeader>

            <IonCardContent>
                <div className="macros-container">
                    <div className="macro">
                        <span className="macro-value">{meal.protein.toFixed(1)}g</span>
                        <span className="macro-label">Protein</span>
                    </div>
                    <div className="macro">
                        <span className="macro-value">{meal.carbs.toFixed(1)}g</span>
                        <span className="macro-label">Carbs</span>
                    </div>
                    <div className="macro">
                        <span className="macro-value">{meal.fats.toFixed(1)}g</span>
                        <span className="macro-label">Fats</span>
                    </div>
                </div>

                <div className="ingredients-container">
                    <h4>Ingredients:</h4>
                    <div className="ingredients-list">
                        {meal.ingredients.map((ingredient, index) => (
                            <IonChip key={index} color="primary" className="ingredient-chip">
                                {ingredient}
                            </IonChip>
                        ))}
                    </div>
                </div>

                <IonButton expand="block" onClick={onSearchRecipe} style={{ "--background": "#F3C677", "--color": "#002147" }}>
                    <IonIcon slot="start" icon={search} />
                    Search Recipe on Google
                </IonButton>
            </IonCardContent>
        </IonCard>
    )
}

export default MealDetailComponent
