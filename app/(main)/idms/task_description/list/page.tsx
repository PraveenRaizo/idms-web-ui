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
import convertDateFormat, { DateFormatUtc } from '@/app/(main)/utilities/DateConverter';
import { set } from 'date-fns';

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
    const [departmentOptionsFilter, setDepartmentOptionsFilter] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [dropdownfilter, setDropdownfilter] = useState<string>('');
    const [dropdownfilterAdd, setDropdownfilterAdd] = useState<string>('');
    const [dropdownCreatedBy, setDropdownCreatedBy] = useState<string>('');
    const [resetTrigger, setResetTrigger] = useState(false);
    const [visible, setVisible] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [pageNo, setPageNo] = useState<number>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [viewvisible, setViewvisible] = useState<boolean>(false);
    const [departmentName, setDepartmentName] = useState<any>();
    const [departmentCode, setDepartmentCode] = useState<any>();
    const [drawerCode, setDrawerCode] = useState<any>();
    const [description, setDescription] = useState<any>('');
    const [error, setError] = useState<string>('');
    const [errorDrawer, setErrorDrawer] = useState<string>('');
    const [errorDrawerName, setErrorDrawerName] = useState<string>('');
    const [errortaskDesc, setErrortaskDesc] = useState<string>('');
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

    let [filter, setFilter] = useState<any>(null);
    const [selectedFilter, setSelectedFilter] = useState<any>(null);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [departmentValue, setDepartmentValue] = useState(null);
    const [departmentValueFilter, setDepartmentValueFilter] = useState(null);
    const [buttonName, setButtonName] = useState('');
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [globalFilterValue, setGlobalFilterValue] = useState('');
    const [sortOrder, setSort] = useState<string>('desc');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [showViewDialogBox, setShowViewDialogBox] = useState<boolean>(false);
    const [selectedRowData, setSelectedRowData] = useState<any>(null);

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };

    useEffect(() => {
        if (resetTrigger) {
            fetchDepartments();
            setResetTrigger(false);
        }
    }, [resetTrigger]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (dropdownfilter?.length < 1) {
                getDepartment();
            }
        }, 1000); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear previous timer if value changes
        };
    }, [dropdownfilter]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (dropdownfilter?.length < 1) {
                getDepartmentFilter();
            }
            // getDepartmentFilter();
        }, 1000); // 500ms debounce

        return () => {
            clearTimeout(handler); // Clear previous timer if value changes
        };
    }, [dropdownfilterAdd]);

    const getDepartment = async () => {
        await commonService
            .postServiceWithParams(
                '/division/list',
                { filter: { created_by: filter?.id } },
                {
                    per_page: 200,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: dropdownfilter || ''
                }
            )
            .then((res) => {
                const divisionData = res?.data?.results?.map((result: any) => {
                    const resultData = {
                        value: result?.id,
                        label: result?.division_name
                    };
                    return resultData;
                });
                setDepartmentOptions(divisionData);

                // setDepartmentsData(res.data.results);
                // setTotalRecords(res?.data?.pagination?.total || 0);
            })
            .catch((err) => {})
            .finally(() => {});
    };
    const getDepartmentFilter = async () => {
        await commonService
            .postServiceWithParams(
                '/division/list',
                { filter: { created_by: filter?.id } },
                {
                    per_page: 200,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: dropdownfilterAdd || ''
                }
            )
            .then((res) => {
                const divisionData = res?.data?.results?.map((result: any) => {
                    const resultData = {
                        value: result?.id,
                        label: result?.division_name
                    };
                    return resultData;
                });

                setDepartmentOptionsFilter(divisionData);

                // setDepartmentsData(res.data.results);
                // setTotalRecords(res?.data?.pagination?.total || 0);
            })
            .catch((err) => {})
            .finally(() => {});
    };
    const handleAddDepartment = () => {
        setButtonName('Save');
        setViewvisible(true);
        setDepartmentName('');
        setDescription('');
        setDepartmentValue(null);
    };

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Allow only digits or empty string
        if (/^\d*$/.test(value)) {
            setPageInput(value);
            setCurrentPage(e.target.value);
        }
    };
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    const fetchAccounts = async () => {
        const apiCallPromise = await commonService
            .postServiceWithParams(
                `/accounts/list`,
                {},
                {
                    per_page: 200,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: dropdownCreatedBy || ''
                }
            )
            .then((res) => {
                const mappedUsers =
                    res?.data?.results.map((item: any) => ({
                        id: item.id,
                        user_name: item.user_name,
                        account_name: item.account_name
                    })) || [];
                setUsers(mappedUsers);
            })
            .catch((error) => {
                showError(error.message);
            });
    };

    useEffect(() => {
        //ProductService.getDepartmentData().then((data) => setProducts(data));
        ProductService.getDepartmentsData().then((data) => setProducts(data));
    }, []);
    const menu = useRef<Menu | null>(null);

    // const getDepartmentDetails = async () => {
    //     try {
    //         const response = await commonService.getServices('/department/list-all');
    //         const options = response?.data?.map((item: any) => {
    //             const { id, department_name } = item;
    //             return {
    //                 label: department_name,
    //                 value: id
    //             };
    //         });
    //         setDepartmentOptions(options);
    //     } catch (error: any) {}
    // };
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, rowData: any) => {
        menu.current?.toggle(event);
        setCurrentRow(rowData);
    };
    const deleteDivision = async () => {
        setIsLoading(true);
        const apiCallPromise = commonService
            .deleteService(`/task-master/${rowToDelete}`)
            .then((res) => {
                showSuccess('Task description deleted successfully');
                setDeleteAttempted(false);
                setDeleteConfirmVisible(false);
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
        if (selectedFilter && filter === null) {
            fetchDepartments();
        }
    }, [filter]);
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

    const deleteStructure = (id: string) => {
        setDeleteConfirmVisible(true);
        setRowToDelete(id);
    };

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose} draggable={false}>
                <p>Do you really need to delete?</p>
            </Dialog>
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
                    setSelectedRowData(rowData);
                    setShowViewDialogBox(true);
                }
            },
            {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => {
                    setSelectedRowData(rowData);
                    setDescription(rowData?.task_description);
                    setDepartmentName(rowData?.task_name);
                    setDepartmentValue(rowData?.division?.id);
                    setViewvisible(true);
                    setEdit(true);
                    setButtonName('Update');
                },
                visible: false // Edit button view is disabled
            },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => {
                    deleteStructure(rowData.id, rowData.is_active);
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
                {rowData.division?.division_name || '-'}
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
                <p> {rowData.created_at ? DateFormatUtc(rowData?.updated_at) : '-'}</p>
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
                    setFilter(null);
                    setSelectedFilter(null);
                    setDepartmentValueFilter(null);
                    setResetTrigger(true);
                }}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    if (!filter?.id && !departmentValueFilter) {
                        showError('Please select at least one filter');
                        return;
                    }
                    const filters = {
                        created_by: filter?.id || null,
                        division: departmentValueFilter || null
                    };
                    setSelectedFilter(filters);
                    fetchDepartments();
                    setVisible(false);
                }}
            ></Button>
        </div>
    );

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>
                    Task Master <Tooltip target=".header-title" content={`Define Tasks and their descriptions which will be incorporated into the selected Department's workflow.`} position="right" />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText value={searchValue} onChange={handleSearch} placeholder="Search by task name" className="w-full" />
                    </span>
                    <Button
                        type="button"
                        icon={selectedFilter ? 'pi pi-filter-slash' : 'pi pi-filter'}
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined={selectedFilter ? false : true}
                        onClick={() => setVisible(true)}
                    />
                    <Button type="button" icon="pi pi-plus" label="Add Task Master" outlined className="w-full sm:w-auto flex-order-0 sm:flex-order-1" onClick={handleAddDepartment} />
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
                            if (selectedFilter) return;

                            setFilter(null);
                            setDepartmentValueFilter(null);
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="field">
                                    <label htmlFor="drawer_code">Department</label>
                                    <Dropdown
                                        value={departmentValueFilter}
                                        options={departmentOptionsFilter}
                                        optionLabel="label"
                                        placeholder="Select Department"
                                        filter
                                        filterBy="label"
                                        onFilter={(event) => {
                                            setDropdownfilter(event?.filter);
                                        }}
                                        onChange={(e) => {
                                            setDepartmentValueFilter(e?.value);
                                        }}
                                        className="mt-2 w-full"
                                    />
                                </div>
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="priority">Created By</label>
                                        <Dropdown
                                            value={filter}
                                            onChange={(e: DropdownChangeEvent) => setFilter(e.value)}
                                            options={users}
                                            optionLabel="account_name"
                                            placeholder=""
                                            className="w-full"
                                            filter
                                            onFilter={(event) => {
                                                setDropdownCreatedBy(event?.filter);
                                            }}
                                        />
                                    </div>
                                </div>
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

    const updateDepartment = () => {
        let hasError = false;

        if (!departmentName) {
            setError('Please enter Task name');
            hasError = true;
        } else {
            setError('');
        }

        if (departmentValue === null) {
            setErrorDrawerName('Please select Department');
            hasError = true;
        } else {
            setErrorDrawerName('');
        }

        if (description.length < 1) {
            setErrortaskDesc('Please enter Task Description');
            hasError = true;
        } else {
            setErrortaskDesc('');
        }

        if (hasError) return;
        setIsLoading(true);
        commonService
            ?.patchService(`/task-master/${selectedRowData.id}`, {
                task_name: departmentName,
                task_description: description,
                division: departmentValue
            })
            .then((res) => {
                fetchDepartments();
                showSuccess(res?.message);
                setViewvisible(false);
                setDepartmentName('');
                setDescription('');
                setEdit(false);
                setIsLoading(false);
            })
            .catch((err) => {
                showError(err?.msg);
                setIsLoading(false);
            });
    };

    const addDepartment = () => {
        let hasError = false;

        if (!departmentName) {
            setError('Please enter Task name');
            hasError = true;
        } else {
            setError('');
        }

        if (departmentValue === null) {
            setErrorDrawerName('Please select Department');
            hasError = true;
        } else {
            setErrorDrawerName('');
        }
        if (description.length < 1) {
            setErrortaskDesc('Please enter Task Description');
            hasError = true;
        } else {
            setErrortaskDesc('');
        }

        if (hasError) return;

        const body = {
            task_name: departmentName,
            task_description: description,
            division: departmentValue
        };

        setIsLoading(true);
        const apiPromiseawait = commonService
            .postService('/task-master', body)
            .then((res) => {
                fetchDepartments();
                showSuccess(res?.message);
                setViewvisible(false);
                setDepartmentName('');
                setDescription('');
                setDrawerCode('');
                setDepartmentValue(null);
                setError('');
                setErrorDrawer('');
                setErrorDrawerName('');
                setErrorFileType('');
                setDepartmentCode('');
                setDepartmentValue(null);
                setFolderTypeOptionsData([]);
                setSelectedFolderType(null);
                setIsLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setIsLoading(false);
            });
    };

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
                                setDeleteAttempted(false);
                                setActiveDeleteAttempted(false);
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

    useEffect(() => {
        fetchAccounts();
        getDepartment();
    }, []);
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccounts();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBy]);

    useEffect(() => {
        fetchDepartments();
    }, [pageNo, sortOrder, sortBy, dataPerPage, searchValue]);

    useEffect(() => {
        const delay = 1000; // Debounce delay in milliseconds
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

    const fetchDepartments = async () => {
        setIsLoading(true);
        await commonService
            .postServiceWithParams(
                '/task-master/list',
                { filter: { division: departmentValueFilter, created_by: filter?.id } },
                {
                    per_page: dataPerPage.toString(),
                    page: pageNo.toString(),
                    sort_by: sortBy,
                    sort_order: sortOrder,
                    search: searchValue || ''
                }
            )
            .then((res) => {
                setDepartmentsData(res.data.results);
                setTotalRecords(res?.data?.pagination?.total || 0);
            })
            .catch((err) => {})
            .finally(() => {
                setIsLoading(false);
            });
    };

    const viewDialogBox = () => {
        return (
            <Dialog header="View Task Master" draggable={false} visible={showViewDialogBox} onHide={() => setShowViewDialogBox(false)} style={{ width: '25rem' }} modal>
                {selectedRowData ? (
                    <div className="p-fluid">
                        <div className="field">
                            <label>
                                Department <span className="text-red-500">*</span>
                            </label>
                            <InputText value={selectedRowData.division?.division_name} disabled />
                        </div>
                        <div className="field">
                            <label>
                                Task Name <span className="text-red-500">*</span>
                            </label>
                            <InputText value={selectedRowData?.task_name} disabled />
                        </div>

                        <div className="field">
                            <label>
                                Task Description <span className="text-red-500">*</span>
                            </label>
                            <textarea value={selectedRowData.task_description} disabled className="p-inputtext p-inputtextarea p-component" rows={4} style={{ width: '100%' }} />
                        </div>
                        <div className="field">
                            <label>Created By</label>
                            <InputText value={selectedRowData.created_by?.account_name} disabled />
                        </div>
                        <div className="field">
                            <label>Last Modified</label>
                            <InputText value={DateFormatUtc(selectedRowData.created_at)} disabled />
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
            {confirmDeleteDialog()}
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
                            emptyMessage={<div className="flex justify-content-center align-items-center font-bold">No records found</div>}
                            header={header1}
                            footer={footer1}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'asc' ? 1 : -1}
                            onSort={sort}
                        >
                            <Column field="task_name" header="Task Name" body={(rowData) => rowData?.task_name || '-'}></Column>
                            <Column body={TeamBodyTemplate} field="division.division_name" header="Department" sortable></Column>
                            <Column body={CreatedByTemplate} field="created_by.account_name" header="Created By" sortable></Column>
                            <Column body={ModifiedByBodyTemplate} field="created_at" header="Last Modified On" sortable></Column>
                            {/* <Column body={NoOfUsersBodyTemplate} field="type" header="No of Teams" sortable></Column> */}
                            <Column
                                body={(rowData: any) => <ActionBodyTemplate rowData={rowData} deleteStructure={deleteStructure} setShowViewDialogBox={setShowViewDialogBox} setSelectedRowData={setSelectedRowData} />}
                                header="Action"
                                headerClassName="w-10rem"
                            />
                        </DataTable>
                    </div>
                </div>
            </div>
            <Dialog
                visible={viewvisible}
                modal
                draggable={false}
                header={buttonName === 'Update' ? 'Edit Task Master' : 'Add Task Master'}
                style={{ width: '25rem', maxHeight: '80vh' }}
                onHide={() => {
                    if (!viewvisible) return;
                    setViewvisible(false);
                    setError('');
                    setErrorDrawer('');
                    setErrorDrawerName('');
                    setErrorDeptCode('');
                    setErrorFileType('');
                    setDepartmentCode('');
                    setDepartmentValue(null);
                    setFolderTypeOptionsData([]);
                    setSelectedFolderType(null);
                    setDescription('');
                    setEdit(false);
                }}
            >
                <div className="grid p-3">
                    <div className="col-12 flex flex-column gap-2">
                        <div className="field">
                            <label htmlFor="drawer_code">
                                Department <span className="text-red-500">*</span>
                            </label>
                            <Dropdown
                                value={departmentValue}
                                options={departmentOptions}
                                optionLabel="label"
                                placeholder="Select Department"
                                filter
                                filterBy="label"
                                onFilter={(event) => {
                                    setDropdownfilterAdd(event?.filter);
                                }}
                                onChange={(e) => {
                                    setDepartmentValue(e?.value);
                                    getFolderTypes(e.value);
                                    setErrorDrawerName('');
                                }}
                                className="mt-2 w-full"
                            />

                            {errorDrawerName && <p className="text-red-500 text-sm mt-1">{errorDrawerName}</p>}
                        </div>
                        <div className="field">
                            <label htmlFor="department_name">
                                Task Name <span className="text-red-500">*</span>
                            </label>

                            <InputText
                                id="department_name"
                                className="mt-2 w-full"
                                name="departmet_name"
                                maxLength={100}
                                value={departmentName}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length > 0 && value[0] === ' ') {
                                        setError('Department name cannot start with a space.');
                                    } else {
                                        setDepartmentName(value);
                                        setError('');
                                    }
                                }}
                            />
                            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                        </div>

                        <div className="field">
                            <label htmlFor="description">
                                Task Description <span className="text-red-500">*</span>
                            </label>

                            <InputTextarea
                                id="description"
                                maxLength={100}
                                className="mt-2 w-full"
                                value={description}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value.length > 0 && value[0] === ' ') {
                                        setErrortaskDesc('Task Description cannot start with a space.');
                                    } else {
                                        setDescription(value);
                                        setErrortaskDesc('');
                                    }
                                }}
                                rows={5}
                                cols={30}
                            />
                            {errortaskDesc && <p className="text-red-500 text-sm mt-1">{errortaskDesc}</p>}
                        </div>
                    </div>
                    <div className="flex justify-content-end gap-2 w-full mt-3">
                        <Button type="button" onClick={edit ? updateDepartment : addDepartment}>
                            {buttonName}
                        </Button>
                    </div>
                </div>
            </Dialog>
        </>
    );
}
