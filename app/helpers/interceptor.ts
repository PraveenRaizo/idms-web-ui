import { useRef } from 'react';
import { deleteCookie, getCookie } from './cookies';
import { Toast } from 'primereact/toast';
import { showError } from './toast.helpers';
import { clearStore } from '@/utils/redux.utils';
import { useRouter } from 'next/navigation';
import { logoutManager } from '@/utils/logoutManager.utils';

const mainBaseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;

// Custom Fetch Wrapper
const FetchWrapper = async (endpoint: string, options: RequestInit & { responseType?: 'json' | 'blob' } = {}, useFullUrl: boolean = false): Promise<any> => {
    const url = useFullUrl ? endpoint : `${mainBaseUrl}${endpoint}`;

    if (typeof window !== 'undefined' && window.location.pathname === '/auth/login') {
        logoutManager.reset();
    }

    if (logoutManager.hasLoggedOut()) {
        console.warn(`[ABORTED] API call skipped because user is logged out: ${url}`);
        return Promise.resolve(null); // or throw new Error('Logged out') if you want to catch it
    }

    const token = getCookie('authToken');
    const headers = new Headers(options.headers || {});
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const config: RequestInit = {
        ...options,
        headers
    };

    try {
        const response = await fetch(url, config);

        if (!response.ok) {
            const errors = await response.json();
            if (errors?.message === 'User account is not activated. Please check with Admin') {
                deleteCookie();

                return Promise.reject(errors); // Allow catch in specific API logic
            }

            if (response.status === 401 || response.status === 403) {
                handleUnauthorized();
            }

            throw new Error(errors?.message || 'Oops! Something went wrong');
        }

        // Parse response JSON
        // return await response.json();
        if (options.responseType === 'blob') {
            return await response.blob(); // Return as Blob for file download
        } else {
            return await response.json(); // Default to JSON
        }
    } catch (error) {
        console.error('Fetch error:', error);
        return Promise.reject(error);
    }
};

// Handle unauthorized response (401/403)
let isHandlingUnauthorized = false;
const handleUnauthorized = () => {
    if (isHandlingUnauthorized) return;

    isHandlingUnauthorized = true;
    const token = getCookie('authToken');

    if (token) {
        deleteCookie(); // Ensure the token is deleted
        clearStore(); // Uncomment if needed
        showError('Session Expired!');
    } else {
        showError('Unauthorized User!');
    }

    setTimeout(() => {
        isHandlingUnauthorized = false;
        window.location.href = '/auth/login'; // Redirect to login page
    }, 500);
};

// Function to reset session
export const resetSession = () => {
    deleteCookie(); // Ensure the correct cookie is deleted
};

export const SetFetchDefaults = () => {
    // Setup global fetch defaults if needed
};

export default FetchWrapper;
