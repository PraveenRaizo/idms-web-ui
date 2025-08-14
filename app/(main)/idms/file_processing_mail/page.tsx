'use client';
import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable, SortOrder } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { InputSwitch } from 'primereact/inputswitch';
import { Menu } from 'primereact/menu';
import { Toast } from 'primereact/toast';
import axios from 'axios';
import { showError, showInfo, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { commonService } from '@/app/helpers/common.service';
import IDMSLoader from '@/layout/IDMSLoader';
import { Checkbox } from 'primereact/checkbox';
import Loader from '@/app/(main)/utilities/Loader';
import { format, parse } from 'date-fns';
import { AppDispatch, useAppSelector } from '@/store/page';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { debounce } from '@/app/helpers/debounce';
import convertDateFormat from '../../utilities/DateConverter';
import { Tooltip } from 'primereact/tooltip';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedFileProgress, setTaskDetails } from '@/store/slices/user.slice';
import { Calendar } from 'primereact/calendar';
import { setCompletedFalse } from '@/store/slices/completion.Slice';
// import { clearFilters } from '@/store/slices/filtersSlice';
import { clearFiltersEmail } from '@/store/slices/email.filters.slice';
import { resetTaskState } from '@/store/slices/dashboard.filter.Slice';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const formatDate = (dateString: string) => format(new Date(dateString), 'MM-dd-yyyy HH:MM');

