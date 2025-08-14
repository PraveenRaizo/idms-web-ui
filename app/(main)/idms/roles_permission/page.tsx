'use client';

import React, { useEffect, useState, useRef } from 'react';

import { FilterMatchMode, FilterOperator } from 'primereact/api';

import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';

import { Column, ColumnFilterApplyTemplateOptions, ColumnFilterClearTemplateOptions, ColumnFilterElementTemplateOptions } from 'primereact/column';
import { DataTable, DataTableExpandedRows, DataTableFilterMeta } from 'primereact/datatable';

import { InputText } from 'primereact/inputtext';

import { InputSwitch } from 'primereact/inputswitch';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { MultiSelect } from 'primereact/multiselect';
import { Demo } from '@/types/demo';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import Loader from '../../utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { debounce } from '@/app/helpers/debounce';
import { useAppSelector } from '@/store/page';
import { format } from 'date-fns';
import { useDispatch } from 'react-redux';
import { setAllPermissions, setPermissions, setUserDetails } from '@/store/slices/user.slice';
import convertDateFormat from '../../utilities/DateConverter';
import { getPriority } from 'node:os';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';

type Roles = {
    id: number;
    role_name: string;
    created_at: Date;
    updated_at: Date;
    createdBy: {
        id: number;
        account_name: string;
    };
};

