import React, { useState } from 'react';
import {
    IonContent,
    IonPage,
    IonInput,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonToast
} from '@ionic/react';
import { registerUser } from '../../services/authService';
import { registerSchema } from '../../utils/validationSchemas';
import './RegisterPage.css';

const RegisterPage: React.FC = () => {
    const [username, setUsername] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [profilePicture, setProfilePicture] = useState<File | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [showSuccess, setShowSuccess] = useState<boolean>(false);

    const handleRegister = async () => {
        if (!username || !email || !password || !profilePicture) {
            setErrorMessage('All fields are mandatory');
            return;
        }

        try {
            await registerSchema.validate({
                username,
                email,
                password,
                profilePicture
            });

            await registerUser(username, email, password, profilePicture);
            setShowSuccess(true);
            setTimeout(() => window.location.href = '/login', 2000);
        } catch (error: any) {
            setErrorMessage(error.message);
        }
    };

    return (
        <IonPage>
            <IonContent className="register-content" fullscreen={true}>
                <div className="center-container">
                    <IonCard className="register-card">
                        <IonCardHeader>
                            <IonCardTitle>Create an Account</IonCardTitle>
                        </IonCardHeader>

                        <IonCardContent>
                            <IonInput
                                placeholder="Username"
                                value={username}
                                onIonInput={(e) => setUsername(e.detail.value!)}
                            />

                            <IonInput
                                placeholder="Email"
                                type="email"
                                value={email}
                                onIonInput={(e) => setEmail(e.detail.value!)}
                            />

                            <IonInput
                                placeholder="Password"
                                type="password"
                                value={password}
                                onIonInput={(e) => setPassword(e.detail.value!)}
                            />

                            <div className="profile-upload">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setProfilePicture(e.target.files?.[0] || null)}
                                />
                                <p className="upload-info">
                                    Please upload a profile picture (JPG, PNG, or GIF under 5MB).
                                </p>
                            </div>

                            <IonButton expand="full" className="create-account-btn" onClick={handleRegister}>
                                Create an Account
                            </IonButton>
                        </IonCardContent>
                    </IonCard>
                </div>

                <IonToast
                    isOpen={showSuccess}
                    message="Registration successful! Redirecting to login..."
                    duration={1500}
                    color="success"
                />

                <IonToast
                    isOpen={!!errorMessage}
                    message={errorMessage || 'Registration failed. Please try again.'}
                    duration={3000}
                    color="danger"
                    onDidDismiss={() => setErrorMessage(null)}
                />
            </IonContent>
        </IonPage>
    );
};

export default RegisterPage;
