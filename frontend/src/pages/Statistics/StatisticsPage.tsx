"use client"

import React, { useEffect, useState } from "react"
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonDatetime,
    IonToast,
    IonLoading,
    IonGrid,
    IonRow,
    IonCol,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { arrowBack, flame, fish, leaf, water } from "ionicons/icons"
import "./StatisticsPage.css"
import { getNutritionStatistics } from "../../services/statisticsService"

interface NutritionStatistics {
    average_calories: number
    average_protein: number
    average_carbs: number
    average_fats: number
    protein_distribution: number
    carbs_distribution: number
    fats_distribution: number
    total_days_considered: number
}

const StatisticsPage: React.FC = () => {
    const [startDate, setStartDate] = useState<string>(getDefaultStartDate())
    const [endDate, setEndDate] = useState<string>(getDefaultEndDate())
    const [statistics, setStatistics] = useState<NutritionStatistics | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const history = useHistory()

    useEffect(() => {
        fetchStatistics()
    }, [])

    function getDefaultStartDate() {
        const date = new Date()
        date.setMonth(date.getMonth() - 1)
        return date.toISOString().split("T")[0]
    }

    function getDefaultEndDate() {
        return new Date().toISOString().split("T")[0]
    }

    const fetchStatistics = async () => {
        setIsLoading(true)
        try {
            const data = await getNutritionStatistics(startDate, endDate)
            setStatistics(data)
        } catch (error) {
            console.error("Error fetching statistics:", error)
            setToastMessage("Failed to load statistics")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsLoading(false)
        }
    }

    const handleDateChange = () => {
        if (new Date(startDate) > new Date(endDate)) {
            setToastMessage("Start date cannot be after end date")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        fetchStatistics()
    }

    return (
        <IonPage className="statistics-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" } as any}>
                    <IonButtons slot="start">
                        <IonButton onClick={() => history.push("/profile")}>
                            <IonIcon icon={arrowBack} />
                        </IonButton>
                    </IonButtons>
                    <IonTitle className="page-title">Nutritional Statistics</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                <div className="statistics-container">
                    <IonCard className="date-range-card">
                        <IonCardHeader>
                            <IonCardTitle>Select Date Range</IonCardTitle>
                        </IonCardHeader>
                        <IonCardContent>
                            <IonGrid>
                                <IonRow>
                                    <IonCol size="12" sizeMd="6">
                                        <IonItem>
                                            <IonLabel position="stacked">Start Date</IonLabel>
                                            <IonDatetime
                                                value={startDate}
                                                onIonChange={(e) => {
                                                    const value = e.detail.value;
                                                    if (typeof value === "string") {
                                                        setStartDate(value.split("T")[0]);
                                                    }
                                                }}
                                                presentation="date"
                                            />
                                        </IonItem>
                                    </IonCol>
                                    <IonCol size="12" sizeMd="6">
                                        <IonItem>
                                            <IonLabel position="stacked">End Date</IonLabel>
                                            <IonDatetime
                                                value={endDate}
                                                onIonChange={(e) => {
                                                    const value = e.detail.value;
                                                    if (typeof value === "string") {
                                                        setEndDate(value.split("T")[0]);
                                                    }
                                                }}
                                                presentation="date"
                                            />
                                        </IonItem>
                                    </IonCol>
                                </IonRow>
                            </IonGrid>
                            <IonButton expand="block" onClick={handleDateChange} className="apply-button">
                                Apply
                            </IonButton>
                        </IonCardContent>
                    </IonCard>

                    {statistics ? (
                        <>
                            <div className="stats-summary">
                                <p className="days-considered">
                                    Data from <strong>{statistics.total_days_considered}</strong> days with complete nutrition information
                                </p>
                            </div>

                            <IonGrid>
                                <IonRow>
                                    <IonCol size="12" sizeMd="6">
                                        <IonCard className="stats-card">
                                            <IonCardHeader>
                                                <IonCardTitle>Daily Averages</IonCardTitle>
                                            </IonCardHeader>
                                            <IonCardContent>
                                                <div className="stats-grid">
                                                    <div className="stat-item">
                                                        <div className="stat-icon calories">
                                                            <IonIcon icon={flame} />
                                                        </div>
                                                        <div className="stat-value">{Math.round(statistics.average_calories)}</div>
                                                        <div className="stat-label">Calories</div>
                                                    </div>
                                                    <div className="stat-item">
                                                        <div className="stat-icon protein">
                                                            <IonIcon icon={fish} />
                                                        </div>
                                                        <div className="stat-value">{Math.round(statistics.average_protein)}g</div>
                                                        <div className="stat-label">Protein</div>
                                                    </div>
                                                    <div className="stat-item">
                                                        <div className="stat-icon carbs">
                                                            <IonIcon icon={leaf} />
                                                        </div>
                                                        <div className="stat-value">{Math.round(statistics.average_carbs)}g</div>
                                                        <div className="stat-label">Carbs</div>
                                                    </div>
                                                    <div className="stat-item">
                                                        <div className="stat-icon fats">
                                                            <IonIcon icon={water} />
                                                        </div>
                                                        <div className="stat-value">{Math.round(statistics.average_fats)}g</div>
                                                        <div className="stat-label">Fats</div>
                                                    </div>
                                                </div>
                                            </IonCardContent>
                                        </IonCard>
                                    </IonCol>

                                    <IonCol size="12" sizeMd="6">
                                        <IonCard className="stats-card">
                                            <IonCardHeader>
                                                <IonCardTitle>Macronutrient Distribution</IonCardTitle>
                                            </IonCardHeader>
                                            <IonCardContent>
                                                <div className="distribution-stats">
                                                    <div className="distribution-item protein">
                                                        <div className="distribution-label">Protein</div>
                                                        <div className="distribution-value">{statistics.protein_distribution.toFixed(1)}%</div>
                                                        <div className="distribution-bar">
                                                            <div
                                                                className="distribution-fill"
                                                                style={{ width: `${statistics.protein_distribution}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                    <div className="distribution-item carbs">
                                                        <div className="distribution-label">Carbs</div>
                                                        <div className="distribution-value">{statistics.carbs_distribution.toFixed(1)}%</div>
                                                        <div className="distribution-bar">
                                                            <div
                                                                className="distribution-fill"
                                                                style={{ width: `${statistics.carbs_distribution}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                    <div className="distribution-item fats">
                                                        <div className="distribution-label">Fats</div>
                                                        <div className="distribution-value">{statistics.fats_distribution.toFixed(1)}%</div>
                                                        <div className="distribution-bar">
                                                            <div
                                                                className="distribution-fill"
                                                                style={{ width: `${statistics.fats_distribution}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </IonCardContent>
                                        </IonCard>
                                    </IonCol>
                                </IonRow>
                            </IonGrid>
                        </>
                    ) : !isLoading ? (
                        <div className="no-data">
                            <p>No nutrition data available for the selected date range.</p>
                            <p>Try selecting a different date range or add more meal posts.</p>
                        </div>
                    ) : null}
                </div>

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={3000}
                    color={toastColor}
                />

                <IonLoading isOpen={isLoading} message="Loading statistics..." />
            </IonContent>
        </IonPage>


    )
}

export default StatisticsPage
