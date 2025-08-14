'use client';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import React, { useState, useEffect } from 'react';
import type { Page } from '@/types';
import { useSearchParams } from 'next/navigation';
import { commonService } from '@/app/helpers/common.service';
import { getCookie, setCookie } from '@/app/helpers/cookies';
import Loader from '@/app/(main)/utilities/Loader';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { useDispatch, useSelector } from 'react-redux';
import { setPermissions, setUserDetails } from '@/store/slices/user.slice';
import { useAppSelector } from '@/store/page';
import { cookies } from 'next/dist/client/components/headers';
// import { getSocket } from '@/utils/socket.utils';
import axios from 'axios';

const Verify: Page = () => {
    // const socket = getSocket();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [otpCode, setOtpCode] = useState<string[]>(Array(6).fill(''));
    const [timeRemaining, setTimeRemaining] = useState<number>(120);
    const [source, setSource] = useState<string>('');
    const [error, setError] = useState<any>(null);
    const [userData, setUserData] = useState<any>();
    const [isloading, setisLoading] = useState<any>(false);
    const dispatch = useDispatch();
    const userdata = useAppSelector((state) => state?.user);
    const userDetails = useSelector((state: any) => state?.user.userdata);
    useEffect(() => {
        const source = searchParams.get('source');
        setSource(source || '');
    }, [searchParams]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeRemaining((prevTime) => (prevTime > 0 ? prevTime - 1 : 0));
        }, 1000);
        setUserData(getCookie('initial_data'));

        return () => clearInterval(timer);
    }, []);

    const handleOtpChange = (index: number, value: string) => {
        if (Number(value) >= 0 || Number(value) <= 9) {
            const newOtp = [...otpCode];
            newOtp[index] = value;
            setOtpCode(newOtp);
            setError(null);

            // Move to next input if value is entered
            if (value && index < otpCode.length - 1) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                if (nextInput) {
                    (nextInput as HTMLInputElement).focus();
                }
            }
        } else {
            return;
        }
    };

    const handleKeyDown = (index: number, event: React.KeyboardEvent) => {
        if (event.key === 'Backspace') {
            const newOtp = [...otpCode];

            // Clear current input and move to the previous input if current is empty
            if (!otpCode[index]) {
                if (index > 0) {
                    const prevInput = document.getElementById(`otp-${index - 1}`);
                    if (prevInput) {
                        newOtp[index - 1] = '';
                        (prevInput as HTMLInputElement).focus();
                    }
                }
            } else {
                newOtp[index] = '';
            }

            setOtpCode(newOtp);
            setError(null);
        }

        // Submit the OTP when Enter is pressed
        if (event.key === 'Enter') {
            handleVerify();
        }

        // Navigate backward using ArrowLeft
        if (event.key === 'ArrowLeft') {
            if (index > 0) {
                const prevInput = document.getElementById(`otp-${index - 1}`);
                if (prevInput) {
                    (prevInput as HTMLInputElement).focus();
                }
            }
        }

        // Navigate forward using ArrowRight
        if (event.key === 'ArrowRight') {
            if (index < otpCode.length - 1) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                if (nextInput) {
                    (nextInput as HTMLInputElement).focus();
                }
            }
        }
    };
    const handlePaste = (event: React.ClipboardEvent) => {
        const pasteData = event.clipboardData.getData('Text');
        if (pasteData.length === otpCode.length && /^[0-9]+$/.test(pasteData)) {
            const newOtp = pasteData.split('');
            setOtpCode(newOtp);

            // Automatically focus on the last input
            const lastInput = document.getElementById(`otp-${otpCode.length - 1}`);
            if (lastInput) {
                (lastInput as HTMLInputElement).focus();
            }
        } else {
            // Prevent invalid paste
            event.preventDefault();
        }
    };

    const getprofile = async () => {
        setisLoading(true);
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                dispatch(setUserDetails(res?.data));

                const setTourData = {
                    name: res?.data?.user_name,
                    is_first_login: res?.data?.is_first_login,
                    ids: res?.data?.id
                };
                setCookie('isTourSet', setTourData);
                const combinedPermissions = res?.data?.groups_list
                    .flatMap((group: any) => group.roles) // Extract roles from each group
                    .flatMap((role: any) => role.permissions) // Extract permissions from each role
                    .reduce((unique: any, permission: any) => {
                        // Check if permission already exists in the unique array
                        if (!unique.some((p: any) => p.id === permission.id)) {
                            unique.push(permission);
                        }
                        return unique;
                    }, []);
                dispatch(setPermissions(combinedPermissions));
                router.push(`/idms/dashboard`);
                setisLoading(false);
            })
            .catch((err) => {
                // showError(err?.message);
                setisLoading(false);
            });
    };

    const handleVerify = async () => {
        if (otpCode.some((digit) => digit === '')) {
            setError('Please enter the complete OTP.');
            return;
        }

        const otp = otpCode.join('');
        if (otp.length !== 6) {
            setError('Invalid OTP. Please enter a 6-digit code.');
            return;
        }

        try {
            setisLoading(true);

            const response = await commonService.postService('/auth/login', {
                email: userData?.email,
                otp: otp,
                time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone
            });

            const token = response?.data?.access_token;
            const browser_id = response?.data?.browser_id;
            setCookie('authToken', token);
            setCookie('browser_id', browser_id);
            // Socket emit and listener
            // getSocket();

            await getprofile();

            // Optional: Delay navigation for loader visibility
            // setTimeout(() => {
            //     setisLoading(false);
            // }, 300);
        } catch (err: any) {
            showError(err?.message);
            setisLoading(false);

            if (err?.message === 'User account is not activated. Please check with Admin') {
                router.push('/auth/login');
            }
        }
    };

    const handleResendOTP = () => {
        // Add resend OTP logic here
        setisLoading(true);
        setTimeRemaining(120);
        commonService
            .postService('/auth/reSend-otp', {
                email: userData?.email
            })
            ?.then((res) => {
                setisLoading(false);

                showSuccess(res?.message);
            })
            .catch((err) => {
                setisLoading(false);

                showError(err?.message);
            });
    };

    return (
        <>
            {isloading && <Loader />}

            <h1 className="text-4xl font-light mt-4 text-primary-500">Two-Factor Authentication</h1>
            <p>
                Enter the authentication code sent to
                <br />
                {userData?.email}{' '}
            </p>
            <div className="mt-5">
                <div className="flex justify-content-between mb-3">
                    {otpCode.map((digit, index) => (
                        // <InputText key={index} id={`otp-${index}`} value={digit} onChange={(e) => handleOtpChange(index, e.target.value)} className={`w-3rem text-center ${error ? 'p-invalid' : ''}`} maxLength={1} />
                        <InputText
                            key={index}
                            id={`otp-${index}`}
                            value={digit}
                            onChange={(e) => handleOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            className={`w-3rem text-center ${error ? 'p-invalid' : ''}`}
                            maxLength={1}
                            onPaste={handlePaste}
                        />
                    ))}
                </div>
                <div className="mb-5"> {error && <small className="p-error">{error}</small>}</div>
                <div className="mb-3">
                    Time Remaining:{' '}
                    {Math.floor(timeRemaining / 60)
                        .toString()
                        .padStart(2, '0')}
                    :{(timeRemaining % 60).toString().padStart(2, '0')}
                </div>
                <Button label="Resend OTP" onClick={handleResendOTP} className="p-button-text border-transparent  mb-3" disabled={timeRemaining > 0} />
                <Button label="Verify" onClick={handleVerify} className="w-full" />
            </div>
            <div className="mt-3">
                <a href="/auth/login" className="text-primary font-medium">
                    Back to Login
                </a>
            </div>
        </>
    );
};

export default Verify;
