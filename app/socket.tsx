'use client';

import { useAppSelector } from '@/store/page';
import { disconnectSocket, getSocket, SOCKET_MESSAGE } from '@/utils/socket.utils';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { deleteCookie, getCookie, setCookie } from './helpers/cookies';
import { clearStore } from '@/utils/redux.utils';
import { showError, showInfo } from './helpers/toast.helpers';
import { useDispatch } from 'react-redux';
import { setFolderFilePermissions, setUserDetails } from '@/store/slices/user.slice';
import { commonService } from './helpers/common.service';
import { logoutManager } from '@/utils/logoutManager.utils';

const SocketListener = () => {
    const userId = useAppSelector((state: any) => state?.user?.userdata?.id);
    const token = getCookie('authToken');
    const router = useRouter();
    const hasLoggedOutRef = useRef(false);
    const browser_id = getCookie('browser_id');
    const dispatch = useDispatch();
    const getprofile = async () => {
        // setisLoading(true);
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                dispatch(setUserDetails(res?.data));

                // const setTourData = {
                //     name: res?.data?.user_name,
                //     is_first_login: res?.data?.is_first_login,
                //     ids: res?.data?.id
                // };
                // setCookie('isTourSet', setTourData);
                // const combinedPermissions = res?.data?.groups_list
                //     .flatMap((group: any) => group.roles) // Extract roles from each group
                //     .flatMap((role: any) => role.permissions) // Extract permissions from each role
                //     .reduce((unique: any, permission: any) => {
                //         // Check if permission already exists in the unique array
                //         if (!unique.some((p: any) => p.id === permission.id)) {
                //             unique.push(permission);
                //         }
                //         return unique;
                //     }, []);
                // dispatch(setPermissions(combinedPermissions));
                // router.push(`/idms/documents`);
                // setisLoading(false);
            })
            .catch((err) => {
                // showError(err?.message);
                // setisLoading(false);
            });
    };
    const handleLogout = (reason = 'manual') => {
        // if (logoutManager.hasLoggedOut()) return; // prevent multiple executions
        logoutManager.setLoggedOut();
        if (hasLoggedOutRef.current) return; // prevent multiple executions
        hasLoggedOutRef.current = true;
        if (reason === 'deactivation') {
            showInfo('User account has been deactivated');
        } else {
            showInfo('You have been logged out');
        }

        deleteCookie();
        clearStore();
        disconnectSocket();
        setTimeout(() => {
            router.push('/auth/login');
        }, 3000);
        // await new Promise((res) => setTimeout(res, 500)); // slight delay
        // router.push('/auth/login');
    };

    useEffect(() => {
        if (!userId || !token || !browser_id) return;

        const socket = getSocket(token);
        socket.on(SOCKET_MESSAGE.LOG_OUT, (data: { user_id: string }) => {
            console.log('we are logging out');
            if (data.user_id !== userId) return;
            handleLogout('manual');
        });

        socket.on(SOCKET_MESSAGE.ACCOUNT_DEACTIVATED, (data: { user_id: string }) => {
            // console.log('Account deactivated event received:------', data.user_id);
            if (data.user_id !== userId) return;
            handleLogout('deactivation');
        });

        socket.on(SOCKET_MESSAGE.CLOSE_PDF_VIEWER_LOADER, (data: { user_id: string }) => {
            // console.log('socket close pdf viewer: ', data);
            if (data.user_id !== userId) return;
            window.dispatchEvent(new Event('closePdfViewerLoader'));
        });
        socket.on('notification-count', (data: { user_id: string }) => {
            if (data.user_id !== userId) return;
            getprofile();
        });
        // Cross-tab logout handling
        const handleStorageEvent = (event: StorageEvent) => {
            if (event.key === 'logout') {
                const logoutData = JSON.parse(event.newValue || '{}');
                showInfo(logoutData.reason === 'deactivation' ? 'User account has been deactivated' : 'You have been logged out');

                deleteCookie();
                clearStore();
                disconnectSocket();
                router.push('/auth/login');
            }
        };

        window.addEventListener('storage', handleStorageEvent);

        commonService
            .getServices(`/groups/user/${userId}`)
            .then((res) => {
                const groups = res?.data || [];

                const combinedPermissions = groups
                    .flatMap((group: any) => group.roles || [])
                    .flatMap((role: any) => role.permissions || [])
                    .reduce((unique: any[], permission: any) => {
                        if (!unique.some((p: any) => p.id === permission.id)) {
                            unique.push(permission);
                        }
                        return unique;
                    }, []);
                console.log('combinedPermission in sockettT: ', combinedPermissions);
                dispatch(setFolderFilePermissions(combinedPermissions));
            })
            .catch((err) => {
                showError(err?.message);
            });

        return () => {
            // if (socket && socket.connected) {
            //     socket.disconnect();
            // }
            disconnectSocket();
            window.removeEventListener('storage', handleStorageEvent);
        };
    }, [userId, token, router, browser_id]);

    return null;
};

export default SocketListener;
