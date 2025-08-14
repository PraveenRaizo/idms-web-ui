'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';
import { DataTable, SortOrder } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputSwitch } from 'primereact/inputswitch';
import { Menu } from 'primereact/menu';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import IDMSLoader from '@/layout/IDMSLoader';
import { format, parse } from 'date-fns';
import { useAppSelector } from '@/store/page';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { debounce } from '@/app/helpers/debounce';
import Loader from '@/app/(main)/utilities/Loader';

interface FolderStructureData {
    id: string;
    is_active: boolean;
    is_root: string;
    created_at: string;
    created_by: string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function FolderStructure() {
    const [loading, setLoading] = useState(false);
    const [toggleWarningdialogVisible, setToggleWarningDialogVisible] = useState<boolean>(false);
    const [rowToToggle, setRowToToggle] = useState<any | null>();
    const [selectedStructure, setSelectedStructure] = useState<FolderStructureData[]>([]);
    const [folderStructureData, setFolderStructureData] = useState<FolderStructureData[]>([]);
    const [searchValue, setSearchValue] = useState<string>('');
    const [searchChangeValue, setSearchChangeValue] = useState<string>('');
    // const [sortOrder, setSort] = useState<string>('DESC');
    const [isToggleTriggered, setIsToggleTriggered] = useState<boolean>(false);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [isDeactivateAttempted, setDeactivateAttempted] = useState<boolean>(false);
    const [isDeleteAttempted, setDeleteAttempted] = useState<boolean>(false);
    const [isActiveDeleteAttempted, setActiveDeleteAttempted] = useState<boolean>(false);
    const [rowToDelete, setRowToDelete] = useState<string>('');
    const [refreshTable, setRefreshTable] = useState<boolean>(true);
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [sortOrder, setSort] = useState<string>('DESC');
    const [initialLoad, setInitialLoad] = useState<boolean>(true);

    const toast = useRef<Toast | null>(null);
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const router = useRouter();
    const formatDate = (dateString: string) => format(new Date(dateString), 'MM-dd-yyyy HH:MM');

    const settings = () => {
        router.push('/idms/settings?index=0');
    };

    const createStructure = () => {
        router.push('/idms/settings/folder_structure_settings/create-structure');
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };

    const fetchData = async () => {
        setLoading(true);

        const search = searchValue;
        const search_by = 'version,department';

        const params = {
            per_page: dataPerPage,
            page: pageNo,

            sort_by: String(sortBy),
            sort_order: String(sortOrder),
            // sort_order: sortOrder === 1 ? 'asc' : 'desc',
            // sort_by: sortField,

            search: searchValue,
            search_by: search_by
        };

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder-structure/list`, {}, params)
            .then((res) => {
                const formattedResults = res.data.results.map((item: any) => ({
                    ...item,
                    created_at: convertDateFormat(item.created_at),
                    updated_at: convertDateFormat(item.updated_at)
                }));
                setFolderStructureData(res.data.results);
                setTotalRecords(res.data.pagination.total);
                setDataPerPage(res.data.pagination.per_page);
                setPageNo(res.data.pagination.page);
                setInitialLoad(false);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [sortBy, sortOrder, isToggleTriggered, pageNo, dataPerPage, refreshTable]);
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchData();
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
    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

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

    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageInput(e.target.value);
    };

    const onSearchChange = (e: any) => {
        // setSearchChangeValue(e.target.value);
        setSearchValue(e?.target?.value);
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

    // const onSort = (e: any) => {
    //     setSortField(e.sortField);
    //     setSortOrder(e.sortOrder);
    // };
    const ActionBodyTemplate = ({ rowData, deleteStructure }: { rowData: any; deleteStructure: (id: string, is_active: boolean) => any }) => {
        const router = useRouter();
        const menuRef = useRef<any>(null);

        const menuItems: any = [
            {
                label: 'View',
                icon: 'pi pi-eye',
                command: () => {
                    router.push(`/idms/settings/folder_structure_settings/create-structure/?id=${rowData.id}`);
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

    const accessControlTemplate = (rowData: any) => {
        return <InputSwitch checked={rowData.is_active} onChange={(e: { value: boolean }) => (checkPermission('edit_general_settings') ? confirmToggle(rowData) : showWarning("You don't have the required access to edit"))} />;
    };

    const onAccessControlChange = async (id: string, is_active: boolean) => {
        setLoading(true);
        setToggleWarningDialogVisible(false);
        const body = {
            id,
            is_active
        };

        const apiCallPromise = await commonService
            .postService(`/folder-structure/active-inactive`, body)
            .then((res) => {
                showSuccess('Folder structure activated successfully');
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        fetchData();
        setLoading(false);
        setIsToggleTriggered(!isToggleTriggered);
    };

    const onSelectionChange = (e: any) => {
        setSelectedStructure(e.value);
    };

    const deleteStructure = async (id: string, is_active: boolean) => {
        setDeleteAttempted(true);
        setActiveDeleteAttempted(is_active);
        setRowToDelete(id);
    };

    const header = (
        <>
            <div className="flex justify-content-between align-items-center">
                <h5>Structure Info</h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText
                            value={searchValue}
                            onChange={(e) => {
                                onSearchChange(e);
                            }}
                            // onKeyUp={onSearchKeyUp}
                            placeholder="Search by version, drawer"
                            className="w-full sm:w-18rem"
                        />
                    </span>
                    {/* <Button icon="pi pi-search" outlined text className="p-button-plain" onClick={() => setFilter(true)} /> */}

                    <Button
                        type="button"
                        icon="pi pi-plus"
                        label="Create Structure"
                        outlined
                        className="w-full sm:w-auto flex-order-0 sm:flex-order-1"
                        onClick={() => (checkPermission('create_general_settings') ? createStructure() : showWarning("You don't have the required access to create"))}
                    />
                </div>
            </div>
        </>
    );

    const confirmToggle = (rowData: any) => {
        if (!rowData.is_active) {
            setRowToToggle(rowData);
            setToggleWarningDialogVisible(true);
        } else {
            setDeactivateAttempted(true);
            setToggleWarningDialogVisible(true);
        }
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

    const deleteConfirm = async () => {
        setLoading(true);

        const apiCallPromise = commonService
            .deleteService(`/folder-structure/${rowToDelete}`)
            .then((res) => {
                showSuccess('Folder structure deleted successfully');
                setDeleteAttempted(false);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
        setRefreshTable(!refreshTable);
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
                            onClick={() => deleteConfirm()} // Proceed with activation
                            autoFocus
                        />
                    </>
                )}
            </div>
        );
    };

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
            const totalPages = Math.ceil(options.totalRecords / options.rows);
            return (
                <div className="flex align-items-center">
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '300px', textAlign: 'center' }}>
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

    const footer1 = renderFooter1();

    const CreatedDateTemplate = (rowData: any) => {
        return <p>{rowData?.created_at ? convertDateFormat(rowData?.created_at) : '-'}</p>;
    };
    const UpdatedDateTemplate = (rowData: any) => {
        return <p>{rowData?.created_at ? convertDateFormat(rowData?.updated_at) : '-'}</p>;
    };
    return (
        <>
            <Button label="Back to settings" className="ml-3" link icon="pi pi-arrow-left" onClick={settings} />
            <div className="p-4">
                <Toast ref={toast} />
                <Dialog visible={toggleWarningdialogVisible} draggable={false} style={{ width: '450px' }} header="Warning" modal footer={dialogFooter} onHide={() => setToggleWarningDialogVisible(false)}>
                    {isDeactivateAttempted ? (
                        <p>Atleast one version must be active at all times for a department. Please activate another version to automatically deactivate current version.</p>
                    ) : (
                        <p>Activating this version will deactivate other versions of same deparment. Are you sure you want to proceed?</p>
                    )}
                </Dialog>
                <Dialog visible={isDeleteAttempted} draggable={false} style={{ width: '450px' }} header="Warning" modal footer={dialogFooterDelete} onHide={() => setDeleteAttempted(false)}>
                    {isActiveDeleteAttempted ? <p>Currently active version cannot be deleted</p> : <p>Do you really Need to Delete?</p>}
                </Dialog>
                {loading && <Loader />}
                <div className="grid ">
                    <div className="col-12 ">
                        <div className="card p-0 ">
                            <DataTable
                                value={folderStructureData}
                                selectionMode={'multiple'}
                                onSort={sort}
                                // sortField={sortField}
                                stripedRows
                                sortField={sortBy}
                                sortOrder={sortOrder === 'ASC' ? 1 : -1}
                                // sortOrder={sortOrder}

                                header={header}
                                footer={footer1}
                                selection={selectedStructure}
                                onSelectionChange={onSelectionChange}
                                onPage={onPageChange}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                                paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                                currentPageReportTemplate={`Showing {first} to {last} of ${totalRecords}`}
                                rows={dataPerPage}
                                rowsPerPageOptions={[5, 10, 15, 20]}
                                responsiveLayout="scroll"
                            >
                                <Column field="version" header="Structure Version" body={(rowData) => rowData?.version || '-'} sortable style={{ minWidth: '5rem' }}></Column>
                                <Column field="department.department_name" header="Drawer" body={(rowData) => rowData?.department.department_name || '-'} sortable style={{ minWidth: '15rem' }}></Column>
                                <Column
                                    field="folder_type.name"
                                    header="File Type"
                                    body={(rowData) => {
                                        return rowData?.folder_type?.name || '-';
                                    }}
                                    sortable
                                    style={{ minWidth: '15rem' }}
                                ></Column>
                                <Column body={CreatedDateTemplate} field="created_at" header="Date Created" sortable style={{ minWidth: '15rem' }}></Column>
                                <Column body={UpdatedDateTemplate} field="updated_at" header="Date Modified" sortable style={{ minWidth: '15rem' }}></Column>
                                <Column field="is_active" body={accessControlTemplate} header="Status" style={{ minWidth: '5rem' }}></Column>
                                <Column body={(rowData: any) => <ActionBodyTemplate rowData={rowData} deleteStructure={deleteStructure} />} header="Action" style={{ minWidth: '5rem' }}></Column>
                            </DataTable>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default FolderStructure;
