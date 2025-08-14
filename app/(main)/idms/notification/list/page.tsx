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
import { Checkbox } from 'primereact/checkbox';
import { useDispatch } from 'react-redux';
import { setUserDetails } from '@/store/slices/user.slice';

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

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<any>(1);
    const [pageNo, setPageNo] = useState<number>(1);
    const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [viewvisible, setViewvisible] = useState<boolean>(false);
    const [departmentName, setDepartmentName] = useState<any>();

    const [description, setDescription] = useState<any>('');
    const [error, setError] = useState<string>('');

    const [perPage, setPerPage] = useState<number>(5);
    const [departmentsData, setDepartmentsData] = useState<any[]>([]);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [edit, setEdit] = useState<boolean>(false);
    const router = useRouter();
    const [currentRow, setCurrentRow] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any>([]);

    let [filter, setFilter] = useState<any>(null);
    const [isfilter, setIsFilter] = useState<boolean>(false);
    let [read, setRead] = useState<any>(null);
    const [selectedFilter, setSelectedFilter] = useState<any>(null);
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
    const [readStatusMap, setReadStatusMap] = useState<{ [key: string]: boolean }>({});
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('asc') : setSort('desc');
    };
    const notificationTypeOptions = [
        { label: 'Task', value: 'task' },
        { label: 'Document', value: 'document' }
    ];
    const isReadandUnread = [
        { label: 'Read', value: 1 },
        { label: 'Unread', value: 0 }
    ];
    useEffect(() => {
        if (departmentsData?.length > 0) {
            const initialStatus: { [key: string]: boolean } = {};
            departmentsData.forEach((item: any) => {
                initialStatus[item.id] = item.is_read;
            });
            setReadStatusMap(initialStatus);
        }
    }, [departmentsData]);
    const userDetails = useAppSelector((state) => state?.user?.userdata);
    const dispatch = useDispatch();
    const handleAddDepartment = () => {
        setButtonName('Save');
        setViewvisible(true);
        setDepartmentName('');
        setDescription('');
        setDepartmentValue(null);
    };
    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // Allow only numbers (or empty string to let user delete input)
        if (/^\d*$/.test(value)) {
            setCurrentPage(value);
            setPageInput(value);
        }
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    const fetchAccounts = async () => {
        setIsLoading(true);
        const params = {};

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
                setIsLoading(false);
            })
            .catch((error) => {
                showError(error.message);
                setIsLoading(false);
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
        setSearchValue(e.target.value);
    };

    const TeamBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                {rowData.division?.division_name}
            </>
        );
    };

    const TeamDrawerTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Team</span>
                {rowData?.department?.department_name}
            </>
        );
    };
    const CreatedByTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.created_by?.account_name}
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
    const updateStep = (ids: any, checked?: boolean) => {
        commonService
            .patchService(`/notification/read/${ids}`, {})
            .then((res: any) => {
                showSuccess(res?.message);
                getprofile();
            })
            .catch((error: any) => {
                showError(error?.message);
            })
            .finally(() => {});
    };
    const ModifiedByBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Last Modified On</span>
                <p> {rowData.created_at ? DateFormatUtc(rowData?.updated_at) : '-'}</p>
            </>
        );
    };
    const handleReadStatusChange = (rowData: any, checked: boolean) => {
        setReadStatusMap((prev) => ({
            ...prev,
            [rowData.id]: checked
        }));

        updateStep(rowData?.id, checked); // Pass the new read status if needed
    };

    const ReadCheckboxTemplate = (rowData: any) => {
        const isChecked = readStatusMap[rowData.id] ?? false;

        return (
            <div className="flex justify-center">
                <InputSwitch checked={isChecked} onChange={(e) => handleReadStatusChange(rowData, e.value)} tooltip={rowData?.is_read ? 'Read' : 'Unread'} tooltipOptions={{ position: 'bottom' }} />
            </div>
        );
    };

    const NoOfUsersBodyTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">No of Teams</span>
                {rowData.NoOfTeams}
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
                // outlined
                label="Reset"
                onClick={() => {
                    setTimeout(() => {
                        setFilter(null);
                        setIsFilter(false);
                        setVisible(true);
                        setRead(null);
                        // fetchNotifications(null, null);
                    }, 300);
                }}
                // disabled={isfilter ? false : true}
            ></Button>
            <Button
                className="flex-1"
                label="Apply"
                onClick={() => {
                    // if (filter || read !== null) {
                    //     fetchNotifications(filter, read);
                    // } else {
                    //     showError('Please select any one of Type and Read/Unread');
                    //     return;
                    // }
                    if ((!filter || filter === null || filter === '') && (read === null || read === undefined || read === '')) {
                        showError('Please select at least one filter');
                        return;
                    }
                    fetchNotifications();
                    setVisible(false);
                    setIsFilter(true);
                }}
                // disabled={(read === null || read === undefined || read === '') && !filter}
            ></Button>
        </div>
    );

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>
                    Notification <Tooltip target=".header-title" content={`View and manage all system alerts, updates, and activity messages here.`} position="right" />
                    {/* <i className="pi pi-exclamation-circle "></i> */}
                    <i className="pi pi-info-circle header-title ml-2"></i>
                </h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText value={searchValue} onChange={handleSearch} placeholder="Search by Code, Description" className="w-full" />
                    </span>
                    <Button
                        type="button"
                        icon={isfilter ? 'pi pi-filter-slash' : 'pi pi-filter'}
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        outlined={isfilter ? false : true}
                        onClick={() => setVisible(true)}
                    />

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
                            setRead(null);
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="priority">Read/UnRead</label>
                                        <Dropdown value={read} onChange={(e) => setRead(e.value)} options={isReadandUnread} placeholder="Select Type" className="w-full" showClear />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="priority">Type</label>
                                        <Dropdown value={filter} onChange={(e) => setFilter(e.value)} options={notificationTypeOptions} placeholder="Select Type" className="w-full" showClear />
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
                        <InputText
                            size="2"
                            className="ml-1"
                            value={pageInput}
                            tooltip={pageInputTooltip}
                            onChange={onPageInputChange}
                            onKeyDown={onPageInputKeyDown}
                            inputMode="numeric" // optional: shows numeric keyboard on mobile
                        />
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
        fetchNotifications();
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

    useEffect(() => {
        fetchAccounts();
    }, []);
    useEffect(() => {
        fetchNotifications();
    }, [pageNo, sortOrder, sortBy, dataPerPage, userDetails?.unread_notification_count, isfilter]);
    useEffect(() => {
        const handler = setTimeout(() => {
            fetchNotifications();
        }, 500); // Adjust delay (in milliseconds) as needed

        return () => {
            clearTimeout(handler); // Cleanup the timeout on searchValue change
        };
    }, [searchValue]);

    // useEffect(() => {
    //     if (pageInput.trim() === '') {
    //         return; // Do not update pageNo if input is empty
    //     } else {
    //         setPageNo(Number(pageInput));
    //     }
    // }, [pageInput]);

    const fetchNotifications = async () => {
        setIsLoading(true);
        await commonService
            .postServiceWithParams(
                '/notification/list',
                { filter: { is_read: read, type: filter ? filter : null } },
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
            <Dialog header="Department Details" visible={showViewDialogBox} onHide={() => setShowViewDialogBox(false)} style={{ width: '40vw' }} modal>
                {selectedRowData ? (
                    <div className="p-fluid">
                        <div className="field">
                            <label>Task Name</label>
                            <InputText value={selectedRowData?.task_name} disabled />
                        </div>
                        <div className="field">
                            <label>Department</label>
                            <InputText value={selectedRowData.division?.division_name} disabled />
                        </div>

                        <div className="field">
                            <label>Task Description</label>
                            <InputTextarea value={selectedRowData.task_description} disabled />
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
            {isLoading && <Loader />}

            {viewDialogBox()}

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
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No result found</div>}
                            header={header1}
                            footer={footer1}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'asc' ? 1 : -1}
                            onSort={sort}
                            rowClassName={(rowData: any) => (!rowData.is_read ? 'bg-yellow-100 font-medium' : '')}
                        >
                            <Column field="code" header="Notification Code" sortable></Column>
                            <Column field="content" header="Notification Description" sortable></Column>
                            <Column field="type" header="Type" sortable></Column>
                            <Column body={CreatedByTemplate} field="created_by.account_name" header="Created By" sortable></Column>
                            <Column body={ModifiedByBodyTemplate} field="created_at" header="Received Time" sortable></Column>
                            <Column body={ReadCheckboxTemplate} field="is_read" header="Unread/Read" sortable />
                            {/* <Column body={NoOfUsersBodyTemplate} field="type" header="No of Teams" sortable></Column> */}
                            {/* <Column
                                body={(rowData: any) => <ActionBodyTemplate rowData={rowData} deleteStructure={deleteStructure} setShowViewDialogBox={setShowViewDialogBox} setSelectedRowData={setSelectedRowData} />}
                                header="Action"
                                headerClassName="w-10rem"
                            /> */}
                        </DataTable>
                    </div>
                </div>
            </div>
        </>
    );
}
