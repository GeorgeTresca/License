"use client"

import type React from "react"
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonCard,
    IonCardContent,
    IonIcon,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { personAdd, people, mailUnread } from "ionicons/icons"
import "./FriendsPage.css"
import "..//Feed/FeedPage.css"

const FriendsPage: React.FC = () => {
    const history = useHistory()

    const navigateTo = (path: string) => {
        history.push(path)
    }

    return (
        <IonPage className="feed-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" }}>
                    <IonTitle className="mealsync-title" style={{ textAlign: "left" }}>
                        MealSync
                    </IonTitle>
                    <IonButtons className="nav-buttons" slot="end">
                        <IonButton onClick={() => history.push("/feed")}>Feed</IonButton>
                        <IonButton onClick={() => history.push("/friends")}>Friends</IonButton>
                        <IonButton onClick={() => history.push("/ai-recommendations")}>AI Recommendations</IonButton>
                        <IonButton onClick={() => history.push("/profile")}>My Profile</IonButton>
                        <IonButton
                            color="danger"
                            onClick={() => {
                                localStorage.removeItem("token");
                                localStorage.removeItem("user_id");
                                history.push("/login");
                            }}
                        >
                            Logout
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">


                <div className="friends-options">

                    <IonCard className="option-card" onClick={() => navigateTo("/friends/add")}>
                        <IonCardContent className="option-content">
                            <div className="option-icon">
                                <IonIcon icon={personAdd} />
                            </div>
                            <h2>Add Friends</h2>
                            <p>Find and connect with new users</p>
                        </IonCardContent>
                    </IonCard>

                    <IonCard className="option-card" onClick={() => navigateTo("/friends/list")}>
                        <IonCardContent className="option-content">
                            <div className="option-icon">
                                <IonIcon icon={people} />
                            </div>
                            <h2>My Friends</h2>
                            <p>See all your current friends</p>
                        </IonCardContent>
                    </IonCard>

                    <IonCard className="option-card" onClick={() => navigateTo("/friends/pending")}>
                        <IonCardContent className="option-content">
                            <div className="option-icon">
                                <IonIcon icon={mailUnread} />
                            </div>
                            <h2>Pending Requests</h2>
                            <p>View and manage your friend requests</p>
                        </IonCardContent>
                    </IonCard>

                </div>
            </IonContent>
        </IonPage>
    )
}

export default FriendsPage
