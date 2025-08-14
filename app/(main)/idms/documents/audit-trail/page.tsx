'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { Chips } from 'primereact/chips';
import { MultiSelect } from 'primereact/multiselect';
import { ProductService } from '@/demo/service/ProductService';
import { Demo } from '../../../../../types/demo';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import axios from 'axios';
import { getCookie } from '@/app/helpers/cookies';
import { format } from 'date-fns';
import convertDateFormat, { convertOnlyDateFormat, ExportFilesDateLocale } from '@/app/(main)/utilities/DateConverter';
import { useAppSelector } from '@/store/page';
import { useDispatch } from 'react-redux';
import { setPermissions } from '@/store/slices/user.slice';
import Loader from '@/app/(main)/utilities/Loader';
import { debounce } from '@/app/helpers/debounce';
import { Calendar } from 'primereact/calendar';
import { Nullable } from 'primereact/ts-helpers';
import { Tooltip } from 'primereact/tooltip';
// interface AuditList {
//     account_name: String;
//     object_type: String;
//     object: String;
//     created_at: String;
//     action: String;
// }

export default function AuditTrail() {
    const [showSearch, setShowSearch] = useState<boolean>(false);
    // const [products, setProducts] = useState<Demo.Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [auditList, setAuditList] = useState<any[]>([]);
    // const [searchValue, setSearchValue] = useState<string>('');
    const [visible, setVisible] = useState<boolean>(false);
    const [first, setFirst] = useState<number[]>([0, 0, 0]);
    const [rows, setRows] = useState([5, 10, 15]);
    const [goToPage, setGoToPage] = useState<number>();
    const [currentPage, setCurrentPage] = useState<number>(1);
    // const [pageInputTooltip, setPageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    // const [sort, setSort] = useState({ field: 'version', order: 'asc' });
    const [pageNo, setPageNo] = useState<number>(1);

    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [searchValue, setSearchValue] = useState('');
    const [markersId, setMarkersId] = useState('');
    const [page, setPage] = useState(1);
    // const [sortOrder, setSort] = useState<string>('DESC');
    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [dates, setDates] = useState<any>(null);
    const [audittype, setAuditType] = useState<any>();
    const [filterVisible, setFilterVisible] = useState<boolean>(false);
    const [filterdata, setFilterdata] = useState<any>();
    const router = useRouter();
    const searchParams = useSearchParams();
    const formatDate = (dateString: string) => format(new Date(dateString), 'MM-dd-yyyy');
    const calendarRef = useRef<any>(null);
    const auditDocId = searchParams.get('id');
    const tempId = searchParams.get('temp_id');
    const dispatch = useDispatch();

    const permission = useAppSelector((state: any) => state?.user?.permissions);
    const audittypeOptions = [
        { name: 'DOCUMENT', id: 'document' },
        { name: 'FOLDER', id: 'folder' },
        { name: 'LOGIN', id: 'login' },
        { name: 'MAIL', id: 'mail' },
        { name: 'GROUP', id: 'user group' },
        { name: 'ROLE', id: 'role' },
        { name: 'LOGOUT', id: 'logout' },
        { name: 'TASK', id: 'task' },
        { name: 'STEP', id: 'step' },
        { name: 'FILE MARKER', id: 'file marker' },
        { name: 'ENTITY SETTING', id: 'entity setting' },
        { name: 'FOLDER STRUCTURE', id: 'folder structure' },
        { name: 'MARKED PAGE', id: 'marked page' }
    ];
    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const documentsList = () => {
        router.push('/idms/documents');
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
        // setPageNo(1);
    };
    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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
    useEffect(() => {
        fetchList();
    }, [dataPerPage, pageNo, sortBy, sortOrder, filterdata]);

    // const onSort = (e: any) => {
    //     const sortField = e.sortField || 'created_at'; // Default to 'group_name' if undefined
    //     setSort({ field: sortField, order: e.sortOrder === 1 ? 'ASC' : 'DESC' });
    //     fetchList();
    // };

    const fetchList = async () => {
        setLoading(false);
        //   const body =
        //     {
        //         "filter": {
        //             "folderId": "0fba0ca5-0f81-429f-b45d-27004322e934"
        //         }
        //     }
        // const requestBody = {
        //     filter: {
        //         folderId: '15109075-59e9-4f32-bc8e-42f043ef900a'

        //     }
        // };
        const search = searchValue;
        const search_by = 'created_by.account_name';
        let body = {
            filter: { ...filterdata }
        };

        if ((auditDocId && auditDocId?.length > 0) || (tempId && tempId?.length > 0)) {
            body.filter.folderId = auditDocId;
            body.filter.temp_id = tempId;
        }

        const queryParams = {
            page: pageNo,
            per_page: dataPerPage,
            sort_by: String(sortBy),
            sort_order: String(sortOrder),
            // search_by: search_by,
            search: searchValue
        };
        setLoading(true);

        const awaitPromise = commonService
            .postServiceWithParams(`/audit/list`, body, queryParams)
            .then((res: any) => {
                const formattedResults = res?.data?.results;
                // ?.filter((item: any) => item?.created_at)
                // Exclude items with invalid or missing dates
                // ?.map((item: any) => ({
                //     ...item,
                //     created_by: {
                //         ...item.created_by,
                //         created_at: new Intl.DateTimeFormat('en-US', {
                //             year: 'numeric',
                //             month: 'long',
                //             day: 'numeric',
                //             hour: '2-digit',
                //             minute: '2-digit',
                //             second: '2-digit'
                //         }).format(new Date(item.created_by.created_at))
                //     }
                // }));

                setAuditList(formattedResults);

                // showSuccess(res?.message);
                // setAuditList(res.data.results || []);
                // setAuditList(formattedResults);
                // setMarkers(res?.data?.results);
                setInitialLoad(false);
                setTotalRecords(res?.data?.pagination?.total);
            })
            .catch((err: any) => {
                showError(err?.message);
            });
        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };
    const handleFilter = () => {
        if (!dates && !audittype) {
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
            start_date: dates ? formatDate(dates[0]) : null,
            end_date: dates ? formatDate(dates[1]) : null,
            audit_type: audittype?.id
            // is_active: statusname?.id ? (statusname?.id === 'active' ? true : false) : null
        };
        setFilterdata(filter);
        setFilterVisible(false);
    };
    const clearFilter = () => {
        setAuditType(null);
        setDates(null);
        // setFilterVisible(false);
        setFilterdata({});
    };
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchList();
            else {
                setPageNo(1);
                // setCurrentPage(1);
                setPageInput('1');
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchValue]);

    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Reset" onClick={clearFilter}></Button>
            <Button className="flex-1" label="Apply" onClick={handleFilter}></Button>
        </div>
    );

    // const customPostService = (url: string, data: any, options?: any) => {
    //     return commonService.postService(url, data, options?.responseType === 'blob');
    // };
    const customPostService = (url: string, data: any, options?: { responseType?: string }) => {
        return commonService.postService(url, data, options?.responseType === 'blob' ? true : undefined);
    };
    const handleDateChange = (e: any) => {
        setDates(e.value);

        // Close when both start and end are selected
        if (e.value && e.value[0] && e.value[1]) {
            calendarRef.current?.hide?.();
        }
    };
    const handleExport = async (type: any) => {
        let exportFilterdata = filterdata;
        if (auditDocId) {
            exportFilterdata = {
                ...exportFilterdata,
                folderId: auditDocId
            };
        }
        const body = {
            filter: exportFilterdata
        };

        // Define the correct API endpoint URL
        const apiEndpoint = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/audit/export?sort_by=${sortBy}&sort_order=${sortOrder}`; // Correct API endpoint
        setLoading(true);
        try {
            const jwtToken = getCookie('authToken');
            // Make both API calls in parallel for CSV and PDF
            const [csvResponse] = await Promise.all([
                axios.post(
                    apiEndpoint,
                    { ...body, format: type },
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
            if (type === 'csv') {
                downloadFile(csvResponse.data, `Export Audit Trail_${formattedDate}.xlsx`, 'text/csv');
            } else {
                downloadFile(csvResponse.data, `Export Audit Trail_${formattedDate}.pdf`, 'application/pdf');
            }

            // Download PDF file
            // downloadFile(pdfResponse.data, `export_${new Date().toISOString()}.pdf`, 'application/pdf');

            // showSuccess('CSV  downloaded successfully!');
        } catch (err) {
            showError('Failed to download files');
        } finally {
            setLoading(false);
        }
    };

    // await Promise.all([awaitPromise, delay(500)]);
    // setLoading(false);

    // const TeamBodyTemplate = (rowData: Demo.Product) => {
    //     return (
    //         <>
    //             <span className="p-column-title">User</span>
    //             {rowData.User}
    //         </>
    //     );
    // };
    // const CreatedByTemplate = (rowData: Demo.Product) => {
    //     return (
    //         <>
    //             <span className="p-column-title">Object Type</span>
    //             {rowData.ObjectType}
    //         </>
    //     );
    // };

    // const ModifiedByBodyTemplate = (rowData: Demo.Product) => {
    //     return (
    //         <>
    //             <span className="p-column-title">Object</span>
    //             {rowData.Object}
    //         </>
    //     );
    // };

    // const DateandTimeTemplate = (rowData: Demo.Product) => {
    //     return (
    //         <>
    //             <span className="p-column-title">Date and Time</span>
    //             {rowData.DateandTime}
    //         </>
    //     );
    // };

    // const actionTemplate = (rowData: Demo.Product) => {
    //     return (
    //         <>
    //             <span className="p-column-title">Action</span>
    //             {rowData.Actions}
    //         </>
    //     );
    // };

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

    const createdByTemplate = (rowData: any) => {
        return <>{rowData?.created_by?.account_name ? <p>{rowData?.created_by?.account_name}</p> : <p>System</p>}</>;
    };
    const DateTemplate = (rowData: any) => {
        return <p>{rowData?.created_at ? convertDateFormat(rowData.created_at) : '-'}</p>;
    };
    const highlightText = (text: string) => {
        // Replace <b> tags with a span that has a yellow background
        const highlightedText = text?.replace(/<b>(.*?)<\/b>/g, '<span style="font-weight: bold;">$1</span>');

        // Sanitize to prevent XSS attacks
        return highlightedText;
    };
    const ActionTemplate = (rowData: any) => {
        return <p dangerouslySetInnerHTML={{ __html: highlightText(rowData.action) }} />;
    };

    const renderFooter1 = () => {
        return (
            <div className="flex align-items-center justify-content-between flex-wrap">
                {auditList?.length > 0 ? (
                    <>
                        <Paginator template={template1} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                        <Paginator template={template2} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                        <Paginator template={template3} first={(pageNo - 1) * dataPerPage} rows={dataPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                    </>
                ) : (
                    <></>
                )}
            </div>
        );
    };
    const footer1 = renderFooter1();
    // const sort = (e: any) => {
    //     setSortBy(e.sortField);
    //     e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    // };

    const renderHeader1 = () => {
        return (
            <>
                <div className="flex justify-content-between align-items-center">
                    {/* <InputText placeholder="Enter Department Name" className='w-18rem' /> */}
                    {/* <h5>Audit Trail</h5> */}
                    <h5>
                        Audit Trail{' '}
                        <Tooltip
                            target=".header-title"
                            content={`View the detailed history of actions performed in the Document.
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
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    handleChange(e);
                                }}
                                // onKeyUp={onSearchKeyUp}
                                placeholder="Search by user"
                                className="w-full "
                            />
                        </span>
                        <Button
                            icon="pi pi-filter"
                            outlined={!filterdata || Object.keys(filterdata).length === 0}
                            tooltip="Filter"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            onClick={() => setFilterVisible(true)}
                        />
                        <Button type="button" outlined label="Export as xlsx" icon="pi pi-upload" onClick={() => (checkPermission('download_audit') ? handleExport('csv') : showWarning("You don't have the required access to download"))} />
                        <Button type="button" outlined label="Export as pdf" icon="pi pi-upload" onClick={() => (checkPermission('download_audit') ? handleExport('pdf') : showWarning("You don't have the required access to download"))} />
                    </div>
                </div>
            </>
        );
    };
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2 ">
            <i className="pi pi-filter text-primary text-xl"></i>
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
    const header1 = renderHeader1();

    return (
        <>
            {loading && <Loader />}
            <Button className="mb-2 ml-4 " label="Back To Document" link icon="pi pi-arrow-left" onClick={documentsList} />
            <div className="p-4 ">
                <div className="grid ">
                    <div className="col-12 ">
                        <div className="card p-0 mx-2  ">
                            <DataTable
                                stripedRows
                                value={auditList}
                                paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                                currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
                                rowsPerPageOptions={[5, 10, 25]}
                                // paginator={false}
                                // totalRecords={auditList.length}
                                dataKey="id"
                                // responsiveLayout="scroll"
                                rows={dataPerPage}
                                onPage={onPageChange}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                                // sortField={sort.field}
                                // sortOrder={sort.order === 'DESC' ? -1 : 1}
                                // onSort={onSort}
                                onSort={sort}
                                sortField={sortBy}
                                sortOrder={sortOrder === 'ASC' ? 1 : -1}
                                first={pageNo}
                                header={header1}
                                footer={footer1}

                                // tableStyle={{ minWidth: '50rem', minHeight: '30rem' }}
                            >
                                <Column header="User" body={createdByTemplate} style={{ minWidth: '10rem' }} className="font-bold" />
                                <Column header="Object Type" field="audit_type" dataType="date" body={(rowData) => rowData?.audit_type?.charAt(0).toUpperCase() + rowData.audit_type.slice(1) || '-'} style={{ minWidth: '10rem' }} />
                                {/* <Column header="Object" field="" style={{ minWidth: '10rem', height: '5rem' }} sortable /> */}
                                <Column header="Date & Time" field="created_at" body={DateTemplate} style={{ minWidth: '10rem' }} sortable />
                                <Column header="File Number" field="file_number" body={(rowData) => rowData?.file_number || '-'} style={{ minWidth: '10rem' }} />
                                <Column header="Folder/Document Name" field="folder_name" body={(rowData) => rowData?.folder_name || '-'} style={{ minWidth: '15rem' }} />
                                <Column header="Actions" field="action" body={ActionTemplate} style={{ minWidth: '15rem' }} />
                            </DataTable>
                        </div>
                    </div>

                    <Dialog
                        visible={filterVisible}
                        draggable={false}
                        modal
                        header={filterHeaderElement}
                        footer={footerContent}
                        className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3 lg:h-32rem"
                        onHide={() => {
                            if (!filterVisible) return;
                            clearFilter();
                            setFilterVisible(false);
                        }}
                    >
                        <div className="p-fluid formgrid grid">
                            <div className="field col-12">
                                <label className="text-900 font-semibold">Date Range</label>
                                <Calendar ref={calendarRef} value={dates} onChange={handleDateChange} selectionMode="range" readOnlyInput maxDate={new Date()} />
                            </div>
                            {/* <div className="field col-12">
                                <label className="text-900 font-semibold">Audit Type</label>
                                <Calendar ref={calendarRef} value={dates} onChange={handleDateChange} selectionMode="range" readOnlyInput />
                            </div> */}
                            <div className="field col-12">
                                <label className="text-900 font-semibold">Object Type</label>
                                <Dropdown value={audittype} onChange={(e) => setAuditType(e.value)} options={audittypeOptions} optionLabel="name" placeholder="" className="w-full " />
                            </div>
                        </div>
                    </Dialog>
                </div>
            </div>
        </>
    );
}
