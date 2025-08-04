"use client"

import type React from "react"
import { useState } from "react"
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButton,
    IonButtons,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonLabel,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { saveOutline, restaurant, arrowBack } from "ionicons/icons"
import GenerateMealsPage from "../GenerateMeals/GenerateMealsPage"
import SavedRecommendationsPage from "../SavedRecommendations/SavedRecommendationsPage"
import "./AIRecommendationsPage.css"

const AIRecommendationsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<string>("generate")
    const history = useHistory()

    return (
        <IonPage className="ai-recommendations-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" }}>
                    <IonButtons slot="start">
                        <IonButton onClick={() => history.goBack()}>
                            <IonIcon icon={arrowBack} />
                        </IonButton>
                    </IonButtons>
                    <IonTitle className="mealsync-title" style={{ textAlign: "left" }}>
                        AI Meal Recommendations
                    </IonTitle>
                    <IonButtons className="nav-buttons" slot="end">
                        <IonButton onClick={() => history.push("/feed")}>Feed</IonButton>
                        <IonButton onClick={() => history.push("/friends")}>Friends</IonButton>
                        <IonButton onClick={() => history.push("/ai-recommendations")}>AI Recommendations</IonButton>
                        <IonButton onClick={() => history.push("/profile")}>My Profile</IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>
                <div className="segment-container">
                    <IonSegment value={activeTab} onIonChange={(e) => setActiveTab(e.detail.value as string)}>
                        <IonSegmentButton value="generate">
                            <IonIcon icon={restaurant} />
                            <IonLabel>Generate Meals</IonLabel>
                        </IonSegmentButton>
                        <IonSegmentButton value="saved">
                            <IonIcon icon={saveOutline} />
                            <IonLabel>Generated Recommendations</IonLabel>
                        </IonSegmentButton>
                    </IonSegment>
                </div>

                <div className="recommendations-container">
                    {activeTab === "generate" ? <GenerateMealsPage /> : <SavedRecommendationsPage />}
                </div>
            </IonContent>
        </IonPage>
    )
}

export default AIRecommendationsPage
