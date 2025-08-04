

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import React from 'react';
import { IonApp, IonRouterOutlet } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Route, Redirect } from 'react-router-dom';
import LoginPage from './pages/Login/LoginPage';
import RegisterPage from './pages/Register/RegisterPage';
import HomePage from './pages/Home/HomePage';
import FeedPage from './pages/Feed/FeedPage';
import PostDetailsPage from "./pages/PostDetails/PostDetailsPage";
import UserProfilePage from "./pages/VisitUser/VisitUserPage";
import PostDetailsUserPage from "./pages/PostDetailUser/PostDetailUserPage";
import AddPostPage from "./pages/AddPost/AddPost";
import FriendsPage from "./pages/Friends/FriendsPage";
import AddFriendsPage from "./pages/AddFriends/AddFriendsPage";
import FriendsListPage from "./pages/FriendsList/FriendsListPage";
import PendingRequestsPage from "./pages/PendingRequests/PendingRequestsPage";
import ProfilePage from "./pages/Profile/ProfilePage";
import PostDetailsProfilePage from "./pages/PostDetailsProfile/PostDetailsProfilePage";
import StatisticsPage from "./pages/Statistics/StatisticsPage";
import AIRecommendationsPage from "./pages/AIRecommendations/AIRecommendationsPage";  

const App: React.FC = () => {
    const isAuthenticated = !!localStorage.getItem('token');

    return (
        <IonApp>
            <IonReactRouter>
                <IonRouterOutlet>
                    <Route exact path="/login" component={LoginPage} />
                    <Route exact path="/register" component={RegisterPage} />
                    <Route exact path="/home" component={HomePage} />
                    <Route exact path="/feed" component={FeedPage} />
                    <Route exact path="/add-post" component={AddPostPage} />
                    <Route exact path="/post/:postId" component={PostDetailsPage} />
                    <Route path="/profile/:username" component={UserProfilePage} exact />
                    <Route path="/user-post/:postId" component={PostDetailsUserPage} exact />
                    <Route exact path="/friends" component={FriendsPage} />
                    <Route exact path="/friends/add" component={AddFriendsPage} />
                    <Route exact path="/friends/list" component={FriendsListPage} />
                    <Route exact path="/friends/pending" component={PendingRequestsPage} />
                    <Route exact path="/profile" component={ProfilePage} />
                    <Route exact path="/post/:postId" component={PostDetailsPage} />
                    <Route exact path="/statistics" component={StatisticsPage} />
                    <Route exact path="/ai-recommendations" component={AIRecommendationsPage} />
                    <Route exact path="/profile-post/:postId" component={PostDetailsProfilePage} />

                    <Route exact path="/" render={() => (
                        isAuthenticated ? <Redirect to="/feed" /> : <Redirect to="/login" />
                    )} />
                </IonRouterOutlet>
            </IonReactRouter>
        </IonApp>
    );
};

export default App;
