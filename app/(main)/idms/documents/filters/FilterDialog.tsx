'use client';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import React, { useEffect, useState } from 'react';
import { commonService } from '@/app/helpers/common.service';
import { showError } from '@/app/helpers/toast.helpers';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import Loader from '@/app/(main)/utilities/Loader';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const FilterDialog = ({ filterVisible, setFilterVisible, onSearchResult }: any) => {
    const [drawer, setDrawer] = useState<any>('');
    const [fileType, setFileType] = useState<any>('');
    const [startDate, setStartDate] = useState<any>(null);
    const [endDate, setEndDate] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [fileTypeOptions, setFileTypeOptions] = useState<any[]>([]);
    const [drawerOptions, setDrawerOptions] = useState<any[]>([]);
    const [showFilterTable, setShowFilterTable] = useState<boolean>(false);
    const [filterResults, setFilterResults] = useState<any[]>([]);
    const [selectedFilterRows, setSelectedFilterRows] = useState<any[]>([]);
    const [fileNumber, setFileNumber] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState<string>('');
    const [errors, setErrors] = useState<any>({
        start_date: '',
        end_date: ''
    });

    const defaultLocations = {
        id: 'All',
        department_name: 'All Locations'
    };

    const defaultFileType = {
        name: 'All File Types',
        id: 'All_fileType'
    };
    useEffect(() => {
        const timer = setTimeout(() => {
            getFileTypes();
        }, 1000);

        return () => clearTimeout(timer);
    }, [dropdownCreatedBySearch]);

    const getFileTypes = async () => {
        const params = {
            per_page: 0,
            page: 1,
            sort_order: 'desc',
            sort_by: 'created_at',
            search: dropdownCreatedBySearch || ''
        };

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder-type/list`, params, {})
            .then((res) => {
                setFileTypeOptions([defaultFileType, ...res.data.results]);
                setFileType(defaultFileType);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
    };

    const getDrawers = async () => {
        setLoading(true);
        const params = {
            per_page: 50,
            page: 1,
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        const body = {
            filter: {
                is_active: true
            }
        };

        const apiCallPromise = commonService
            .postServiceWithParams(`/department/list`, body, params)
            .then((res) => {
                setDrawerOptions([defaultLocations, ...res.data.results]);
                setDrawer(defaultLocations);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    useEffect(() => {
        getDrawers();
        getFileTypes();
    }, [filterVisible]);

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

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const handleFilter = async (pageno: number, dataperpage: number) => {
        if (startDate && !endDate) {
            setErrors((prevErrors: any) => ({ ...prevErrors, end_date: 'End date is required.' }));
            return;
        } else if (endDate && !startDate) {
            setErrors((prevErrors: any) => ({ ...prevErrors, start_date: 'Start date is required.' }));
            return;
        }

        const file: any = {};
        if (startDate) file.start_date = formatDate(startDate);
        if (endDate) file.end_date = formatDate(endDate);
        if (drawer.id !== 'All') file.department = drawer?.id;
        if (fileType.id !== 'All_fileType') file.folder_type = fileType?.id;
        if (fileNumber) file.file_number = fileNumber;
        if (fileName) file.folder_name = fileName;

        const body = {
            filter: {
                // file: {
                //     start_date: startDate ? startDate : '',
                //     end_date: endDate ? endDate : '',
                //     department: drawer?.id !== 'All' ? drawer?.id : '',
                //     folder_type: fileType?.id !== 'All_fileType' ? fileType?.id : '',
                //     file_number: fileNumber,
                //     folder_name: fileName
                // }
                file
            }
        };

        // const filteredBody = filterObject(body);

        // if (!filteredBody?.filter?.file) {
        //     filteredBody.filter = { file: {} };
        // }

        const params = {
            per_page: dataperpage,
            page: pageno,
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        setLoading(true);

        const apiCallPromise = commonService
            .postServiceWithParams(`/folder/advance-search/list`, body, params)
            .then((res) => {
                setFilterResults(res?.data.results);
                setShowFilterTable(true);
                setTotalRecords(res?.data.pagination.total);
            })
            .catch((error) => {
                showError(error?.message);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    const completeTheFilter = async () => {
        // Extract IDs from the respective arrays
        const fileIds = selectedFilterRows.map((item) => item.id); // Replace 'id' with the correct key for the ID in your object

        const body: any = {
            filter: {
                folder_ids: {}
            }
        };

        body.filter.folder_ids = fileIds;

        setLoading(true);
        const apiCallPromise = commonService
            .postServiceWithParams(`/folder/list`, body, {})
            .then((res) => {
                onSearchResult(res?.data.results);
                setFilterVisible(false);
            })
            .catch((error) => {
                showError(error?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);
    };

    const showSearchResultTable = () => {
        // Unified pagination variables based on activeTableIndex

        const onPageChange = (event: any) => {
            const pageno = Math.floor(event.first / event.rows) + 1;
            const dataperpage = event.rows;
            setPageNo(pageno);
            setDataPerPage(dataperpage);
            handleFilter(pageno, dataperpage);
        };

        const onPageDataCountChange = (e: any) => {
            setDataPerPage(e.value);
            setPageNo(1);
            handleFilter(1, e.value);
        };

        const onPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
                const page = parseInt(pageInput, 10);
                if (page >= 1 && page <= Math.ceil(totalRecords / dataPerPage)) {
                    setPageNo(page);
                    handleFilter(page, dataPerPage);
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

        const CompleteFilter = () => {
            return (
                <div className="flex justify-content-end">
                    <Button className=" flex border-round mr-4 mt-3" onClick={completeTheFilter} disabled={selectedFilterRows.length === 0}>
                        Add
                    </Button>
                </div>
            );
        };

        return (
            <>
                {showFilterTable && (
                    <>
                        <div className="card p-0 mt-5">
                            <DataTable
                                className="w-full"
                                value={filterResults}
                                selection={selectedFilterRows}
                                onSelectionChange={(e) => setSelectedFilterRows(e.value)}
                                footer={footer1}
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                            >
                                <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                                <Column field="folder_name" header="File Name" />
                                <Column field="folder_path" header="File Path" />
                                <Column field="file_number" header="Claim Number" />
                            </DataTable>
                        </div>
                        {CompleteFilter()}
                    </>
                )}
            </>
        );
    };

    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2 ">
            <i className="pi pi-filter text-primary text-xl"></i>
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );

    return (
        <Dialog
            visible={filterVisible}
            draggable={false}
            modal
            header={filterHeaderElement}
            // footer={footerContent}
            className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-5 lg:h-32rem"
            onHide={() => {
                if (!filterVisible) return;
                setFilterVisible(false);
            }}
        >
            {loading && <Loader />}
            <div className="grid py-2">
                <div className="col-12">
                    <div className="p-fluid formgrid grid">
                        <div className="field col-12">
                            <label htmlFor="team" className="text-900 font-semibold">
                                Drawer
                            </label>
                            <Dropdown value={drawer} onChange={(e) => setDrawer(e.value)} options={drawerOptions} optionLabel="department_name" placeholder="" className="w-full " />
                        </div>
                        <div className="field col-12">
                            <label htmlFor="file_name" className="text-900 font-semibold">
                                File Type
                            </label>
                            {/* <InputText id="file_name" type="text" placeholder="" /> */}
                            <Dropdown
                                className="w-full"
                                value={fileType}
                                onChange={(e) => setFileType(e.value)}
                                options={fileTypeOptions}
                                optionLabel="name"
                                filter
                                onFilter={(event) => {
                                    setDropdownCreatedBySearch(event?.filter);
                                }}
                            />
                        </div>
                        <div className="field col-12">
                            <label htmlFor="file_number" className="text-900 font-semibold">
                                File Number
                            </label>
                            <InputText value={fileNumber} onChange={(e) => setFileNumber(e.target.value)} id="file_number" type="text" placeholder="" />
                        </div>

                        <div className="field col-12 md:col-6">
                            <label htmlFor="firstname2" className="text-900 font-semibold">
                                Start Date
                            </label>
                            <Calendar
                                value={startDate}
                                onChange={(e) => {
                                    setStartDate(e.value);
                                    setErrors((prevErrors: any) => ({ ...prevErrors, start_date: '' }));
                                }}
                                showIcon
                                maxDate={endDate}
                            />
                            {errors.start_date && <small className="p-error">{errors.start_date}</small>}
                        </div>
                        <div className="field col-12 md:col-6">
                            <label htmlFor="firstname2" className="text-900 font-semibold">
                                End Date
                            </label>
                            <Calendar
                                value={endDate}
                                onChange={(e) => {
                                    setEndDate(e.value);
                                    setErrors((prevErrors: any) => ({ ...prevErrors, end_date: '' }));
                                }}
                                showIcon
                                minDate={startDate}
                            />
                            {errors.end_date && <small className="p-error">{errors.end_date}</small>}
                        </div>

                        {/* <div className="field col-12">
                                <label htmlFor="priority" className="text-900 font-semibold">
                                    Priority
                                </label>
                                <Dropdown
                                    value={priority}
                                    onChange={(e: DropdownChangeEvent) => setPriority(e.target.value)}
                                    options={Priority}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="department" className="text-900 font-semibold">
                                    Flow
                                </label>
                                <Dropdown
                                    value={department}
                                    onChange={(e: DropdownChangeEvent) => setDepartment(e.target.value)}
                                    options={Department}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div>
                            <div className="field col-12">
                                <label htmlFor="team" className="text-900 font-semibold">
                                    Step
                                </label>
                                <Dropdown
                                    value={team}
                                    onChange={(e: DropdownChangeEvent) => setTeam(e.target.value)}
                                    options={Team}
                                    // optionLabel="name"
                                    placeholder=""
                                    className="w-full "
                                />
                            </div> */}
                    </div>
                    <div className="flex justify-content-end gap-2">
                        {/* <Button label="Clear" className="p-button-secondary" /> */}
                        <Button
                            label="Filter"
                            onClick={(e) => {
                                handleFilter(pageNo, dataPerPage);
                            }}
                        />
                    </div>
                    {showFilterTable && showSearchResultTable()}
                </div>
            </div>
        </Dialog>
    );
};

export default FilterDialog;
