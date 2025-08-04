"use client"

import type React from "react"
import { useState } from "react"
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
    IonItem,
    IonLabel,
    IonAvatar,
    IonIcon,
    IonToast,
    IonLoading,
    IonRefresher,
    IonRefresherContent,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { useIonViewWillEnter } from "@ionic/react"
import { checkmarkCircle, closeCircle, arrowBack } from "ionicons/icons"
import "./PendingRequestsPage.css"

import {
    getPendingRequests,
    getSentRequests,
    getUsernameFromId,
    acceptFriendRequest,
    rejectFriendRequest,
} from "../../services/friendService"

interface FriendRequest {
    id: number
    sender_id: number
    receiver_id: number
    status: string
    created_at: string
    sender_username?: string
}

const PendingRequestsPage: React.FC = () => {
    const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([])
    const [sentRequests, setSentRequests] = useState<FriendRequest[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const history = useHistory()

    useIonViewWillEnter(() => {
        fetchRequests()
    })

    const fetchRequests = async () => {
        setIsLoading(true)
        try {
            const [pending, sent] = await Promise.all([
                getPendingRequests(),
                getSentRequests(),
            ])

            const pendingWithUsernames = await Promise.all(
                pending.map(async (request: FriendRequest) => {
                    try {
                        const data = await getUsernameFromId(request.sender_id)
                        return { ...request, sender_username: data.username }
                    } catch {
                        return request
                    }
                })
            )

            const sentWithUsernames = await Promise.all(
                sent.map(async (request: FriendRequest) => {
                    try {
                        const data = await getUsernameFromId(request.receiver_id)
                        return { ...request, sender_username: data.username }
                    } catch {
                        return request
                    }
                })
            )

            setPendingRequests(pendingWithUsernames)
            setSentRequests(sentWithUsernames)
        } catch (error) {
            console.error("Error fetching requests:", error)
            setToastMessage("Failed to load friend requests")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsLoading(false)
        }
    }

    const handleAccept = async (requestId: number) => {
        try {
            await acceptFriendRequest(requestId)
            setToastMessage("Friend request accepted!")
            setToastColor("success")
            setShowToast(true)

            setPendingRequests(pendingRequests.filter((req) => req.id !== requestId))
        } catch (error) {
            console.error("Error accepting request:", error)
            setToastMessage("Failed to accept request")
            setToastColor("danger")
            setShowToast(true)
        }
    }

    const handleReject = async (requestId: number) => {
        try {
            await rejectFriendRequest(requestId)
            setToastMessage("Friend request rejected")
            setToastColor("success")
            setShowToast(true)

            setPendingRequests(pendingRequests.filter((req) => req.id !== requestId))
        } catch (error) {
            console.error("Error rejecting request:", error)
            setToastMessage("Failed to reject request")
            setToastColor("danger")
            setShowToast(true)
        }
    }

    const handleRefresh = (event: CustomEvent) => {
        fetchRequests().then(() => {
            event.detail.complete()
        })
    }

    return (
        <IonPage className="pending-requests-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" } as any}>
                    <IonButtons slot="start">
                        <IonButton onClick={() => history.push("/friends")}>
                            <IonIcon icon={arrowBack} />
                        </IonButton>
                    </IonButtons>
                    <IonTitle className="page-title">Pending Requests</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent />
                </IonRefresher>

                <div className="requests-container">
                    <div className="section">
                        <h2 className="section-title">Received Requests</h2>
                        {pendingRequests.length === 0 ? (
                            <p className="no-requests">No pending friend requests</p>
                        ) : (
                            pendingRequests.map((request) => (
                                <IonCard key={request.id} className="request-card">
                                    <IonCardContent>
                                        <IonItem lines="none" className="request-item">
                                            <IonAvatar slot="start" className="request-avatar">
                                                <img
                                                    src={`http://localhost:8000/profile_pictures/${request.sender_id}.jpg`}
                                                    onError={(e) => {
                                                        ;(e.target as HTMLImageElement).src =
                                                            "https://ionicframework.com/docs/img/demos/avatar.svg"
                                                    }}
                                                    alt="User avatar"
                                                />
                                            </IonAvatar>
                                            <IonLabel>
                                                <h2>{request.sender_username || `User ${request.sender_id}`}</h2>
                                                <p>Wants to be your friend</p>
                                            </IonLabel>
                                            <div className="request-actions">
                                                <IonButton
                                                    fill="clear"
                                                    color="success"
                                                    onClick={() => handleAccept(request.id)}
                                                >
                                                    <IonIcon icon={checkmarkCircle} slot="icon-only" />
                                                </IonButton>
                                                <IonButton
                                                    fill="clear"
                                                    color="danger"
                                                    onClick={() => handleReject(request.id)}
                                                >
                                                    <IonIcon icon={closeCircle} slot="icon-only" />
                                                </IonButton>
                                            </div>
                                        </IonItem>
                                    </IonCardContent>
                                </IonCard>
                            ))
                        )}
                    </div>

                    <div className="section">
                        <h2 className="section-title">Sent Requests</h2>
                        {sentRequests.length === 0 ? (
                            <p className="no-requests">No sent friend requests</p>
                        ) : (
                            sentRequests.map((request) => (
                                <IonCard key={request.id} className="request-card">
                                    <IonCardContent>
                                        <IonItem lines="none" className="request-item">
                                            <IonAvatar slot="start" className="request-avatar">
                                                <img
                                                    src={`http://localhost:8000/profile_pictures/${request.receiver_id}.jpg`}
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        const base = `http://localhost:8000/profile_pictures/${request.receiver_id}`;
                                                        const extensions = ["png", "jpeg"];
                                                        let attempt = 0;

                                                        const tryNext = () => {
                                                            if (attempt < extensions.length) {
                                                                target.src = `${base}.${extensions[attempt++]}`;
                                                            } else {
                                                                target.src = "https://ionicframework.com/docs/img/demos/avatar.svg";
                                                            }
                                                        };

                                                        tryNext();
                                                        target.onerror = tryNext;
                                                    }}
                                                    alt="User avatar"
                                                />
                                            </IonAvatar>
                                            <IonLabel>
                                                <h2>{request.sender_username || `User ${request.receiver_id}`}</h2>
                                                <p>Request pending</p>
                                            </IonLabel>
                                        </IonItem>
                                    </IonCardContent>
                                </IonCard>
                            ))
                        )}
                    </div>
                </div>

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={3000}
                    color={toastColor}
                />

                <IonLoading isOpen={isLoading} message="Loading requests..." />
            </IonContent>
        </IonPage>
    )
}

export default PendingRequestsPage
