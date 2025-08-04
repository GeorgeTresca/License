import React from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonButton } from '@ionic/react';
import './HomePage.css';

const HomePage: React.FC = () => {

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Welcome Home!</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent className="ion-padding" style={{ backgroundColor: '#f0f2f5', height: '100%' }}>
                <h2 style={{ textAlign: 'center', color: '#4facfe' }}>You're successfully logged in 🎉</h2>
                <p style={{ textAlign: 'center' }}>Feel free to explore your application!</p>

                <IonButton expand="full" color="danger" onClick={handleLogout}>
                    Logout
                </IonButton>
            </IonContent>
        </IonPage>
    );
};

export default HomePage;
