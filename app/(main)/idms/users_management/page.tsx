'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable, DataTableExpandedRows, DataTableFilterMeta } from 'primereact/datatable';

import { InputText } from 'primereact/inputtext';

import { InputSwitch } from 'primereact/inputswitch';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Nullable } from 'primereact/ts-helpers';
import { Dialog } from 'primereact/dialog';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import { Row } from 'primereact/row';
import { Toast } from 'primereact/toast';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import Loader from '../../utilities/Loader';
import { Tag } from 'primereact/tag';
import ViewUser from './ViewUser';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useAppSelector } from '@/store/page';
import { debounce } from '@/app/helpers/debounce';
import { useDispatch } from 'react-redux';
import { setPermissions, setUserDetails } from '@/store/slices/user.slice';
import { getSocket } from '@/utils/socket.utils';
import { getCookie } from '@/app/helpers/cookies';
import axios from 'axios';
import { ExportFilesDateLocale } from '../../utilities/DateConverter';

type Role = {
    id: number;
    role_name: string;
};

type Department = {
    id: number;
    department_name: string;
};

function UserManagement() {
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({ global: { value: '', matchMode: 'contains' } });
    const [globalFilterValue1, setGlobalFilterValue1] = useState('');
    const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [filter, setFilter] = useState<boolean>(false);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [displayBasic, setDisplayBasic] = useState(false);
    const [selectedRole, setSelectedRole] = useState<any>(null);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [userTeam, setUserTeam] = useState<Department | null>(null);
    const [selectedAccountNames, setselectedAccountNames] = useState(null);
    const [group, setGroup] = useState<any>(null);
    const [updatedRole, setUpdatedRole] = useState<Role | null>(null);
    const [updatedDepartment, setUpdatedDepartment] = useState<Department | null>(null);
    const menu = useRef<Menu | null>(null);
    const toast = useRef<any>(null);
    const [selectedRoleSearch, setSelectedRoleSearch] = useState<string>('');
    const [selectedGroupSearch, setSelectedGroupSearch] = useState<string>('');
    const [isloading, setIsLoading] = useState<any>(false);
    const [checked, setChecked] = useState(false);
    const [viewVisisble, setViewVisisble] = useState(false);
    const [editvisible, setEditVisible] = useState(false);
    const [groupslist, setGroupsList] = useState<any>([]);
    const [clickeduser, setClickedUser] = useState<any>();
    const [statusoptions, setStatusoptions] = useState<any>([
        { name: 'Active', id: 'active' },
        { name: 'Inactive', id: 'inactive' }
    ]);

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        // setClickedTask(task);
        setClickedUser(task);
        menu.current?.toggle(event);
    };

    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const accept = () => {
        toast.current.show({ severity: 'info', summary: 'Confirmed', detail: 'You have accepted', life: 3000 });
    };
    const roles = [
        { role: 'Examiner', code: 'Em' },
        { role: 'Admin', code: 'Ad' },
        { role: 'Department Manager', code: 'Dm' }
    ];

    const teams = [
        { role: 'HR Support', code: 'Em' },
        { role: 'Legal Support', code: 'Ad' },
        { role: 'Customer Support', code: 'Dm' },
        { role: 'Approval Verification', code: 'av' },
        { role: 'AV Team', code: 'av' },
        { role: 'IME Approval', code: 'ime' }
    ];
    const accountNames = [
        { accountname: 'James Charles' },

        { accountname: 'Leo Sana' },

        { accountname: 'Ben Marques' },

        { accountname: 'Brown Lee' },

        { accountname: 'Frank Parker' },

        { accountname: 'Peter Henry' },

        { accountname: 'Prince Samuel' },

        { accountname: 'Jason Cameron' },

        { accountname: 'Mike Christopher' }
    ];

    const [formData, setFormData] = useState({
        title: ''
    });

    const [users, setUsers] = useState([]);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [page, setPage] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [pageInput, setPageInput] = useState<string>(`${page}`);
    const [from, setFrom] = useState(0);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [rolesData, setRolesData] = useState<Role[]>([]);
    const [departmentData, setDepartmentData] = useState<Department[]>([]);
    const [filters, setFilters] = useState({});
    const [userId, setUserId] = useState<number>(0);
    const [userData, setUserData] = useState<any>();
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [accountname, setAccountName] = useState<any>();
    const [statusname, setStatus] = useState<any>(null);
    const dispatch = useDispatch();
    const permission = useAppSelector((state: any) => state?.user?.permissions);
    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (page == 1) fetchUsers();
            else {
                setPage(1);
                setPageInput('1');
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchValue]);
    const convertDateFormat = (data: any) => {
        const date = new Date(data);

        const hours = date.getUTCHours().toString().padStart(2, '0');
        const minutes = date.getUTCMinutes().toString().padStart(2, '0');
        const seconds = date.getUTCSeconds().toString().padStart(2, '0');

        const timePart = `${hours}:${minutes}:${seconds}`;
        const datePart = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;

        // Return date only if time is 00:00:00
        return datePart;
    };
    const fetchUsers = async () => {
        setIsLoading(true);
        const params = new URLSearchParams({
            page: String(page),
            per_page: String(rowsPerPage),
            sort_by: String(sortBy),
            sort_order: String(sortOrder),
            search: searchValue
        });
        commonService
            .postService(`/accounts/list?${params.toString()}`, {
                filter: filters
            })
            ?.then((res) => {
                setUsers(res.data.results);
                setTotalRecords(res.data.pagination.total);
                // showSuccess(res?.message);
                setInitialLoad(false);

                setIsLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setIsLoading(false);
            });
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchRoles();
        }, 1000); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear previous timer if value changes
        };
    }, [selectedRoleSearch]);

    const fetchRoles = async () => {
        commonService
            .postServiceWithParams(
                `/role/list`,
                {},
                {
                    per_page: 200,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: selectedRoleSearch || ''
                }
            )
            ?.then((res) => {
                setRolesData(res.data.results);
            })
            .catch((err) => {
                // showError(err?.message);
            });
    };
    const fetchDepartment = async () => {
        commonService
            .postService(`/department/list`, {})
            ?.then((res) => {
                setDepartmentData(res.data.results);
            })
            .catch((err) => {
                // showError(err?.message);
            });
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            getUserGroups();
        }, 1000); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear previous timer if value changes
        };
    }, [selectedGroupSearch]);
    const getUserGroups = () => {
        commonService
            .postServiceWithParams(
                `/groups/list`,
                { filter: '' },
                {
                    per_page: 200,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: selectedGroupSearch || ''
                }
            )
            .then((res) => {
                const results = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.group_name,
                        value: item?.id
                    };
                });
                setGroupsList(results);

                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
                showError(err?.message);
            });
    };

    const updateUser = async (userData: any) => {
        if (userDetails?.id === userData?.id) {
            showWarning('Currently logged user cannot be inactivated');
            return;
        }
        commonService
            .patchService(`/accounts/${userData?.id}`, {
                account_name: userData?.account_name,
                is_active: userData?.is_active ? false : true
                // departments: []
                // departments: [userTeam?.id]
            })
            ?.then((res) => {
                showSuccess(res?.message);
                fetchUsers();

                // const socket = getSocket();
                // if (socket && userData?.is_active) {
                //     socket.emit('accountDeactivation', {
                //         accountId: userData.id,
                //         message: `${userData.account_name} has been deactivated by the admin.`
                //     });
                // }
            })
            .catch((err) => {
                showError(err?.message);
            });
    };
    // Add a separate effect to log users when it changes
    useEffect(() => {
        fetchUsers();
        fetchRoles();
        fetchDepartment();
        getUserGroups();
    }, [page, rowsPerPage, sortOrder, sortBy, filters]);
    const onPageInputChange = (e: any) => {
        setPageInput(e.target.value);
    };

    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        let _filters1: DataTableFilterMeta = {
            ...filters1,
            global: {
                ...(filters1.global || { matchMode: 'contains' }),
                value: value
            }
        };
        setFilters1(_filters1);
        setGlobalFilterValue1(value);
    };

    const handleFilter = (e: any) => {
        if (!group && !selectedRole && !statusname) {
            showError('Please select at least one filter field');
            return;
        }
        const filter = {
            // group: {
            //     id: group || null
            // },
            // role: {
            //     id: selectedRole?.id || null
            // }
            group_id: group,
            role_id: selectedRole?.id,
            is_active: statusname?.id ? (statusname?.id === 'active' ? true : false) : null
        };

        setFilters(filter);
        setFilter(false);
    };
    const clearFilter = () => {
        setGroup(null);
        setSelectedRole(null);
        setFilters({});
        setStatus(null);
    };

    const handleEdit = () => {
        // setVisible(true);
        // const role = rolesData.find((r) => r.id === rowData.role?.id);
        // const team = departmentData.find((d) => d.id === rowData.departments?.id);
        // setUserId(rowData.id);
        // setUserRole(role || null);
        // setUserTeam(team || null);

        if (!accountname) {
            showError('Please enter the account name');
            return;
        }
        setIsLoading(true);
        commonService
            .patchService(`/accounts/${userData?.id}`, {
                account_name: accountname,
                is_active: userData?.is_active,
                departments: []
            })
            .then((res) => {
                showSuccess(res?.message);
                fetchUsers();
                setEditVisible(false);
                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
            });
    };

    // const onAccessControlChange = (rowData: any, value: any) => {
    //     const updatedUsers = users.map((user) => (user.account_name === rowData.userName ? { ...user, accessControl: value } : user));
    //     setUsers(updatedUsers);
    // };
    const DepartmentTemplate = (rowData: any) => {
        return (
            <>
                {rowData?.departments?.map((item: any) => (
                    <p key={item?.id}>{item?.department_name}</p>
                ))}
            </>
        );
    };
    const ToggleTemplate = (rowData: any) => {
        return (
            <>
                <Tag value={rowData?.is_active ? 'Active' : 'Inactive'} severity={getSeverity(rowData?.is_active)} />
            </>
        );
    };

    const AccessTemplate = (rowData: any) => {
        return (
            <div className="flex justify-content-between">
                <InputSwitch
                    style={{ transform: 'scale(0.8)', height: '2rem' }}
                    checked={rowData?.is_active}
                    onChange={() => {
                        checkPermission('edit_user_management') ? confirm1(rowData) : showWarning("You don't have required access to edit");
                    }}
                    onClick={confirm1}
                    tooltip={rowData?.is_active ? 'Active' : 'Inactive'}
                    tooltipOptions={{ position: 'bottom' }}
                />
            </div>
        );
    };
    const getSeverity = (isActive: boolean | undefined) => {
        switch (isActive) {
            case true:
                return 'success';
            case false:
                return 'danger';
            default:
                return null; // Optional: handle undefined or unexpected cases
        }
    };

    const getUserAccount = () => {
        commonService
            .getServices(`/accounts/${clickeduser?.id}`)
            .then((res) => {
                setUserData(res?.data);
                setAccountName(res?.data?.account_name);
            })
            .catch((err) => {});
    };
    const actionBodyTemplate = (rowData: any) => {
        const menuItems = [
            {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => {
                    checkPermission('edit_user_management') ? (setEditVisible(true), getUserAccount()) : showWarning("You don't have required access to edit");
                }
            },
            {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    checkPermission('view_user_management') ? (setViewVisisble(true), getUserAccount()) : showWarning("You don't have required access to view");
                }
            }
        ];
        return (
            <div className="flex align-items-center gap-3">
                {/* <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => handleEdit(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu> */}
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </div>
        );
    };

    // useEffect(() => {
    //     // This runs whenever 'filters' state changes

    // }, [userRole, userTeam]);

    const handlePerPage = (e: any) => {
        setRowsPerPage(e.target.value);
    };

    const onPageChange = (event: any) => {
        setPage(Math.floor(event.first / event.rows) + 1);
        setRowsPerPage(event.rows);
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const pageNo = parseInt(pageInput);
            if (pageNo >= 1 && pageNo <= Math.ceil(totalRecords / rowsPerPage)) {
                setPage(pageNo);
            } else {
                setPageInput(`${page}`);
            }
        }
    };

    const confirm1 = (rowData: any) => {
        confirmDialog({
            message: 'Are you sure you want to proceed?',
            header: 'Confirmation',
            icon: 'pi pi-exclamation-triangle',
            accept: () => updateUser(rowData),
            reject: () => {}
        });
    };

    const onSearchChange = (e: any) => {
        const value = e.target.value;
        if (value.trim() === '' && value !== '') {
            return;
        }
        setSearchValue(e.target.value);
    };

    const accessControlTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.status === 'active'} />;
    };
    const footer = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Reset" onClick={() => clearFilter()}></Button>
            <Button className="flex-1" label="Apply" onClick={handleFilter}></Button>
        </div>
    );
    const footer2 = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Cancel" onClick={() => setEditVisible(false)}></Button>
            <Button className="flex-1" label="Update" onClick={handleEdit}></Button>
        </div>
    );
    const headerElement = (
        <div>
            <span className="font-bold"> Filter</span>
        </div>
    );
    const headerElement2 = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            {/* <Button icon="pi pi-pencil" text className="p-button-plain"></Button> */}
            <span className="font-bold white-space-nowrap"> Add User</span>
        </div>
    );

    const ViewheaderElement2 = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            {/* <Button icon="pi pi-pencil" text className="p-button-plain"></Button> */}
            <span className="font-bold white-space-nowrap"> View User</span> - <span>{userData?.account_name}</span>
        </div>
    );

    const EditheaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            {/* <Button icon="pi pi-pencil" text className="p-button-plain"></Button> */}
            <span className="font-bold white-space-nowrap"> Edit Account </span>
        </div>
    );
    const template1 = {
        layout: 'RowsPerPageDropdown',
        RowsPerPageDropdown: (options: PaginatorRowsPerPageDropdownOptions) => {
            const dropdownOptions = [
                { label: 5, value: 5 },
                { label: 10, value: 10 },
                { label: 20, value: 20 }
            ];
            return (
                <div className="flex align-items-center">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown value={options.value} options={dropdownOptions} onChange={handlePerPage} />
                </div>
            );
        },
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={pageInput} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
                    </span>
                </div>
            );
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        RowsPerPageDropdown: (options: PaginatorRowsPerPageDropdownOptions) => {
            const dropdownOptions = [
                { label: 5, value: 5 },
                { label: 10, value: 10 },
                { label: 20, value: 20 }
            ];
            return (
                <div className="flex align-items-center flex-wrap">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown value={options.value} options={dropdownOptions} onChange={() => setRowsPerPage(options.value)} />
                </div>
            );
        },
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            const totalPages = Math.ceil(options.totalRecords / options.rows);
            return (
                <div className="flex align-items-center">
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '280px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords} Records | Page {options.currentPage} of {totalPages}
                    </span>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Go to page
                        <InputText size="2" className="ml-1" value={pageInput} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} />
                    </span>
                </div>
            );
        }
    };
    const template3 = {
        layout: ' PrevPageLink PageLinks NextPageLink',
        PrevPageLink: (options: PaginatorPrevPageLinkOptions) => {
            return (
                <button type="button" className={classNames(options.className, 'border-round')} onClick={() => (page > 0 ? setPage(page - 1) : setPage(0))} disabled={options.disabled}>
                    <span className="p-3">Previous</span>
                    <Ripple />
                </button>
            );
        },
        PageLinks: (options: PaginatorPageLinksOptions) => {
            if ((options.view.startPage === options.page && options.view.startPage !== 0) || (options.view.endPage === options.page && options.page + 1 !== options.totalPages)) {
                const className = classNames(options.className, { 'p-disabled': true });

                return (
                    <span className={className} style={{ userSelect: 'none' }}>
                        ...
                    </span>
                );
            }

            return (
                <button type="button" className={options.className} value={options.page + 1} onClick={() => setPage(options.page + 1)}>
                    {options.page + 1}
                    <Ripple />
                </button>
            );
        },
        NextPageLink: (options: PaginatorNextPageLinkOptions) => {
            return (
                <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
                    <span className="p-3">Next</span>
                    <Ripple />
                </button>
            );
        }
    };

    const renderFooter1 = () => {
        return (
            <div className="flex align-items-center justify-content-between flex-wrap">
                <Paginator template={template1} first={(page - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template2} first={(page - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template3} first={(page - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            </div>
        );
    };
    const handleExport = async () => {
        const body = {
            filter: {
                // folderId: auditId
                group_id: group,
                role_id: selectedRole?.id,
                is_active: statusname?.id ? (statusname?.id === 'active' ? true : false) : null
            }
        };

        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/accounts/export?sort_by=${sortBy}&sort_order=${sortOrder}`; // Correct API endpoint
        setIsLoading(true);
        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { ...body },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${jwtToken}`
                        },
                        responseType: 'blob'
                    }
                )
                // axios.post(apiEndpoint, { ...body, format: 'pdf' }, {
                //     headers: {
                //         'Content-Type': 'application/json',
                //         Authorization: `Bearer ${jwtToken}`
                //     },
                //     responseType: 'blob',

                // }),
            ]);

            // Function to download the file
            const downloadFile = (data: any, fileName: string, mimeType: string) => {
                const url = window.URL.createObjectURL(new Blob([data], { type: mimeType }));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            };

            // Download CSV file
            const formattedDate = ExportFilesDateLocale();
            // if (type === 'csv') {
            downloadFile(csvResponse.data, `Users_${formattedDate}.xlsx`, 'text/csv');
            // } else {
            //     downloadFile(csvResponse.data, `Export Audit Trail_${formattedDate}.pdf`, 'application/pdf');
            // }

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');

            // showSuccess('User list exported successfully!');
        } catch (err) {
            showError('Failed to download files');
        } finally {
            setIsLoading(false);
        }
    };
    const header = (
        <>
            <div className="flex md:justify-content-between align-items-center flex-wrap">
                <h5>
                    User Management
                    <Tooltip
                        target=".header-title"
                        content={`Manage user accounts, their details, roles, and teams.
                                Edit, activate, or deactivate users within the system.
                            `}
                        position="right"
                    />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                {/* <Toast ref={toast} /> */}
                <ConfirmDialog />
                {/* <h5>User Management</h5> */}
                <div className="flex gap-3 flex-wrap">
                    <span className="p-input-icon-left w-full md:w-auto">
                        <i className="pi pi-search"></i>
                        <InputText value={searchValue} onChange={onSearchChange} placeholder="Search by name" className="w-full" />
                    </span>
                    <Button
                        icon="pi pi-file-export"
                        tooltip="Export"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined
                        onClick={handleExport}
                    />
                    <Button
                        icon="pi pi-filter"
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined={!filters || Object.keys(filters).length === 0}
                        onClick={() => setFilter(true)}
                    />
                    <Dialog
                        draggable={false}
                        visible={filter}
                        modal
                        header={headerElement}
                        footer={footer}
                        style={{ width: '35rem', maxHeight: '80vh' }}
                        onHide={() => {
                            if (!filter) return;
                            setFilter(false);
                            clearFilter();
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    {/* <div className="field col-12">
                                        <label htmlFor="Role">Account Name</label>
                                        <InputText value={searchValue} onChange={onSearchChange} placeholder="Search by name" className="w-full" />
                                    </div> */}
                                    <div className="field col-12">
                                        <label htmlFor="Team">Role</label>
                                        <Dropdown
                                            value={selectedRole}
                                            onChange={(e) => setSelectedRole(e.value)}
                                            options={rolesData}
                                            optionLabel="role_name"
                                            className="w-full"
                                            placeholder="Select a Role"
                                            showClear
                                            filter
                                            filterBy="role_name"
                                            onFilter={(e) => {
                                                setSelectedRoleSearch(e.filter);
                                            }}
                                        />
                                    </div>
                                    <div className="field col-12">
                                        <label htmlFor="Access Control">Groups</label>
                                        <Dropdown
                                            value={group}
                                            onChange={(e) => setGroup(e.value)}
                                            options={groupslist}
                                            optionLabel="name"
                                            placeholder="Select a Group"
                                            filter
                                            filterBy="name"
                                            className="w-full"
                                            onFilter={(e) => {
                                                setSelectedGroupSearch(e.filter);
                                            }}
                                            showClear
                                        />
                                    </div>
                                    <div className="field col-12">
                                        <label htmlFor="status">Status</label>
                                        <Dropdown value={statusname} placeholder="Select a Status" onChange={(e) => setStatus(e.value)} options={statusoptions} optionLabel="name" className="w-full" showClear />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog>
                </div>
            </div>
        </>
    );
    const emptyMessage = () => {
        return <div className="flex justify-content-center align-items-center">No users found</div>;
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };

    return (
        <>
            {isloading && <Loader />}

            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={users}
                            // paginator
                            rows={rowsPerPage}
                            onPage={onPageChange}
                            header={header}
                            paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                            currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
                            rowsPerPageOptions={[5, 10, 15]}
                            first={page}
                            footer={renderFooter1}
                            stripedRows
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                            onSort={sort}
                            rowHover
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            responsiveLayout="scroll"
                        >
                            <Column field="account_name" body={(rowData) => rowData?.account_name || '-'} header="Account Name" sortable></Column>
                            <Column field="user_name" header="User Name" body={(rowData) => rowData?.user_name || '-'} sortable></Column>

                            <Column field="email" header="Email" body={(rowData) => rowData?.email || '-'} sortable></Column>
                            {/* <Column field="role.role_name" header="Role" sortable style={{ minWidth: '20rem' }}></Column> */}
                            {/* <Column body={ToggleTemplate} field="status" header="Status"></Column> */}
                            <Column body={AccessTemplate} field="status" header="Status"></Column>

                            {/* <Column body={DepartmentTemplate} field="department_name" header="Department" sortable style={{ minWidth: '20rem' }}></Column> */}
                            <Column body={actionBodyTemplate} header="Action"></Column>
                        </DataTable>
                    </div>
                </div>
            </div>
            {/* Dialog Component */}
            <Dialog
                draggable={false}
                visible={visible}
                modal
                header={headerElement2}
                footer={footer2}
                style={{ width: '35rem', maxHeight: '80vh' }}
                // onHide={() => setVisible(false)}
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                }}
            >
                <div className="grid py-2">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid">
                            <div className="field col-12">
                                <label htmlFor="Team">Role</label>
                                <Dropdown value={userRole} options={rolesData} onChange={(e) => setUserRole(e.value)} optionLabel="role_name" className="w-full" />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="Access Control">Team</label>
                                <Dropdown value={userTeam} onChange={(e) => setUserTeam(e.value)} options={departmentData} optionLabel="department_name" className="w-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </Dialog>
            <Dialog
                draggable={false}
                visible={viewVisisble}
                modal
                header={ViewheaderElement2}
                // footer={footer2}
                style={{ width: '35rem', maxHeight: '80vh' }}
                // onHide={() => setVisible(false)}
                onHide={() => {
                    if (!viewVisisble) return;
                    setViewVisisble(false);
                    setUserData([]);
                }}
            >
                <ViewUser userdata={userData} />
            </Dialog>
            <Dialog
                draggable={false}
                visible={editvisible}
                modal
                header={EditheaderElement}
                footer={footer2}
                style={{ width: '35rem', maxHeight: '80vh' }}
                // onHide={() => setVisible(false)}
                onHide={() => {
                    if (!editvisible) return;
                    setEditVisible(false);
                    setAccountName('');
                }}
            >
                {/* <ViewUser userdata={userData} /> */}
                <div className="flex flex-column gap-2">
                    <label className="font-semibold">Account Name</label>
                    <InputText type="text" value={accountname} onChange={(e) => setAccountName(e?.target?.value)} maxLength={30} />
                </div>
            </Dialog>
        </>
    );
}

export default UserManagement;
