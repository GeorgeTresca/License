"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonInput,
    IonItem,
    IonLabel,
    IonTextarea,
    IonToast,
    IonCard,
    IonCardContent,
    IonImg,
    IonLoading, useIonViewWillEnter,
} from "@ionic/react"
import { useHistory } from "react-router-dom"

import "./AddPost.css"
import { createPost } from "../../services/postService"

const AddPostPage: React.FC = () => {
    const [caption, setCaption] = useState<string>("")
    const [protein, setProtein] = useState<string>("")
    const [carbs, setCarbs] = useState<string>("")
    const [fats, setFats] = useState<string>("")
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [showToast, setShowToast] = useState<boolean>(false)
    const [toastMessage, setToastMessage] = useState<string>("")
    const [toastColor, setToastColor] = useState<string>("success")
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const history = useHistory()

    useIonViewWillEnter(() => {
        setCaption("")
        setProtein("")
        setCarbs("")
        setFats("")
        setImageFile(null)
        setPreviewUrl(null)
        setShowToast(false)
        setToastMessage("")
        setIsLoading(false)
    })

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setImageFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const preventInvalidInput = (e: React.KeyboardEvent) => {
        const allowedKeys = ["Backspace", "ArrowLeft", "ArrowRight", "Delete"]
        const isDigit = /^[0-9]$/.test(e.key)

        if (!isDigit && !allowedKeys.includes(e.key)) {
            e.preventDefault()
        }
    }

    const handleSubmit = async () => {
        if (!caption.trim()) {
            setToastMessage("Please add a caption")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        if (!imageFile) {
            setToastMessage("Please add an image")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        const p = parseInt(protein) || 0
        const c = parseInt(carbs) || 0
        const f = parseInt(fats) || 0

        if (p < 0 || c < 0 || f < 0) {
            setToastMessage("Nutritional values must be positive")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        if (p > 200 || c > 300 || f > 150) {
            setToastMessage("Nutritional values are too high")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        if (p === 0 && c === 0 && f === 0) {
            setToastMessage("Please add nutritional information")
            setToastColor("danger")
            setShowToast(true)
            return
        }

        setIsLoading(true)

        try {
            await createPost({ caption, protein: p, carbs: c, fats: f, imageFile })
            setToastMessage("Post created successfully!")
            setToastColor("success")
            setShowToast(true)

            setTimeout(() => {
                history.push("/feed")
            }, 1500)
        } catch (error) {
            console.error("Error creating post:", error)
            setToastMessage(`Error: ${error instanceof Error ? error.message : "Unknown error"}`)
            setToastColor("danger")
            setShowToast(true)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <IonPage className="add-post-page">
            <IonHeader>
                <IonToolbar className="navbar" style={{ "--background": "#002147" } as any}>
                    <IonTitle className="mealsync-title" style={{ textAlign: "left" }}>
                        MealSync
                    </IonTitle>
                    <IonButtons slot="end">
                        <IonButton onClick={() => history.push("/feed", "root")}>Cancel</IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding">
                <h2 className="page-title">Create New Post</h2>

                <div className="image-upload-section">
                    {previewUrl ? (
                        <IonCard className="preview-card">
                            <IonImg src={previewUrl} alt="Preview" className="preview-image" />
                            <IonCardContent className="preview-actions">
                                <IonButton
                                    onClick={() => {
                                        setPreviewUrl(null)
                                        setImageFile(null)
                                    }}
                                    color="danger"
                                    size="small"
                                >
                                    Remove
                                </IonButton>
                            </IonCardContent>
                        </IonCard>
                    ) : (
                        <div className="upload-placeholder">
                            <p>Add a photo of your meal</p>
                            <div className="upload-buttons">
                                <IonButton onClick={() => fileInputRef.current?.click()} className="upload-button">
                                    Choose File
                                </IonButton>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                style={{ display: "none" }}
                            />
                        </div>
                    )}
                </div>

                <div className="form-section">
                    <IonItem className="caption-item">
                        <IonLabel position="stacked">Caption</IonLabel>
                        <IonTextarea
                            value={caption}
                            onIonChange={(e) => setCaption(e.detail.value!)}
                            placeholder="Write something about your meal..."
                            rows={4}
                        />
                    </IonItem>

                    <div className="nutrition-section">
                        <h3>Nutritional Information</h3>

                        <IonLabel position="fixed">Protein (g)</IonLabel>
                        <IonInput
                            type="number"
                            value={protein}
                            onIonChange={(e) => setProtein(e.detail.value!)}
                            onKeyDown={preventInvalidInput}
                            className="nutrition-input"
                        />

                        <div style={{ height: "20px" }}></div>

                        <IonLabel position="fixed">Carbs (g)</IonLabel>
                        <IonInput
                            type="number"
                            value={carbs}
                            onIonChange={(e) => setCarbs(e.detail.value!)}
                            onKeyDown={preventInvalidInput}
                            className="nutrition-input"
                        />

                        <div style={{ height: "20px" }}></div>

                        <IonLabel position="fixed">Fats (g)</IonLabel>
                        <IonInput
                            type="number"
                            value={fats}
                            onIonChange={(e) => setFats(e.detail.value!)}
                            onKeyDown={preventInvalidInput}
                            className="nutrition-input"
                        />
                    </div>

                    <IonButton expand="block" onClick={handleSubmit} className="submit-button">
                        Post
                    </IonButton>
                </div>

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={3000}
                    color={toastColor}
                />

                <IonLoading isOpen={isLoading} message="Creating post..." />
            </IonContent>
        </IonPage>
    )
}

export default AddPostPage