export default function FileProcessing() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();

    // const docId = useAppSelector((state: any) => state?.user?.taskdetails);
    const [searchValue, setSearchValue] = useState<string>('');

    const [selectedNotifications, setSelectedNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [filterVisible, setFilterVisible] = useState<boolean>(false);
    const [filetype, setFiletype] = useState<any>();
    const [expandedRows, setExpandedRows] = useState<any>(null);
    const pathname = usePathname();
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");

    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');

    const toast = useRef<Toast | null>(null);
    const [fileprocessingdata, setfileprocessingdata] = useState<any>([]);
    const [selectedValues, setSelectedValues] = useState<any>([]);
    const [filterdata, setFilterdata] = useState<any>();
    const [dates, setDates] = useState<any>(null);

    const [initialLoad, setInitialLoad] = useState<any>(true);
    const calendarRef = useRef<any>(null);
    const isCompleted = useAppSelector((state) => state.completion.isCompleted);
    // const reduxStartDate = useAppSelector((state) => state.filters.startDate);
    // const reduxEndDate = useAppSelector((state) => state.filters.endDate);
    // const reduxType = useAppSelector((state) => state.filters.type);
    const { startDateEmail, endDateEmail, type, source } = useSelector((state: any) => state.emailFilters || {});
    const reduxStartDate = useSelector((state: any) => state.task.start_date);
    const reduxEndDate = useSelector((state: any) => state.task.end_date);
    const reduxIsCompleted = useSelector((state: any) => state.task.is_Completed);
    useEffect(() => {
        if (reduxStartDate && reduxEndDate) {
            const startDate = new Date(reduxStartDate);
            const endDate = new Date(reduxEndDate);
            setDates([startDate, endDate]);
        }
    }, [reduxStartDate, reduxEndDate]);
    console.log('reduxIsCompleted', reduxStartDate);
    useEffect(() => {
        if (startDateEmail && endDateEmail) {
            const filter = {
                start_date: startDateEmail,
                end_date: endDateEmail
                // is_completed: false
            };
            const parsedStart = new Date(startDateEmail);
            const parsedEnd = new Date(endDateEmail);
            setDates([parsedStart, parsedEnd]);
            if (startDateEmail === null) {
                setFilterdata([]);
                setFilterVisible(false);
            }
        }
    }, [startDateEmail, endDateEmail]);
    useEffect(() => {
        if (reduxIsCompleted === false) {
            handleFilter();
            fetchFileProcessing();
            return;
        }
    }, [reduxIsCompleted]);

    interface ActionBodyTemplateProps {
        rowData: any;
    }

    useEffect(() => {
        return () => {
            dispatch(setCompletedFalse());
        };
    }, [isCompleted]);

    useEffect(() => {
        fetchFileProcessing();
    }, [dataPerPage, pageNo, sortBy, sortOrder, filterdata]);

    const fileType = [
        { name: 'DOCUMENT', id: 'document' },
        { name: 'FOLDER', id: 'folder' }
    ];
    const handleDateChange = (e: any) => {
        setDates(e.value);

        // Close when both start and end are selected
        if (e.value && e.value[0] && e.value[1]) {
            calendarRef.current?.hide?.();
        }
    };
    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };

    const convertToTreeData1 = (nodes: any) => {
        const leaf = (node: any) => {
            // If it's a folder and has no subfolders or if it's a folder under "Temp" directory
            // if (node?.folder_path?.includes('Temp') && node?.folder_name !== 'Temp') {
            //     return true; // Always true for 'Temp' folder path
            // }

            // If the node is a document and is marked as manual, make it a leaf
            // if (node?.entity_type === 'document' && node?.is_manual) {
            //     return true; // Always true if it's a document and manual
            // }

            // If it's a folder, check the sub folder count
            if (node?.entity_type === 'folder') {
                return node?.sub_folder_count === 0; // True if no subfolders, false if subfolders exist
            }

            return false; // Default case (in case other conditions don't apply)
        };

        return nodes.map((node: any) => {
            const children = node?.sub_folder ? convertToTreeData1(node?.sub_folder) : [];
            const files = node?.files
                ? node?.files.map((file: any) => ({
                      key: file.id,
                      label: file.folder_name,
                      icon: null,
                      data: file,
                      leaf: leaf(node) // Files (including documents) should always show an expand icon
                  }))
                : [];

            // Handle documents with pages
            const pages = node?.pages
                ? node?.pages.map((page: any) => ({
                      key: page.id,
                      label: page.page_name,
                      icon: null,
                      data: page,
                      leaf: true // Pages should not have an expand icon
                  }))
                : [];

            return {
                key: node.id,
                label: node.folder_name || node.page_name, // Use folder or page name
                icon: null,
                children: [...children, ...files, ...pages], // Include pages in children
                data: node,
                // leaf: (node?.entity_type === 'folder' && node?.sub_folder_count === 0) || node?.folder_path?.split('/')[0] === 'Temp'
                leaf: leaf(node)
            };
        });
    };

    const ActionBodyTemplateAttachment: React.FC<ActionBodyTemplateProps> = ({ rowData }) => {
        return (
            <>
                {rowData?.is_completed ? (
                    <Button type="button" className="z-3 ml-auto sm:ml-0" rounded text>
                        {' '}
                        <i
                            className="pi pi-check"
                            style={{
                                color: '#14cf14',
                                fontSize: '1.5rem', // increased font size
                                fontWeight: 'bold'
                            }}
                        ></i>{' '}
                    </Button>
                ) : rowData?.is_exception ? (
                    <>
                        <Button className="z-3 ml-auto sm:ml-0" rounded text>
                            <i
                                className="pi pi-times"
                                style={{
                                    fontSize: '1.3rem', // increased font size
                                    fontWeight: 'bold',
                                    color: '#FF0000'
                                }}
                            ></i>{' '}
                        </Button>
                        <Button
                            className="z-3 ml-auto sm:ml-0"
                            rounded
                            text
                            title="Retry"
                            onClick={() => {
                                RetryException(rowData?.temp_id);
                            }}
                        >
                            <i
                                className="pi pi-replay"
                                style={{
                                    fontSize: '1.3rem', // increased font size
                                    fontWeight: 'bold'
                                }}
                            ></i>
                        </Button>
                    </>
                ) : (
                    <Button type="button" className="z-3 ml-auto sm:ml-0" rounded text onClick={() => SyncSingleFile(rowData)}>
                        <i
                            className="pi pi-sync"
                            style={{
                                fontSize: '1.3rem', // increased font size
                                fontWeight: 'bold'
                            }}
                        ></i>{' '}
                    </Button>
                )}
            </>
        );
    };

    const ActionBodyTemplateMail: React.FC<ActionBodyTemplateProps> = ({ rowData }) => {
        return (
            <>
                {rowData?.is_completed ? (
                    <Button type="button" className="z-3 ml-auto sm:ml-0" rounded text>
                        {' '}
                        <i
                            className="pi pi-check"
                            style={{
                                color: '#14cf14',
                                fontSize: '1.5rem', // increased font size
                                fontWeight: 'bold'
                            }}
                        ></i>{' '}
                    </Button>
                ) : (
                    <Button type="button" className="z-3 ml-auto sm:ml-0" rounded text onClick={() => SyncSingleMail(rowData)}>
                        <i
                            className="pi pi-sync"
                            style={{
                                fontSize: '1.3rem', // increased font size
                                fontWeight: 'bold'
                            }}
                        ></i>{' '}
                    </Button>
                )}
            </>
        );
    };

    const SyncSingleMail = (rowData: any) => {
        setLoading(true);
        commonService
            .getServices(`/audit/outlook-mail/${rowData?.id}`)
            .then((res) => {
                setfileprocessingdata((prevData: any) => prevData.map((item: any) => (item.id === rowData.id ? { ...item, ...res.data } : item)));
                showSuccess(res?.message);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };

    const SyncSingleFile = (attachmentRow: any) => {
        setLoading(true);

        commonService
            .getServices(`/audit/mail-file-processing/${attachmentRow.id}`)
            .then((res) => {
                setfileprocessingdata((prevData: any[]) =>
                    prevData.map((item: any) => {
                        // Only update the row containing this attachment
                        if (!item.attachments?.some((a: any) => a.id === attachmentRow.id)) return item;

                        const updatedAttachments = item.attachments.map((a: any) => (a.id === attachmentRow.id ? { ...a, ...res.data } : a));

                        return { ...item, attachments: updatedAttachments };
                    })
                );
                showSuccess(res?.message);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };

    const fetchFileProcessing = async () => {
        setLoading(true);

        const body = {
            filter: filterdata
        };

        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),
            sort_by: String(sortBy),
            sort_order: String(sortOrder),
            search: searchValue || ''
        }).toString();

        const awaitPromise = commonService
            .postServiceWithParams(`/audit/outlook-mail/list`, body, queryParams)
            .then((res) => {
                setInitialLoad(false);
                setfileprocessingdata(res?.data?.results);
                setTotalRecords(res.data.pagination.total);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const onCheckboxChange = (e: any) => {
        const value = e.value;
        if (selectedValues.some((item: any) => item.id === value.id)) {
            setSelectedValues(selectedValues.filter((item: any) => item.id !== value.id));
        } else {
            setSelectedValues([...selectedValues, value]);
        }
    };

    const formatFieldLabel = (key: string): string => {
        const words = key.split('_');
        const capitalizedWords = words.map((word, index) => {
            if (index === 0) {
                // Capitalize first letter of first word
                return word.charAt(0).toUpperCase() + word.slice(1);
            }
            return word;
        });

        // Join with spaces
        return capitalizedWords.join(' ');
    };

    const onSelectionChange = (e: any) => {
        setSelectedNotifications(e.value);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
        dispatch(setTaskDetails(null));
    };

    const handleSearchKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const { key, target } = e;
        const value = (target as HTMLInputElement).value;

        // Check for Enter key or clearing search with Backspace/Delete
        if (key === 'Enter' || ((key === 'Backspace' || key === 'Delete') && value === '')) {
            setSearchValue(value);
            setPageNo(1);
        }
    };

    // Delete entity is not needed anymore!!!!!

    const deleteEntity = async (id: number) => {
        setLoading(true);

        const apiCallPromise = commonService
            .deleteService(`/entity-setting/${id}`)
            .then((res) => {
                showSuccess('Entity deleted successfully');
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    // const onGlobalFilterChange = (e: any) => {
    //     setGlobalFilterValue1(e.target.value);
    // };
    const sort = (e: any) => {
        setSortBy(e.sortField);
        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };
    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchFileProcessing();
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

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between align-items-center">
                <div className="flex flex-row">
                    <h5 className="mt-3">E-Mail Documents</h5>
                    <img src="/demo/images/documents/outlook.svg" alt="scan" className="ml-2 mt-2" style={{ height: '30px', width: '27px' }} title="E-Mail Documents" />
                </div>

                <div className="flex gap-3">
                    <Button
                        icon={filterdata ? 'pi pi-filter-slash' : 'pi pi-filter'}
                        outlined={filterdata ? false : true}
                        tooltip="Filter"
                        tooltipOptions={{
                            position: 'bottom'
                        }}
                        onClick={() => setFilterVisible(true)}
                    />
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText
                            value={searchValue}
                            onChange={handleChange}
                            //  onKeyUp={handleSearchKeyUp}
                            placeholder="Search by document name"
                            className="w-full"
                            title="Search by Document Name, E-Mail Code"
                        />
                    </span>
                    {/* <Button type="button" label="Create Entity" icon="pi pi-plus" outlined onClick={() => (checkPermission('edit_general_settings') ? createEntity() : showWarning("You don't have the required access to create"))} /> */}
                </div>
            </div>
        );
    };

    const header1 = renderHeader1();

    const DateTemplate = (rowData: any) => {
        return <p>{rowData?.created_at ? convertDateFormat(rowData?.created_at) : '-'}</p>;
    };

    const DateTemplateUpdatedAt = (rowData: any) => {
        return <p>{rowData?.updated_at ? convertDateFormat(rowData?.updated_at) : '-'}</p>;
    };

    const DateTemplateMailCaptured = (rowData: any) => {
        return <p>{rowData?.mail_captured_date ? convertDateFormat(rowData?.mail_captured_date) : '-'}</p>;
    };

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
                    <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '350px', textAlign: 'center' }}>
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

    const highlightText = (text: string) => {
        // Replace <b> tags with a span that has a yellow background
        const highlightedText = text?.replace(/<b>(.*?)<\/b>/g, '<span style="font-weight: bold;word-break: break-word; overflow-wrap: anywhere;">$1</span>');

        // Sanitize to prevent XSS attacks
        return highlightedText;
    };
    const handleFilter = () => {
        // Use redux values if they exist, else fallback to local
        const startDateStr = reduxStartDate || (dates ? new Date(dates[0]).toLocaleDateString('en-CA') : null);
        const endDateStr = reduxEndDate || (dates ? new Date(dates[1]).toLocaleDateString('en-CA') : null);

        const filter = {
            start_date: startDateStr,
            end_date: endDateStr,
            file_type: filetype?.id,
            ...(reduxIsCompleted === false && { is_completed: false })
            // add other filters if needed
        };

        setFilterdata(filter);
        setFilterVisible(false);
    };
    // const handleFilter = () => {
    //     const start_date = dates ? new Date(dates[0]) : null;
    //     const start_date_without_time = start_date ? start_date.toLocaleDateString('en-CA') : null;
    //     const end_date = dates ? new Date(dates[1]) : null;
    //     const end_date_without_time = end_date ? end_date.toLocaleDateString('en-CA') : null;
    //     const filter = {
    //         // group: {
    //         //     id: group || null
    //         // },
    //         // role: {
    //         //     id: selectedRole?.id || null
    //         // }
    //         start_date: dates ? start_date_without_time : null,
    //         end_date: dates ? end_date_without_time : null,
    //         file_type: filetype?.id,
    //         ...(isCompleted === 'IS_FALSE' && { is_completed: false })
    //         // is_active: statusname?.id ? (statusname?.id === 'active' ? true : false) : null
    //     };

    //     setFilterdata(filter);

    //     setFilterVisible(false);
    // };
    const clearFilter = () => {
        setFiletype(null);
        setDates(null);
        // setFilterVisible(false);
        setFilterdata(null);
        // dispatch(clearFiltersEmail());
        dispatch(resetTaskState());
    };
    // const ProcessStatusTemplate = (rowData: any) => {
    //     return (
    //         <>
    //             <div className="break-words whitespace-normal">
    //                 {/* <Tooltip target="[data-pr-tooltip]" /> */}
    //                 <p
    //                     // className="text-left font-bold overflow-hidden text-overflow-ellipsis white-space-nowrap max-w-20rem"

    //                     dangerouslySetInnerHTML={{ __html: highlightText(rowData.action) }}
    //                 />
    //             </div>
    //         </>
    //     );
    // };
    const ProcessStatusTemplate = (rowData: any) => {
        const actionText = rowData?.action?.toString().trim();
        const safeHtml = actionText ? highlightText(actionText) : '-';

        return (
            <div className="break-words whitespace-normal">
                <p dangerouslySetInnerHTML={{ __html: safeHtml }} />
            </div>
        );
    };

    const footer1 = renderFooter1();
    // const DocumentNameTemplate = (rowData: any) => {
    //     return (
    //         <>
    //             {rowData?.file_name?.length > 100 ? (
    //                 <>
    //                     {' '}
    //                     <Tooltip target="[data-pr-tooltip]" />
    //                     <p className="text-left  overflow-hidden text-overflow-ellipsis white-space-nowrap max-w-20rem" data-pr-tooltip={rowData?.file_name} data-pr-position="top">
    //                         {rowData?.file_name}
    //                     </p>
    //                 </>
    //             ) : (
    //                 <p>{rowData?.file_name}</p>
    //             )}
    //         </>
    //     );
    // };
    const DocumentNameTemplate = (rowData: any) => {
        return (
            <p className="text-left font-bold max-w-50rem overflow-hidden" style={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                {rowData?.file_name || '-'}
            </p>
        );
    };
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2 ">
            <i className="pi pi-filter text-primary text-xl"></i>
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
    const footerContent = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Reset" onClick={clearFilter}></Button>
            <Button className="flex-1" label="Apply" onClick={handleFilter}></Button>
        </div>
    );

    const RetryException = async (id: any) => {
        setLoading(true);

        // Start a 1-second delay timer
        const delay = new Promise((resolve) => setTimeout(resolve, 2000));

        try {
            const res = await axios.post(`${process?.env?.NEXT_PUBLIC_SCAN_URL}/prioritize-file-process`, { temp_id: id, is_mail: true });

            // Wait for at least 1 second
            await delay;

            setLoading(false);
            fetchFileProcessing();
            showSuccess(res?.data?.message);
        } catch (err: any) {
            // Wait for at least 1 second even if there’s an error
            await delay;

            setLoading(false);
            showError(err?.response?.data?.message);
        }
    };

    const handleEyeIconClick = (rowData: any) => {
        if (!checkPermission('view_temp') && !rowData?.file_number) {
            showWarning('You have no permission to view this file');
            return;
        }
        const body = { filter: {} };
        setLoading(true);
        commonService
            .postServiceWithParams('/folder/list/', body, {
                per_page: 50,
                page: 1,
                sort_order: 'desc',
                sort_by: 'created_at',
                search: rowData?.file_number ? rowData?.file_number : ''
            })
            .then((res: any) => {
                let matchedClaimData = res?.data?.results || [];

                if (!checkPermission('view_temp')) {
                    matchedClaimData = matchedClaimData.filter((item: any) => !item?.folder_name?.startsWith('Temp'));
                }

                if (matchedClaimData.length === 0) {
                    return;
                }

                const rowData1 = {
                    ...rowData,
                    file_number: rowData.is_completed && !rowData.file_number ? '' : rowData.file_number
                };

                const rootId = matchedClaimData[0].id;
                const matchedTempId = rowData1?.temp_id;

                commonService.getServices(`/folder/${rootId}/full-tree`).then((treeRes: any) => {
                    const expandedTreeData = convertToTreeData1([treeRes.data]);
                    const expandedRoot = expandedTreeData[0];
                    let matchedNode: any = null;
                    let parentKeys: string[] = [];
                    const findNodeByTempId = (node: any, path: string[] = []): boolean => {
                        if (node.data?.temp_id && node.data.temp_id === matchedTempId) {
                            matchedNode = node;
                            parentKeys = path;
                            return true;
                        }
                        if (node.children) {
                            for (const child of node.children) {
                                if (findNodeByTempId(child, [...path, node.key])) {
                                    return true;
                                }
                            }
                        }
                        return false;
                    };

                    findNodeByTempId(expandedRoot);

                    if (matchedNode != null) {
                        const newRow = {
                            ...rowData,
                            file_number: rowData.is_completed && !rowData.file_number ? '' : rowData.file_number
                        };
                        dispatch(setSelectedFileProgress(newRow));
                        router.push('/idms/documents');
                    } else {
                        setLoading(false);
                        showInfo('Selected file has been moved from this location');
                    }

                    // Open document if match found
                });
            })
            .catch((err) => {
                console.error('Error fetching data', err);
            });
    };

    const allowExpansion = (rowData: any) => {
        return rowData?.attachments?.length > 0;
    };

    const attachmentTemplate = (rowData: any) => {
        const attachments = rowData.attachments || [];

        return (
            <div className="p-3">
                {/* <h5>Attachments</h5> */}
                <DataTable value={attachments} responsiveLayout="scroll" className="p-datatable-sm">
                    {/* <Column field="file_processing_code" header="Document Code" body={(rowData) => rowData?.file_processing_code || '-'}></Column> */}
                    <Column field="file_name" header="Document Name" body={DocumentNameTemplate}></Column>
                    <Column field="file_number" body={(rowData) => rowData.file_number || '-'} header="File Number"></Column>
                    <Column field="page_count" header="Page Count"></Column>
                    {/* body={(rowData) => rowData.structure || '-'} */}
                    <Column field="file_type" body={(rowData) => rowData.file_type.charAt(0).toUpperCase() + rowData.file_type.slice(1) || '-'} header="Type"></Column>
                    {/* <Column body={DateTemplate} field="created_at" header="Created At" sortable></Column> */}
                    <Column field="created_at" body={DateTemplate} header="Created On" sortable></Column>
                    <Column field="action" header="Process Status" body={ProcessStatusTemplate}></Column>
                    <Column body={(rowData) => <ActionBodyTemplateAttachment rowData={rowData} />} header="Action" headerClassName="w-10rem" />
                    <Column
                        field="view"
                        header="View"
                        body={(rowData) => {
                            const isDisabled = !rowData.is_completed;

                            return (
                                <i
                                    className={`pi pi-eye ml-2 ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
                                    onClick={() => {
                                        if (!isDisabled) handleEyeIconClick(rowData);
                                    }}
                                />
                            );
                        }}
                    />
                </DataTable>
            </div>
        );
    };

    return (
        <>
            <Toast ref={toast} />
            {loading && <Loader />}
            <ConfirmDialog />

            {/* <Button label="Back To Settings" className="mb-2" link icon="pi pi-arrow-left" onClick={backToSettings} /> */}
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0">
                        <DataTable
                            value={fileprocessingdata}
                            expandedRows={expandedRows}
                            onRowToggle={(e) => setExpandedRows(e.data)}
                            rowExpansionTemplate={attachmentTemplate}
                            dataKey="id"
                            selectionMode={'multiple'}
                            selection={selectedNotifications}
                            onSelectionChange={onSelectionChange}
                            header={header1}
                            footer={footer1}
                            onSort={sort}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                            stripedRows
                        >
                            {/* <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column> */}
                            <Column expander={allowExpansion} style={{ width: '5rem' }} />
                            <Column field="mail_processing_code" header="E-Mail Code" body={(rowData) => rowData?.mail_processing_code || '-'}></Column>
                            {/* <Column field="file_name" header="Document Name" body={DocumentNameTemplate}></Column> */}
                            {/* <Column field="file_number" body={(rowData) => rowData.file_number || '-'} header="Claim Number"></Column> */}
                            {/* <Column field="page_count" header="Page Count"></Column> */}
                            {/* body={(rowData) => rowData.structure || '-'} */}
                            {/* <Column field="file_type" body={(rowData) => rowData.file_type.charAt(0).toUpperCase() + rowData.file_type.slice(1) || '-'} header="Type"></Column> */}
                            {/* <Column body={DateTemplate} field="created_at" header="Created At" sortable></Column> */}
                            <Column
                                field="subject"
                                header="Subject"
                                body={(rowData) => {
                                    const subject = rowData?.subject || '-';
                                    const maxLength = 30;
                                    const isLong = subject.length > maxLength;
                                    const displayText = isLong ? subject.slice(0, maxLength) + '...' : subject;

                                    return (
                                        <span title={subject} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'inline-block', maxWidth: '100%' }}>
                                            {displayText}
                                        </span>
                                    );
                                }}
                            />
                            <Column field="updated_at" body={DateTemplateUpdatedAt} header="Updated On" sortable></Column>
                            <Column field="mail_captured_date" body={DateTemplateMailCaptured} header="E-Mail Received Date" sortable></Column>
                            <Column field="sender" header="Sender" body={(rowData) => rowData?.sender || '-'}></Column>
                            <Column
                                field="recipients"
                                header="Recepients"
                                body={(rowData) => {
                                    const recipients = rowData?.recipients || [];
                                    const allRecipients = recipients.join(', ');
                                    const maxLength = 30;

                                    const truncated = allRecipients.length > maxLength ? allRecipients.substring(0, maxLength) + '...' : allRecipients;

                                    return <span title={allRecipients}>{truncated}</span>;
                                }}
                            ></Column>
                            <Column body={(rowData) => <ActionBodyTemplateMail rowData={rowData} />} header="Action" headerClassName="w-10rem" />
                            {/* <Column field="action" header="Process Status" body={ProcessStatusTemplate}></Column> */}
                            {/* <Column body={(rowData) => <ActionBodyTemplate rowData={rowData} />} header="Action" headerClassName="w-10rem" /> */}
                            {/* <Column
                                field="view"
                                header="View"
                                body={(rowData) => {
                                    const isDisabled = !rowData.is_completed;

                                    return (
                                        <i
                                            className={`pi pi-eye ml-2 ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
                                            onClick={() => {
                                                if (!isDisabled) handleEyeIconClick(rowData);
                                            }}
                                        />
                                    );
                                }}
                            /> */}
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
                        // clearFilter()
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
                        {/* <div className="field col-12">
                            <label className="text-900 font-semibold">File Type</label>
                            <Dropdown value={filetype} onChange={(e) => setFiletype(e.value)} options={fileType} optionLabel="name" placeholder="" className="w-full " />
                        </div> */}
                    </div>
                </Dialog>
            </div>
        </>
    );
}
