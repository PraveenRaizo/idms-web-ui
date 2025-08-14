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
import { Tag } from 'primereact/tag';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useAppSelector } from '@/store/page';
import { debounce } from '@/app/helpers/debounce';
import { useDispatch } from 'react-redux';
import { setPermissions, setUserDetails } from '@/store/slices/user.slice';
import { getSocket } from '@/utils/socket.utils';
import { getCookie } from '@/app/helpers/cookies';
import axios from 'axios';
import { ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import Loader from '@/app/(main)/utilities/Loader';
import { Calendar } from 'primereact/calendar';
import { Skeleton } from 'primereact/skeleton';
import { useRouter, useSearchParams } from 'next/navigation';

type Role = {
    id: number;
    role_name: string;
};

type Department = {
    id: number;
    department_name: string;
};

function StepwiseTasks() {
    const router = useRouter();
    const today = new Date();
    const oneMonthAgo = new Date(today);
    oneMonthAgo.setMonth(today.getMonth() - 1);
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({ global: { value: '', matchMode: 'contains' } });
    const [globalFilterValue1, setGlobalFilterValue1] = useState('');
    const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [filter, setFilter] = useState<boolean>(false);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [pageNo, setPageNo] = useState<any>(1);
    const [selectedRole, setSelectedRole] = useState<any>(null);
    const [userRole, setUserRole] = useState<Role | null>(null);
    const [userTeam, setUserTeam] = useState<Department | null>(null);
    const [dataPerPage, setDataPerPage] = useState<any>(5);
    const [group, setGroup] = useState<any>(null);
    const [tabledateRange, setTableDateRange] = useState<Date[] | null>([oneMonthAgo, today]);
    const [loading, setLoading] = useState<boolean>(false);
    const [tabelstartDate, setTableStartDate] = useState<any>(null);
    const [tableendDate, setTableEndDate] = useState<any>(null);
    const [departmentstatusdata, setDepartmentstatusdata] = useState<any[]>([]);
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
    const calendarRef = useRef<any>(null);
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        // setClickedTask(task);
        setClickedUser(task);
        menu.current?.toggle(event);
    };
    const searchParams = useSearchParams();
    const rowID = searchParams.get('id');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const userDetails = useAppSelector((state: any) => state?.user?.userdata);

    const [formData, setFormData] = useState({
        title: ''
    });

    const [tabledata, setTabledata] = useState([]);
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

    console.log('page', page);
    // useEffect(() => {
    //     const delay = 500; // Debounce delay in milliseconds
    //     const performSearch = (text: string) => {
    //         // Perform your search logic here
    //         if (initialLoad) return;
    //         if (page == 1) fetchUsers();
    //         else {
    //             setPage(1);
    //             setPageInput('1');
    //         }
    //     };
    //     const debouncedSearch = debounce(performSearch, delay);
    //     const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
    //     return () => {
    //         clearTimeout(timeoutId);
    //     };
    // }, [searchValue]);

    useEffect(() => {
        fetchStpWiseTasks();
    }, [rowID]);

    useEffect(() => {
        setPageNo(page);
        fetchStpWiseTasks();
    }, [page, dataPerPage, sortBy, sortOrder, searchValue]);

    const fetchStpWiseTasks = async () => {
        setLoading(true);
        const queryParams = new URLSearchParams({
            page: page.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder),

            // search_by: 'name',
            search: searchValue || ''
        }).toString();
        try {
            const response = await commonService.postServiceWithParams(
                `/dashboard/step-breakdown`,
                {
                    filter: {
                        division: rowID,
                        start_date: startDate,
                        end_date: endDate
                    }
                },
                queryParams
            );
            if (response) {
                setDepartmentstatusdata(response?.data?.results);
                setTotalRecords(response?.data?.pagination?.total);
            }
            setLoading(false);
        } catch (err) {
            setLoading(false);
        }
    };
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

                // const socket = getSocket();
                // if (socket && userData?.is_active) {
                //     socket.emit('accountDeactivation', {
                //         accountId: userData.id,
                //         message: `${userData.account_name} has been deactivated by the admin.`
                //     });
                // }
            })
            .catch((err) => {});
    };
    // Add a separate effect to log users when it changes

    const onPageInputChange = (e: any) => {
        setPageInput(e.target.value);
    };
    const onDateRangeChangeDepartmentstatus = (e: any) => {
        setTableDateRange(e.value as Date[] | null);
        const dates: any = e.value;

        if (Array.isArray(dates) && dates.length === 2) {
            const startDateObj = new Date(dates[0]);
            const endDateObj = new Date(dates[1]);
            const formattedStart = startDateObj.toLocaleDateString('en-CA'); // 'YYYY-MM-DD'
            setTableStartDate(formattedStart);
            const formattedEnd = endDateObj.toLocaleDateString('en-CA');
            setTableEndDate(formattedEnd);
            if (e.value && e.value[0] && e.value[1]) {
                calendarRef.current?.hide?.();
            }
        } else {
            setTableStartDate(null);
            setTableEndDate(null);
        }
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
                // { label: 2, value: 2 },
                { label: 5, value: 5 },
                { label: 10, value: 10 },
                { label: 20, value: 20 }
            ];
            return (
                <div className="flex align-items-center">
                    <span className="mx-1" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
                        Items per page:
                    </span>
                    <Dropdown
                        value={options.value}
                        options={dropdownOptions}
                        onChange={(e) => {
                            setDataPerPage(e.value);
                            setPageNo(1);
                        }}
                    />
                </div>
            );
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            // const totalPages = Math.ceil(options.totalRecords / options.rows);
            const totalPages = Math.max(1, Math.ceil(options.totalRecords / options.rows));

            return (
                <div>
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords} Records | Page {options.currentPage} of {totalPages}
                    </span>
                    <span className="mx-3" style={{ color: 'var(--text-color)', userSelect: 'none' }}>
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
                <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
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
                <button type="button" className={options.className} onClick={options.onClick}>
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
                <Paginator template={template1} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template2} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template3} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            </div>
        );
    };

    const exportTaskSubmit = async (format: any) => {
        setIsLoading(true);
        const openTaskfilter: any = {};

        const additionalFields = {
            division: rowID,
            // assigned_to: values?.assigned_to?.id,
            // file_number: filterdata?.file_number,
            // step: filterdata?.step?.id,
            // // created_at: filterdata?.created_at && convertDateFormat(filterdata?.created_at),
            // // due_date: filterdata?.due_date && convertDateFormat(filterdata?.due_date),
            start_date: startDate,
            end_date: endDate
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/dashboard/export-step-breakdown`; // Correct API endpoint

        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { filter: openTaskfilter, format: format },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${jwtToken}`
                        },
                        responseType: 'blob'
                    }
                )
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
            downloadFile(csvResponse.data, `Export Task_${formattedDate}.${format === 'csv' ? `xlsx` : `pdf`}`, format === 'csv' ? 'text/csv' : 'application/pdf');

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');

            // showSuccess('CSV  downloaded successfully!');
        } catch (err: any) {
            showError('Failed to download files');
        } finally {
            setIsLoading(false);
        }
    };
    const header = (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {/* Heading (left-aligned) */}
                <h5 className="m-0">Step-wise Tasks</h5>

                {/* Right-side controls (search, calendar, export, filter) */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {/* Search Input */}
                    {/* <span className="p-input-icon-left">
                        <i className="pi pi-search"></i>
                        <InputText value={searchValue} onChange={onSearchChange} placeholder="Search by name" className="w-full md:w-auto" />
                    </span> */}
                    {/* Calendar */}
                    {/* <div>
                        <Calendar
                            ref={calendarRef}
                            selectionMode="range"
                            value={tabledateRange}
                            onChange={onDateRangeChangeDepartmentstatus}
                            dateFormat="mm-dd-yy"
                            placeholder="Select Date range"
                            readOnlyInput
                            showIcon
                            showButtonBar
                            maxDate={today}
                            hideOnDateTimeSelect
                            style={{ width: '100%' }}
                        />
                    </div> */}
                    {/* Export Buttons */} <Button type="button" outlined label="Export as xlsx" icon="pi pi-upload" onClick={() => exportTaskSubmit('csv')} disabled={departmentstatusdata?.length < 1} />
                    <Button type="button" outlined label="Export as pdf" icon="pi pi-upload" onClick={() => exportTaskSubmit('pdf')} disabled={departmentstatusdata?.length < 1} />
                    {/* Filter Button */}
                    {/* <Button icon="pi pi-filter" tooltip="Filter" tooltipOptions={{ position: 'bottom' }} outlined={!filters || Object.keys(filters).length === 0} onClick={() => setFilter(true)} /> */}
                </div>

                {/* Filter Dialog */}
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
                                <div className="field col-12">
                                    <label htmlFor="Role">Role</label>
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
                                        onFilter={(e) => setSelectedRoleSearch(e.filter)}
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
                                        onFilter={(e) => setSelectedGroupSearch(e.filter)}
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
        </>
    );
    const emptyMessage = () => {
        return <div className="flex justify-content-center align-items-center">No users found</div>;
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };

    const overdueBodyTemplate = (rowData: any): JSX.Element => {
        return (
            <>
                {loading ? (
                    <Skeleton />
                ) : (
                    <div
                        style={{
                            width: '1.6rem',
                            height: '1.6rem',
                            lineHeight: '1.6rem',
                            borderRadius: '50%',
                            border: '1px solid #607D8B',
                            color: '#607D8B',
                            textAlign: 'center',
                            fontWeight: 600
                            // margin: '0 auto'
                        }}
                    >
                        {rowData?.overdue}
                    </div>
                )}
            </>
        );
    };
    return (
        <>
            <div style={{ marginBottom: '10px' }}>
                {' '}
                <Button
                    label="Back to Dashboard"
                    link
                    icon="pi pi-arrow-left"
                    onClick={() => {
                        router.push('/idms/dashboard');
                    }}
                />
            </div>
            {isloading && <Loader />}

            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={departmentstatusdata} // departmentTableData has type DepartmentRow[]
                            emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No records found</div>}
                            footer={renderFooter1}
                            header={header}
                            onSort={sort}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                        >
                            <Column field="step_name" header="Step" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />
                            <Column field="total_tasks" header="Total Tasks" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />
                            <Column field="in_progress" header="In Progress" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />
                            <Column field="completed" header="Completed" style={{ textAlign: 'left' }} body={loading && <Skeleton />} sortable />

                            <Column field="overdue" header="Overdue Tasks" body={overdueBodyTemplate} style={{ textAlign: 'left' }} sortable />
                            {/* <Column field="last_updated" header="Last Updated" body={LastupdatedTemplate} style={{ textAlign: 'left' }} sortable /> */}
                            {/* <Column field="actions" header="Actions" body={actionBodyTemplate} /> */}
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
                {/* <ViewUser userdata={userData} /> */}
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

export default StepwiseTasks;