function RolesPermission() {
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({ global: { value: '', matchMode: 'contains' } });
    const [filter, setFilter] = useState<boolean>(false);
    let [filtervalue, setFilterValue] = useState<any>();
    const [globalFilterValue1, setGlobalFilterValue1] = useState('');
    const [searchValue, setSearchValue] = useState<string>('');
    const [isloading, setIsLoading] = useState<any>(false);
    const [errMessage, setErrMessage] = useState<any>();
    const [rowId, setRowId] = useState<any>();
    const router = useRouter();

    // const roles = [
    //     { role: 'James Charles', code: 'Em' },
    //     { role: 'Leo Sana', code: 'Ad' },
    //     { role: 'Ben Marques', code: 'Dm' },
    //     { role: 'Frank Parker', code: 'Em' },
    //     { role: 'Peter Henry', code: 'Ad' },
    //     { role: 'Jason Cameron', code: 'Dm' }
    // ];

    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState<Roles[]>([]);
    const [options, setOptions] = useState([{ role: 'Admin' }, { role: 'Examiner' }, { role: 'Manager' }, { role: 'Department Head' }, { role: 'Legal' }, { role: 'Customer support' }]);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [pageNo, setPageNo] = useState(1);
    const [visible, setVisible] = useState<boolean>(false);
    const [displayBasic, setDisplayBasic] = useState(false);
    const [selectedCity, setSelectedCity] = useState(null);
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [filters, setFilters] = useState({});
    const [totalRecords, setTotalRecords] = useState(0);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [createdByList, setCreatedByList] = useState<any[]>([]);
    const [roleId, setRoleId] = useState('');
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [userlist, setUserList] = useState<any>();
    const [isRendering, setIsRendering] = useState(true);

    const dispatch = useDispatch();
    const permission = useAppSelector((state: any) => state?.user?.permissions);
    // const formatDate = (dateString: string) => format(new Date(dateString), 'MM-dd-yyyy HH:MM');

    const formatDate = (data: any) => {
        const date = new Date(data);

        const localTime = date.toLocaleString('en-US', {
            timeZone: 'Asia/Kolkata', // Replace with your desired timezone
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false // Use 24-hour format
        });

        const formattedDate = localTime.replace(',', '').replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$2-$1-$3');

        return formattedDate;
    };
    useEffect(() => {
        fetchRoles();
        fetchUsers();

        // setCreated();
    }, [pageNo, rowsPerPage, sortOrder, sortBy, filters]);

    useEffect(() => {
        getAllPermissionsData();
    }, []);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchRoles();
            else {
                setPageNo(1);
                setCurrentPage(1);
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchValue]);
    const cities = [
        { name: 'New York', code: 'NY' },
        { name: 'Rome', code: 'RM' },
        { name: 'London', code: 'LDN' },
        { name: 'Istanbul', code: 'IST' },
        { name: 'Paris', code: 'PRS' }
    ];

    const menu = useRef<Menu | null>(null);
    const menuItems = [
        {
            label: 'Edit',
            icon: 'pi pi-pencil',
            command: () => {
                checkPermission('edit_roles') ? router.push(`/idms/role_edit?id=${roleId}`) : showWarning("You don't have required access to edit");
            }
            // disabled: !checkPermission('edit_roles')
        }
        // {
        //     label: 'Delete',
        //     icon: 'pi pi-trash',
        //     command: () => {
        //         checkPermission('delete_roles') ? deleteRole() : showWarning("You don't have required access to delete");
        //     }
        //     // disabled: !checkPermission('delete_roles')
        // }
    ];

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        setRoleId(task.id);
        menu.current?.toggle(event);
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setRowsPerPage(event.rows);
    };

    const handlePerPage = (e: any) => {
        setRowsPerPage(e.target.value);
    };

    const onSearchChange = (e: any) => {
        const value = e.target.value;
        if (value.trim() === '' && value !== '') {
            return;
        }
        setSearchValue(e.target.value);
    };

    const onPageInputKeyDown = (event: any, options: any) => {
        // if (event.key === 'Enter') {
        //     const page = parseInt(currentPage);
        //     setPageNo(currentPage);
        //     fetchRoles();
        //     if (page < 0 || page > options.totalPages) {
        //         setPageInputTooltip(`Value must be between 1 and ${options.totalPages}.`);
        //     } else {
        //         let _first = [...first];

        //         _first[0] = currentPage ? options.rows * (page - 1) : 0;

        //         setFirst(_first);
        //         setPageInputTooltip("Press 'Enter' key to go to this page.");
        //     }
        // }
        if (event.key === 'Enter') {
            const page = parseInt(currentPage, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / rowsPerPage)) {
                setPageNo(page);
            } else {
                setCurrentPage(`${pageNo}`); // Reset to current page if invalid
            }
        }
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);

        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };

    // const setCreated = () => {
    //     const createdBy = roles.map((role) => role?.createdBy);
    //     setCreatedByList(createdBy);
    // };

    const fetchUsers = async () => {
        commonService
            .postService(`/accounts/list`, {
                filter: filters
            })
            ?.then((res) => {
                // setUsers(res.data.results);
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.account_name,
                        value: item?.id
                    };
                });
                setUserList(result);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };
    const deleteRole = async () => {
        setIsLoading(true);

        commonService
            .deleteService(`/role/${rowId}`, { is_confirm: errMessage ? true : false })
            ?.then((res) => {
                showSuccess(res?.message);
                setErrMessage(null);
                fetchRoles();
                setVisible(false);
            })
            .catch((err) => {
                // showError(err?.message);

                setErrMessage(err?.message);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    const getAllPermissionsData = () => {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
            per_page: '100'
        }).toString();

        commonService
            .getServices(`/permission`)
            .then((res) => {
                // setPermissionList(res?.data?.results);2e
                // permissionlist = res?.data?.results;
                // groupBy(res?.data?.results);
                // setGroupsList(results);
                dispatch(setAllPermissions(res?.data));
                setIsLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setIsLoading(false);
                showError(err?.message);
            });
    };
    const fetchRoles = async () => {
        setIsLoading(true);
        const params = new URLSearchParams({
            page: String(pageNo),
            per_page: String(rowsPerPage),
            sort_by: String(sortBy),
            sort_order: String(sortOrder),
            search: searchValue,
            search_by: 'role_name'
        });
        commonService
            .postService(`/role/list?${params.toString()}`, { filter: { created_by: filtervalue } })
            ?.then((res) => {
                setRoles(res.data.results);
                setTotalRecords(res.data.pagination.total);
                // showSuccess(res?.message);
                setIsLoading(false);
                setInitialLoad(false);
            })
            .catch((err) => {
                showError(err?.message);
                setIsLoading(false);
            });
    };

    useEffect(() => {
        // if (roles.length > 0) {
        setTimeout(() => setIsRendering(false), 2000); // Simulating rendering time
        // }
    }, [roles]);
    const footer = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Reset"
                onClick={() => {
                    setFilterValue(null);
                    filtervalue = null;
                    fetchRoles();
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!filtervalue) {
                        showError('Please select the "Created By" field');
                        return;
                    }
                    // setVisible(false);
                    setFilter(false);
                    fetchRoles();
                }}
            ></Button>
        </div>
    );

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

    // const onAccessControlChange = (rowData: any, value: any) => {
    //     const updatedUsers = users.map((user) => (user.role === rowData.userName ? { ...user, accessControl: value } : user));
    //     setUsers(updatedUsers);
    // };
    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
    };

    const handleEdit = (e: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        router.push('/idms/role_edit?id=1');
    };

    const DeleteRoleDialog = (id: any) => {
        confirmDialog({
            message: 'Are you sure you want to Delete?',
            header: 'Confirmation',
            icon: 'pi pi-exclamation-circle',
            acceptLabel: 'Yes',
            rejectLabel: 'No',
            // accept: () => deleteRole(id),
            reject: () => {} // Do nothing
        });
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );
    const ActionMenu = ({ rowData }: { rowData: any }) => {
        const menuRef = useRef<Menu>(null);

        const isUniversal = rowData?.is_universal === true || rowData?.is_universal === 'true' || rowData?.is_universal === 1;

        const menuItems: any = [
            isUniversal && {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    checkPermission('view_roles') ? router.push(`/idms/role_edit?idView=${rowData?.id}`) : showWarning("You don't have required access to view");
                }
            },
            !isUniversal && {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => {
                    checkPermission('edit_roles') ? router.push(`/idms/role_edit?idEdit=${rowData?.id}`) : showWarning("You don't have required access to edit");
                }
            },
            !isUniversal && {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    checkPermission('view_roles') ? router.push(`/idms/role_edit?idView=${rowData?.id}`) : showWarning("You don't have required access to view");
                }
            },
            !isUniversal && {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    if (checkPermission('delete_roles')) {
                        setVisible(true);
                        setRowId(rowData?.id);
                    } else {
                        showWarning("You don't have required access to delete");
                    }
                }
                // disabled: !checkPermission('delete_roles')
            }
        ].filter(Boolean);

        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => menuRef.current?.toggle(e)} />
                <Menu ref={menuRef} popup model={menuItems} className="w-8rem" />
            </>
        );
    };

    const actionBodyTemplate = (rowData: any) => {
        return <ActionMenu rowData={rowData} />;
    };

    const createdByTemplate = (rowData: any) => {
        return (
            <>
                <p>{rowData?.created_by?.account_name || '-'}</p>
            </>
        );
    };

    // const accessControlTemplate = (rowData: any) => {
    //     return <InputSwitch checked={rowData.accessControl} onChange={(e) => onAccessControlChange(rowData, e.value)} />;
    // };

    // const header1 = renderHeader1();
    const deleteHeaderTemplate = (rowData: any) => {
        return (
            <div className="flex gap-2">
                <i className="pi pi-exclamation-triangle text-orange-600 text-2xl"></i>
                <p>Confirmation</p>
            </div>
        );
    };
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
                        {/* <InputText size="2" className="ml-1" value={pageInput} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} /> */}
                        <InputText size="2" className="ml-1" value={currentPage.toString()} onKeyDown={(e) => onPageInputKeyDown(e, options)} onChange={onPageInputChange} />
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
                        <InputText size="2" className="ml-1" value={currentPage.toString()} tooltip={pageInputTooltip} onKeyDown={(e) => onPageInputKeyDown(e, options)} onChange={onPageInputChange} />
                        {/* <InputText size="2" className="ml-1" value={pageInput} tooltip={pageInputTooltip} onChange={onPageInputChange} onKeyDown={onPageInputKeyDown} /> */}
                    </span>
                </div>
            );
        }
    };

    const DateTemplate = (rowData: any) => {
        return <p>{rowData?.updated_at ? convertDateFormat(rowData.updated_at) : '-'}</p>;
    };
    const template3 = {
        layout: ' PrevPageLink PageLinks NextPageLink',
        PrevPageLink: (options: PaginatorPrevPageLinkOptions) => {
            return (
                <button type="button" className={classNames(options.className, 'border-round')} onClick={() => (pageNo > 0 ? setPageNo(pageNo - 1) : setPageNo(0))} disabled={options.disabled}>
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
                <button type="button" className={options.className} value={options.page + 1} onClick={() => setPageNo(options.page + 1)}>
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
                <Paginator template={template1} first={(pageNo - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template2} first={(pageNo - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                <Paginator template={template3} first={(pageNo - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
            </div>
        );
    };
    const footer1 = renderFooter1();

    const header = (
        <>
            <div className="flex md:justify-content-between align-items-center flex-wrap">
                <h5>
                    Roles and Permissions{' '}
                    <Tooltip
                        target=".header-title"
                        content={`Define and assign roles with specific permissions to control access
                             and actions users can perform within the system.
                            `}
                        position="right"
                    />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3 flex-wrap">
                    <span className="p-input-icon-left w-full md:w-auto">
                        <i className="pi pi-search"></i>
                        <InputText value={searchValue} onChange={onSearchChange} placeholder="Search by role" className="w-full" />
                    </span>
                    {/* <Button
                        icon="pi pi-file-export"
                        tooltip="Export"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined
                        onClick={() => setFilter(true)}
                    /> */}
                    <Button
                        icon="pi pi-filter"
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined={filtervalue ? false : true}
                        onClick={() => setFilter(true)}
                    />
                    <div className="flex flex-grow-1 justify-content-end">
                        <Button
                            type="button"
                            icon="pi pi-plus"
                            label="Add Role"
                            outlined
                            onClick={() => (checkPermission('create_roles') ? router.push('/idms/role_edit') : showWarning("You don't have required access to create"))}
                            // disabled={checkPermission('create_roles') ? false : true}
                        />
                    </div>
                </div>
            </div>
            <Dialog
                visible={filter}
                draggable={false}
                modal
                header={headerElement}
                footer={footer}
                style={{ width: '30rem', maxHeight: '80vh' }}
                onHide={() => {
                    if (!filter) return;
                    setFilter(false);
                    setFilterValue(null);
                }}
            >
                <div className="grid py-2">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid">
                            {/* <div className="field col-12 md:col-6">
                                        <label htmlFor="filter" className="text-center">
                                            Filter
                                        </label>
                                    </div> */}
                            <div className="field col-12">
                                <label htmlFor="Created By"> Created By</label>
                                {/* <Dropdown value={users} onChange={(e) => setSelectedRole(e.value)} options={roles} optionLabel="role" className="w-full " /> */}
                                <Dropdown value={filtervalue} onChange={(e) => setFilterValue(e.value)} options={userlist} optionLabel="name" className="w-full my-2" />
                            </div>
                        </div>
                    </div>
                </div>
            </Dialog>
        </>
    );
    return (
        <div className="grid">
            {(isloading || isRendering) && <Loader />}
            <ConfirmDialog />
            <div className="col-12">
                <div className="card p-0">
                    <DataTable
                        value={roles}
                        rows={rowsPerPage}
                        onPage={onPageChange}
                        header={header}
                        paginatorTemplate="RowsPerPageDropdown CurrentPageReport PrevPageLink NextPageLink"
                        currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
                        rowsPerPageOptions={[5, 10, 15]}
                        first={pageNo}
                        footer={renderFooter1}
                        stripedRows
                        sortField={sortBy}
                        sortOrder={sortOrder === 'ASC' ? 1 : -1}
                        onSort={sort}
                        rowHover
                        emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                        responsiveLayout="scroll"
                    >
                        <Column field="role_name" body={(rowData) => rowData?.role_name || '-'} header="Role" sortable></Column>
                        <Column body={createdByTemplate} field="created_by" header="Created By"></Column>
                        <Column body={DateTemplate} field="updated_at" header="Last Modified On" sortable></Column>
                        <Column body={actionBodyTemplate} header="Action"></Column>
                    </DataTable>
                </div>
                <Dialog
                    header={deleteHeaderTemplate}
                    visible={visible}
                    onHide={() => {
                        setVisible(false);
                        setErrMessage(null);
                    }}
                    footer={
                        <>
                            {errMessage ? (
                                <>
                                    <Button
                                        label="Cancel"
                                        icon="pi pi-times"
                                        onClick={() => {
                                            setVisible(false);
                                            setErrMessage(null);
                                        }}
                                        className="p-button-text"
                                    />
                                    <Button label="Confirm" icon="pi pi-check" onClick={deleteRole} autoFocus />
                                </>
                            ) : (
                                <>
                                    <Button
                                        label="No"
                                        icon="pi pi-times"
                                        onClick={() => {
                                            setVisible(false);
                                            setErrMessage(null);
                                        }}
                                        className="p-button-text"
                                    />
                                    <Button label="Yes" icon="pi pi-check" onClick={deleteRole} autoFocus />
                                </>
                            )}
                        </>
                    }
                    style={{ width: '35rem', maxHeight: '80vh' }}
                >
                    {isloading && <Loader />}
                    {errMessage ? <p>{errMessage}</p> : <p>Are you sure you want to delete?</p>}
                </Dialog>
            </div>
        </div>
    );
}

export default RolesPermission;
