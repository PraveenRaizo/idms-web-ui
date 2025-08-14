'use client';

import { forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LayoutContext } from './context/layoutcontext';
import { PrimeReactContext } from 'primereact/api';
import { useAppSelector } from '@/store/page';
import { deleteCookie, getCookie } from '@/app/helpers/cookies';
import { clearStore } from '@/utils/redux.utils';
import { commonService } from '@/app/helpers/common.service';
import { useTour } from '../layout/context/Tourcontext';

import { StyleClass } from 'primereact/styleclass';
import { Ripple } from 'primereact/ripple';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';

import type { AppTopbarRef } from '@/types';
import { DateFormatUtc } from '@/app/(main)/utilities/DateConverter';
import { setTaskDetails, setUserDetails } from '@/store/slices/user.slice';
import { useDispatch } from 'react-redux';
import { Badge } from 'primereact/badge';
import { showError } from '@/app/helpers/toast.helpers';
import { logoutManager } from '@/utils/logoutManager.utils';
import { setViewTaskID } from '@/store/slices/view.TaskId.slice';

const AppTopbar = forwardRef<AppTopbarRef>((_props, ref) => {
    const { layoutConfig, setLayoutConfig, onMenuToggle, onTopbarMenuToggle } = useContext(LayoutContext);
    const { changeTheme } = useContext(PrimeReactContext);
    const { startTour } = useTour();
    const router = useRouter();
    const dispatch = useDispatch();
    const menubuttonRef = useRef(null);
    const mobileButtonRef = useRef(null);
    const avatarRef = useRef(null);
    const buttonRef = useRef(null);

    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const permissions = useAppSelector((state: any) => state?.user?.permissions);

    const admin = getCookie('role') === 'admin';
    const [showNotifications, setShowNotifications] = useState(false);

    const [notifications, setNotifications] = useState<any>();
    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current
    }));
    const notificationRef: any = useRef(null);
    const fetchNotifications = async () => {
        const queryParams = {
            per_page: 10
        };
        try {
            const response = await commonService.postServiceWithParams(
                '/notification/list',
                {
                    filter: {
                        is_read: 0,
                        type: 'task'
                    }
                },
                queryParams
            );
            if (response?.data) {
                const sortedNotifications = [...response?.data?.results].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                setNotifications(sortedNotifications || []);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);
    useEffect(() => {
        fetchNotifications();
    }, [userDetails?.unread_notification_count]);
    const changeColorScheme = (scheme: 'light' | 'dark') => {
        localStorage.setItem('mode', scheme);

        changeTheme?.(layoutConfig.colorScheme, scheme, 'theme-link', () => {
            setLayoutConfig((prev) => ({
                ...prev,
                colorScheme: scheme,
                topbarTheme: scheme === 'dark' ? 'dark' : 'idms',
                menuTheme: scheme,
                componentTheme: scheme
            }));
        });
    };

    const handleLogout = async (reason = 'manual') => {
        if (logoutManager.hasLoggedOut()) return; // prevent multiple executions
        await commonService.postService('/auth/logout', {});
        logoutManager.setLoggedOut();
        deleteCookie();
        clearStore();
        localStorage.setItem('logout', JSON.stringify({ timestamp: Date.now(), reason }));
        router.push('/auth/login');
    };

    const checkPermission = (name: string) => {
        return permissions?.some((perm: any) => perm.permission_name === name);
    };
    const removeNotification = (indexToRemove: number) => {
        setNotifications((prev: any) => prev.filter((_: any, index: any) => index !== indexToRemove));
    };
    const getprofile = async () => {
        // setisLoading(true);
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                dispatch(setUserDetails(res?.data));
            })
            .catch((err) => {
                // showError(err?.message);
                // setisLoading(false);
            });
    };
    const ReadSingleNotification = (data: any) => {
        commonService
            .patchService(`/notification/read/${data?.id}`, {})
            .then((res) => {
                // fetchNotifications(); // Refresh notifications after marking as read
                getprofile();
            })
            .catch((err) => {
                console.error('Error marking notification as read:', err);
            });
    };
    const ReadAllNotification = () => {
        commonService
            .postService(`/notification/mark-all-read`, {})
            .then((res) => {
                // fetchNotifications(); // Refresh notifications after marking as read
                setNotifications([]);
                getprofile();
            })
            .catch((err) => {
                console.error('Error marking notification as read:', err);
            });
    };
    const handleShowMore = () => {
        setShowNotifications(false);
        router.push('/idms/notification/list');
    };
    const NotificationRedirect = (item: any) => {
        ReadSingleNotification(item);
        commonService
            .getServices(`/task/${item?.data?.task_id}`)
            .then((res) => {
                // if (res?.data) {

                dispatch(setViewTaskID(res?.data));
                router.push('/idms/tasks/view_task');
                // }
                setShowNotifications(false);
            })
            .catch((err) => {
                showError(err?.message);
            });
        // dispatch(setViewTaskID(item?.data));
    };
    return (
        <div className="layout-topbar">
            <div className="layout-topbar-start flex align-items-center gap-2 p-0 ml-2">
                <Button icon="pi pi-bars" onClick={onMenuToggle} ref={menubuttonRef} />
                <Link href="/idms/dashboard" className="layout-topbar-logo p-0 flex gap-2">
                    <img src="/layout/images/logo/aticLogo.png" className="bg-white" alt="ATIC" />
                    <span className="text-white text-xs">Intelligent Document Management System</span>
                </Link>
                <a ref={mobileButtonRef} className="p-ripple layout-topbar-mobile-button" onClick={onTopbarMenuToggle}>
                    <i className="pi pi-ellipsis-v"></i>
                    <Ripple />
                </a>
            </div>

            <div className="layout-topbar-end">
                <div className="layout-topbar-actions-end">
                    <ul className="layout-topbar-items">
                        <li>
                            <Button label="Get Started" icon="pi pi-question-circle" onClick={startTour} />
                        </li>

                        {/* <li>
                            <i className="pi pi-moon cursor-pointer" onClick={() => changeColorScheme(layoutConfig.colorScheme === 'dark' ? 'light' : 'dark')} />
                        </li> */}

                        <li className="relative" style={{ position: 'relative' }} ref={notificationRef}>
                            <i
                                className="pi pi-bell p-overlay-badge cursor-pointer"
                                style={{ fontSize: '1.3rem' }}
                                onClick={() => {
                                    setShowNotifications((prev) => !prev);
                                }}
                            >
                                {userDetails?.unread_notification_count !== 0 && <Badge value={userDetails?.unread_notification_count} severity={'danger'}></Badge>}
                            </i>
                            {showNotifications && (
                                <div
                                    style={{
                                        maxHeight: '400px',
                                        overflowY: 'auto',
                                        width: '400px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #ccc',
                                        borderRadius: '6px',
                                        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                                        position: 'absolute',
                                        right: 0,
                                        // marginTop: '8px',
                                        zIndex: 1000
                                    }}
                                >
                                    <div style={{ padding: '12px', borderBottom: '1px solid #eee', fontWeight: '600', fontSize: '16px' }}>Notifications</div>
                                    {notifications?.length !== 0 && (
                                        <div className="flex justify-content-end p-2 ">
                                            <a onClick={ReadAllNotification} className="cursor-pointer text-blue-800">
                                                Mark all as read
                                            </a>
                                        </div>
                                    )}
                                    {notifications?.length === 0 ? (
                                        <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>No notifications</div>
                                    ) : (
                                        <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: '250px', overflowY: 'auto' }}>
                                            {notifications?.map((n: any, i: any) => (
                                                <li key={i} className="relative px-4 py-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer" onClick={() => NotificationRedirect(n)}>
                                                    <Button
                                                        icon="pi pi-times"
                                                        className="p-button-text p-button-sm absolute top-2 right-0 mr-2"
                                                        style={{
                                                            padding: 0,
                                                            minWidth: 'unset',
                                                            width: '1.5rem',
                                                            height: '1.5rem',
                                                            zIndex: 10
                                                        }}
                                                        onClick={(e) => {
                                                            e.stopPropagation(); // Prevent click from propagating to the li
                                                            removeNotification(i);
                                                            ReadSingleNotification(n);
                                                        }}
                                                    />

                                                    <div className="flex flex-column gap-2 pr-8">
                                                        {' '}
                                                        <div className="font-semibold text-m text-gray-800">{n.title}</div>
                                                        <div className="text-sm text-gray-700 break-words">{n.content}</div>
                                                        <div className="text-sm text-gray-800 mt-1">{DateFormatUtc(n.created_at)}</div>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div style={{ borderTop: '1px solid #eee', padding: '10px', textAlign: 'center' }}>
                                        <div
                                            onClick={handleShowMore} // Implement logic for this
                                            style={{
                                                borderRadius: '4px',
                                                padding: '6px 12px',
                                                fontSize: '14px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Show More
                                        </div>
                                    </div>
                                </div>
                            )}
                        </li>

                        {/* Settings Icon with Permission */}
                        {/* {admin && checkPermission('settings') && ( */}
                        <li>
                            <StyleClass nodeRef={avatarRef} selector="@next" enterClassName="hidden" enterActiveClassName="px-scalein" leaveToClassName="hidden" leaveActiveClassName="px-fadeout" hideOnOutsideClick>
                                <Link href="/idms/settings" className="p-ripple" ref={avatarRef}>
                                    <i className="pi pi-cog" />
                                    <Ripple />
                                </Link>
                            </StyleClass>
                        </li>
                        {/* )} */}

                        <li>
                            <StyleClass nodeRef={buttonRef} selector="@next" enterClassName="hidden" enterActiveClassName="px-scalein" leaveToClassName="hidden" leaveActiveClassName="px-fadeout" hideOnOutsideClick>
                                <Button ref={buttonRef} type="button" outlined className="flex gap-2">
                                    <Avatar icon="pi pi-user" size="normal" shape="circle" />
                                    <span className="text-white flex flex-col items-start gap-1">{userDetails?.account_name}</span>
                                </Button>
                            </StyleClass>

                            <div className="hidden">
                                <ul className="list-none p-0 m-0">
                                    <li>
                                        <a className="py-2 px-3 flex gap-2 cursor-pointer text-color hover:text-primary" onClick={() => handleLogout()}>
                                            <i className="pi pi-power-off pi-fw" />
                                            <span>Logout</span>
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
});

AppTopbar.displayName = 'AppTopbar';
export default AppTopbar;
