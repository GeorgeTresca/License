import React from 'react';
import ReactDOM from 'react-dom/client';
import { setupIonicReact } from '@ionic/react';
import App from './App';


setupIonicReact();

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);
