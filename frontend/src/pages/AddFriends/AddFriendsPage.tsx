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
    IonSearchbar,
    IonList,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { useIonViewWillEnter } from '@ionic/react'
import { arrowBack, personAdd } from "ionicons/icons"
import "./AddFriendsPage.css"

import {
    searchUsers,
    getFriends,
    getSentRequests,
    sendFriendRequest,
} from "../../services/friendService"

interface User {
    id: number
    username: string
    email?: string
    profile_picture?: string
    is_friend?: boolean
    has_pending_request?: boolean
}

const AddFriendsPage: React.FC = () => {
    const [searchText, setSearchText] = useState<string>("")
    const [searchResults, setSearchResults] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [isSearching, setIsSearching] = useState<boolean>(false)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const history = useHistory()

    useIonViewWillEnter(() => {
        setSearchText("")
        setSearchResults([])
    })

    const handleSearch = async () => {
        if (!searchText.trim()) {
            setToastMessage("Please enter a username to search")
            setToastColor("warning")
            setShowToast(true)
            return
        }

        setIsSearching(true)
        try {
            const currentUserId = localStorage.getItem("user_id")
            const results = await searchUsers(searchText)
            const filteredUsers = results.filter((user: User) => user.id.toString() !== currentUserId)

            const [friends, sentRequests] = await Promise.all([getFriends(), getSentRequests()])

            const usersWithStatus = filteredUsers.map((user: User) => {
                const isFriend = friends.some(
                    (f: any) => f.sender_id === user.id || f.receiver_id === user.id
                )
                const hasPendingRequest = sentRequests.some((r: any) => r.receiver_id === user.id)

                return { ...user, is_friend: isFriend, has_pending_request: hasPendingRequest }
            })

            setSearchResults(usersWithStatus)

            if (usersWithStatus.length === 0) {
                setToastMessage("No users found")
                setToastColor("warning")
                setShowToast(true)
            }
        } catch (error) {
            console.error("Error searching users:", error)
            setToastMessage("Failed to search users")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsSearching(false)
        }
    }

    const handleSendRequest = async (userId: number) => {
        setIsLoading(true)
        try {
            await sendFriendRequest(userId)
            setToastMessage("Friend request sent successfully")
            setToastColor("success")
            setShowToast(true)

            setSearchResults(
                searchResults.map((user) =>
                    user.id === userId ? { ...user, has_pending_request: true } : user
                )
            )
        } catch (error) {
            console.error("Error sending friend request:", error)
            setToastMessage(
                `Error: ${error instanceof Error ? error.message : "Failed to send friend request"}`
            )
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsLoading(false)
        }
    }

    const handleViewProfile = (username: string) => {
        history.push(`/profile/${username}`)
    }

    return (
        <IonPage className="add-friends-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" } as any}>
                    <IonButtons slot="start">
                        <IonButton onClick={() => history.push("/friends")}>
                            <IonIcon icon={arrowBack} />
                        </IonButton>
                    </IonButtons>
                    <IonTitle className="page-title">Add Friends</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                <div className="search-container">
                    <IonSearchbar
                        value={searchText}
                        onIonChange={(e) => setSearchText(e.detail.value!)}
                        placeholder="Search by username"
                        className="user-searchbar"
                        onKeyPress={(e) => {
                            if (e.key === "Enter") {
                                handleSearch()
                            }
                        }}
                    />
                    <IonButton expand="block" onClick={handleSearch} className="search-button">
                        Search
                    </IonButton>
                </div>

                <div className="results-container">
                    {searchResults.length > 0 && (
                        <IonList className="results-list">
                            {searchResults.map((user) => (
                                <IonCard key={user.id} className="user-card">
                                    <IonCardContent>
                                        <IonItem lines="none" className="user-item">
                                            <IonAvatar slot="start" className="user-avatar">
                                                <img
                                                    src={user.profile_picture || `http://localhost:8000/profile_pictures/${user.id}.jpg`}
                                                    onError={(e) => {
                                                        ;(e.target as HTMLImageElement).src =
                                                            "https://ionicframework.com/docs/img/demos/avatar.svg"
                                                    }}
                                                    alt="User avatar"
                                                />
                                            </IonAvatar>
                                            <IonLabel onClick={() => handleViewProfile(user.username)}>
                                                <h2>{user.username}</h2>
                                            </IonLabel>
                                            {user.is_friend ? (
                                                <IonButton fill="clear" disabled>
                                                    Already Friends
                                                </IonButton>
                                            ) : user.has_pending_request ? (
                                                <IonButton fill="clear" disabled>
                                                    Request Sent
                                                </IonButton>
                                            ) : (
                                                <IonButton
                                                    fill="clear"
                                                    color="primary"
                                                    onClick={() => handleSendRequest(user.id)}
                                                >
                                                    <IonIcon icon={personAdd} slot="start" />
                                                    Add Friend
                                                </IonButton>
                                            )}
                                        </IonItem>
                                    </IonCardContent>
                                </IonCard>
                            ))}
                        </IonList>
                    )}
                </div>

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={3000}
                    color={toastColor}
                />

                <IonLoading isOpen={isLoading} message="Sending friend request..." />
                <IonLoading isOpen={isSearching} message="Searching users..." />
            </IonContent>
        </IonPage>
    )
}

export default AddFriendsPage
