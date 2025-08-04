"use client"

import React, { useRef, useState } from "react"
import {
    IonAvatar,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonImg,
    IonLoading,
    IonPage,
    IonRow,
    IonTitle,
    IonToast,
    IonToolbar,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { statsChartOutline } from "ionicons/icons"
import { useIonViewWillEnter } from "@ionic/react"
import "./ProfilePage.css"
import "../Feed/FeedPage.css"

import { getCurrentUser } from "../../services/profileService"
import { getUserPosts, fetchPostById } from "../../services/postService"

interface User {
    id: number
    username: string
    email: string
    profile_picture: string
}

interface Like {
    id: number
    user_id: number
    post_id: number
}

interface Post {
    id: number
    username?: string
    caption?: string
    image_url?: string
    macros?: {
        calories?: number
        protein?: number
        carbs?: number
        fats?: number
    }
    likes?: Like[]
}

const ProfilePage: React.FC = () => {
    const [user, setUser] = useState<User | null>(null)
    const [posts, setPosts] = useState<Post[]>([])
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const fileInputRef = useRef<HTMLInputElement>(null)
    const history = useHistory()

    useIonViewWillEnter(() => {
        loadUserData()
    })

    const loadUserData = async () => {
        try {
            const userData = await getCurrentUser()
            setUser(userData)

            const postsData = await getUserPosts(userData.id)
            setPosts(postsData)
        } catch (error) {
            console.error("Error loading data:", error)
            setToastMessage("Failed to load data")
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsLoading(false)
        }
    }

    const handleViewStatistics = () => {
        history.push("/statistics")
    }

    const handlePostClick = async (postId: number) => {
        try {
            const post = await fetchPostById(postId)
            history.push({
                pathname: `/profile-post/${postId}`,
                state: { post },
            })
        } catch (error) {
            console.error("Failed to fetch post details:", error)
            setToastMessage("Failed to load post details")
            setToastColor("danger")
            setShowToast(true)
        }
    }

    return (
        <IonPage className="profile-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" }}>
                    <IonTitle className="mealsync-title" style={{ textAlign: "left" }}>
                        MealSync
                    </IonTitle>
                    <IonButtons className="nav-buttons" slot="end">
                        <IonButton onClick={() => history.push("/feed")}>Feed</IonButton>
                        <IonButton onClick={() => history.push("/friends")}>Friends</IonButton>
                        <IonButton onClick={() => history.push("/ai-recommendations")}>
                            AI Recommendations
                        </IonButton>
                        <IonButton onClick={() => history.push("/profile")}>My Profile</IonButton>
                        <IonButton
                            color="danger"
                            onClick={() => {
                                localStorage.removeItem("token")
                                localStorage.removeItem("user_id")
                                history.push("/login")
                            }}
                        >
                            Logout
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                {user && (
                    <div className="profile-container">
                        <div className="profile-header">
                            <div className="profile-avatar-container">
                                <IonAvatar className="profile-avatar">
                                    <img
                                        src={user.profile_picture || "/placeholder.svg"}
                                        onError={(e) => {
                                            ;(e.target as HTMLImageElement).src =
                                                "https://ionicframework.com/docs/img/demos/avatar.svg"
                                        }}
                                        alt="Profile"
                                    />
                                </IonAvatar>
                            </div>
                            <div className="profile-info">
                                <h1 className="profile-username">@{user.username}</h1>
                                <p className="profile-email">{user.email}</p>
                                <IonButton className="stats-button" onClick={handleViewStatistics}>
                                    <IonIcon slot="start" icon={statsChartOutline} />
                                    View My Statistics
                                </IonButton>
                            </div>
                        </div>

                        <h2 className="posts-title">My Posts</h2>

                        {posts.length === 0 ? (
                            <div className="no-posts">
                                <p>You haven't posted anything yet</p>
                                <IonButton onClick={() => history.push("/add-post")}>
                                    Create Your First Post
                                </IonButton>
                            </div>
                        ) : (
                            <IonGrid className="posts-grid">
                                <IonRow>
                                    {posts.map((post) => (
                                        <IonCol size="12" sizeMd="6" sizeLg="4" key={post.id}>
                                            <IonCard className="post-card" onClick={() => handlePostClick(post.id)}>
                                                {post.image_url && (
                                                    <div className="post-image-container">
                                                        <IonImg
                                                            src={post.image_url}
                                                            alt="Post"
                                                            className="post-image"
                                                        />
                                                    </div>
                                                )}
                                                <IonCardContent className="post-content">
                                                    <div className="post-caption">{post.caption}</div>
                                                    {post.macros && (
                                                        <div className="post-macros">
                                                            <span>{post.macros.calories} kcal</span>
                                                            <span>{post.macros.protein}g protein</span>
                                                        </div>
                                                    )}
                                                    <div className="post-likes">
                                                        <span>💛 {post.likes?.length || 0}</span>
                                                    </div>
                                                </IonCardContent>
                                            </IonCard>
                                        </IonCol>
                                    ))}
                                </IonRow>
                            </IonGrid>
                        )}
                    </div>
                )}

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={3000}
                    color={toastColor}
                />

                <IonLoading isOpen={isLoading} message="Loading..." />
            </IonContent>
        </IonPage>
    )
}

export default ProfilePage
