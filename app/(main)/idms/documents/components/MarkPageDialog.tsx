'use client';

import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { debounce } from '@/app/helpers/debounce';
import { showError, showInfo, showSuccess } from '@/app/helpers/toast.helpers';
import IDMSLoader from '@/layout/IDMSLoader';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { ColorPicker } from 'primereact/colorpicker';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Paginator } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { useEffect, useState } from 'react';

interface MarkPageDialogProps {
    markPageDialogVisible: boolean;
    setMarkPageDialogVisible: any;
    pageToMark: PageToMark;
    setPageToMark: any;
    updatePageMarkerdata: (data: any, parent_id: any) => void;
}

interface PageToMark {
    parent_id?: any;
    key: string;
    page_number: number;
    page_name: string;
    page_mark: {
        id: string;
        marker_label: string;
        marker_color: string;
    };
    created_by: {
        id: string;
        account_name: string;
        email: string;
    };
    created_at: string;
    is_marked: boolean;
}

interface PageMark {
    id: string;
    marker_label: string;
    marker_color: string;
    created_by: {
        id: string;
        account_name: string;
        email: string;
    };
    created_at: string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MarkPageDialog: React.FC<MarkPageDialogProps> = ({ markPageDialogVisible, setMarkPageDialogVisible, pageToMark, setPageToMark, updatePageMarkerdata }) => {
    const [pageMarks, setPageMarks] = useState<PageMark[]>([]);
    const [selectedPageMark, setSelectedPageMark] = useState<PageMark | undefined>();
    const [existingPageMark, setExistingPageMark] = useState<PageMark | undefined>();
    const [preselectedMark, setPreselectedMark] = useState<PageMark | undefined>();
    const [visitedPages, setVisitedPages] = useState<Set<number>>(new Set());
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [loading, setLoading] = useState<boolean>(false);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [searchValue, setSearchValue] = useState('');

    const fetchPageMarks = async () => {
        if (!markPageDialogVisible) return;
        const params = {
            per_page: dataPerPage,
            page: pageNo,
            sort_order: 'desc',
            sort_by: 'created_at',
            search_by: 'marker_label',
            search: searchValue || ''
        };

        if (initialLoad) {
            commonService
                .getServices(`/marked-page/${pageToMark?.key}`)
                .then((res) => {
                    setSelectedPageMark(res?.data?.page_mark);
                    setExistingPageMark(res?.data?.page_mark);
                    setInitialLoad(false);
                })
                .catch((error) => {
                    if (error.message === 'No Page marked') {
                        showInfo('No marked pages under this claim');
                        setInitialLoad(true);
                    } else {
                        showError(error.message);
                        setInitialLoad(true);
                    }
                });
        }
        setLoading(true);

        const apiCallPromise = commonService
            .postServiceWithParams(`/page-marker/list`, {}, params)
            .then((res) => {
                const newMarks = res?.data?.results || [];
                const totalRecords = res?.data?.pagination?.total || 0;

                setPageMarks(newMarks);
                setTotalRecords(totalRecords);

                // Preselect logic for first visit
                // if (!visitedPages.has(pageNo)) {
                //     setVisitedPages((prev) => new Set(prev).add(pageNo));
                //     if (!selectedPageMark && pageToMark?.page_mark?.id) {
                //         const matchingMark = res.data.results.find((mark: PageMark) => mark.id === pageToMark.page_mark.id);
                //         if (matchingMark) {
                //             setPreselectedMark(matchingMark);
                //             setSelectedPageMark(matchingMark);
                //         }
                //     }
                // }

                // const matchingMark = res?.data?.results?.find((mark: PageMark) => mark?.id === pageToMark?.page_mark?.id);
                // const matchingMark = getPageMarkData(pageToMark?.page_mark?.id)

                // if (initialLoad) {
                //     // setSelectedPageMark(matchingMark);
                //     setInitialLoad(false);
                // }
            })
            .catch((error) => {
                showError(error.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);

        setLoading(false);
    };

    useEffect(() => {
        fetchPageMarks();
    }, [markPageDialogVisible, pageNo, dataPerPage]);

    const getPageMarkData = async (data: any) => {
        commonService
            .getServices(`/marked-page/${data?.id}`)
            .then((res) => {
                updatePageMarkerdata(res?.data, pageToMark?.parent_id);
            })
            .catch((error) => {
                if (error.message === 'No Page marked') {
                    showInfo('No marked pages under this claim');
                } else {
                    showError(error.message);
                }
            });
    };

    const handleSubmit = async () => {
        setLoading(true);

        if (!selectedPageMark) {
            const apiCallPromise = commonService
                .deleteService(`/marked-page/${pageToMark.key}`)
                .then((res) => {
                    getPageMarkData(res?.data);
                    showSuccess('Page unmarked successfully');
                    setPageNo(1);
                    setSearchValue('');
                    setInitialLoad(true);
                })
                .catch((error) => {
                    showError(error.message);
                    setPageNo(1);
                    setSearchValue('');
                });
            await Promise.all([apiCallPromise, delay(500)]);
        } else if (selectedPageMark && selectedPageMark?.id) {
            const body = { page_mark: selectedPageMark.id };
            const apiCallPromise = commonService
                .patchService(`/marked-page/${pageToMark.key}`, body)
                .then((res) => {
                    showSuccess('Page marked successfully');
                    getPageMarkData(res?.data);
                    setPageNo(1);
                    setSearchValue('');
                    setInitialLoad(true);
                })
                .catch((error) => {
                    showError(error.message);
                    setPageNo(1);
                    setSearchValue('');
                });
            await Promise.all([apiCallPromise, delay(500)]);
        } else {
            showInfo('No page marked/unmarked');
            setLoading(false);
        }

        // Reset dialog state

        setMarkPageDialogVisible(false);
        setPageToMark();
        setSelectedPageMark(undefined);
        setPreselectedMark(undefined);
        setVisitedPages(new Set());
        setLoading(false);
        setPageNo(1);
        setDataPerPage(5);
    };

    const onPageChange = (event: any) => {
        setPageNo(Math.floor(event.first / event.rows) + 1);
        setDataPerPage(event.rows);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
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
        RowsPerPageDropdown: (options: any) => {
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
        CurrentPageReport: (options: any) => {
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
        PrevPageLink: (options: any) => {
            return (
                <button type="button" className={classNames(options.className, 'border-round')} onClick={options.onClick} disabled={options.disabled}>
                    <span className="p-3">Previous</span>
                    <Ripple />
                </button>
            );
        },
        PageLinks: (options: any) => {
            return (
                <button type="button" className={options.className} onClick={options.onClick}>
                    {options.page + 1}
                    <Ripple />
                </button>
            );
        },
        NextPageLink: (options: any) => {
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

    const renderHeader1 = () => {
        return (
            <div className="flex  justify-end items-center">
                <div className="flex gap-3 w-full justify-content-end">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText
                            value={searchValue}
                            onChange={handleChange}
                            // onKeyUp={handleSearchKeyUp}
                            placeholder="Search by marker"
                            className="w-full"
                        />
                    </span>
                </div>
            </div>
        );
    };

    const header1 = renderHeader1();

    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchPageMarks();
            else {
                setPageNo(1);
                // setPageInput("1");
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(searchValue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [searchValue]);

    return (
        <>
            <Dialog
                visible={markPageDialogVisible}
                draggable={false}
                header="Mark Page"
                onHide={() => {
                    setMarkPageDialogVisible(false);
                    setPageToMark();
                    setSelectedPageMark(undefined);
                    setPreselectedMark(undefined);
                    setDataPerPage(5);
                    setPageNo(1);
                    setVisitedPages(new Set());
                    setInitialLoad(true);
                    setSearchValue('');
                }}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-6 lg:h-35rem"
            >
                {loading && <Loader />}

                <div className="flex flex-column">
                    <DataTable
                        value={pageMarks}
                        selectionMode="single"
                        selection={selectedPageMark}
                        dataKey="id"
                        onSelectionChange={(e) => setSelectedPageMark(e.value as PageMark)}
                        header={header1}
                        emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                    >
                        {/* <Column headerStyle={{ width: '3em' }} body={rowCheckboxTemplate} /> */}
                        <Column selectionMode="single" headerStyle={{ width: '3em' }} />
                        <Column field="marker_label" header="Label" />
                        <Column field="marker_color" header="Color" body={(rowData) => <ColorPicker value={rowData.marker_color} style={{ pointerEvents: 'none' }} />} />
                    </DataTable>
                    {footer1}
                    <div className="flex justify-content-end">
                        <Button
                            className="mt-3 mr-3"
                            outlined
                            label="Uncheck"
                            onClick={() => {
                                setSelectedPageMark(undefined);
                            }}
                            disabled={!selectedPageMark}
                        />
                        <Button className="mt-3" label="Save" onClick={handleSubmit} disabled={(!existingPageMark && !selectedPageMark) || existingPageMark?.id === selectedPageMark?.id} />
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default MarkPageDialog;
