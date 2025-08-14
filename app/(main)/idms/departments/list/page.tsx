'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { ProductService } from '../../../../../demo/service/ProductService';
import { Demo } from '../../../../../types/demo';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import { InputTextarea } from 'primereact/inputtextarea';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import Loader from '@/app/(main)/utilities/Loader';
import { InputSwitch } from 'primereact/inputswitch';
import { useAppSelector } from '@/store/page';
import { debounce } from '@/app/helpers/debounce';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function TemplateDemo() {
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };

    const [toggleWarningdialogVisible, setToggleWarningDialogVisible] = useState<boolean>(false);
    const [rowToToggle, setRowToToggle] = useState<any | null>();
    const [isDeactivateAttempted, setDeactivateAttempted] = useState<boolean>(false);
    const [isDeleteAttempted, setDeleteAttempted] = useState<boolean>(false);
    const [isActiveDeleteAttempted, setActiveDeleteAttempted] = useState<boolean>(false);
    const [rowToDelete, setRowToDelete] = useState<string>('');
    const [isToggleTriggered, setIsToggleTriggered] = useState<boolean>(false);
    const [products, setProducts] = useState<Demo.Product[]>([]);
    const [departmentOptions, setDepartmentOptions] = useState<any[]>([]);
    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [currentPage, setCurrentPage] = useState<any>(1);

    const [pageNo, setPageNo] = useState<number>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [viewvisible, setViewvisible] = useState<boolean>(false);
    const [departmentName, setDepartmentName] = useState<any>();
    const [departmentCode, setDepartmentCode] = useState<any>();
    const [drawerCode, setDrawerCode] = useState<any>();
    const [filterDrawer, setFilterDrawer] = useState(null);
    const [filterCreatedBy, setFilterCreatedBy] = useState<any>(null);

    const [description, setDescription] = useState<any>();
    const [error, setError] = useState<string>('');
    const [errorDrawer, setErrorDrawer] = useState<string>('');
    const [errorDrawerName, setErrorDrawerName] = useState<string>('');
    const [errorFileType, setErrorFileType] = useState<string>('');
    const [errorDeptCode, setErrorDeptCode] = useState<string>('');
    const [perPage, setPerPage] = useState<number>(5);
    const [departmentsData, setDepartmentsData] = useState<any[]>([]);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [edit, setEdit] = useState<boolean>(false);
    const router = useRouter();
    const [currentRow, setCurrentRow] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedFolderType, setSelectedFolderType] = useState<any>(null);
    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any>([]);
    const [filterFileType, setFilterFileType] = useState<{ id: string; folderTypeName: string } | null>(null);

    let [filter, setFilter] = useState<any>(null);
    const [selectedFilter, setSelectedFilter] = useState<boolean>(false);

    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [departmentValue, setDepartmentValue] = useState(null);
    const [buttonName, setButtonName] = useState('');
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [sortOrder, setSort] = useState<string>('desc');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [showViewDialogBox, setShowViewDialogBox] = useState<boolean>(false);
    const [selectedRowData, setSelectedRowData] = useState<any>(null);
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState<string>('');

    const [resetTrigger, setResetTrigger] = useState(false); // 👈 Used to trigger fetch on reset
    //  const [departmentName, setDepartmentName] = useState('');
    // const [departmentCode, setDepartmentCode] = useState('');
    const [drawer, setDrawer] = useState('');
    // const [description, setDescription] = useState('');
    const isFilterApplied = !!(filterDrawer || filterFileType || filterCreatedBy);
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };
    const folderTypeOptions = folderTypeOptionsData.map((foldertype: any) => ({
        label: foldertype.name,
        value: { id: foldertype.id, folderTypeName: foldertype.name }
    }));

    const handleAddDepartment = () => {
        router.push('/idms/departments/add');
        setButtonName('Save');
        // setViewvisible(true);
        // setDepartmentName('');
        // setDescription('');
        // setDepartmentValue(null);
    };
    const onGlobalFilterChange = (e: any) => {
        setGlobalFilterValue(e.target.value);
    };

    // const handleEdit = () => {
    //     router.push('/idms/departments/edit');
    // };

    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
        // setPageNo(e.target.value);
        setPageInput(e.target.value);
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBySearch]);
    const fetchAccounts = async () => {
        // setIsLoading(true);
        const params = {
            page: pageNo,
            per_page: 50,
            search: dropdownCreatedBySearch || ''
        };

        const apiCallPromise = await commonService
            .postServiceWithParams(`/accounts/list`, {}, params)
            .then((res) => {
                const mappedUsers =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        user_name: item.user_name,
                        account_name: item.account_name
                    })) || [];
                setUsers(mappedUsers);
                // setIsLoading(false);
            })
            .catch((error) => {
                showError(error.message);
                setIsLoading(false);
            });
    };

    useEffect(() => {
        getDepartmentDetails();
        //ProductService.getDepartmentData().then((data) => setProducts(data));
        ProductService.getDepartmentsData().then((data) => setProducts(data));
    }, []);
    const menu = useRef<Menu | null>(null);

    const getDepartmentDetails = async () => {
        try {
            const response = await commonService.getServices('/department/list-all');
            const options = response?.data?.map((item: any) => {
                const { id, department_name } = item;
                return {
                    label: department_name,
                    value: id
                };
            });
            setDepartmentOptions(options);
        } catch (error: any) {}
    };
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        menu.current?.toggle(event);
        setCurrentRow(rowData);
    };
    const deleteDivision = async () => {
        setIsLoading(true);
        const apiCallPromise = commonService
            .deleteService(`/division/${rowToDelete}`)
            .then((res) => {
                showSuccess('Department deleted successfully');
                setDeleteAttempted(false);
                fetchDepartments();
                setIsLoading(false);
            })
            .catch((err: any) => {
                setIsLoading(false);
                showError(err?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        fetchDepartments();
    };

    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
    };
    useEffect(() => {
        if (resetTrigger) {
            fetchDepartments();
            setResetTrigger(false);
        }
    }, [resetTrigger]);

    const deleteConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleDeleteClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={deleteDivision} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };

    const deleteStructure = (id: string, is_active: boolean) => {
        setActiveDeleteAttempted(is_active);
        setRowToDelete(id);
        setDeleteAttempted(true);
    };

    const actionTemplate = (rowData: any) => {
        const menuItems = [
            // {
            //     label: 'Edit',
            //     icon: 'pi pi-pencil',
            //     command: () => {
            //         setViewvisible(true);
            //         setEdit(true);
            //         getDepartment();
            //         setButtonName('Update');
            //     }
            // },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    // (true);
                    deleteStructure(rowData.id, rowData.is_active);
                }
            }
        ];
        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
            </>
        );
    };

    const ActionBodyTemplate = ({
        rowData,
        deleteStructure,
        setShowViewDialogBox,
        setSelectedRowData
    }: {
        rowData: any;
        deleteStructure: (id: string, is_active: boolean) => any;
        setShowViewDialogBox: React.Dispatch<React.SetStateAction<boolean>>;
        setSelectedRowData: React.Dispatch<React.SetStateAction<any>>;
    }) => {
        const router = useRouter();
        const menuRef = useRef<any>(null);

        const menuItems: any = [
            {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    // setFormDataForView(rowData);
                    setSelectedRowData(rowData);

                    router.push(`/idms/departments/add?id=${rowData.id}&mode=view`);

                    // setShowViewDialogBox(true);
                }
            },
            {
                label: 'Edit User',
                icon: 'pi pi-pencil',
                command: () => {
                    setSelectedRowData(rowData);

                    router.push(`/idms/departments/add?id=${rowData.id}&mode=edit`);
                }
            },

            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    checkPermission('delete_general_settings') ? deleteStructure(rowData.id, rowData.is_active) : showWarning("Yon't have the required access to delete");
                }
            }
        ];

        const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
            menuRef.current?.toggle(event);
        };

        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={toggleMenu} />
                <Menu ref={menuRef} popup model={menuItems} className="w-8rem" />
            </>
        );
    };

    // const onPageInputKeyDown = (event: any, options: any) => {
    //     if (event.key === 'Enter') {
    //         const page = parseInt(currentPage, 10);
    //         if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
    //             setPageNo(page);
    //         } else {
    //             setCurrentPage(`${pageNo}`); // Reset to current page if invalid
    //         }
    //     }
    // };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(pageInput, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            } else {
                setPageInput(`${pageNo}`); // Reset to current page if invalid
            }
        }
    };

    const handleSearch = (e: any) => {
        const value = e.target.value;
        if (value.trim() === '' && value !== '') {
            return;
        }
        setSearchValue(e.target.value);
    };

    const TeamBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                <div
                    style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '200px' // adjust as needed
                    }}
                    title={rowData.division_name || '-'} // Tooltip with full name
                >
                    {rowData.division_name || '-'}
                </div>
            </>
        );
    };

    const TeamDrawerTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                {rowData?.department?.department_name || '-'}
            </>
        );
    };
    const CreatedByTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.created_by?.account_name || '-'}
            </>
        );
    };

    // const convertDataFormat = (data: any) => {
    //     const date = new Date(data);

    //     const localTime = date.toLocaleString('en-US', {
    //         timeZone: 'Asia/Kolkata',
    //         year: 'numeric',
    //         month: '2-digit',
    //         day: '2-digit',
    //         hour: '2-digit',
    //         minute: '2-digit',
    //         hour12: false // Use 24-hour format
    //     });

    //     const formattedDate = localTime.replace(',', '').replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$1-$2-$3');
    //     return formattedDate;
    // };

    const ModifiedByBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Last Modified On</span>
                <p> {rowData.created_at ? convertDateFormat(rowData?.updated_at) : '-'}</p>
            </>
        );
    };

    const NoOfUsersBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">No of Teams</span>
                {rowData.NoOfTeams || '-'}
            </>
        );
    };

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Filter</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Reset"
                onClick={() => {
                    setFilterDrawer(null);
                    setFilterFileType(null);
                    setFilterCreatedBy(null);
                    setSelectedFilter(false);
                    setResetTrigger(true); // 👈 fetch after filters reset
                    // setVisible(false); // Optional: close dialog on reset
                }}
            />

            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!filterCreatedBy?.id && !filterDrawer && !filterFileType) {
                        showError('Please select at least one filter');
                        return;
                    }

                    fetchDepartments();
                    setSelectedFilter(true);
                    setVisible(false);
                    setDropdownCreatedBySearch('');
                }}
            />
        </div>
    );

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>
                    Department{' '}
                    <Tooltip
                        target=".header-title"
                        content={`Group users under Departments to manage drawer-specific tasks, 
                            workflows, and document access.
                            `}
                        position="right"
                    />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText value={searchValue} onChange={handleSearch} placeholder="Search by department name" className="w-full" />
                    </span>
                    <Button icon={selectedFilter ? 'pi pi-filter-slash' : 'pi pi-filter'} tooltip="Filter" tooltipOptions={{ position: 'bottom' }} outlined={selectedFilter ? false : true} onClick={() => setVisible(true)} />

                    <Button type="button" icon="pi pi-plus" label="Add Department" outlined className="w-full sm:w-auto flex-order-0 sm:flex-order-1" onClick={handleAddDepartment} />
                    <Dialog
                        visible={visible}
                        draggable={false}
                        modal
                        header={headerElement}
                        footer={footerContent}
                        style={{ width: '35rem', maxHeight: '80vh' }}
                        onHide={() => {
                            if (!visible) return;
                            setVisible(false);
                            setFilter(null);
                            setFilterDrawer(null);
                            setFilterFileType(null);
                            setFilterCreatedBy(null);
                            // setResetTrigger(true);
                            setSelectedFilter(false);
                        }}
                    >
                        <div className="p-fluid formgrid grid gap-3 py-2">
                            {/* Drawer Filter */}
                            <div className="field col-12">
                                <label htmlFor="drawerFilter">Drawer</label>
                                <Dropdown
                                    id="drawer"
                                    value={filterDrawer}
                                    options={departmentOptions}
                                    onChange={(e) => {
                                        setFilterDrawer(e.value);
                                        getFolderTypes(e.value);
                                    }}
                                    optionLabel="label"
                                    optionValue="value"
                                    placeholder="Select Drawer"
                                    className="w-full"
                                />
                            </div>

                            {/* File Type Filter */}
                            <div className="field col-12">
                                <label htmlFor="fileTypeFilter">File Type</label>
                                <Dropdown id="file_type" value={filterFileType} onChange={(e) => setFilterFileType(e.value)} options={folderTypeOptions} optionLabel="label" optionValue="value" placeholder="Select File Type" className="w-full" />
                            </div>

                            {/* Created By Filter */}
                            <div className="field col-12">
                                <label htmlFor="createdBy">Created By</label>
                                <Dropdown
                                    value={filterCreatedBy}
                                    onChange={(e: DropdownChangeEvent) => setFilterCreatedBy(e.value)}
                                    options={users}
                                    optionLabel="account_name"
                                    placeholder="Select Creator"
                                    className="w-full"
                                    filter
                                    resetFilterOnHide={true}
                                    onFilter={(event) => setDropdownCreatedBySearch(event?.filter)}
                                />
                            </div>
                        </div>
                    </Dialog>
                </div>
            </div>
        );
    };

    const header1 = renderHeader1();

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
        }
    };

    const template2 = {
        layout: 'CurrentPageReport',
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            const totalPages = Math.ceil(options.totalRecords / options.rows);
            return (
                <div className="flex flex-wrap gap-3 align-items-center">
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '300px', textAlign: 'center' }}>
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
    const footer1 = renderFooter1();

    const getFolderTypes = (departmentId: string) => {
        setLoading(true);
        commonService
            .postService(`/folder-type/list-department-folder-type`, {
                department: departmentId
            })
            .then((res) => {
                setFolderTypeOptionsData(res.data);
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const confirmToggle = (rowData: any) => {
        if (!rowData.is_active) {
            setRowToToggle(rowData);
            setToggleWarningDialogVisible(true);
        } else {
            setDeactivateAttempted(true);
            setToggleWarningDialogVisible(true);
        }
    };

    const onAccessControlChange = async (id: string, is_active: boolean) => {
        setIsLoading(true);
        setToggleWarningDialogVisible(false);
        const body = {
            division_id: id
            // is_active
        };

        const apiCallPromise = await commonService
            .postService(`/division/active-inactive`, body)
            .then((res) => {
                showSuccess('Department activated successfully');
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        fetchDepartments();
        setIsLoading(false);
        setIsToggleTriggered(!isToggleTriggered);
    };

    const dialogFooter = () => {
        return (
            <div>
                {isDeactivateAttempted ? (
                    <>
                        <Button
                            label="OK"
                            icon="pi pi-check"
                            onClick={() => {
                                setToggleWarningDialogVisible(false);

                                setDeactivateAttempted(false);
                            }}
                            autoFocus
                        />
                    </>
                ) : (
                    <>
                        <Button label="Cancel" icon="pi pi-times" onClick={() => setToggleWarningDialogVisible(false)} className="p-button-text" />
                        <Button
                            label="Confirm"
                            icon="pi pi-check"
                            onClick={() => onAccessControlChange(rowToToggle.id, rowToToggle.is_active)} // Proceed with activation
                            autoFocus
                        />
                    </>
                )}
            </div>
        );
    };

    const dialogFooterDelete = () => {
        return (
            <div>
                {isActiveDeleteAttempted ? (
                    <>
                        <Button
                            label="OK"
                            icon="pi pi-check"
                            onClick={() => {
                                setDeleteAttempted(false); // immediately hide the dialog

                                // delay the next state update by 2 seconds (2000 ms)
                                setTimeout(() => {
                                    setActiveDeleteAttempted(false);
                                }, 2000);
                            }}
                            autoFocus
                        />
                    </>
                ) : (
                    <>
                        <Button label="Cancel" icon="pi pi-times" onClick={() => setDeleteAttempted(false)} className="p-button-text" />
                        <Button
                            label="Confirm"
                            icon="pi pi-check"
                            onClick={() => deleteDivision()} // Proceed with delete
                            autoFocus
                        />
                    </>
                )}
            </div>
        );
    };

    const accessControlTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.is_active} onChange={(e: { value: boolean }) => (checkPermission('edit_general_settings') ? confirmToggle(rowData) : showWarning("You don't have the required access to edit"))} />;
    };

    const accessControlTemplateforCommon = (rowData: any) => {
        return <InputSwitch checked={rowData.is_common} />;
    };

    const getDepartment = () => {
        commonService
            .getServices(`/division/${currentRow?.id}`)
            .then((res) => {
                setDepartmentName(res.data.division_name);
                setDescription(res.data.division_description);
                setDepartmentValue(res?.data?.department?.id);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        fetchAccounts();
    }, []);
    useEffect(() => {
        fetchDepartments();
    }, [pageNo, sortOrder, sortBy, dataPerPage, searchValue]);
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchDepartments();
            else {
                setPageNo(1);
                // setCurrentPage(1);
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchValue]);

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} draggable={false} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                <p>Do you really need to delete?</p>
            </Dialog>
        );
    };

    const fetchDepartments = async () => {
        setIsLoading(true);
        const filterObj: any = {};

        if (filterCreatedBy?.id) filterObj.created_by = filterCreatedBy.id;
        if (filterDrawer) filterObj.department = filterDrawer;
        if (filterFileType?.id) filterObj.file_type = filterFileType.id;

        try {
            const res = await commonService.postServiceWithParams(
                '/division/active-inactive/list',
                { filter: filterObj },
                {
                    per_page: dataPerPage.toString(),
                    page: pageNo.toString(),
                    sort_by: sortBy,
                    sort_order: sortOrder,
                    search: searchValue || ''
                }
            );

            setDepartmentsData(res.data.results);
            setTotalRecords(res?.data?.pagination?.total || 0);
        } catch (err) {
            console.error('Error fetching departments:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const viewDialogBox = () => {
        // console.log('selectedRowData:----', selectedRowData);
        return (
            <Dialog header="Department Details" visible={showViewDialogBox} onHide={() => setShowViewDialogBox(false)} style={{ width: '40vw' }} modal>
                {selectedRowData ? (
                    <div className="p-fluid">
                        <div className="field">
                            <label>Version</label>
                            <InputText value={selectedRowData.version} disabled />
                        </div>
                        <div className="field">
                            <label>Department Name</label>
                            <InputText
                                value={selectedRowData.division_name}
                                disabled
                                style={{
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                                className="w-full"
                            />
                        </div>
                        <div className="field">
                            <label>Department Code</label>
                            <InputText value={selectedRowData.division_code} disabled />
                        </div>
                        <div className="field">
                            <label>File Type</label>
                            <InputText value={selectedRowData.file_type?.name} disabled />
                        </div>
                        <div className="field">
                            <label>Drawer</label>
                            <InputText value={selectedRowData.department?.department_name} disabled />
                        </div>
                        <div className="field">
                            <label>Description</label>
                            <InputTextarea value={selectedRowData.division_description} disabled />
                        </div>
                        <div className="field">
                            <label>Created By</label>
                            <InputText value={selectedRowData.created_by?.account_name} disabled />
                        </div>
                        <div className="field">
                            <label>Last Modified</label>
                            <InputText value={convertDateFormat(selectedRowData.created_at)} disabled />
                        </div>
                    </div>
                ) : (
                    <p>No data available</p>
                )}
            </Dialog>
        );
    };

    return (
        <>
            {/* {confirmDeleteDialog()} */}
            {isLoading && <Loader />}
            <Dialog visible={toggleWarningdialogVisible} draggable={false} style={{ width: '450px' }} header="Warning" modal footer={dialogFooter} onHide={() => setToggleWarningDialogVisible(false)}>
                {isDeactivateAttempted ? (
                    <p>Atleast one department version must be present. Please activate another version with same file type, code and drawer to automatically deactivate current version.</p>
                ) : (
                    <p>Activating this version will deactivate currently active department with same file type, code and drawer. Are you sure you want to proceed?</p>
                )}
            </Dialog>
            {viewDialogBox()}
            <Dialog visible={isDeleteAttempted} draggable={false} style={{ width: '450px' }} header="Warning" modal footer={dialogFooterDelete} onHide={() => setDeleteAttempted(false)}>
                {isActiveDeleteAttempted ? <p>Currently active version cannot be deleted</p> : <p>Are you sure you want to delete this Department?</p>}
            </Dialog>
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={departmentsData}
                            rows={5}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                            rowsPerPageOptions={[5, 10, 25]}
                            totalRecords={totalRecords}
                            dataKey="id"
                            stripedRows
                            rowHover
                            responsiveLayout="scroll"
                            emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No Results Found</div>}
                            header={header1}
                            footer={footer1}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'asc' ? 1 : -1}
                            onSort={sort}
                        >
                            <Column field="version" header="Version" body={(rowData) => rowData?.version || '-'}></Column>
                            <Column body={TeamBodyTemplate} field="division_name" header="Department Name" sortable></Column>
                            {/* <Column
                                field="division_code"
                                header="Department Code"
                                body={(rowData) => {
                                    const val = rowData?.division_code;
                                    return val && val.toString().trim() !== '' ? val : '-';
                                }}
                                    
                            ></Column> */}
                            <Column
                                field="division_code"
                                header="Department Code"
                                body={(rowData) => {
                                    const val = rowData?.division_code;
                                    return (
                                        <div
                                            style={{
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                maxWidth: '150px' // adjust width
                                            }}
                                            title={val || '-'}
                                        >
                                            {val && val.toString().trim() !== '' ? val : '-'}
                                        </div>
                                    );
                                }}
                            />

                            <Column field="file_type.name" header="File Type"></Column>
                            <Column body={TeamDrawerTemplate} field="department.department_name" header="Drawer" sortable></Column>
                            <Column body={CreatedByTemplate} field="created_by.account_name" header="Created By" sortable></Column>
                            <Column body={ModifiedByBodyTemplate} field="created_at" header="Last Modified On" sortable></Column>
                            {/* <Column body={NoOfUsersBodyTemplate} field="type" header="No of Teams" sortable></Column> */}
                            <Column field="is_active" body={accessControlTemplate} header="Status" style={{ minWidth: '5rem' }}></Column>
                            <Column field="is_common" body={accessControlTemplateforCommon} header="Common" style={{ minWidth: '5rem' }}></Column>
                            <Column
                                body={(rowData: any) => <ActionBodyTemplate rowData={rowData} deleteStructure={deleteStructure} setShowViewDialogBox={setShowViewDialogBox} setSelectedRowData={setSelectedRowData} />}
                                header="Action"
                                headerClassName="w-10rem"
                            />
                        </DataTable>
                    </div>
                </div>
            </div>
        </>
    );
}
