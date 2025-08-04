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
    IonToast
} from "@ionic/react"
import { useParams, useHistory } from "react-router-dom"
import {
    getUserIdByUsername,
    getUserPostsById,
    likePost,
    unlikePost,
    fetchPostById,
    addCommentToPost
} from "../../services/postService"
import "../Feed/FeedPage.css"

interface Like {
    id: number
    user_id: number
    post_id: number
}

interface Comment {
    id: number
    username: string
    text: string
}

interface Post {
    id: number
    username: string
    caption?: string
    image_url?: string
    macros?: { calories?: number, protein?: number, carbs?: number, fats?: number }
    likes?: Like[]
    comments?: Comment[]
}

const UserProfilePage: React.FC = () => {
    const { username } = useParams<{ username: string }>()
    const history = useHistory()
    const [posts, setPosts] = useState<Post[]>([])
    const [newComment, setNewComment] = useState("")
    const [showToast, setShowToast] = useState(false)

    useEffect(() => {
        const fetchUserPosts = async () => {
            try {
                const user_id = await getUserIdByUsername(username)
                const data = await getUserPostsById(user_id)
                setPosts(data)
            } catch (err) {
                console.error("Error fetching user posts:", err)
            }
        }

        fetchUserPosts()
    }, [username])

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
            const updated = await fetchPostById(postId)
            setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)))
        } catch (err) {
            console.error("Error adding comment:", err)
        }
    }

    const handleMoreClick = async (postId: number) => {
        try {
            const data = await fetchPostById(postId)
            history.push({ pathname: `/user-post/${postId}`, state: { post: data } })
        } catch (err) {
            console.error("Error fetching post:", err)
        }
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
                    <h3 style={{ textAlign: "center", color: "#002147", fontSize: "1.6rem", fontWeight: "bold" }}>
                        Check the posts of <span style={{ color: "#f3c677" }}>@{username}</span>
                    </h3>

                    {posts.map((post) => {
                        const isLiked = post.likes?.some((like) => like.user_id === Number(localStorage.getItem("user_id")))

                        return (
                            <IonCard key={post.id} className="post-card">
                                {post.image_url && <IonImg src={post.image_url} className="post-image" />}
                                <IonCardContent className="post-content">
                                    <p className="post-username" style={{ fontSize: "1.3rem", fontWeight: 800 }}
                                    >@{post.username} </p>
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

                <IonToast isOpen={showToast} onDidDismiss={() => setShowToast(false)} message="Comment added" duration={2000} />
            </IonContent>
        </IonPage>
    )
}

export default UserProfilePage
