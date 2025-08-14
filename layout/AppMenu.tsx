'use client';
import { getCookie } from '@/app/helpers/cookies';
import AppSubMenu from './AppSubMenu';
import type { MenuModel } from '@/types';
import { useAppSelector } from '@/store/page';
import { useRouter } from 'next/navigation';
const env = process.env.NEXT_PUBLIC_NODE_ENV;
const AppMenu = () => {
    // const isAdmin = localStorage.getItem('isAdmin');
    const isAdmin = getCookie('role') === 'admin' ? true : false;
    // const userdetails = useAppSelector((state) => state?.user?.userdata);
    // const hasSuperAdmin = userdetails?.groups_list.some((group: any) => group.group_name === 'Super Admin');

    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };

    const router = useRouter();
    // let filterMenuItems: any;
    // if (!checkPermission('view_user_management')) {
    //     filterMenuItems = [
    //         // {
    //         //     label: 'User Management',
    //         //     to: '/idms/users_management'
    //         // },
    //         {
    //             label: 'Roles and Permissions',
    //             to: '/idms/roles_permission'
    //         },
    //         // {
    //         //     label: 'Teams',
    //         //     to: '/idms/teams/list'
    //         // },
    //         // {
    //         //     label: 'Department',
    //         //     to: '/idms/departments/list'
    //         // },
    //         {
    //             label: 'User Groups',
    //             to: '/idms/user_groups/list'
    //         },
    //         {
    //             label: 'Audit Trail',
    //             to: '/idms/documents/audit-trail'
    //         }
    //     ];
    // }
    // if (!checkPermission('view_user_groups')) {
    //     filterMenuItems = [
    //         {
    //             label: 'User Management',
    //             to: '/idms/users_management'
    //         },
    //         {
    //             label: 'Roles and Permissions',
    //             to: '/idms/roles_permission'
    //         },
    //         // {
    //         //     label: 'Teams',
    //         //     to: '/idms/teams/list'
    //         // },
    //         // {
    //         //     label: 'Department',
    //         //     to: '/idms/departments/list'
    //         // },
    //         // {
    //         //     label: 'User Groups',
    //         //     to: '/idms/user_groups/list'
    //         // },
    //         {
    //             label: 'Audit Trail',
    //             to: '/idms/documents/audit-trail'
    //         }
    //     ];
    // }
    // if (!checkPermission('view_roles')) {
    //     filterMenuItems = [
    //         {
    //             label: 'User Management',
    //             to: '/idms/users_management'
    //         },
    //         // {
    //         //     label: 'Roles and Permissions',
    //         //     to: '/idms/roles_permission'
    //         // },
    //         // {
    //         //     label: 'Teams',
    //         //     to: '/idms/teams/list'
    //         // },
    //         // {
    //         //     label: 'Department',
    //         //     to: '/idms/departments/list'
    //         // },
    //         {
    //             label: 'User Groups',
    //             to: '/idms/user_groups/list'
    //         },
    //         {
    //             label: 'Audit Trail',
    //             to: '/idms/documents/audit-trail'
    //         }
    //     ];
    // }
    // if (!checkPermission('view_audit')) {
    //     filterMenuItems = [
    //         {
    //             label: 'User Management',
    //             to: '/idms/users_management'
    //         },
    //         {
    //             label: 'Roles and Permissions',
    //             to: '/idms/roles_permission'
    //         },
    //         // {
    //         //     label: 'Teams',
    //         //     to: '/idms/teams/list'
    //         // },
    //         // {
    //         //     label: 'Department',
    //         //     to: '/idms/departments/list'
    //         // },
    //         {
    //             label: 'User Groups',
    //             to: '/idms/user_groups/list'
    //         }
    //         // {
    //         //     label: 'Audit Trail',
    //         //     to: '/idms/documents/audit-trail'
    //         // }
    //     ];
    // }
    // if (!checkPermission(!checkPermission('view_user_groups') && !checkPermission('view_user_management'))) {
    //     filterMenuItems = [
    //         // {
    //         //     label: 'User Management',
    //         //     to: '/idms/users_management'
    //         // },
    //         {
    //             label: 'Roles and Permissions',
    //             to: '/idms/roles_permission'
    //         },
    //         // {
    //         //     label: 'Teams',
    //         //     to: '/idms/teams/list'
    //         // },
    //         // {
    //         //     label: 'Department',
    //         //     to: '/idms/departments/list'
    //         // },
    //         // {
    //         //     label: 'User Groups',
    //         //     to: '/idms/user_groups/list'
    //         // }
    //         {
    //             label: 'Audit Trail',
    //             to: '/idms/documents/audit-trail'
    //         }
    //     ];
    // }
    const firstmenu = [
        { key: 'view_user_management', label: 'User Management', to: '/idms/users_management' },
        { key: 'view_roles', label: 'Roles and Permissions', to: '/idms/roles_permission' },
        { key: 'view_user_group', label: 'User Groups', to: '/idms/user_groups/list' },
        { key: 'view_audit', label: 'Audit Trail', to: '/idms/documents/audit-trail' },
        { key: 'view_department', label: 'Department', to: '/idms/departments/list' },
        { key: 'view_task_master', label: 'Task Master', to: '/idms/task_description/list' },
        { key: 'view_step', label: 'Step', to: '/idms/settings/advanced-settings/step_config' }
    ];

    const firstmenufilter = firstmenu.filter((item) => checkPermission(item.key));
    const menuItems = [...firstmenufilter];
    const taskmenuItems = [
        { key: 'view_user_management', label: 'My Tasks', to: '/idms/tasks/my_tasks' }, //menu_id: 'disable'
        { key: 'view_all_task', label: 'All Tasks', to: '/idms/tasks/all_tasks' },
        { key: 'view_task_history', label: 'Task History', to: '/idms/tasks/task_history' }
    ];
    const fileProgressItems = [
        { key: 'mail_documents', label: 'Mail Documents', to: '/idms/file_processing' },
        { key: 'email_documents', label: 'E-Mail Documents', to: '/idms/file_processing_mail' }
    ];
    const firstItem = taskmenuItems[0];

    // Filter the remaining items based on permission
    const restItems = taskmenuItems.slice(1).filter((item) => checkPermission(item.key));

    // Combine the always-included item with the filtered items
    const filterTaskMenuItems = [firstItem, ...restItems];
    const menuDashboard = [{ key: 'technical_analysis', label: 'Technical Analysis', to: '/idms/department_tasks' }];
    // const filterMenuItems = menuItems.filter((item) => checkPermission(item.key));
    const model: MenuModel[] = [
        {
            //TODO: The menu is nested now, need to bring the items under the empty to top level, but the theme shows it differently. Need to fix it
            label: '',
            icon: 'pi pi-bars',
            items: [
                // dashboard modified for UAT release purpose
                {
                    label: 'Dashboard',
                    icon: 'pi pi-fw pi-chart-pie',
                    items: [
                        { label: 'Quick Insights', to: '/idms/dashboard' },
                        { label: 'Task Analysis Dashboard', to: '/idms/department_tasks' },
                        { label: 'Timeline', to: '/idms/dashboard/timeline' }
                    ],

                    menu_id: 'dashboard'
                },
                {
                    label: 'Documents',
                    icon: 'pi pi-fw pi-folder-open',
                    to: '/idms/documents',
                    menu_id: 'documents'
                },
                {
                    label: 'File Progress Tracker',
                    icon: 'pi pi-fw pi-history',
                    // to: '/idms/file_processing',
                    menu_id: 'fileprogress',
                    items: fileProgressItems
                },

                {
                    label: 'Task Management',
                    icon: 'pi pi-fw pi-check-square',
                    menu_id: 'taskmanagement',
                    // command: () => {
                    //     router.push('/idms/tasks');
                    // },
                    // items: [
                    //     {
                    //         label: 'My Tasks',

                    //         to: '/idms/tasks/my_tasks'
                    //         // menu_id: 'disable'
                    //     },

                    //     {
                    //         label: 'All Tasks',
                    //         to: '/idms/tasks/all_tasks',
                    //         menu_id: 'admin'
                    //     },
                    //     //   {
                    //     //       label: 'Completed Tasks',

                    //     //       to: '/idms/tasks/completed_tasks'
                    //     //   },
                    //     {
                    //         label: 'Task History',

                    //         to: '/idms/tasks/task_history'
                    //         // menu_id: 'disable'
                    //     }
                    // ]
                    items: filterTaskMenuItems
                },

                {
                    label: 'Administration',
                    icon: 'pi pi-fw pi-sliders-v',
                    to: '/idms/admin',
                    items: menuItems,
                    menu_id: 'admin'
                }
            ]
        }
    ];
    if (env === 'local') {
        model.push({
            label: 'UI Kit (will be removed)',
            icon: 'pi pi-home',
            items: [
                {
                    label: 'Favorites',
                    icon: 'pi pi-home',
                    items: [
                        {
                            label: 'Dashboards',
                            icon: 'pi pi-fw pi-home',
                            items: [
                                {
                                    label: 'E-Commerce',
                                    icon: 'pi pi-fw pi-home',
                                    to: '/'
                                },
                                { label: 'Banking', icon: 'pi pi-fw pi-money-bill', to: '/dashboards/banking' }
                            ]
                        }
                    ]
                },
                {
                    label: 'Apps',
                    icon: 'pi pi-th-large',
                    items: [
                        {
                            label: 'Blog',
                            icon: 'pi pi-fw pi-comment',
                            items: [
                                {
                                    label: 'List',
                                    icon: 'pi pi-fw pi-image',
                                    to: '/apps/blog/list'
                                },
                                {
                                    label: 'Detail',
                                    icon: 'pi pi-fw pi-list',
                                    to: '/apps/blog/detail'
                                },
                                {
                                    label: 'Edit',
                                    icon: 'pi pi-fw pi-pencil',
                                    to: '/apps/blog/edit'
                                }
                            ]
                        },
                        {
                            label: 'Calendar',
                            icon: 'pi pi-fw pi-calendar',
                            to: '/apps/calendar'
                        },
                        {
                            label: 'Chat',
                            icon: 'pi pi-fw pi-comments',
                            to: '/apps/chat'
                        },
                        {
                            label: 'Files',
                            icon: 'pi pi-fw pi-folder',
                            to: '/apps/files'
                        },
                        {
                            label: 'Mail',
                            icon: 'pi pi-fw pi-envelope',
                            items: [
                                {
                                    label: 'Inbox',
                                    icon: 'pi pi-fw pi-inbox',
                                    to: '/apps/mail/inbox'
                                },
                                {
                                    label: 'Compose',
                                    icon: 'pi pi-fw pi-pencil',
                                    to: '/apps/mail/compose'
                                },
                                {
                                    label: 'Detail',
                                    icon: 'pi pi-fw pi-comment',
                                    to: '/apps/mail/detail/1000'
                                }
                            ]
                        },
                        {
                            label: 'Task List',
                            icon: 'pi pi-fw pi-check-square',
                            to: '/apps/tasklist'
                        }
                    ]
                },
                {
                    label: 'UI Kit',
                    icon: 'pi pi-fw pi-star-fill',
                    items: [
                        {
                            label: 'Form Layout',
                            icon: 'pi pi-fw pi-id-card',
                            to: '/uikit/formlayout'
                        },
                        {
                            label: 'Input',
                            icon: 'pi pi-fw pi-check-square',
                            to: '/uikit/input'
                        },
                        {
                            label: 'Float Label',
                            icon: 'pi pi-fw pi-bookmark',
                            to: '/uikit/floatlabel'
                        },
                        {
                            label: 'Invalid State',
                            icon: 'pi pi-fw pi-exclamation-circle',
                            to: '/uikit/invalidstate'
                        },
                        {
                            label: 'Button',
                            icon: 'pi pi-fw pi-box',
                            to: '/uikit/button'
                        },
                        {
                            label: 'Table',
                            icon: 'pi pi-fw pi-table',
                            to: '/uikit/table'
                        },
                        {
                            label: 'List',
                            icon: 'pi pi-fw pi-list',
                            to: '/uikit/list'
                        },
                        {
                            label: 'Tree',
                            icon: 'pi pi-fw pi-share-alt',
                            to: '/uikit/tree'
                        },
                        {
                            label: 'Panel',
                            icon: 'pi pi-fw pi-tablet',
                            to: '/uikit/panel'
                        },
                        {
                            label: 'Overlay',
                            icon: 'pi pi-fw pi-clone',
                            to: '/uikit/overlay'
                        },
                        {
                            label: 'Media',
                            icon: 'pi pi-fw pi-image',
                            to: '/uikit/media'
                        },
                        {
                            label: 'Menu',
                            icon: 'pi pi-fw pi-bars',
                            to: '/uikit/menu'
                        },
                        {
                            label: 'Message',
                            icon: 'pi pi-fw pi-comment',
                            to: '/uikit/message'
                        },
                        {
                            label: 'File',
                            icon: 'pi pi-fw pi-file',
                            to: '/uikit/file'
                        },
                        {
                            label: 'Chart',
                            icon: 'pi pi-fw pi-chart-bar',
                            to: '/uikit/charts'
                        },
                        {
                            label: 'Misc',
                            icon: 'pi pi-fw pi-circle-off',
                            to: '/uikit/misc'
                        }
                    ]
                },
                {
                    label: 'Prime Blocks',
                    icon: 'pi pi-fw pi-prime',
                    items: [
                        {
                            label: 'Free Blocks',
                            icon: 'pi pi-fw pi-eye',
                            to: '/blocks'
                        },
                        {
                            label: 'All Blocks',
                            icon: 'pi pi-fw pi-globe',
                            url: 'https://blocks.primereact.org/',
                            target: '_blank'
                        }
                    ]
                },
                {
                    label: 'Utilities',
                    icon: 'pi pi-fw pi-compass',
                    items: [
                        {
                            label: 'PrimeIcons',
                            icon: 'pi pi-fw pi-prime',
                            to: '/utilities/icons'
                        },
                        {
                            label: 'Colors',
                            icon: 'pi pi-fw pi-palette',
                            to: '/utilities/colors'
                        },
                        {
                            label: 'PrimeFlex',
                            icon: 'pi pi-fw pi-desktop',
                            url: 'https://www.primeflex.org',
                            target: '_blank'
                        },
                        {
                            label: 'Figma',
                            icon: 'pi pi-fw pi-pencil',
                            url: 'https://www.figma.com/file/LuzEn29BAxr03T2vMQ5A1y/Preview-%7C-Avalon-1.0.0?node-id=0%3A1&t=uRZE9N9j7l5GUvvA-1',
                            target: '_blank'
                        }
                    ]
                },
                {
                    label: 'Pages',
                    icon: 'pi pi-fw pi-briefcase',
                    items: [
                        {
                            label: 'Landing',
                            icon: 'pi pi-fw pi-globe',
                            to: '/landing'
                        },
                        {
                            label: 'Auth',
                            icon: 'pi pi-fw pi-user',
                            items: [
                                {
                                    label: 'Login',
                                    icon: 'pi pi-fw pi-sign-in',
                                    to: '/authy/login'
                                },
                                {
                                    label: 'Login 2',
                                    icon: 'pi pi-fw pi-sign-in',
                                    to: '/authy/login2'
                                },
                                {
                                    label: 'Error',
                                    icon: 'pi pi-fw pi-times-circle',
                                    to: '/authy/error'
                                },
                                {
                                    label: 'Error 2',
                                    icon: 'pi pi-fw pi-times-circle',
                                    to: '/authy/error2'
                                },
                                {
                                    label: 'Access Denied',
                                    icon: 'pi pi-fw pi-lock',
                                    to: '/authy/access'
                                },
                                {
                                    label: 'Access Denied 2',
                                    icon: 'pi pi-fw pi-lock',
                                    to: '/authy/access2'
                                }
                            ]
                        },
                        {
                            label: 'Crud',
                            icon: 'pi pi-fw pi-pencil',
                            to: '/pages/crud'
                        },
                        {
                            label: 'Timeline',
                            icon: 'pi pi-fw pi-calendar',
                            to: '/pages/timeline'
                        },
                        {
                            label: 'Invoice',
                            icon: 'pi pi-fw pi-dollar',
                            to: '/pages/invoice'
                        },

                        {
                            label: 'Help',
                            icon: 'pi pi-fw pi-question-circle',
                            to: '/pages/help'
                        },
                        {
                            label: 'Not Found',
                            icon: 'pi pi-fw pi-exclamation-circle',
                            to: '/pages/notfound'
                        },
                        {
                            label: 'Not Found 2',
                            icon: 'pi pi-fw pi-exclamation-circle',
                            to: '/pages/notfound2'
                        },
                        {
                            label: 'Empty',
                            icon: 'pi pi-fw pi-circle-off',
                            to: '/pages/empty'
                        },
                        {
                            label: 'Contact Us',
                            icon: 'pi pi-fw pi-phone',
                            to: '/pages/contact'
                        }
                    ]
                },
                {
                    label: 'E-Commerce',
                    icon: 'pi pi-fw pi-wallet',
                    items: [
                        {
                            label: 'Product Overview',
                            icon: 'pi pi-fw pi-image',
                            to: '/ecommerce/product-overview'
                        },
                        {
                            label: 'Product List',
                            icon: 'pi pi-fw pi-list',
                            to: '/ecommerce/product-list'
                        },
                        {
                            label: 'New Product',
                            icon: 'pi pi-fw pi-plus',
                            to: '/ecommerce/new-product'
                        },
                        {
                            label: 'Shopping Cart',
                            icon: 'pi pi-fw pi-shopping-cart',
                            to: '/ecommerce/shopping-cart'
                        },
                        {
                            label: 'Checkout Form',
                            icon: 'pi pi-fw pi-check-square',
                            to: '/ecommerce/checkout-form'
                        },
                        {
                            label: 'Order History',
                            icon: 'pi pi-fw pi-history',
                            to: '/ecommerce/order-history'
                        },
                        {
                            label: 'Order Summary',
                            icon: 'pi pi-fw pi-file',
                            to: '/ecommerce/order-summary'
                        }
                    ]
                },

                {
                    label: 'User Management',
                    icon: 'pi pi-fw pi-user',
                    items: [
                        {
                            label: 'List',
                            icon: 'pi pi-fw pi-list',
                            to: '/profile/list'
                        },
                        {
                            label: 'Create',
                            icon: 'pi pi-fw pi-plus',
                            to: '/profile/create'
                        }
                    ]
                },
                {
                    label: 'Hierarchy',
                    icon: 'pi pi-fw pi-align-left',
                    items: [
                        {
                            label: 'Submenu 1',
                            icon: 'pi pi-fw pi-align-left',
                            items: [
                                {
                                    label: 'Submenu 1.1',
                                    icon: 'pi pi-fw pi-align-left',
                                    items: [
                                        {
                                            label: 'Submenu 1.1.1',
                                            icon: 'pi pi-fw pi-align-left'
                                        },
                                        {
                                            label: 'Submenu 1.1.2',
                                            icon: 'pi pi-fw pi-align-left'
                                        },
                                        {
                                            label: 'Submenu 1.1.3',
                                            icon: 'pi pi-fw pi-align-left'
                                        }
                                    ]
                                },
                                {
                                    label: 'Submenu 1.2',
                                    icon: 'pi pi-fw pi-align-left',
                                    items: [
                                        {
                                            label: 'Submenu 1.2.1',
                                            icon: 'pi pi-fw pi-align-left'
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            label: 'Submenu 2',
                            icon: 'pi pi-fw pi-align-left',
                            items: [
                                {
                                    label: 'Submenu 2.1',
                                    icon: 'pi pi-fw pi-align-left',
                                    items: [
                                        {
                                            label: 'Submenu 2.1.1',
                                            icon: 'pi pi-fw pi-align-left'
                                        },
                                        {
                                            label: 'Submenu 2.1.2',
                                            icon: 'pi pi-fw pi-align-left'
                                        }
                                    ]
                                },
                                {
                                    label: 'Submenu 2.2',
                                    icon: 'pi pi-fw pi-align-left',
                                    items: [
                                        {
                                            label: 'Submenu 2.2.1',
                                            icon: 'pi pi-fw pi-align-left'
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                },
                {
                    label: 'Start',
                    icon: 'pi pi-fw pi-download',
                    items: [
                        {
                            label: 'Buy Now',
                            icon: 'pi pi-fw pi-shopping-cart',
                            url: 'https://www.primefaces.org/store'
                        },
                        {
                            label: 'Documentation',
                            icon: 'pi pi-fw pi-info-circle',
                            to: '/documentation'
                        }
                    ]
                }
            ]
        });
    }
    return <AppSubMenu model={model} />;
};

export default AppMenu;
