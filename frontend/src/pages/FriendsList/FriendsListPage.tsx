"use client"

import type React from "react"
import { useEffect, useState } from "react"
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
    IonSearchbar,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { useIonViewWillEnter } from "@ionic/react"
import { arrowBack, personRemove } from "ionicons/icons"
import "./FriendsListPage.css"

import {
    getFriends,
    getUsernameFromId,
    removeFriend,
} from "../../services/friendService"

interface Friend {
    id: number
    sender_id: number
    receiver_id: number
    status: string
    created_at: string
    friend_id?: number
    friend_username?: string
}

const FriendsListPage: React.FC = () => {
    const [friends, setFriends] = useState<Friend[]>([])
    const [filteredFriends, setFilteredFriends] = useState<Friend[]>([])
    const [searchText, setSearchText] = useState<string>("")
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const history = useHistory()

    useIonViewWillEnter(() => {
        setSearchText("")
        fetchFriends()
    })

    useEffect(() => {
        if (searchText) {
            setFilteredFriends(
                friends.filter((friend) =>
                    friend.friend_username?.toLowerCase().includes(searchText.toLowerCase())
                )
            )
        } else {
            setFilteredFriends(friends)
        }
    }, [searchText, friends])

    const fetchFriends = async () => {
        setIsLoading(true)
        try {
            const userId = localStorage.getItem("user_id")
            const data = await getFriends()

            const processed = await Promise.all(
                data.map(async (friendship: Friend) => {
                    const friendId =
                        friendship.sender_id.toString() === userId
                            ? friendship.receiver_id
                            : friendship.sender_id
                    try {
                        const userData = await getUsernameFromId(friendId)
                        return {
                            ...friendship,
                            friend_id: friendId,
                            friend_username: userData.username,
                        }
                    } catch {
                        return {
                            ...friendship,
                            friend_id: friendId,
                            friend_username: `User ${friendId}`,
                        }
                    }
                })
            )

            setFriends(processed)
            setFilteredFriends(processed)
        } catch (error) {
            console.error("Error fetching friends:", error)
            setToastMessage("Failed to load friends")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsLoading(false)
        }
    }

    const handleRemoveFriend = async (friendshipId: number) => {
        try {
            await removeFriend(friendshipId)
            setToastMessage("Friend removed successfully")
            setToastColor("success")
            setShowToast(true)

            setFriends(friends.filter((friend) => friend.id !== friendshipId))
        } catch (error) {
            console.error("Error removing friend:", error)
            setToastMessage("Failed to remove friend")
            setToastColor("danger")
            setShowToast(true)
        }
    }

    const handleViewProfile = (username: string) => {
        history.push(`/profile/${username}`)
    }

    const handleRefresh = (event: CustomEvent) => {
        fetchFriends().then(() => {
            event.detail.complete()
        })
    }

    return (
        <IonPage className="friends-list-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" } as any}>
                    <IonButtons slot="start">
                        <IonButton onClick={() => history.push("/friends")}>
                            <IonIcon icon={arrowBack} />
                        </IonButton>
                    </IonButtons>
                    <IonTitle className="page-title">My Friends</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent />
                </IonRefresher>

                <IonSearchbar
                    value={searchText}
                    onIonChange={(e) => setSearchText(e.detail.value!)}
                    placeholder="Search friends"
                    className="friends-searchbar"
                />

                <div className="friends-container">
                    {filteredFriends.length === 0 ? (
                        <p className="no-friends">
                            {searchText ? "No friends match your search" : "You don't have any friends yet"}
                        </p>
                    ) : (
                        filteredFriends.map((friend) => (
                            <IonCard key={friend.id} className="friend-card">
                                <IonCardContent>
                                    <IonItem lines="none" className="friend-item">
                                        <IonAvatar slot="start" className="friend-avatar">
                                            <img
                                                src={`http://localhost:8000/profile_pictures/${friend.friend_id}.jpg`}
                                                onError={(e) => {
                                                    ;(e.target as HTMLImageElement).src =
                                                        "https://ionicframework.com/docs/img/demos/avatar.svg"
                                                }}
                                                alt="User avatar"
                                            />
                                        </IonAvatar>
                                        <IonLabel onClick={() => handleViewProfile(friend.friend_username || "")}>
                                            <h2>{friend.friend_username}</h2>
                                            <p>
                                                Friends since{" "}
                                                {new Date(friend.created_at).toLocaleDateString()}
                                            </p>
                                        </IonLabel>
                                        <IonButton
                                            fill="clear"
                                            color="danger"
                                            onClick={() => handleRemoveFriend(friend.id)}
                                        >
                                            <IonIcon icon={personRemove} slot="icon-only" />
                                        </IonButton>
                                    </IonItem>
                                </IonCardContent>
                            </IonCard>
                        ))
                    )}
                </div>

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={3000}
                    color={toastColor}
                />

                <IonLoading isOpen={isLoading} message="Loading friends..." />
            </IonContent>
        </IonPage>
    )
}

export default FriendsListPage
