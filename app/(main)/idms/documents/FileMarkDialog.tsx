import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PickList } from 'primereact/picklist';
import { ColorPicker } from 'primereact/colorpicker';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import IDMSLoader from '@/layout/IDMSLoader';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';
import { Ripple } from 'primereact/ripple';
import { Checkbox } from 'primereact/checkbox';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Dialog } from 'primereact/dialog';
import Loader from '../../utilities/Loader';
import { debounce } from '@/app/helpers/debounce';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface FileMarker {
    id: string;
    marker_label: string;
    marker_color: string;
    created_at: string;
    created_by: {
        id: string;
        account_name: string;
        email: string;
    };
}

interface FileMarkDialogProps {
    folderId: string;
    setPickerOpen: any;
    pickerOpen: boolean;
    setFolderIdPicker: any;
    existingFileMarks: any;
    onUpdateMarkers: (newMarkers: FileMarker[]) => void;
}

const FileMarkDialog: React.FC<FileMarkDialogProps> = ({ folderId, setPickerOpen, pickerOpen, setFolderIdPicker, existingFileMarks, onUpdateMarkers }) => {
    const [fileMarks, setFileMarks] = useState<FileMarker[]>([]);
    const [selectedFileMarks, setSelectedFileMarks] = useState<FileMarker[]>(existingFileMarks || []);
    // const [visitedPages, setVisitedPages] = useState<Map<number, FileMarker[]>>(new Map());
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [loading, setLoading] = useState<boolean>(false);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    // const [hadPresectedMarks, setHadPreselectedMarks] = useState<boolean>(false);
    const [initialLoad, setInitialLoad] = useState<boolean>(true);
    const [searchValue, setSearchValue] = useState<string>('');

    const fetchFileMarks = async () => {
        if (!pickerOpen) return;

        const params = {
            per_page: dataPerPage,
            page: pageNo,
            sort_order: 'desc',
            sort_by: 'created_at',
            search_by: 'marker_label',
            search: searchValue || ''
        };

        const body = {};

        setLoading(true);
        const apiCallPromise = commonService
            .postServiceWithParams(`/file-marks/list`, body, params)
            .then((res) => {
                const newMarks = res?.data?.results || [];
                const totalRecords = res?.data?.pagination?.total || 0;
                setFileMarks(newMarks);
                setTotalRecords(totalRecords);
                if (initialLoad) {
                    setSelectedFileMarks(existingFileMarks);
                    setInitialLoad(false);
                }
            })
            .catch((error) => {
                showError(error.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);

        setLoading(false);
    };

    useEffect(() => {
        if (!pickerOpen) return;

        // const delay = 500; // debounce delay
        // const timer = setTimeout(() => {
        fetchFileMarks();
        // }, delay);

        // return () => clearTimeout(timer); // debounce cleanup
    }, [searchValue, pickerOpen, pageNo, dataPerPage]);

    const handleSubmit = async () => {
        const selectedFileMarksId = selectedFileMarks.map((item) => item.id);

        const body = { folderMarkIds: selectedFileMarksId };

        setLoading(true);
        const apiCallPromise = commonService
            .postService(`/folder/add-file-mark/${folderId}`, body)
            .then((res) => {
                showSuccess('File marks updated successfully');
                setFolderIdPicker('');
                setPickerOpen(false);
                setPageNo(1);
                setDataPerPage(5);
                // setVisitedPages(new Map());
                setInitialLoad(true);
                setSelectedFileMarks([]);
                onUpdateMarkers(res.data.file_markers);
                setSearchValue('');
            })
            .catch((error) => {
                showError(error.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);

        setLoading(false);
    };

    const handleUncheck = () => {
        setSelectedFileMarks([]);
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

    const handleSearchChange = (e: any) => {
        setSearchValue(e.target.value);
        setPageNo(1);
        setPageInput('1');
    };

    const tableHeader = () => {
        return (
            <div className="flex flex-row justify-content-end">
                <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                    <i className="pi pi-search"></i>
                    <InputText
                        value={searchValue}
                        onChange={handleSearchChange}
                        // onKeyUp={handleSearchKeyUp}
                        placeholder="Search by marker"
                        className="w-full"
                    />
                </span>
            </div>
        );
    };

    const areFileMarksEqual = (arr1: any[], arr2: any[]) => {
        if (!Array.isArray(arr1) || !Array.isArray(arr2)) return false;
        if (arr1?.length !== arr2?.length) return false;

        const ids1 = arr1.map((item) => item.id).sort();
        const ids2 = arr2.map((item) => item.id).sort();

        return ids1.every((id, index) => id === ids2[index]);
    };

    const disableCondition = () => {
        return (existingFileMarks?.length === 0 && selectedFileMarks?.length === 0) || areFileMarksEqual(selectedFileMarks, existingFileMarks); //selectedFileMarks.every((val, i) => val === existingFileMarks[i])
    };
    const handleSelectionChange = (e: any) => {
        const currentSelection = e.value; // Current selection from the visible rows
        const visibleRowIds = fileMarks.map((row: any) => row.id); // IDs of currently visible rows

        // Filter out deselected items from the visible rows
        const itemsToRemove = selectedFileMarks.filter((item: any) => visibleRowIds.includes(item.id) && !currentSelection.some((current: any) => current.id === item.id));

        // Add newly selected items from the current page
        const itemsToAdd = currentSelection.filter((item: any) => !selectedFileMarks.some((selected: any) => selected.id === item.id));

        // Update the selection state
        const updatedSelection = [...selectedFileMarks.filter((item: any) => !itemsToRemove.some((remove: any) => remove.id === item.id)), ...itemsToAdd];

        setSelectedFileMarks(updatedSelection);
    };

    return (
        <Dialog
            visible={pickerOpen}
            draggable={false}
            modal
            header={
                <div className="inline-flex align-items-center justify-content-center gap-2">
                    <span className="font-bold">File Marker</span>
                </div>
            }
            className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-6 lg:h-35rem"
            onHide={() => {
                if (!pickerOpen) return;
                setFolderIdPicker('');
                setPickerOpen(false);
                // setVisitedPages(new Map());
                setSelectedFileMarks([]);
                setFileMarks([]);
                setPageNo(1);
                setDataPerPage(5);
                setInitialLoad(true);
                setSearchValue('');
            }}
        >
            {loading && <Loader />}
            <div className="flex flex-column">
                <DataTable
                    value={fileMarks}
                    selectionMode={null}
                    selection={selectedFileMarks}
                    dataKey="id"
                    header={tableHeader}
                    onSelectionChange={(e) => handleSelectionChange(e)}
                    metaKeySelection={false}
                    emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                >
                    <Column selectionMode="multiple" headerStyle={{ width: '3em' }} />
                    <Column field="marker_label" header="Label" />
                    <Column field="marker_color" header="Color" body={(rowData) => <ColorPicker value={rowData.marker_color} style={{ pointerEvents: 'none' }} />} />
                </DataTable>
                {footer1}
                <div className="flex justify-content-end">
                    <Button className="mt-3 mr-3" label="Uncheck All" disabled={selectedFileMarks?.length === 0} outlined onClick={handleUncheck} />
                    <Button className="mt-3" label="Save" disabled={disableCondition()} onClick={handleSubmit} />
                </div>
            </div>
        </Dialog>
    );
};

export default FileMarkDialog;
