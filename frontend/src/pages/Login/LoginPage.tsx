import React, { useState } from 'react';
import {
    IonContent,
    IonPage,
    IonInput,
    IonButton,
    IonToast
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { loginUser } from '../../services/authService';
import { loginSchema } from '../../utils/validationSchemas';
import './LoginPage.css';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const history = useHistory();

    const handleLogin = async () => {
        if (!email || !password) {
            setErrorMessage('All fields are mandatory');
            return;
        }

        try {
            await loginSchema.validate({ email, password });

            const response = await loginUser(email, password);
            localStorage.setItem('token', response.access_token);

            localStorage.setItem('token', response.access_token);
            localStorage.setItem('user_id', response.user.id.toString());

            window.location.href = '/feed';
        } catch (error: any) {
            setErrorMessage(error.message);
        }
    };

    const handleRegisterRedirect = () => {
        history.push('/register');
    };

    return (
        <IonPage>
            <IonContent className="login-content" fullscreen={true}>
                <div className="center-container">
                    <div className="login-box">
                        <div className="title-container">
                            <h1 className="mealsync-title">MealSync</h1>
                        </div>

                        <IonInput
                            placeholder="Email"
                            type="text"
                            value={email}
                            onIonInput={(e) => setEmail(e.detail.value!)}
                        />

                        <IonInput
                            placeholder="Password"
                            type="password"
                            value={password}
                            onIonInput={(e) => setPassword(e.detail.value!)}
                        />

                        <IonButton expand="full" className="login-button" onClick={handleLogin}>
                            Login
                        </IonButton>

                        <div className="register-section">
                            <span>Don't have an account?</span>

                            <IonButton
                                expand="full"
                                className="create-account-btn"
                                onClick={handleRegisterRedirect}
                            >
                                Create an Account
                            </IonButton>
                        </div>
                    </div>
                </div>

                <IonToast
                    isOpen={!!errorMessage}
                    message={errorMessage || 'An error occurred'}
                    duration={3000}
                    color="danger"
                    onDidDismiss={() => setErrorMessage(null)}
                />
            </IonContent>
        </IonPage>
    );
};

export default LoginPage;
