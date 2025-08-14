import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showWarning } from '@/app/helpers/toast.helpers';
import useForm from '@/app/hooks/useForm';
import { DocumentPageAdvancedFileSearchValidation } from '@/app/hooks/validateRules';
import IDMSLoader from '@/layout/IDMSLoader';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { TabPanel, TabView } from 'primereact/tabview';
import { Tooltip } from 'primereact/tooltip';
import { classNames } from 'primereact/utils';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MultiSelect } from 'primereact/multiselect';
import { ColorPicker } from 'primereact/colorpicker';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { ProgressSpinner } from 'primereact/progressspinner';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface fileMarksOptions {
    id: string;
    marker_label: string;
    color: string;
}
interface DocumentList {
    id: string;
    name: string;
}

interface FolderList {
    id: string;
    name: string;
}
const SearchDialog = ({ setSearchVisible, onSearchResult }: any) => {
    const [filetype, setFileType] = useState<{ id: string; name: string }>();
    const [documenttype, setDocumentType] = useState<any>();
    // const [foldertype, setFolderType] = useState<{ id: string; name: string }>();
    const [foldertype, setFolderType] = useState<any>();

    const [fileTypeOptions, setFileTypeOptions] = useState<any[]>();
    // const [fileMarksOptions,setFileMarksOptions]=useState<fileMarksOptions>({id:"",marker_label:""});
    const [fileMarksOptions, setFileMarksOptions] = useState<fileMarksOptions[]>([]);
    const [selectedFileMark, setSelectedFileMark] = useState<any[]>([]);
    const [fileSearchResults, setFileSearchResults] = useState<any>();
    const [filenumber, setFileNumber] = useState('');
    const [filename, setFileName] = useState('');
    const [showFileSearchTable, setShowFileSearchTable] = useState<boolean>(false);
    const [selectedRowsFileSearch, setSelectedRowsFileSearch] = useState<any[]>([]);
    const [selectedRowsFolderSearch, setSelectedRowsFolderSearch] = useState<any[]>([]);
    const [selectedRowsDocSearch, setSelectedRowsDocSearch] = useState<any[]>([]);
    const [activeTabIndex, setActiveTabIndex] = useState(0);
    // const [foldertype, setFolderType] = useState<string>('');
    const [folderdescription, setFolderDescription] = useState<string>('');
    const [showFolderSearchTable, setShowFolderSearchTable] = useState<boolean>(false);
    const [folderSearchResults, setFolderSearchResults] = useState<any>();
    const [showDocSearchTable, setShowDocSearchTable] = useState<boolean>(false);
    const [docSearchResults, setDocSearchResults] = useState<any[]>([]);
    const [doctype, setDocType] = useState('');
    const [docdescription, setDocDescription] = useState('');
    const [documentOptions, setDocumentOptions] = useState<DocumentList[]>([]);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [folderOptions, setFolderOptions] = useState<FolderList[]>([]);
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [pageNoFile, setPageNoFile] = useState<number>(1);
    const [dataPerPageFile, setDataPerPageFile] = useState<number>(5);
    const [totalRecordsFile, setTotalRecordsFile] = useState<number>(5);
    const [pageInputFile, setPageInputFile] = useState<string>(`${pageNoFile}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");

    const [pageNoFolder, setPageNoFolder] = useState<number>(1);
    const [dataPerPageFolder, setDataPerPageFolder] = useState<number>(5);
    const [totalRecordsFolder, setTotalRecordsFolder] = useState<number>(5);
    const [pageInputFolder, setPageInputFolder] = useState<string>(`${pageNoFolder}`);

    const [pageNoDoc, setPageNoDoc] = useState<number>(1);
    const [dataPerPageDoc, setDataPerPageDoc] = useState<number>(5);
    const [totalRecordsDoc, setTotalRecordsDoc] = useState<number>(5);
    const [pageInputDoc, setPageInputDoc] = useState<string>(`${pageNoDoc}`);
    const [modifieddates, setModifiedDates] = useState<any>(null);
    const [captureddates, setCapturedDates] = useState<any>(null);

    const [taskcreateddate, setTaskCreatedDate] = useState<any>();
    const [text, setText] = useState<any>();
    const [loading, setLoading] = useState<boolean>();

    const [err, setErr] = useState<any>('');
    const [search, setSearch] = useState<any>('');
    const calendarRef = useRef<Calendar>(null);
    const capturedcalendarRef = useRef<Calendar>(null);
    const initiatedcalendarRef = useRef<Calendar>(null);

    const [fileMarkPage, setFileMarkPage] = useState(1);
    const [hasMoreFileMarks, setHasMoreFileMarks] = useState(true);
    const [loadingScroll, setLoadingScroll] = useState(false);
    const [totalPagesScroll, setTotalPagesScroll] = useState(0);
    const [totalScroll, setTotalScroll] = useState(0);
    const router = useRouter();
    const multiSelectRef = useRef<any>(null);
    const FolderListOptions = (folderOptions || []).map((doc: any) => ({
        label: doc.name,
        value: doc.id
    }));
    const DocumentOptions = (documentOptions || []).map((doc: any) => ({
        label: doc.name,
        value: doc.name
    }));

    const defaultDocument = {
        name: 'No Fault',
        id: 'No_fault'
    };

    const defaultFileType = {
        name: 'All File Types',
        id: 'All_fileType'
    };

    const FileHeaderTemplate = (options: any) => {
        return (
            <div
                className={`flex align-items-center gap-2 p-3`}
                style={{
                    cursor: 'pointer',
                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                    color: options.selected ? 'var(--primary-color)' : ''
                }}
                onClick={options.onClick}
            >
                <span className="font-bold white-space-nowrap">File</span>
            </div>
        );
    };
    const FolderHeaderTemplate = (options: any) => {
        return (
            <div
                className={`flex align-items-center gap-2 p-3`}
                style={{
                    cursor: 'pointer',
                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                    color: options.selected ? 'var(--primary-color)' : ''
                }}
                onClick={options.onClick}
            >
                <span className="font-bold white-space-nowrap">Folder</span>
            </div>
        );
    };
    const DocumentHeaderTemplate = (options: any) => {
        return (
            <div
                className={`flex align-items-center gap-2 p-3`}
                style={{
                    cursor: 'pointer',
                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                    color: options.selected ? 'var(--primary-color)' : ''
                }}
                onClick={options.onClick}
            >
                <span className="font-bold white-space-nowrap">Document</span>
            </div>
        );
    };
    const TaskHeaderTemplate = (options: any) => {
        return (
            <div
                className={`flex align-items-center gap-2 p-3`}
                style={{
                    cursor: 'pointer',
                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                    color: options.selected ? 'var(--primary-color)' : ''
                }}
                onClick={options.onClick}
            >
                <span className="font-bold white-space-nowrap">Task</span>
            </div>
        );
    };
    const TextHeaderTemplate = (options: any) => {
        return (
            <div
                className={`flex align-items-center gap-2 p-3`}
                style={{
                    cursor: 'pointer',
                    borderBottom: options.selected ? '2px solid var(--primary-color)' : 'none',
                    color: options.selected ? 'var(--primary-color)' : ''
                }}
                onClick={options.onClick}
            >
                <span className="font-bold white-space-nowrap">Text</span>
            </div>
        );
    };

    // const fileTypes = [
    //     { label: 'Claim', value: 'claim' },
    //     { label: 'Expense/Draft/Check', value: 'expense' },
    //     { label: 'No Coverage Claim', value: 'no_coverage' },
    //     { label: 'Underwriting', value: 'underwriting' },
    //     { label: 'Claim Count', value: 'claim_count' },
    //     { label: 'DFS', value: 'dfs' }
    // ];

    const completeTheSearch = async () => {
        // Extract IDs from the respective arrays
        const fileIds = selectedRowsFileSearch.map((item) => item.id); // Replace 'id' with the correct key for the ID in your object
        const folderIds = selectedRowsFolderSearch.map((item) => item.id);
        const docIds = selectedRowsDocSearch.map((item) => item.id);

        const body: any = {
            filter: {
                folder_ids: {}
            }
        };

        if (activeTabIndex === 0) {
            body.filter.folder_ids = fileIds;
        } else if (activeTabIndex === 1) {
            body.filter.folder_ids = folderIds;
        } else if (activeTabIndex === 2) {
            body.filter.folder_ids = docIds;
        }

        setLoading(true);
        const apiCallPromise = commonService
            .postServiceWithParams(`/folder/list`, body, {})
            .then((res) => {
                onSearchResult(res?.data.results);
                setSearchVisible(false);
            })
            .catch((error) => {
                showError(error?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    useEffect(() => {
        if (Array.isArray(modifieddates) && modifieddates[0] && modifieddates[1]) {
            calendarRef?.current?.hide();
        }
        if (Array.isArray(captureddates) && captureddates[0] && captureddates[1]) {
            capturedcalendarRef?.current?.hide();
        }
        if (Array.isArray(taskcreateddate) && taskcreateddate[0] && taskcreateddate[1]) {
            initiatedcalendarRef?.current?.hide();
        }
    }, [modifieddates, captureddates, taskcreateddate]);

    useEffect(() => {
        getFileTypes();
        fetchFileMarks();
        fetchDocumentOptions();
    }, [setSearchVisible]);

    const filterObject = (obj: any): any => {
        // Filter the object by keeping only keys with non-empty values
        const filteredObj = Object.entries(obj).reduce((acc, [key, value]) => {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                // Recursively filter nested objects
                const nested = filterObject(value);
                if (Object.keys(nested).length > 0) {
                    acc[key] = nested; // Only add non-empty nested objects
                }
            } else if (value !== '' && value !== undefined && value !== null) {
                // Keep primitive values that are not empty
                acc[key] = value;
            }
            return acc;
        }, {} as any);

        return filteredObj;
    };

    const handleFileSearch = async (pageNo: number, perPageData: number) => {
        const file: any = {};
        if (filetype?.id !== 'All_fileType') file.folder_type = filetype?.id;

        if (filenumber) file.file_number = filenumber;
        if (filename) file.insured_name = filename;
        if (selectedFileMark?.length) {
            file.file_marks = selectedFileMark.map((mark: any) => mark.id); // Extract only IDs
        }
        const body = {
            filter: {
                // file: {
                //     start_date: '',
                //     end_date: '',
                //     department: '',
                //     folder_type: filetype?.id,
                //     file_number: filenumber,
                //     folder_name: filename
                // }
                file
            }
        };

        // const filteredBody = filterObject(body);

        // if (!filteredBody?.filter?.file) {
        //     filteredBody.filter = { file: {} };
        // }

        const params = {
            per_page: perPageData,
            page: pageNo,
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        setLoading(true);

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder/advance-search/list`, body, params)
            .then((res) => {
                setFileSearchResults(res?.data.results);
                setShowFileSearchTable(true);
                setTotalRecordsFile(res?.data.pagination.total);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    const handleFolderSearch = async (pageNo: number, perPageData: number) => {
        let filterData: any = {};
        // const folder_type: any = FolderListOptions?.filter((item: any) => item?.value === foldertype);
        // const data = folder_type[0]?.label;
        if (foldertype) filterData.file_type = foldertype;

        if (folderdescription) filterData.file_desc = folderdescription;

        const isEmptyObject = (obj: any) => {
            return Object.keys(obj).length === 0;
        };

        if (isEmptyObject(filterData)) {
            showError('Please enter atleast one search input');
            return;
        }
        // const file = filterData;

        const body = {
            filter: {
                ...filterData
            }
        };

        // const filteredBody = filterObject(body);
        // if (!filteredBody?.filter?.file_type && !filteredBody?.filter?.file_desc) {
        //     filteredBody.filter = { file: {} };
        // }

        const params = {
            per_page: perPageData,
            page: pageNo,
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        setLoading(true);

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder/advance-search/list`, body, params)
            .then((res) => {
                // onSearchResult(res?.data);
                setFolderSearchResults(res?.data.results);
                setShowFolderSearchTable(true);
                setTotalRecordsFolder(res?.data.pagination.total);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    useEffect(() => {
        // Fetch folder options for dropdown
        const fetchFolderOptions = async () => {
            setLoading(true);
            const body = {
                entity_type: 'folder'
            };

            const awaitPromise = commonService
                .postService(`/entity-setting/list-all-name`, body)
                .then((res) => {
                    // // Extract only the name from res.data.results
                    // const formattedOptions = res.data.data.map((doc: any) => ({
                    //     label: doc.name, // Display name in dropdown
                    //     value: doc.name // Store name in state
                    // }));

                    // setDocumentOptions(formattedOptions);
                    setFolderOptions(res?.data);
                })
                .catch((err: any) => {
                    showError(err?.message);
                });

            await Promise.all([awaitPromise, delay(500)]);
            setLoading(false);
        };

        fetchFolderOptions();
    }, []);

    // Fetch document options for dropdown
    const fetchDocumentOptions = async () => {
        setLoading(true);
        const body = {
            entity_type: 'document'
        };

        const awaitPromise = commonService
            .postService(`/entity-setting/list-all-name`, body)
            .then((res) => {
                setDocumentOptions([...res?.data]);

                // setDocumentType(defaultDocument);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const handleDocSearch = async (pageNo: number, perPageData: number) => {
        const file: any = {};

        // const file: any = {};
        // if (documenttype?.id !== 'No_fault') file.doc_type = documenttype?.id;
        // if (documenttype) file.doc_type = documenttype?.id;
        // const document_type: any = DocumentOptions?.filter((item: any) => item?.value === documenttype);
        // const data = document_type[0]?.label;
        if (documenttype) file.doc_type = documenttype;
        if (docdescription) file.doc_desc = docdescription;
        if (captureddates) file.captured_date = formatdate(captureddates);
        if (modifieddates) file.updated_at = formatdate(modifieddates);

        const isEmptyObject = (obj: any) => {
            return Object.keys(obj).length === 0;
        };

        if (isEmptyObject(file)) {
            showError('Please enter atleast one search input');
            return;
        }

        const body = {
            filter: {
                ...file
            }
            // {
            //     doc_type: foldertype,
            //     doc_desc: folderdescription,
            //     captured_date: captureddates,
            //     updated_at: modifieddates
            // }
        };

        // const filteredBody = filterObject(body);
        // if (Object.keys(filteredBody).length === 0) {
        //     filteredBody.filter = { file: {} };
        // }

        const params = {
            per_page: perPageData,
            page: pageNo,
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        setLoading(true);

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder/advance-search/list`, body, params)
            .then((res) => {
                // onSearchResult(res?.data);
                setDocSearchResults(res?.data.results);
                setShowDocSearchTable(true);
                setTotalRecordsDoc(res?.data.pagination.total);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    const getFileTypes = async () => {
        setLoading(true);
        const params = {
            per_page: 0,
            page: 1,
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder-type/list`, params, {})
            .then((res) => {
                setFileTypeOptions([defaultFileType, ...res?.data?.results]);
                setFileType(defaultFileType);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };
    useEffect(() => {
        fetchFileMarks(1);
    }, []);
    const fileMarkPageRef = useRef(1);
    const loadedPages = useRef<Set<number>>(new Set());

    const fetchFileMarks = async (page?: any, searchTerm?: any) => {
        // if (!page || loadingScroll || loadedPages.current.has(page)) {
        //     return;
        // }

        loadedPages.current.add(page);
        setLoadingScroll(true);

        const params = {
            per_page: 10,
            page: page,
            sort_order: 'desc',
            sort_by: 'created_at',
            search: searchTerm ? searchTerm : ''
        };

        try {
            const res = await commonService.postServiceWithParams(`/file-marks/list`, {}, params);
            const newMarks = (res?.data?.results || []).map((item: any) => ({
                id: item.id,
                label: item.marker_label,
                color: item.marker_color
            }));

            setTotalPagesScroll(res?.data?.pagination?.total);

            setFileMarksOptions((prev) => {
                const merged = [...prev, ...newMarks];
                return merged.filter((item, index, self) => index === self.findIndex((t) => t.id === item.id));
            });

            fileMarkPageRef.current = page;
            setLoadingScroll(false); // ✅ keep track of latest page
        } catch (err: any) {
            showError(err.message);
        }

        setLoadingScroll(false);
    };

    const handleLazyLoad = (event: any) => {
        const { first } = event;
        const pageSize = 10;
        const pageToLoad = Math.floor(first / pageSize) + 1;

        if (pageToLoad <= 0 || !hasMoreFileMarks || loadingScroll) return;
        if (pageToLoad <= fileMarkPageRef.current) {
            fetchFileMarks(pageToLoad + 1);
        }
    };

    const tableFooter = (
        <div className="flex justify-content-end gap-2">
            <Button className="text-center">Add</Button>
        </div>
    );

    const showSearchResultTable = () => {
        // Unified pagination variables based on activeTableIndex
        const getPaginationState = () => {
            if (activeTabIndex === 0) {
                return {
                    pageNo: pageNoFile,
                    setPageNo: setPageNoFile,
                    dataPerPage: dataPerPageFile,
                    setDataPerPage: setDataPerPageFile,
                    totalRecords: totalRecordsFile,
                    pageInput: pageInputFile,
                    setPageInput: setPageInputFile,
                    handleSearch: handleFileSearch
                };
            } else if (activeTabIndex === 1) {
                return {
                    pageNo: pageNoFolder,
                    setPageNo: setPageNoFolder,
                    dataPerPage: dataPerPageFolder,
                    setDataPerPage: setDataPerPageFolder,
                    totalRecords: totalRecordsFolder,
                    pageInput: pageInputFolder,
                    setPageInput: setPageInputFolder,
                    handleSearch: handleFolderSearch
                };
            } else if (activeTabIndex === 2) {
                return {
                    pageNo: pageNoDoc,
                    setPageNo: setPageNoDoc,
                    dataPerPage: dataPerPageDoc,
                    setDataPerPage: setDataPerPageDoc,
                    totalRecords: totalRecordsDoc,
                    pageInput: pageInputDoc,
                    setPageInput: setPageInputDoc,
                    handleSearch: handleDocSearch
                };
            } else if (activeTabIndex === 3) {
                return {
                    pageNo: pageNoDoc,
                    setPageNo: setPageNoDoc,
                    dataPerPage: dataPerPageDoc,
                    setDataPerPage: setDataPerPageDoc,
                    totalRecords: totalRecordsDoc,
                    pageInput: pageInputDoc,
                    setPageInput: setPageInputDoc,
                    handleSearch: handleDocSearch
                };
            }
            throw new Error('Invalid activeTableIndex');
        };

        const { pageNo, setPageNo, dataPerPage, setDataPerPage, totalRecords, pageInput, setPageInput, handleSearch } = getPaginationState();

        const onPageChange = (event: any) => {
            const pageno = Math.floor(event.first / event.rows) + 1;
            const dataperpage = event.rows;
            setPageNo(pageno);
            setDataPerPage(dataperpage);
            handleSearch(pageno, dataperpage);
        };

        const onPageDataCountChange = (e: any) => {
            setDataPerPage(e.value);
            setPageNo(1);
            handleSearch(1, e.value);
        };

        const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
                const page = parseInt(pageInput, 10);
                if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                    setPageNo(page);
                    handleSearch(page, dataPerPage);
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
                                onPageDataCountChange(e);
                            }}
                        />
                    </div>
                );
            }
        };

        const template2 = {
            layout: 'CurrentPageReport',
            CurrentPageReport: (options: PaginatorCurrentPageReportOptions) => {
                return (
                    <div>
                        <span style={{ color: 'var(--text-color)', userSelect: 'none', width: '120px', textAlign: 'center' }}>
                            Showing {options.first} - {options.last} of {options.totalRecords}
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

        const CompleteSearch = () => {
            return (
                <div className="flex justify-content-end">
                    <Button
                        className=" flex border-round mr-4 mt-3"
                        onClick={completeTheSearch}
                        disabled={selectedRowsFileSearch.length === 0 && selectedRowsFolderSearch.length === 0 && selectedRowsDocSearch.length === 0}
                        style={{
                            opacity: selectedRowsFileSearch.length === 0 && selectedRowsFolderSearch.length === 0 && selectedRowsDocSearch.length === 0 ? 0.4 : 1,
                            filter: selectedRowsFileSearch.length === 0 && selectedRowsFolderSearch.length === 0 && selectedRowsDocSearch.length === 0 ? 'grayscale(100%)' : 'none',
                            backgroundColor: selectedRowsFileSearch.length === 0 && selectedRowsFolderSearch.length === 0 && selectedRowsDocSearch.length === 0 ? '#f0f0f0' : '',
                            color: selectedRowsFileSearch.length === 0 && selectedRowsFolderSearch.length === 0 && selectedRowsDocSearch.length === 0 ? '#888' : ''
                        }}
                    >
                        Add
                    </Button>
                </div>
            );
        };

        return (
            <>
                {showFileSearchTable && activeTabIndex === 0 && (
                    <>
                        <div className="card p-0 mt-5">
                            <DataTable
                                className="w-full"
                                value={fileSearchResults}
                                selection={selectedRowsFileSearch}
                                onSelectionChange={(e) => setSelectedRowsFileSearch(e.value)}
                                footer={footer1}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            >
                                <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                                <Column field="folder_name" header="File Name" />
                                <Column field="folder_path" header="File Path" />
                                <Column field="file_number" header="Claim Number" />
                            </DataTable>
                        </div>
                        {CompleteSearch()}
                    </>
                )}
                {showFolderSearchTable && activeTabIndex === 1 && (
                    <>
                        <div className="card p-0 mt-5">
                            <DataTable
                                className="w-full"
                                value={folderSearchResults}
                                selection={selectedRowsFolderSearch}
                                onSelectionChange={(e) => setSelectedRowsFolderSearch(e.value)}
                                footer={footer1}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            >
                                <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                                <Column field="folder_name" header="File Name" />
                                <Column field="folder_path" header="File Path" />
                                <Column field="file_number" header="Claim Number" />
                            </DataTable>
                        </div>
                        {CompleteSearch()}
                    </>
                )}
                {showDocSearchTable && activeTabIndex === 2 && (
                    <>
                        <div className="card p-0 mt-5">
                            <DataTable
                                className="w-full"
                                value={docSearchResults}
                                selection={selectedRowsDocSearch}
                                onSelectionChange={(e) => setSelectedRowsDocSearch(e.value)}
                                footer={footer1}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            >
                                <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                                <Column field="folder_name" header="File Name" />
                                <Column field="folder_path" header="File Path" />
                                <Column field="file_number" header="Claim Number" />
                            </DataTable>
                        </div>
                        {CompleteSearch()}
                    </>
                )}
            </>
        );
    };

    const onColorChange = (newColor: any, selectedOption: any) => {
        setFileMarksOptions((prevOptions) => prevOptions.map((option) => (option.id === selectedOption.id ? { ...option, color: newColor } : option)));
    };

    const fileMarksTemplate = (option: any) => {
        return (
            <div className="flex items-center gap-2">
                <ColorPicker value={option.color} onChange={(e) => onColorChange(e.value, option)} />
                <span>{option.label}</span>
            </div>
        );
    };

    const SubmitSearch = () => {
        if (!text) {
            // showError('Please enter the text to continue');

            setErr('Please enter the text to continue');
            showError('Please enter the search input');
            return;
        } else {
            localStorage.setItem('searchtext', JSON.stringify(text));
            router.push('/idms/documents/search');
        }
    };
    const formatdate = (date: Date) => {
        if (!date) return '';
        const month = ('0' + (date.getMonth() + 1)).slice(-2);
        const day = ('0' + date.getDate()).slice(-2);
        const year = date.getFullYear();
        return `${year}-${month}-${day}`;
    };
    return (
        <div>
            {loading && <Loader />}

            <TabView activeIndex={activeTabIndex} onTabChange={(e) => setActiveTabIndex(e.index)}>
                <TabPanel headerTemplate={FileHeaderTemplate}>
                    {/* <TaskList taskList={unAssigned} title="Unassigned"></TaskList> */}
                    <div className="flex flex-column gap-3">
                        <div className="flex flex-column gap-2">
                            <label htmlFor="filetype">File Type</label>
                            <Dropdown value={filetype} onChange={(e) => setFileType(e.value)} options={fileTypeOptions} placeholder="" id="filetype" optionLabel="name" showClear />
                        </div>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="filenumber">File Number</label>

                            <InputText placeholder="" className="border-round" value={filenumber} onChange={(e) => setFileNumber(e.target.value)} id="filenumber" />
                        </div>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="filename">File Name</label>

                            <InputText placeholder="" className="border-round" value={filename} onChange={(e) => setFileName(e.target.value)} id="filename" />
                        </div>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="filetype">File Marks</label>
                            {/* <Dropdown value={selectedFileMark}  onChange={(e) => setSelectedFileMark(e.value)}  options={fileMarksOptions} placeholder="select a file mark"   /> */}
                            <MultiSelect
                                value={selectedFileMark}
                                onChange={(e) => setSelectedFileMark(e.value)}
                                options={fileMarksOptions}
                                optionLabel="label"
                                itemTemplate={fileMarksTemplate}
                                display="chip"
                                placeholder="Select File Marks"
                                maxSelectedLabels={3}
                                className="w-full"
                                virtualScrollerOptions={{
                                    itemSize: 42,
                                    lazy: true,
                                    onLazyLoad: handleLazyLoad,
                                    delay: 200,
                                    showLoader: loadingScroll
                                }}
                                onFilter={(e) => {
                                    if (e?.filter.length > 1) {
                                        fetchFileMarks(1, e?.filter);
                                    } else {
                                        fetchFileMarks(1, '');
                                    }
                                }}
                                filter
                            />
                            {/* {loadingScroll && <ProgressSpinner/>} */}
                        </div>
                        {/* <div className="flex flex-column gap-2">
                            <label htmlFor="notekeyword">Note Keyword</label>

                            <InputText placeholder="" className="border-round" value={note} onChange={(e) => setNote(e.target.value)} id="notekeyword" />
                        </div> */}
                    </div>
                    {/* {
                        <div className="flex justify-content-end mr-3 text-red-500">
                            {' '}
                            <small id="username-help">{err}</small>
                        </div>
                    } */}
                    <div className="flex justify-content-end">
                        <Button
                            className=" flex border-round mr-4 mt-3"
                            onClick={() => {
                                handleFileSearch(pageNoFile, dataPerPageFile);
                            }}
                        >
                            Search
                        </Button>
                    </div>
                    {showSearchResultTable()}
                </TabPanel>
                <TabPanel headerTemplate={FolderHeaderTemplate}>
                    <div className="flex flex-column gap-3">
                        <div className="flex flex-column gap-2">
                            <label htmlFor="foldertype">Folder Type</label>

                            {/* <Dropdown value={foldertype} onChange={(e) => setFolderType(e.value)} options={folderTypes} optionLabel="label" placeholder="" id="foldertype" /> */}
                            <InputText placeholder="" className="border-round" value={foldertype} onChange={(e) => setFolderType(e.target.value)} id="foldertype" />
                            {/* <Dropdown
                                id="foldertype"
                                value={foldertype}
                                options={FolderListOptions}
                                onChange={(e) => setFolderType(e.value)}
                                placeholder="Select Folder Type"
                                className="w-full"
                                disabled={loading} // Disable while loading
                                filter
                                showClear
                            /> */}
                        </div>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="folderdescription">Folder Description</label>

                            <InputText placeholder="" className="border-round" value={folderdescription} onChange={(e) => setFolderDescription(e.target.value)} id="folderdescription" />
                        </div>
                        {/* <div className="flex flex-column gap-2">
                            <label htmlFor="notekeyword">Note Keyword</label>
                            <InputText placeholder="" className="border-round" value={foldernote} onChange={(e) => setFolderNote(e.target.value)} id="notekeyword" />
                        </div> */}
                    </div>
                    {/* {
                        <div className="flex justify-content-end mr-3 text-red-500">
                            {' '}
                            <small id="username-help">{err}</small>
                        </div>
                    } */}
                    <div className="flex justify-content-end gap-4">
                        <Button
                            className=" flex border-round mr-4 mt-3"
                            onClick={() => {
                                handleFolderSearch(pageNoFolder, dataPerPageFolder);
                            }}
                        >
                            Search
                        </Button>
                    </div>
                    {showSearchResultTable()}
                </TabPanel>
                <TabPanel headerTemplate={DocumentHeaderTemplate}>
                    <div className="flex flex-column gap-3">
                        <div className="flex flex-column gap-2">
                            <label htmlFor="doctype">Document Type</label>
                            {/* <Dropdown value={doctype} onChange={(e) => setDocType(e.value)} options={DocumentTypes} optionLabel="label" placeholder="" id="doctype" /> */}

                            {/* <Dropdown
                                id="doctype"
                                value={documenttype}
                                options={DocumentOptions}
                                onChange={(e) => setDocumentType(e.value)}
                                placeholder="Select Document Type"
                                className="w-full"
                                disabled={loading} // Disable while loading
                                filter
                                showClear
                            /> */}
                            <InputText placeholder="" className="border-round" value={documenttype} onChange={(e) => setDocumentType(e.target.value)} id="foldertype" />
                        </div>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="docdescription">Document Description</label>
                            <InputText placeholder="" className="border-round" value={docdescription} onChange={(e) => setDocDescription(e.target.value)} id="docdescription" />
                        </div>
                        <div className="flex flex-column gap-2">
                            <div>
                                <label htmlFor="modifieddate">Modified Date </label>
                                <Tooltip target=".custom-target-icon" />
                                {/* <i className="pi pi-info-circle custom-target-icon" data-pr-tooltip="Enter the modified date" id="info"></i> */}
                            </div>
                            {/* <Calendar value={modifieddates} onChange={(e) => setModifiedDates(e.value)} selectionMode="range" readOnlyInput id="modifieddate" /> */}
                            <Calendar
                                ref={calendarRef}
                                className="p-calendar-w-btn"
                                value={modifieddates}
                                onChange={(e: any) => {
                                    setModifiedDates(e.value);
                                }}
                                showIcon
                                placeholder=""
                            />
                        </div>
                        <div className="flex flex-column gap-2">
                            <div>
                                <label htmlFor="captureddate">Captured Date </label>
                                <Tooltip target=".custom-target-icon" />
                                {/* <i className="pi pi-info-circle custom-target-icon" data-pr-tooltip="Enter the captured date" id="info"></i> */}
                            </div>

                            {/* <Calendar ref={calendarRef} value={captureddates} onChange={(e) => setCapturedDates(e.value)} selectionMode="range" readOnlyInput id="captureddate" /> */}
                            <Calendar
                                ref={capturedcalendarRef}
                                className="p-calendar-w-btn"
                                value={captureddates}
                                onChange={(e: any) => {
                                    setCapturedDates(e.value);
                                }}
                                showIcon
                                placeholder=""
                            />
                        </div>
                    </div>
                    {/* {
                        <div className="flex justify-content-end mr-3 text-red-500">
                            {' '}
                            <small id="username-help">{err}</small>
                        </div>
                    } */}
                    <div className="flex justify-content-end gap-4">
                        <Button
                            className=" flex border-round mr-4 mt-3"
                            onClick={() => {
                                handleDocSearch(pageNoDoc, dataPerPageDoc);
                            }}
                        >
                            Search
                        </Button>
                    </div>
                    {showSearchResultTable()}
                </TabPanel>

                <TabPanel headerTemplate={TextHeaderTemplate}>
                    {loading && <Loader />}
                    <div className="flex flex-column gap-3">
                        <div className="flex flex-column gap-2">
                            <label htmlFor="taskdescription">Text</label>
                            <InputText
                                placeholder=""
                                className="border-round"
                                value={text}
                                onChange={(e) => {
                                    setText(e.target.value);
                                    setErr(null);
                                }}
                                id="notekeyword"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e?.key === 'Enter') {
                                        SubmitSearch();
                                    }
                                }}
                                maxLength={200}
                            />
                        </div>
                    </div>
                    {/* {
                        <div className="flex justify-content-start mr-3 text-red-500">
                            {' '}
                            <small id="username-help">{err}</small>
                        </div>
                    } */}
                    <div className="flex justify-content-end gap-4">
                        <Button className=" flex border-round  mt-3" onClick={SubmitSearch}>
                            Search
                        </Button>
                    </div>
                </TabPanel>
            </TabView>
        </div>
    );
};

export default SearchDialog;
