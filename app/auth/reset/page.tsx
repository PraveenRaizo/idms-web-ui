'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import type { Page } from '@/types';

const ResetPassword: Page = () => {
    const router = useRouter();
    const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

    const navigateToLogin = () => {
        router.push('/auth/login');
    };

    return (
        <>
            <h1 className="text-4xl font-light mt-4 text-primary-500">Reset Password</h1>
            <p className="text-700 mt-3">Make sure you choose a strong account password to keep it safe</p>
            <div className="mt-5 text-left">
                <label htmlFor="newPassword" className="block mb-2">
                    New Password
                </label>
                <span className="p-input-icon-right block">
                    <i 
                        className={`pi ${showNewPassword ? 'pi-eye-slash' : 'pi-eye'} cursor-pointer`} 
                        onClick={() => setShowNewPassword(!showNewPassword)}
                    ></i>
                    <InputText 
                        id="newPassword" 
                        type={showNewPassword ? "text" : "password"} 
                        className="w-full" 
                    />
                </span>
                
                <label htmlFor="confirmPassword" className="block mb-2 mt-4">
                    Confirm New Password
                </label>
                <span className="p-input-icon-right block">
                    <i 
                        className={`pi ${showConfirmPassword ? 'pi-eye-slash' : 'pi-eye'} cursor-pointer`} 
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    ></i>
                    <InputText 
                        id="confirmPassword" 
                        type={showConfirmPassword ? "text" : "password"} 
                        className="w-full" 
                    />
                </span>
                
                <Button 
                    label="Reset Password" 
                    className="w-full mt-4" 
                    onClick={() => {
                        // Add reset password logic here
                        router.push('/auth/login');
                    }}
                />
                
                <div className="text-center mt-4">
                    <a href="#" onClick={navigateToLogin} className="text-primary font-medium no-underline">
                        Back to Login
                    </a>
                </div>
            </div>
        </>
    );
};

export default ResetPassword;
