import React, { useEffect, useState } from "react"
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardContent,
    IonButton,
    IonImg,
    IonButtons,
    IonInput,
    IonToast,
    IonFab,
    IonFabButton,
    IonIcon,
    useIonViewWillEnter,
} from "@ionic/react"
import { useHistory } from "react-router-dom"
import { addOutline, statsChartOutline } from "ionicons/icons"
import "./FeedPage.css"
import {
    fetchFeed,
    fetchPostById,
    likePost,
    unlikePost,
    addCommentToPost,
} from "../../services/postService"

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

const FeedPage: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([])
    const [newComment, setNewComment] = useState<string>("")
    const [showToast, setShowToast] = useState(false)
    const history = useHistory()

    useIonViewWillEnter(() => {
        const loadFeed = async () => {
            try {
                const data = await fetchFeed()
                setPosts(data)
            } catch (error) {
                console.error("Error fetching feed:", error)
            }
        }

        loadFeed()
    })

    const handleLikeClick = async (postId: number) => {
        const currentUserId = Number(localStorage.getItem("user_id") || "0")
        const updatedPosts = posts.map((post) =>
            post.id === postId
                ? {
                    ...post,
                    likes: post.likes?.some((like) => like.user_id === currentUserId)
                        ? post.likes.filter((like) => like.user_id !== currentUserId)
                        : [...(post.likes || []), { id: Date.now(), user_id: currentUserId, post_id: postId }],
                }
                : post
        )

        setPosts(updatedPosts)

        try {
            const isLiked = updatedPosts.find((p) => p.id === postId)?.likes?.some((like) => like.user_id === currentUserId)
            if (isLiked) {
                await likePost(postId)
            } else {
                await unlikePost(postId)
            }
            const updatedPost = await fetchPostById(postId)
            setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)))
        } catch (err) {
            console.error("Failed to update like:", err)
        }
    }

    const handleAddComment = async (postId: number) => {
        if (!newComment.trim()) return

        try {
            await addCommentToPost(postId, newComment)
            setNewComment("")
            setShowToast(true)
            const updatedPost = await fetchPostById(postId)
            setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)))
        } catch (err) {
            console.error("Error adding comment:", err)
        }
    }

    const handleMoreClick = async (postId: number) => {
        try {
            const data = await fetchPostById(postId)
            history.push({ pathname: `/post/${postId}`, state: { post: data } })
        } catch (err) {
            console.error("Error fetching post:", err)
        }
    }

    const handleUsernameClick = (username: string) => {
        history.push(`/profile/${username}`)
    }

    const handleAddPost = () => {
        history.push("/add-post")
    }

    const handleViewStats = () => {
        history.push("/statistics")
    }

    return (
        <IonPage className="feed-page">
            <IonHeader>
                <IonToolbar className="navbar">
                    <IonTitle className="mealsync-title">MealSync</IonTitle>
                    <IonButtons className="nav-buttons" slot="end">
                        <IonButton onClick={() => history.push("/feed")}>Feed</IonButton>
                        <IonButton onClick={() => history.push("/friends")}>Friends</IonButton>
                        <IonButton onClick={() => history.push("/ai-recommendations")}>AI Recommendations</IonButton>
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

            <IonContent fullscreen>
                <div className="feed-container">
                    {posts.map((post) => {
                        const isLiked = post.likes?.some(
                            (like) => like.user_id === Number(localStorage.getItem("user_id"))
                        )

                        return (
                            <IonCard key={post.id} className="post-card">
                                {post.image_url && (
                                    <IonImg src={post.image_url} className="post-image" />
                                )}
                                <IonCardContent className="post-content">
                                    <p
                                        className="post-username"
                                        onClick={() => handleUsernameClick(post.username!)}
                                        style={{ fontSize: "1.3rem", fontWeight: "800" }}
                                    >
                                        @{post.username}
                                    </p>
                                    <div className="like-section">💛 {post.likes?.length || 0}</div>
                                    <div className="post-actions">
                                        <IonButton className="post-button" onClick={() => handleLikeClick(post.id)}>
                                            {isLiked ? "Unlike" : "Like"}
                                        </IonButton>
                                        <IonButton className="post-button" onClick={() => handleMoreClick(post.id)}>
                                            More
                                        </IonButton>
                                    </div>
                                    <div className="comment-section">
                                        <IonInput
                                            className="comment-input"
                                            value={newComment}
                                            placeholder="Add a comment..."
                                            onIonInput={(e) => setNewComment(e.detail.value!)}
                                        />
                                        <IonButton className="comment-button" onClick={() => handleAddComment(post.id)}>
                                            Add Comment
                                        </IonButton>
                                    </div>
                                </IonCardContent>
                            </IonCard>
                        )
                    })}
                </div>

                <IonFab vertical="bottom" horizontal="end" slot="fixed" className="add-post-fab">
                    <IonFabButton onClick={handleAddPost} className="fab-button">
                        <IonIcon icon={addOutline} />
                    </IonFabButton>
                </IonFab>

                <IonFab vertical="bottom" horizontal="start" slot="fixed" className="stats-fab">
                    <IonFabButton onClick={handleViewStats} className="fab-button">
                        <IonIcon icon={statsChartOutline} />
                    </IonFabButton>
                </IonFab>

                <IonToast isOpen={showToast} onDidDismiss={() => setShowToast(false)} message="Comment added" duration={2000} />
            </IonContent>
        </IonPage>
    )
}

export default FeedPage
