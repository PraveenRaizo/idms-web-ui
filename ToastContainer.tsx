import React from 'react';
import { Toast } from 'primereact/toast';
import { toastRef } from './app/helpers/toast.helpers'; // Adjust the import path

export const ToastContainer: React.FC = () => {
    return <Toast ref={toastRef} />;
};
