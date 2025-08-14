'use client';
import { LayoutProvider } from '../layout/context/layoutcontext';
import { PrimeReactProvider } from 'primereact/api';
import '../styles/layout/layout.scss';
import 'primeflex/primeflex.css';
import 'primeicons/primeicons.css';
import 'primereact/resources/primereact.css';
import '../styles/demo/Demos.scss';
import { ToastContainer } from '@/ToastContainer';
import { Provider } from 'react-redux';
import { persistor, store, useAppSelector } from '../store/page';
import { PersistGate } from 'redux-persist/integration/react';
import SocketListener from './socket';
import './injectRoot.js';
import IDMSLoader from '@/layout/IDMSLoader';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link id="theme-link" href={`/theme/theme-light/idms/theme.css`} rel="stylesheet"></link>
            </head>
            <body>
                <IDMSLoader />
                <Provider store={store}>
                    <PersistGate loading={null} persistor={persistor}>
                        <PrimeReactProvider>
                            <ToastContainer />
                            <LayoutProvider>
                                <SocketListener />
                                {children}
                            </LayoutProvider>
                        </PrimeReactProvider>
                    </PersistGate>
                </Provider>
            </body>
        </html>
    );
}
