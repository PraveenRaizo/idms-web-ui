import { Toast } from 'primereact/toast';
import { createRef } from 'react';

export const toastRef = createRef<Toast>();

export const showSuccess = (message: string) => {
    toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: message,
        life: 5000
    });
};

export const showError = (message: string) => {
    toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: message,
        life: 5000
    });
};

export const showInfo = (message: string) => {
    toastRef.current?.show({
        severity: 'info',
        summary: 'Info',
        detail: message,
        life: 5000
    });
};

export const showWarning = (message: string) => {
    toastRef.current?.show({
        severity: 'warn',
        summary: 'Warning',
        detail: message,
        life: 5000
    });
};

export const closeToasts = () => {
    toastRef.current?.clear();
};
