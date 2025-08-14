'use client';
import React, { useEffect, useState } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { useRouter, useSearchParams } from 'next/navigation';
import { Divider } from 'primereact/divider';
import WorkflowManagement from '../general_settings/workflow_management/page';
import { useAppSelector } from '@/store/page';
import { showError, showWarning } from '@/app/helpers/toast.helpers';
import { commonService } from '@/app/helpers/common.service';
import { useDispatch } from 'react-redux';
import { setPermissions, setUserDetails } from '@/store/slices/user.slice';

export default function SettingsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const index = searchParams.get('index');
    const [activeIndex, setActiveIndex] = useState(Number(index));
    const dispatch = useDispatch();
    const workflow = () => {
        router.push('/idms/general_settings/workflow_management');
    };

    const NotificationManagement = () => {
        router.push('/idms/settings/notification-management');
    };

    const entity = () => {
        router.push('/idms/settings/entity');
    };

    const FolderStructure = () => {
        router.push('/idms/settings/folder_structure_settings');
    };

    const TaskDescription = () => {
        router.push('/idms/settings/task-description');
    };

    const FileConfiguration = () => {
        router.push('/idms/settings/file_info_configuration');
    };

    const AutoMaskPi = () => {
        router.push('/idms/settings/advanced-settings/auto-mask-pii');
    };

    const FileMarker = () => {
        router.push('/idms/settings/advanced-settings/file_marker');
    };

    const PageMarker = () => {
        router.push('/idms/settings/advanced-settings/page_marker');
    };

    const FileOptions = () => {
        router.push('/idms/settings/advanced-settings/file_tree_options');
    };

    const stepsConfig = () => {
        router.push('/idms/settings/advanced-settings/step_config');
    };

    const settingCards = [
        {
            title: 'Folder Structure Settings',
            description: 'Here you can configure the folder structure for secure document storage.',
            icon: 'pi pi-folder-open',
            subTitle: '/folder-structure-settings',
            action: FolderStructure
        },
        {
            title: 'Entity Settings',
            description: 'Here you can configure folder/document information pane and location.',
            icon: 'pi pi-folder',
            subTitle: '/entity-settings',
            action: entity
        },
        {
            title: 'File Basic Info Configuration',
            description: 'Here you can configure the info that will be displayed in the File Basic Info section.',
            icon: 'pi pi-file',
            subTitle: '/file_info_configuration',
            action: FileConfiguration
        }
        // {
        //     title: 'Workflow Management',
        //     description: 'Here you can configure the workflow of different documents in the system.',
        //     icon: 'pi pi-sitemap', // Icon to represent Workflow
        //     subTitle: '/workflow-management',
        //     action: workflow
        // },

        // {
        //     title: 'Task Description',
        //     description: 'Here you can configure the Task steps and their descriptions.',
        //     icon: 'pi pi-check-square',
        //     subTitle: '/task_description',
        //     action: TaskDescription
        // },
        // {
        //     title: 'Notifications Management',
        //     description: 'Here you can configure notifications for different events in the system.',
        //     icon: 'pi pi-bell',
        //     subTitle: '/notifications-management',
        //     action: NotificationManagement
        // }
    ];

    const settingAdvancedCards = [
        {
            title: 'Auto Mask PII',
            description: 'Here you can set to mask the selected PII data in documents',
            icon: 'pi pi-car',
            subTitle: '/auto-mask',
            action: AutoMaskPi
        },
        {
            title: 'File Marker Settings',
            description: 'Here you can configure the file markers',
            icon: 'pi pi-book',
            subTitle: '/file_marker',
            action: FileMarker
        },
        {
            title: 'Page Marker Settings',
            description: 'Here you can configure the page markers',
            icon: 'pi pi-file',
            subTitle: '/page_marker',
            action: PageMarker
        },
        {
            title: 'File View Settings',
            description: 'Here you can customize  the file tree options',
            icon: 'pi pi-sitemap',
            subTitle: '/file_tree_options',
            action: FileOptions
        }
        // {
        //     title: 'Steps Configuration',
        //     description: 'Here you can configure  the steps',
        //     icon: 'pi pi-sitemap',
        //     subTitle: '/step_config',
        //     action: stepsConfig
        // }
        // {
        //     title: 'Data Export Options',
        //     description: 'Here you can customize the formats for data export ',
        //     icon: 'pi pi-external-link',
        //     subTitle: '/'
        // }
    ];
    const permission = useAppSelector((state: any) => state?.user?.permissions);
    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const footer = (action?: () => void) => (
        <div className="flex flex-column" style={{ height: '50px' }}>
            <Divider className="shadow-2" />
            <div className="flex justify-content-end">
                <Button label="Go" onClick={() => (checkPermission('view_general_settings') ? action?.() : showWarning("You don't have required access to view"))} disabled={!action}></Button>
            </div>
        </div>
    );
    const footer1 = (action?: () => void) => (
        <div className="flex flex-column" style={{ height: '50px' }}>
            <Divider className="shadow-2" />
            <div className="flex justify-content-end">
                <Button label="Go" onClick={() => (checkPermission('view_advanced_settings') ? action?.() : showWarning("You don't have required access to view"))} disabled={!action}></Button>
            </div>
        </div>
    );
    const NotificationManagementfooter = (
        <div className="flex flex-column">
            <Divider className="shadow-2" />
            <div className="flex justify-content-end">
                <Button label="Go" onClick={workflow}></Button>
            </div>
        </div>
    );

    const entityFooter = (
        <div className="flex flex-column">
            <Divider className="shadow-2" />
            <div className="flex justify-content-end">
                <Button label="Go" onClick={entity}></Button>
            </div>
        </div>
    );

    const cardHeader = (setting: any) => {
        return (
            <div className="flex align-items-center justify-content-between" style={{ height: '30px' }}>
                <div className="flex align-items-center">
                    <i className={`${setting.icon} mr-3 bg-primary p-2 border-circle text-white text-lg`}></i>
                    <span>{setting.title}</span>
                </div>
                {/* <Button icon="pi pi-ellipsis-v" className="p-button-text"></Button> */}
            </div>
        );
    };

    return (
        <>
            {/* <div style={{ height: 'auto', overflowY: 'scroll' }}> */}
            <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                <TabPanel header="General Settings">
                    <div className="grid mt-4rem">
                        {settingCards.map((setting, index) => (
                            <div className="sm:col-6 lg:col-4" key={index}>
                                <div className="mt-4">
                                    <Card title={cardHeader(setting)} footer={footer(setting.action)} className="p-card-content ml-2">
                                        <div style={{ height: '50px' }}>
                                            <p>{setting.description}</p>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        ))}
                    </div>
                </TabPanel>
                <TabPanel header="Advanced Settings">
                    <div className="grid mt-4rem">
                        {settingAdvancedCards.map((setting, index) => (
                            <div className="sm:col-6 lg:col-4" key={index}>
                                <div className="mt-4">
                                    <Card title={cardHeader(setting)} footer={footer1(setting.action)} className="p-card-content ml-2">
                                        <div style={{ height: '50px' }}>
                                            <p>{setting.description}</p>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        ))}
                    </div>
                </TabPanel>
            </TabView>
            {/* </div> */}
        </>
    );
}
