'use client';

import { useRouter } from 'next/navigation';
import { Card } from 'primereact/card';
import React, { useEffect, useState } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { commonService } from '@/app/helpers/common.service';
import { showError, showWarning } from '@/app/helpers/toast.helpers';
import nodataImg from '../../../../../public/layout/images/NoData.png';
import Loader from '@/app/(main)/utilities/Loader';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { openPdfEditor } from '@/app/(main)/utilities/PDFEditor';

const Page = () => {
    const [search, setSearch] = useState<any>([]);
    let [searchtext, setSearchText] = useState<any>('');
    const [showResults, setShowResults] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [err, setErr] = useState<any>('');
    const [loading, setLoading] = useState<boolean>();
    const [pageNo, setPageNo] = useState<number>(1);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [totalRecords, setTotalRecords] = useState<number>(5);

    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [searchResults, setSearchResults] = useState<any[]>([]); // Separate state

    useEffect(() => {
        const searchText = localStorage.getItem('searchtext');
        if (searchText) {
            // setSearchText(searchText);
            setSearchText(searchText);
            SubmitSearch(searchText);
        }
    }, [searchtext, pageNo, rowsPerPage]);

    const router = useRouter();
    const SubmitSearch = (text: any) => {
        // const areAllFieldsEmpty =
        //     !filetype && !filenumber && !filename && !note && !foldertype && !folderdescription && !foldernote && !doctype && !docdescription && !modifieddates && !captureddates && !flows && !taskDescription && !priority && !taskcreateddate && !text;

        // if (areAllFieldsEmpty) {
        //     setErr('Please fill in at least one field to search.');
        //     return;
        // } else if (text) {
        //     router.push('/idms/documents/search');
        // } else {
        //     setSearchVisible(false);
        // }
        // // Clear error and navigate if valid
        // setErr('');

        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: rowsPerPage.toString(),
            search: text || ''
        }).toString();

        setLoading(true);
        commonService
            .postServiceWithParams(
                `/elastic-search/search`,
                {
                    search: text
                },
                queryParams
            )
            .then((res) => {
                setSearch(res?.data?.data);
                setTotalRecords(res?.data?.pagination?.total);
                localStorage.setItem('searchData', JSON.stringify(res.data));

                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
                showError(err?.message);
            });
    };
    const navigateBack = () => {
        router.push('/idms/documents');
    };

    const onPageChange = (event: PaginatorPageChangeEvent) => {
        setPageNo(event.page + 1); // PrimeReact paginator is zero-based
    };
    const onPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageInput(e.target.value);
    };

    const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const page = parseInt(pageInput, 10);
            if (page >= 1 && page <= Math.ceil(totalRecords / rowsPerPage)) {
                setPageNo(page);
            } else {
                setPageInput(`${pageNo}`); // Reset to current page if invalid
            }
        }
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
                            setRowsPerPage(e.value);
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
    const paginatedResults = search.slice(currentPage, currentPage + rowsPerPage);
    const highlightText = (text: string) => {
        // Replace <b> tags with a span that has a yellow background
        // const highlightedText = text?.replace(/<b>(.*?)<\/b>/g, '<span style="background-color: yellow;">$1</span>');
        const highlightedText = text?.replace(/<b>([\s\S]*?)<\/b>/g, '<span style="background-color: yellow;">$1</span>');
        // Sanitize to prevent XSS attacks
        return highlightedText;
    };
    const sambaUrl = process.env.NEXT_PUBLIC_SAMBA_URL;

    useEffect(() => {
        if (search.length > 0) {
            Promise.all(
                search.map(async (doc: any) => {
                    const fullPath = await folderPath(doc.temp_id);
                    return { ...doc, fullPath };
                })
            )
                .then((updatedSearch) => {
                    setSearchResults(updatedSearch);
                })
                .catch((err) => showError('Error fetching folder paths'));
        }
    }, [search]);

    const folderPath = async (temp_id: string) => {
        try {
            const res = await commonService.getServices(`/folder/document-path/${temp_id}`);
            const fullPath = `${sambaUrl}${res?.data?.folder_path}`;
            return fullPath;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            showError(errorMessage);
            return null;
        }
    };

    const handleOpenPdf = (filePath: string) => {
        if (filePath) {
            openPdfEditor(filePath);
        } else {
            showError('Invalid file path.');
        }
    };

    const createDynamicTabs = () => {
        return searchResults.map((doc: any, index: any) => {
            // Ensure doc_data is always an array
            const docDataArray = Array.isArray(doc.doc_data) ? doc.doc_data : [doc.doc_data];

            return (
                <AccordionTab key={doc.id || index} header={<div dangerouslySetInnerHTML={{ __html: highlightText(`${doc.claim_no} - ${doc.doc_type}`) }} />}>
                    <div className="p-2">
                        <p>
                            <strong>File:</strong>
                            <i className="pi pi-file-pdf text-red-600 pl-2"></i>
                            <span className="pl-1 cursor-pointer hover:underline text-blue-600" onClick={() => handleOpenPdf(doc?.fullPath)} dangerouslySetInnerHTML={{ __html: highlightText(doc?.file_name.toString()) }} />
                            {/* {doc.file_name} */}
                            {/* </span> */}
                        </p>
                        <p className="flex gap-2">
                            <strong>Claim No:</strong>
                            {<p dangerouslySetInnerHTML={{ __html: highlightText(doc?.claim_no.toString()) }} />}

                            {/* {doc.claim_no} */}
                        </p>
                        <p className="flex gap-2">
                            <strong>Document Type:</strong>
                            {<p dangerouslySetInnerHTML={{ __html: highlightText(doc?.doc_type.toString()) }} />}
                            {/* {doc.doc_type} */}
                        </p>
                        <p className="flex gap-2">
                            <strong>File Name:</strong>
                            {<p dangerouslySetInnerHTML={{ __html: highlightText(doc?.file_name.toString()) }} />}
                            {/* {doc.file_name} */}
                        </p>
                        <p>
                            <strong>Created On:</strong> {convertDateFormat(doc?.created_at)}
                        </p>
                        <p>
                            <strong>Document Data:</strong>
                        </p>

                        <div className="border p-2 bg-gray-100 text-sm">
                            {docDataArray.length > 0 && docDataArray[0] !== '' ? docDataArray.map((text: string, idx: number) => <p key={idx} dangerouslySetInnerHTML={{ __html: highlightText(text) }} />) : 'No content available'}
                        </div>
                    </div>
                </AccordionTab>
            );
        });
    };

    const ShowInput = () => {
        return (
            <>
                <div className="relative" style={{ height: '60vh', overflowY: 'auto' }}>
                    <div>
                        {search.length > 0 ? (
                            <Accordion activeIndex={search.length > 0 ? 0 : null}>{createDynamicTabs()}</Accordion>
                        ) : !loading ? (
                            <div className="flex align-items-center justify-content-center" style={{ height: '50vh' }}>
                                <p className="flex text-xl ">
                                    <img src={nodataImg.src} alt="no-data" />
                                </p>
                            </div>
                        ) : null}
                    </div>
                </div>
            </>
        );
    };

    return (
        <div>
            {loading && <Loader />}
            <Card title="">
                <p className="flex align-items-center gap-2 cursor-pointer text-primary" onClick={navigateBack}>
                    <i className="pi pi-arrow-left"></i>
                    <span className="">Back</span>
                </p>
                <h4>
                    Showing results for <span style={{ width: '70vw', wordWrap: 'break-word' }}>{searchtext}</span>
                </h4>

                {ShowInput()}
                {totalRecords > 0 && (
                    <div className="flex align-items-center justify-content-between flex-wrap">
                        <Paginator template={template1} first={(pageNo - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                        <Paginator template={template2} first={(pageNo - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                        <Paginator template={template3} first={(pageNo - 1) * rowsPerPage} rows={rowsPerPage} totalRecords={totalRecords} onPageChange={onPageChange} />
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Page;
