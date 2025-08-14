'use client';
import React, { useEffect, useRef, useState } from 'react';

import { useParams, useRouter } from 'next/navigation';
import { Button } from 'primereact/button';

import { Column, ColumnFilterApplyTemplateOptions, ColumnFilterClearTemplateOptions, ColumnFilterElementTemplateOptions } from 'primereact/column';
import { DataTable, DataTableExpandedRows, DataTableFilterMeta } from 'primereact/datatable';

import { InputText } from 'primereact/inputtext';

import { InputSwitch } from 'primereact/inputswitch';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import { commonService } from '@/app/helpers/common.service';
import { MultiSelect } from 'primereact/multiselect';
import { format } from 'date-fns';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { debounce } from '../../../../helpers/debounce';
import Loader from '@/app/(main)/utilities/Loader';
import { setPermissions } from '@/store/slices/user.slice';
import { useDispatch } from 'react-redux';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { useAppSelector } from '@/store/page';
import { error } from 'console';

function UserGroups() {
    const router = useRouter();
    const [filters1, setFilters1] = useState<DataTableFilterMeta>({});
    const [dropdownCreatedBy, setDropdownCreatedBy] = useState<string>('');
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState<string>('');
    const [globalFilterValue1, setGlobalFilterValue1] = useState('');
    const [expandedRows, setExpandedRows] = useState<any[] | DataTableExpandedRows>([]);
    const [allExpanded, setAllExpanded] = useState(false);
    // const [products, setProducts] = useState([]);
    const [selectedProducts, setSelectedProducts] = useState<any>(null);
    const [rowClick, setRowClick] = useState(true);
    const [products, setProducts] = useState([
        // { id: 1, groupName: 'NF1 Group', createdBy: 'James Charles', lastModifiedAt: '07/15/2024', noOfUsers: '07' },
        // { id: 2, groupName: 'NF2 Group', createdBy: 'Leo Sana', lastModifiedAt: '07/07/2024', noOfUsers: '15' },
        // { id: 3, groupName: 'NF3 Group', createdBy: 'Ben Marques', lastModifiedAt: '07/02/2024', noOfUsers: '02' },
        // { id: 4, groupName: 'NF10 Group', createdBy: 'Frank Parker', lastModifiedAt: '06/17/2024', noOfUsers: '12' },
        // { id: 5, groupName: 'Police Report Group', createdBy: 'Peter Henry', lastModifiedAt: '06/03/2024', noOfUsers: '08' },
        // { id: 6, groupName: 'AV Group', createdBy: 'Jason Cameron', lastModifiedAt: '05/21/2024', noOfUsers: '05' },
        // { id: 7, groupName: 'IME Group', createdBy: 'Ben Marques', lastModifiedAt: '05/21/2024', noOfUsers: '05' },
        // { id: 8, groupName: 'Medical Bills Group', createdBy: 'Peter Henry', lastModifiedAt: '05/21/2024', noOfUsers: '05' }
    ]);

    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [rowToDelete, setRowToDelete] = useState<string>('');
    const [triggerDelete, setTriggerDelete] = useState<boolean>(false);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [visible, setVisible] = useState<boolean>(false);
    const [displayBasic, setDisplayBasic] = useState(false);
    const [selectedCity, setSelectedCity] = useState(null);
    const [userCount, setUserCount] = useState<string>('5');
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [addVisible, setAddVisible] = useState<boolean>(false);
    const [editVisible, setEditVisible] = useState<boolean>(false);
    const [currenttask, setCurrentTask] = useState<any>();
    const [rolelist, setRolelist] = useState<any>([]);
    const [selecteduser, setSelectedUser] = useState<any>();
    const [departmentname, setDepartmentname] = useState<any>();
    const [userlist, setUserList] = useState<any>();
    const [userlistAPI, setUserListAPI] = useState<any>();
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [sort, setSort] = useState<{ field: string; order: string }>({ field: 'group_name', order: 'ASC' });
    let [filter, setFilter] = useState<any>();
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [addRolevisible, setAddRoleVisisble] = useState<boolean>(false);
    const [groupslist, setGroupsList] = useState();
    const [groups, setGroups] = useState<any>();
    const [selectedrole, setSelectedRole] = useState<any>();
    const [departmentError, setDepartmentError] = useState<any>('');
    const [userError, setUserError] = useState<any>('');
    const [roleError, setRoleError] = useState<any>('');
    const [rowId, setRowId] = useState<any>();
    const [selectedRoleSearch, setSelectedRoleSearch] = useState<any>();
    const dispatch = useDispatch();

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };
    const params = useParams();
    const handleSearch = () => {
        setShowSearch(!showSearch);
    };
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
        if (e?.key === 'Enter') {
            getUserGroups();
        }
    };

    const getUserGroups = () => {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
            page: pageNo.toString(),
            per_page: dataPerPage.toString(),
            sort_order: sort.order,
            sort_by: sort.field,
            search_by: 'group_name',
            search: searchValue || ''
        }).toString();

        commonService
            .postServiceWithParams(`/groups/list`, { filter: { created_by: filter } }, queryParams)
            .then((res) => {
                setProducts(res?.data?.results);
                setTotalRecords(res?.data?.pagination?.total || 0);
                setIsLoading(false);
                setInitialLoad(false);
            })
            .catch((err) => {
                console.error(err);
                setIsLoading(false);
                showError(err?.message);
            });
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            getUsersList();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBy]);

    const getUsersList = () => {
        const queryParams = {
            page: pageNo,
            per_page: 50,
            search: dropdownCreatedBy || ''
        };
        commonService
            .postServiceWithParams(`/accounts/list`, {}, queryParams)
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.account_name,
                        value: item?.id
                    };
                });
                setUserList(result);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            getUsersListSearch();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBySearch]);

    const getUsersListSearch = () => {
        const queryParams = {
            page: pageNo,
            per_page: 50,
            search: dropdownCreatedBySearch || ''
        };
        commonService
            .postServiceWithParams(`/accounts/list`, {}, queryParams)
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.account_name,
                        value: item?.id
                    };
                });
                setUserListAPI(result);
            })
            .catch((err) => {});
    };
    const getGroup = (id: any) => {
        commonService
            .getServices(`/groups/${id}`)
            .then((res) => {
                setDepartmentname(res?.data?.group_name);
                setRowId(id);
                // Map users from the API response
                const result = res?.data?.users?.map((item: any) => {
                    return item?.id;
                });
                const roleresult = res?.data?.roles?.map((item: any) => {
                    return item?.id;
                });
                setSelectedUser(result); // Pre-select the values
                setSelectedRole(roleresult);
            })
            .catch((err) => {
                console.error(err);
            });
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            getRolelist();
        }, 1000); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear previous timer if value changes
        };
    }, [selectedRoleSearch]);
    const getRolelist = () => {
        const queryParams = {
            page: pageNo,
            per_page: 50,
            search: selectedRoleSearch || ''
        };
        commonService
            .postServiceWithParams(`/role/list`, { filter: '' }, queryParams)
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.role_name,
                        value: item?.id
                    };
                });
                setRolelist(result);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        getRolelist();
        getUsersList();
    }, []);
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) getUserGroups();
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
    useEffect(() => {
        getUserGroups();
    }, [pageNo, sort, dataPerPage, triggerDelete]);
    const onGlobalFilterChange1 = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGlobalFilterValue1(e.target.value);
    };

    const footer = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Reset"
                onClick={() => {
                    setFilter(null);
                    filter = null;
                    getUserGroups();
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!filter) {
                        showError('Please select the "Created By" field');
                        return;
                    }
                    getUserGroups();
                    setVisible(false);
                }}
            ></Button>
        </div>
    );

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );
    const menu = useRef<Menu | null>(null);

    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        menu.current?.toggle(event);
        setCurrentTask(task);
    };
    const onPageInputKeyDown = (event: any, options: any) => {
        // if (event.key === 'Enter') {
        //     const page = parseInt(currentPage);
        //     setPageNo(currentPage);
        //     getUserGroups();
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
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            } else {
                setCurrentPage(`${pageNo}`); // Reset to current page if invalid
            }
        }
    };

    const ActionBodyTemplate = (rowData: any) => {
        const menuRef = useRef<any>(null);

        const isUniversal = rowData?.rowData?.is_universal;
        const selectedRowId = rowData?.rowData?.id;

        const menuItems: any = [
            isUniversal && {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    localStorage.setItem('currentTask', selectedRowId);
                    router.push(`/idms/user_groups/add`);
                }
            },
            !isUniversal && {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    localStorage.setItem('currentTask', selectedRowId);
                    router.push(`/idms/user_groups/add`);
                }
            },
            !isUniversal && {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => {
                    if (checkPermission('edit_user_group')) {
                        getGroup(selectedRowId);
                        setEditVisible(true);
                    } else {
                        showWarning("You don't have the access to edit");
                    }
                }
            },
            !isUniversal && {
                // {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    if (checkPermission('edit_user_group')) {
                        getGroup(selectedRowId);
                        setRowToDelete(selectedRowId);
                        setDeleteConfirmVisible(true);
                    } else {
                        showWarning("You don't have the access to delete");
                    }
                }
            }
        ].filter(Boolean);

        const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
            menuRef.current?.toggle(event);
        };

        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={toggleMenu}></Button>
                <Menu ref={menuRef} popup model={menuItems} className="w-8rem"></Menu>
                {/* <Button outlined onClick={() => router.push('/idms/user_groups/add')}>
                    <i className="pi pi-eye"></i>
                </Button> */}
            </>
        );
    };
    const UsersTemplate = (rowData: any) => {
        return <p>{rowData?.users?.length || '-'}</p>;
    };
    const CreatedByTemplate = (rowData: any) => {
        return <p>{rowData?.created_by?.user_name || '-'}</p>;
    };
    const DateTemplate = (rowData: any) => {
        return <p>{rowData?.updated_at ? convertDateFormat(rowData.updated_at) : '-'}</p>;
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
                    <Dropdown value={options.value} options={dropdownOptions} onChange={options.onChange} />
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
                        <InputText size="2" className="ml-1" value={currentPage.toString()} onChange={onPageInputChange} />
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
                    <Dropdown value={options.value} options={dropdownOptions} onChange={options.onChange} />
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
    const onSearchKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const { key, target } = e;
        const value = (target as HTMLInputElement).value;

        // Check for Enter key or clearing search with Backspace/Delete
        if (key === 'Enter' || ((key === 'Backspace' || key === 'Delete') && value === '')) {
            setSearchValue(value);
            setPageNo(1);
        }
    };
    const header = (
        <>
            <div className="flex justify-content-between align-items-center">
                <h5>
                    User Groups{' '}
                    <Tooltip
                        target=".header-title"
                        content={`Create and manage user groups to configure access 
                            and permissions for specific functionalities or document sets.
                            `}
                        position="right"
                    />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText
                            value={searchValue}
                            onChange={(e) => {
                                {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    handleChange(e);
                                }
                            }}
                            // onKeyUp={onSearchKeyUp}
                            placeholder="Search by group name"
                            className="w-full sm:w-18rem"
                        />
                    </span>
                    <Button
                        icon="pi pi-filter"
                        outlined={filter ? false : true}
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        onClick={() => setVisible(true)}
                    />

                    <Dialog
                        draggable={false}
                        visible={visible}
                        modal
                        header={headerElement}
                        footer={footer}
                        style={{ width: '30rem', maxHeight: '80vh' }}
                        onHide={() => {
                            if (!visible) return;
                            setVisible(false);
                            setFilter('');
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <label htmlFor="Created By" className="font-semibold">
                                    Created By
                                </label>
                                <Dropdown
                                    value={filter}
                                    onChange={(e) => setFilter(e.value)}
                                    options={userlist}
                                    optionLabel="name"
                                    className="w-full my-2"
                                    filter
                                    onFilter={(event) => {
                                        setDropdownCreatedBy(event?.filter);
                                    }}
                                />
                                {/* <div>
                                    <MultiSelect value={filter} onChange={(e) => setFilter(e.value)} options={userlist} optionLabel="name" placeholder="Select Users" maxSelectedLabels={3} className="w-full  my-2 " />
                                </div> */}
                            </div>
                            {/* <div className="col-3">
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="Users">No of Users</label>
                                        <Dropdown value={userCount} onChange={(e) => setUserCount(e.value)} options={users} className="w-full " />
                                    </div>
                                </div>
                            </div> */}
                        </div>
                    </Dialog>

                    <Button
                        type="button"
                        icon="pi  pi-plus"
                        label="Add Groups"
                        outlined
                        className="w-full sm:w-auto flex-order-0 sm:flex-order-1"
                        onClick={() => (checkPermission('create_user_group') ? setAddVisible(true) : showWarning("You don't have the required access to create"))}
                    />
                </div>
            </div>
        </>
    );
    const onSort = (e: any) => {
        const sortField = e.sortField || 'group_name'; // Default to 'group_name' if undefined
        setSort({ field: sortField, order: e.sortOrder === 1 ? 'ASC' : 'DESC' });
        getUserGroups();
    };
    useEffect(() => {
        getUserGroupsList();
    }, []);
    const getUserGroupsList = () => {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
            per_page: '100'
        }).toString();

        commonService
            .postServiceWithParams(`/groups/list`, { filter: '' }, queryParams)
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
                console.error(err);
                setIsLoading(false);
                showError(err?.message);
            });
    };

    const handleUserSubmit = () => {
        if (!departmentname && !selecteduser && !selectedrole) {
            setDepartmentError('Please enter a group name');
            setUserError('Please select a user');
            setRoleError('Please select a role');
            return;
        }
        if (!departmentname) {
            setDepartmentError('Please enter a group name');
            return;
        }
        if (!selecteduser) {
            setUserError('Please select a user');
            return;
        }
        if (!selectedrole) {
            setRoleError('Please select a role');
            return;
        }

        setIsLoading(true);
        commonService
            .postService(`/groups`, {
                group_name: departmentname,
                users: selecteduser,
                roles: selectedrole
            })
            .then((res) => {
                getUserGroups();
                setAddVisible(false);
                setDepartmentname(null);
                setSelectedUser(null);
                setSelectedRole(null);
                setIsLoading(false);
                showSuccess(res?.message);
            })
            .catch((err) => {
                setIsLoading(false);

                showError(err?.message);
            });
    };

    const handleEditSubmit = () => {
        setIsLoading(true);

        commonService
            .patchService(`/groups/${rowId}`, {
                group_name: departmentname,
                users: selecteduser,
                roles: selectedrole
            })
            .then((res) => {
                getUserGroups();
                setEditVisible(false);
                setIsLoading(false);
                setSelectedRole(null);
                setDepartmentname(null);
                setSelectedUser(null);
                showSuccess(res?.message);
            })
            .catch((err) => {
                setIsLoading(false);

                showError(err?.message);
            });
    };

    const confirmDelete = () => {
        setIsLoading(true);

        commonService
            .deleteService(`/groups/${rowToDelete}`)
            .then((res) => {
                if (res.status === 'success') {
                    showSuccess('Group deleted successfully');
                }
                setDeleteConfirmVisible(false);
                setRowToDelete('');
                setTriggerDelete(!triggerDelete);
                setDepartmentname(null);
                setSelectedUser(null);
                setSelectedRole(null);
            })
            .catch((err) => {
                showError(err?.message);
            })
            .finally(() => {
                setPageNo(1);
                setIsLoading(false);
            });
    };

    const deleteConfirmDialog = () => {
        const dialogFooter = () => {
            return (
                <Button
                    label="OK"
                    icon="pi pi-check"
                    onClick={() => {
                        // setDeleteAttempted(false);
                        // setActiveDeleteAttempted(false);
                        confirmDelete();
                    }}
                    autoFocus
                />
            );
        };

        return (
            <Dialog visible={deleteConfirmVisible} onHide={() => setDeleteConfirmVisible(false)} header="Warning" style={{ width: '450px' }} modal draggable={false} footer={dialogFooter()}>
                <p>
                    Are you sure you want to delete this User Group ?
                    <br />
                    Please note that any permissions associated with this group&#39;s users will be no longer applicable if deleted.
                </p>
            </Dialog>
        );
    };

    return (
        <>
            {isLoading && <Loader />}
            {deleteConfirmVisible && deleteConfirmDialog()}
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            stripedRows
                            value={products}
                            // selectionMode={'multiple'}
                            sortField={sort.field}
                            sortOrder={sort.order === 'DESC' ? -1 : 1}
                            onSort={onSort}
                            header={header}
                            footer={renderFooter1}
                            // selection={selectedProducts}
                            // onSelectionChange={(e: any) => setSelectedProducts(e.value)}
                            onPage={onPageChange}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                            currentPageReportTemplate={`Showing {first} to {last} of ${totalRecords}`}
                            rows={dataPerPage}
                            rowsPerPageOptions={[5, 10, 15, 20]}
                            responsiveLayout="scroll"
                        >
                            {/* <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column> */}
                            <Column field="group_name" body={(rowData) => rowData?.group_name || '-'} header="Group Name" style={{ minWidth: '10rem', minHeight: '3rem' }} sortable />
                            <Column body={CreatedByTemplate} field="created_by" header="Created By" style={{ minWidth: '10rem', minHeight: '3rem' }} />
                            <Column body={DateTemplate} field="last_modified_on" header="Last Modified On" style={{ minWidth: '10rem', minHeight: '3rem' }} />
                            <Column body={UsersTemplate} field="no_of_users" header="No of Users" style={{ minWidth: '10rem', minHeight: '3rem' }} />
                            <Column body={(rowData: any) => <ActionBodyTemplate rowData={rowData} />} header="Action" headerClassName="w-10rem" style={{ minWidth: '10rem', minHeight: '3rem' }} />
                        </DataTable>
                    </div>
                </div>
            </div>
            {addVisible && (
                <Dialog
                    draggable={false}
                    visible={addVisible}
                    modal
                    header="Add Group"
                    style={{ width: '25rem', maxHeight: '80vh' }}
                    onHide={() => {
                        if (!addVisible) return;
                        setAddVisible(false);
                        setDepartmentname(null);
                        setSelectedUser(null);
                        setSelectedRole(null);
                    }}
                >
                    {isLoading && <Loader />}
                    <div className="grid p-3">
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">
                                Group Name <span className="text-red-500">*</span>
                            </label>
                            <InputText
                                value={departmentname}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length > 0 && value[0] === ' ') {
                                        setDepartmentError('Group name cannot start with a space.');
                                        return;
                                    } else {
                                        setDepartmentname(value);
                                        setDepartmentError('');
                                    }
                                }}
                            />

                            {departmentError && <p className="text-red-500 text-sm mt-1">{departmentError}</p>}
                        </div>
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">
                                Add Users <span className="text-red-500">*</span>
                            </label>
                            {/* <Dropdown value={selectedrole} onChange={(e) => setSelectedRole(e.value)} options={rolelist} optionLabel="name" placeholder="Select a Role" className="w-full " /> */}
                            <MultiSelect
                                value={selecteduser}
                                onChange={(e) => {
                                    setUserError('');
                                    setSelectedUser(e.value);
                                }}
                                options={userlistAPI}
                                optionLabel="name"
                                placeholder="Select Users"
                                maxSelectedLabels={1}
                                className="w-full md:w-20rem"
                                filterBy="name"
                                filter
                                onFilter={(event) => {
                                    setDropdownCreatedBySearch(event?.filter);
                                }}
                            />
                            {userError && <p className="text-red-500 text-sm mt-1">{userError}</p>}
                        </div>
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">
                                Add Roles <span className="text-red-500">*</span>
                            </label>
                            {/* <Dropdown value={selectedrole} onChange={(e) => setSelectedRole(e.value)} options={rolelist} optionLabel="name" placeholder="Select a Role" className="w-full " /> */}
                            {/* <MultiSelect value={selecteduser} onChange={(e) => setSelectedUser(e.value)} options={userlist} optionLabel="name" filter placeholder="Select Users" maxSelectedLabels={3} className="w-full md:w-20rem" /> */}
                            <MultiSelect
                                value={selectedrole}
                                onChange={(e) => {
                                    setRoleError('');
                                    setSelectedRole(e.value);
                                }}
                                options={rolelist}
                                optionLabel="name"
                                filter
                                placeholder="Select Roles"
                                maxSelectedLabels={1}
                                className="w-20rem my-2"
                                onFilter={(e) => {
                                    setSelectedRoleSearch(e.filter);
                                }}
                            />
                            {roleError && <p className="text-red-500 text-sm mt-1">{roleError}</p>}
                        </div>
                        <div className="flex justify-content-end gap-2 w-full mt-3">
                            <Button onClick={handleUserSubmit}>Save</Button>
                        </div>
                    </div>
                </Dialog>
            )}{' '}
            {addRolevisible && (
                <Dialog
                    draggable={false}
                    visible={addRolevisible}
                    modal
                    header="Add Role"
                    style={{ width: '25rem', maxHeight: '80vh' }}
                    onHide={() => {
                        if (!addRolevisible) return;
                        setAddRoleVisisble(false);
                        setDepartmentname(null);
                        setGroups(null);
                    }}
                >
                    {isLoading && <Loader />}
                    <div className="grid p-3">
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">Group Name</label>
                            <InputText
                                value={departmentname}
                                onChange={(e) => {
                                    setDepartmentname(e?.target?.value);
                                }}
                            />
                        </div>
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">Add Users</label>
                            {/* <Dropdown value={selectedrole} onChange={(e) => setSelectedRole(e.value)} options={rolelist} optionLabel="name" placeholder="Select a Role" className="w-full " /> */}
                            {/* <MultiSelect value={selecteduser} onChange={(e) => setSelectedUser(e.value)} options={userlist} optionLabel="name" filter placeholder="Select Users" maxSelectedLabels={3} className="w-full md:w-20rem" /> */}
                            <MultiSelect value={selectedrole} onChange={(e) => setSelectedRole(e.value)} options={rolelist} optionLabel="name" filter placeholder="Select Roles" maxSelectedLabels={1} className="w-20rem my-2 " />
                        </div>
                        <div className="flex justify-content-end gap-2 w-full mt-3">
                            <Button onClick={handleUserSubmit}>Save</Button>
                        </div>
                    </div>
                </Dialog>
            )}
            {editVisible && (
                <Dialog
                    draggable={false}
                    visible={editVisible}
                    modal
                    header="Edit Group"
                    style={{ width: '25rem', maxHeight: '80vh' }}
                    onHide={() => {
                        setEditVisible(false);
                        setSelectedRole(null);
                        setDepartmentname(null);
                        setSelectedUser(null);
                    }}
                >
                    {isLoading && <Loader />}

                    <div className="grid p-3">
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">
                                Group Name <span className="text-red-500">*</span>
                            </label>
                            <InputText
                                value={departmentname}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    setDepartmentname(e.target.value);
                                }}
                                maxLength={50}
                            />
                        </div>
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">
                                Add Users <span className="text-red-500">*</span>
                            </label>
                            <MultiSelect value={selecteduser} onChange={(e) => setSelectedUser(e.value)} options={userlist} optionLabel="name" filter placeholder="Select Users" maxSelectedLabels={1} className="w-full md:w-20rem" />
                        </div>
                        <div className="col-12 flex flex-column gap-2">
                            <label className="font-semibold">
                                Add Roles <span className="text-red-500">*</span>
                            </label>
                            {/* <Dropdown value={selectedrole} onChange={(e) => setSelectedRole(e.value)} options={rolelist} optionLabel="name" placeholder="Select a Role" className="w-full " /> */}
                            {/* <MultiSelect value={selecteduser} onChange={(e) => setSelectedUser(e.value)} options={userlist} optionLabel="name" filter placeholder="Select Users" maxSelectedLabels={3} className="w-full md:w-20rem" /> */}
                            <MultiSelect
                                value={selectedrole}
                                onChange={(e) => setSelectedRole(e.value)}
                                options={rolelist}
                                optionLabel="name"
                                filter
                                placeholder="Select Roles"
                                maxSelectedLabels={1}
                                className="w-20rem my-2 "
                                onFilter={(e) => {
                                    setSelectedRoleSearch(e.filter);
                                }}
                            />
                        </div>
                        <div className="flex justify-content-end gap-2 w-full mt-3">
                            <Button
                                onClick={() => {
                                    if (!departmentname?.trim() || !selecteduser?.length || !selectedrole?.length) {
                                        showError('Please fill all the required fields');
                                        return;
                                    }

                                    handleEditSubmit();
                                }}
                            >
                                Update
                            </Button>
                        </div>
                    </div>
                </Dialog>
            )}
        </>
    );
}

export default UserGroups;
