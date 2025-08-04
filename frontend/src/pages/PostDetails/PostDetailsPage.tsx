"use client"

import type React from "react"
import { IonContent, IonPage, IonButton, IonFab, IonFabButton, IonIcon } from "@ionic/react"
import { useLocation, useHistory } from "react-router-dom"
import {
    arrowBackOutline,
    restaurantOutline,
    chatbubbleOutline,
    documentTextOutline,
    flameOutline,
    fishOutline,
    leafOutline,
    waterOutline,
} from "ionicons/icons"
import "./PostDetailsPage.css"

interface Comment {
    id: number
    username: string
    text: string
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
    comments?: Comment[]
}

const PostDetailsPage: React.FC = () => {
    const location = useLocation<{ post: Post }>()
    const { post } = location.state || {}
    const history = useHistory()

    const handleBack = () => {
        history.push("/feed")
    }

    if (!post) {
        return (
            <IonPage className="post-details-page">
                <IonContent>
                    <div style={{ padding: 20, textAlign: "center" }}>
                        <h2>Post not found</h2>
                        <IonButton onClick={handleBack}>Back to Feed</IonButton>
                    </div>
                </IonContent>
            </IonPage>
        )
    }

    return (
        <IonPage className="post-details-page">
            <IonContent className="post-details-container">
                {/* Header with image and user info */}
                <div className="details-header">
                    <div
                        className="username"
                        onClick={() => history.push(`/profile/${post.username}`)}
                        style={{cursor: "pointer"}}
                    >
                        @{post.username}
                    </div>
                    <div className="like-info">
                        <span style={{fontSize: "1.4rem", color: "#FFD700"}}>💛</span>
                        {post.likes?.length || 0} likes
                    </div>
                </div>

                {/* Main content */}
                <div className="details-content">
                    {/* Nutrition information */}
                    {post.macros && (
                        <div className="nutrition-card">
                            <div className="nutrition-title">
                                <IonIcon icon={restaurantOutline}/>
                                Nutrition Facts
                            </div>
                            <div className="nutrition-grid">
                                {post.macros.calories !== undefined && (
                                    <div className="nutrition-item">
                                        <IonIcon icon={flameOutline} style={{color: "#f3c677", fontSize: "1.5rem"}}/>
                                        <div className="nutrition-value">{post.macros.calories}</div>
                                        <div className="nutrition-label">Calories</div>
                                    </div>
                                )}
                                {post.macros.protein !== undefined && (
                                    <div className="nutrition-item">
                                        <IonIcon icon={fishOutline} style={{color: "#f3c677", fontSize: "1.5rem"}}/>
                                        <div className="nutrition-value">{post.macros.protein}g</div>
                                        <div className="nutrition-label">Protein</div>
                                    </div>
                                )}
                                {post.macros.carbs !== undefined && (
                                    <div className="nutrition-item">
                                        <IonIcon icon={leafOutline} style={{color: "#f3c677", fontSize: "1.5rem"}}/>
                                        <div className="nutrition-value">{post.macros.carbs}g</div>
                                        <div className="nutrition-label">Carbs</div>
                                    </div>
                                )}
                                {post.macros.fats !== undefined && (
                                    <div className="nutrition-item">
                                        <IonIcon icon={waterOutline} style={{color: "#f3c677", fontSize: "1.5rem"}}/>
                                        <div className="nutrition-value">{post.macros.fats}g</div>
                                        <div className="nutrition-label">Fats</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Description section */}
                    {post.caption && (
                        <div className="description-section">
                            <div className="section-title">
                                <IonIcon icon={documentTextOutline}/>
                                Description
                            </div>
                            <div className="description-text">{post.caption}</div>
                        </div>
                    )}

                    {/* Comments section */}
                    <div className="comments-section">
                        <div className="section-title">
                            <IonIcon icon={chatbubbleOutline}/>
                            Comments ({post.comments?.length || 0})
                        </div>

                        {post.comments && post.comments.length > 0 ? (
                            post.comments.map((comment, index) => (
                                <div key={index} className="comment">
                                    <div className="comment-header">
                                        <div className="comment-username">@{comment.username}</div>
                                    </div>
                                    <div className="comment-text">{comment.text}</div>
                                </div>
                            ))
                        ) : (
                            <div style={{color: "rgba(255,255,255,0.7)", padding: "10px 0"}}>No comments yet.</div>
                        )}
                    </div>
                </div>


                <div className="back-button">
                    <IonButton expand="block" onClick={handleBack}>
                        BACK TO FEED
                    </IonButton>
                </div>


            </IonContent>
        </IonPage>
    )
}

export default PostDetailsPage

