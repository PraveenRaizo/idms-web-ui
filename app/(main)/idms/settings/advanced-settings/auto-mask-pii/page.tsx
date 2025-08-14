'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { InputSwitch } from 'primereact/inputswitch';
import { MultiSelect } from 'primereact/multiselect';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import { useAppSelector } from '@/store/page';
import Loader from '@/app/(main)/utilities/Loader';
import { debounce } from '@/app/helpers/debounce';

export default function TemplateDemo() {
    interface Entity {
        id: string;
        Data: string; // or whatever type the `Data` field is
        accessControl: boolean;
    }

    const [pageNo, setPageNo] = useState<number>(1);

    const [dataPerPage, setDataPerPage] = useState<number>(10);
    const [totalRecords, setTotalRecords] = useState<number>(10);
    const [sort, setSort] = useState<{ field: string; order: string }>({ field: 'group_name', order: 'DESC' });

    const [showSearch, setShowSearch] = useState<boolean>(false);
    const [searchValue, setSearchValue] = useState<string>('');
    //  const [sort, setSort] = useState({ field: 'version', order: 'DESC' });
    //     const [pageNo, setPageNo] = useState<number>(1);
    //     const [dataPerPage, setDataPerPage] = useState<number>(5);
    //     const [totalRecords, setTotalRecords] = useState<number>(5);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [selectedRow, setSelectedRow] = useState<any>(null);
    const [visible, setVisible] = useState<boolean>(false);
    const [updateVisible, setUpdateVisible] = useState<boolean>(false);
    const [updateHeader, setUpdateHeader] = useState<string>('');
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    // const [currentPage, setCurrentPage] = useState<number>(1);
    const [currentPage, setCurrentPage] = useState<any>(1);
    // const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([10, 10, 10]);
    const [checked, setChecked] = useState<boolean>(false);
    const router = useRouter();
    const [selectedNotifications, setSelectedNotifications] = useState<any>([]);
    const [rowClick, setRowClick] = useState(true);
    const [loading, setLoading] = useState(false);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);

    const [entity, setEntity] = useState<Entity[]>([]);

    // { id: 1, Data: ' Social Security Number', entityLocation: 'Home/{Policy}/{Claim}', accessControl: true },
    // { id: 2, Data: 'Passport Number', entityLocation: 'Home/{Policy}/{Claim}/{Letter}', accessControl: true },
    // { id: 3, Data: 'Tax Identification Number', entityLocation: 'Home/{Policy}', accessControl: false },
    // { id: 4, Data: 'Credit Card Number', entityLocation: 'Home/{Policy}', accessControl: true },
    // { id: 5, Data: 'Bank Account Number', entityLocation: 'Home/{Policy}/{Claim}', accessControl: false },
    // { id: 6, Data: 'Phone Number', entityLocation: 'Home/{Policy}', accessControl: true },
    // { id: 7, Data: 'Physical Addresses', entityLocation: 'Home/{Policy}/{Claim}/{Letter}', accessControl: true }

    const [automasks, setAutomasks] = useState<any[]>([
        { data: 'Social Security Number', is_active: true },
        { data: 'Passport Number', is_active: true },
        { data: 'Tax Identification Number', is_active: true },
        { data: 'Credit Card Number', is_active: true },
        { data: 'Bank Account Number', is_active: true },
        { data: 'Phone Number', is_active: true },
        { data: 'Physical Addresses', is_active: true }
    ]);
    const [selectedautomask, setSelectedautomask] = useState<any>('');
    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const backToSettings = () => {
        router.push('/idms/settings?index=1');
    };

    const onSelectionChange = (e: any) => {
        setSelectedNotifications(e.value);
    };
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    const onPageInputChange = (e: any) => {
        setCurrentPage(e.target.value);
    };

    // const onPageChange = (e: PaginatorPageChangeEvent, index: number) => {
    //     setFirst(first.map((f, i) => (index === i ? e.first : f)));
    //     setRows(rows.map((r, i) => (index === i ? e.rows : r)));
    // };
    const onPageInputKeyDown = (event: any, options: any) => {
        if (event.key === 'Enter') {
            const page = parseInt(currentPage, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                setPageNo(page);
            } else {
                setCurrentPage(`${pageNo}`); // Reset to current page if invalid
            }
        }
    };

    const handleDelete = async (rowdata: any) => {
        setLoading(false);

        const body = {
            ids: selectedNotifications?.map((item: any) => {
                return item?.id;
            })
        };

        setLoading(true);

        const awaitPromise = commonService
            .postService(`/automask/delete-data`, body)
            .then((res: any) => {
                showSuccess(res?.message);
                // setMarkers(res?.data?.results);
                fetchList();
            })
            .catch((err: any) => {
                showError(err?.message);
            });
        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    useEffect(() => {
        fetchList();
    }, [dataPerPage, pageNo, visible]);

    const updateSearchData = (data: any) => {
        const fetchData = data.map((item: any) => item.data);
        const removeDuplicateData = automasks.filter((item) => !fetchData.includes(item.data.trim()));
        setAutomasks(removeDuplicateData);
    };

    const fetchList = async () => {
        const body = {
            // search_by: 'name',
            // search: searchValue
        };

        const queryParams = {
            page: pageNo,
            per_page: dataPerPage,
            sort_order: 'desc',
            sort_by: 'created_at',
            search_by: '',
            search: searchValue || ''
        };
        setLoading(true);

        const awaitPromise = commonService
            .postServiceWithParams(`/automask/list`, body, queryParams)
            .then((res: any) => {
                updateSearchData(res?.data?.results);
                // showSuccess(res?.message);
                // setMarkers(res?.data?.results);
                setEntity(res?.data?.results);
                setTotalRecords(res?.data?.pagination?.total);
                setLoading(false);
                setInitialLoad(false);
            })
            .catch((err: any) => {
                showError(err?.message);
                setLoading(false);
            });
        await Promise.all([awaitPromise, delay(500)]);
    }; // visible, mode, cur
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchList();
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
    const showTemplate = (data: any) => {
        confirmDialog({
            header: 'Delete',
            message: (
                <div className="flex flex-column align-items-center w-full gap-3 my-3">
                    <i className="pi pi-exclamation-circle text-6xl text-primary-500"></i>
                    <span>{`Are you sure you want to delete the selected item`}</span>
                </div>
            ),
            accept: () => handleAutomaskDelete(data)
        });
    };

    const actionTemplate = (rowData: any) => {
        return (
            <div className="flex flex-wrap ">
                <i
                    className="pi pi-trash cursor-pointer p-3"
                    style={{ fontSize: '1.5rem' }}
                    onClick={(e) => {
                        e.stopPropagation();
                        checkPermission('delete_advanced_settings') ? showTemplate(rowData) : showWarning("You don't have the required access to delete");
                    }}
                ></i>
            </div>
        );
    };

    const handleSearch = () => {
        setShowSearch(!showSearch);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const handleAdd = async () => {
        if (selectedautomask.trim() === '') {
            showError('Please enter valid data');
            return;
        }

        const payload = {
            data: selectedautomask,
            // selectedautomask.map((item: any) => item.name),
            is_active: true
        };
        setLoading(true);
        try {
            const res = await commonService.postService(`/automask`, payload);
            showSuccess(res?.message);
            fetchList();
            // setSelectedautomask((prevState: any) => [
            //     ...prevState,
            //     { name: 'New Automask Name', code: 'New Automask Code' } // Example: replace with the actual new automask details
            // ]);
            setSelectedautomask('');
            setVisible(false); // Close the modal on success
            setLoading(false);
        } catch (err: any) {
            showError(err?.message);
            setLoading(false);
        }
        // await delay(500);
    };

    const onAccessControlChange = (rowData: any, value: boolean) => {
        const updatedAutomask = entity.map((a) => (a.Data === rowData.Data ? { ...a, accessControl: value } : a));
        setEntity(updatedAutomask);
    };

    const NotificationTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Notification</span>
                {rowData.Notification}
            </>
        );
    };

    const handleAutomaskStatus = (rowData: any, value: any) => {
        setLoading(true);
        if (selectedNotifications && selectedNotifications?.length < 2) {
            const body = {
                ids: [rowData.id],
                is_active: value
            };
            commonService
                .postService('/automask/update-data', body)
                ?.then((res) => {
                    showSuccess(res?.message);
                    fetchList();
                    setLoading(false);
                    // setSelectedNotifications([])
                })
                .catch((err) => {
                    showError(err?.message);
                    setLoading(false);
                });
        }
    };
    const handleAutomaskDelete = (rowData: any) => {
        setLoading(true);
        if (selectedNotifications && selectedNotifications?.length < 2) {
            const body = {
                ids: [rowData.id]
            };
            commonService
                .postService('/automask/delete-data', body)
                ?.then((res) => {
                    showSuccess(res?.message);
                    fetchList();
                    setLoading(false);
                    // setAutomasks((prev) => [
                    //     ...prev,
                    //     {
                    //         data: rowData.data,
                    //         is_active: true
                    //     }
                    // ])
                    // setSelectedNotifications([])
                })
                .catch((err) => {
                    showError(err?.message);
                    setLoading(false);
                });
        }
    };

    const accessControlTemplate = (rowData: any) => {
        return (
            <InputSwitch
                checked={rowData.is_active}
                onChange={(e) => {
                    e.stopPropagation();
                    checkPermission('edit_advanced_settings') ? handleAutomaskStatus(rowData, e.value) : showWarning("You don't have the required access to edit");
                }}
            />
        );
    };

    const receipientsTemplate = (rowData: any) => {
        return (
            <>
                <span className="p-column-title">Created By</span>
                {rowData.Recipients}
            </>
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
            <span className="font-bold white-space-nowrap">Add Auto Mask</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button
                className="flex-1 p-button-secondary"
                label="Cancel"
                onClick={() => {
                    setVisible(false);
                    setSelectedautomask('');
                }}
            ></Button>
            <Button disabled={selectedautomask === null || !selectedautomask} className="flex-1 cursor-pointer" label="Add" onClick={handleAdd}></Button>
        </div>
    );

    const handleBulkUpdate = (action: string) => {
        if (action === 'Delete') {
            setUpdateVisible(true);
            setUpdateHeader(action);
        } else if (action === 'Active') {
            setUpdateVisible(true);
            setUpdateHeader(action);
        } else {
            setUpdateVisible(true);
            setUpdateHeader(action);
        }
    };

    const handleBulkUpdateSubmit = async () => {
        const selectedIds = selectedNotifications.map((data: any) => data.id);
        if (!selectedIds.length) {
            showError('No items selected.');
            return;
        }
        setLoading(true);

        try {
            if (updateHeader === 'Delete') {
                // Call delete API
                const body = { ids: selectedIds };
                const res = await commonService.postService(`/automask/delete-data`, body);
                showSuccess(res.message || 'Deleted successfully!');
                fetchList();
                setLoading(false);
                // setEntity((prevEntity) => prevEntity.filter((item) => !selectedIds.includes(item.id))); // Remove from UI
            } else if (updateHeader === 'Active' || updateHeader === 'InActive') {
                // Call update API for active/inactive status
                const isActive = updateHeader === 'Active';
                const body = { ids: selectedIds, is_active: isActive };
                const res = await commonService.postService(`/automask/update-data`, body);
                showSuccess(res.message || `Marked as ${isActive ? 'Active' : 'Inactive'}`);
                fetchList();
                setLoading(false);
                // setEntity((prevEntity) => prevEntity.map((item) => (selectedIds.includes(item.id) ? { ...item, accessControl: isActive } : item)));
            }
        } catch (err: any) {
            showError(err?.message || 'Operation failed.');
            setLoading(false);
        } finally {
            setUpdateVisible(false);
            setSelectedNotifications([]);
            setUpdateHeader('');
        }
    };

    // Close modal function
    const handleBulkUpdateClose = () => {
        setUpdateVisible(false);
        setUpdateHeader('');
    };

    const onSort = (e: any) => {
        const sortField = e.sortField || 'group_name'; // Default to 'group_name' if undefined
        setSort({ field: sortField, order: e.sortOrder === 1 ? 'ASC' : 'DESC' });
        // getUserGroups();
    };
    const updateFooter = (
        <div className="grid">
            <div className="col-6">
                <Button className="w-full p-button-secondary" label="Cancel" onClick={handleBulkUpdateClose} />
            </div>
            <div className="col-6">
                <Button className="w-full" label="Submit" onClick={handleBulkUpdateSubmit} />
            </div>
        </div>
    );

    const validateActive = () => {
        if (selectedNotifications && selectedNotifications.length >= 2) {
            return selectedNotifications.findIndex((notification: { is_active: boolean }) => !notification.is_active) === -1;
        }
        return true;
    };
    const validateDeactive = () => {
        if (selectedNotifications && selectedNotifications.length >= 2) {
            return selectedNotifications.findIndex((notification: { is_active: boolean }) => notification.is_active) === -1;
        }
        return true;
    };

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between">
                <h5>Auto Mask PII</h5>
                <div className="flex gap-3">
                    {/* <Button type="button" icon="pi pi-search" outlined /> */}
                    <div className="flex gap-3">
                        <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                            <i className="pi pi-search"></i>
                            <InputText
                                value={searchValue}
                                onChange={(e) => {
                                    handleChange(e);
                                }}
                                // onKeyUp={onSearchKeyUp}
                                placeholder="Search by data"
                                className="w-full sm:w-18rem"
                            />
                        </span>
                    </div>
                    <Button
                        type="button"
                        label="Delete"
                        icon="pi pi-trash"
                        disabled={!selectedNotifications || selectedNotifications.length < 2}
                        onClick={() => (checkPermission('delete_advanced_settings') ? handleBulkUpdate('Delete') : showWarning("You don't have the required access to delete"))}
                        className={updateHeader === 'Delete' ? 'p-button-primary' : 'p-button-outlined'}
                    />
                    <Button
                        type="button"
                        label="Mark as active"
                        icon="pi pi-check"
                        disabled={validateActive()}
                        onClick={() => (checkPermission('edit_advanced_settings') ? handleBulkUpdate('Active') : showWarning("You don't have the required access to edit"))}
                        className={updateHeader === 'Active' ? 'p-button-primary' : 'p-button-outlined'}
                    />
                    <Button
                        type="button"
                        label="Mark as inactive"
                        icon="pi pi-times"
                        disabled={validateDeactive()}
                        onClick={() => (checkPermission('edit_advanced_settings') ? handleBulkUpdate('InActive') : showWarning("You don't have the required access to edit"))}
                        className={updateHeader === 'InActive' ? 'p-button-primary' : 'p-button-outlined'}
                    />
                    <Button type="button" label="Add" icon="pi pi-plus" outlined onClick={() => (checkPermission('create_advanced_settings') ? setVisible(true) : showWarning("You don't have the required access to create"))} />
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
                            setSelectedautomask('');
                        }}
                    >
                        <div className="grid py-2">
                            <div className="col-12">
                                <div className="p-fluid formgrid grid">
                                    <div className="field col-12">
                                        <label htmlFor="priority" className="mb-3">
                                            Enter Data to be masked
                                        </label>
                                        {/* <MultiSelect
                                            value={selectedautomask}
                                            onChange={(e) => setSelectedautomask(e.value)}
                                            options={automasks}
                                            optionLabel="data"
                                            display="chip"
                                            filter
                                            placeholder="Select Data"
                                            // maxSelectedLabels={}
                                            className="w-full"
                                        /> */}
                                        <InputText id="automask" type="text" className="w-full" value={selectedautomask} onChange={(e) => setSelectedautomask(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Dialog>
                    <ConfirmDialog />
                </div>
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
                    <Dropdown value={options.value} options={dropdownOptions} onChange={options.onChange} />
                </div>
            );
        },
        CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
            const totalPages = Math.ceil(options.totalRecords / options.rows);
            return (
                <div className="flex align-items-center">
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '300px', textAlign: 'center' }}>
                        Showing {options.first} - {options.last} of {options.totalRecords} Records | Page {options.currentPage} of {totalPages}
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
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '300px', textAlign: 'center' }}>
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

    return (
        <>
            {loading && <Loader />}
            <div className="grid">
                <Button label="Back To Settings" className="mb-2 ml-1 " link icon="pi pi-arrow-left" onClick={backToSettings} />

                <div className="col-12">
                    <div className="ml-1">
                        <div className="card p-0 ">
                            <DataTable
                                stripedRows
                                value={entity}
                                selectionMode={'multiple'}
                                selection={selectedNotifications}
                                onSelectionChange={onSelectionChange}
                                header={renderHeader1}
                                sortField={sort.field}
                                sortOrder={sort.order === 'DESC' ? -1 : 1}
                                onSort={onSort}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                                footer={renderFooter1}
                                onPage={onPageChange}
                                paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                                currentPageReportTemplate={`Showing {first} to {last} of ${totalRecords}`}
                                rows={dataPerPage}
                                rowsPerPageOptions={[5, 10, 15, 20]}
                                responsiveLayout="scroll"
                            >
                                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                                <Column body={(entity) => entity.data || '-'} header="Data" sortable></Column>
                                <Column body={accessControlTemplate} field="is_active" header="Status" sortable></Column>
                                <Column body={actionTemplate} header="Action" headerClassName="w-10rem" />
                            </DataTable>
                        </div>
                    </div>

                    {/* <div className="card p-0">
                        <DataTable
                            stripedRows
                            value={entity}
                            selectionMode={'multiple'}
                            selection={selectedNotifications}
                            onSelectionChange={onSelectionChange}
                            header={renderHeader1}
                            sortField={sort.field}
                            sortOrder={sort.order === 'DESC' ? -1 : 1}
                            onSort={onSort}
                            footer={renderFooter1}
                            onPage={onPageChange}
                            paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                            currentPageReportTemplate={`Showing {first} to {last} of ${totalRecords}`}
                            rows={dataPerPage}
                            rowsPerPageOptions={[5, 10, 15, 20]}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No result found</div>}
                            responsiveLayout="scroll"
                        >
                            <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                            <Column body={(entity) => entity.data || '-'} header="Data" sortable></Column>
                            <Column body={accessControlTemplate} field="is_active" header="Status" sortable></Column>
                            <Column body={actionTemplate} header="Action" headerClassName="w-10rem" />
                        </DataTable>
                    </div> */}
                </div>
            </div>
            <Dialog
                header={updateHeader}
                draggable={false}
                visible={updateVisible}
                footer={updateFooter}
                modal
                dismissableMask
                className="mx-3 sm:mx-0 sm:w-full md:w-8 lg:w-3"
                contentClassName="border-round-bottom border-top-1 surface-border p-0"
                onHide={handleBulkUpdateClose}
            >
                {loading && <Loader />}

                <div className="flex flex-column align-items-center w-full gap-3 p-5">
                    <i className="pi pi-exclamation-circle text-6xl text-primary-500"></i>
                    <span>{`Are you sure you want to ${updateHeader.toLocaleLowerCase()} the selected items`}</span>
                </div>
            </Dialog>
        </>
    );
}
