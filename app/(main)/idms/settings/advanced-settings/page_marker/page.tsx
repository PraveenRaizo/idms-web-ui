'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Dropdown } from 'primereact/dropdown';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { ColorPicker } from 'primereact/colorpicker';
import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { useAppSelector } from '@/store/page';
import { debounce } from '@/app/helpers/debounce';
import { Menu } from 'primereact/menu';

interface User {
    id: number;
    workflowname: string;
    department: string;
    version: string;
    lastmodifiedat: string;
    accessControl?: boolean;
}

interface payload {
    id: any;
    is_active: boolean;
    is_delete: boolean;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PageMarker = () => {
    const [loading, setLoading] = useState(false);

    const [selectedStructure, setSelectedStructure] = useState<User[]>([]);
    const [markers, setMarkers] = useState<any>([]);
    const [sort, setSort] = useState({ field: 'version', order: 'DESC' });
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);
    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");
    const [selectedRow, setSelectedRow] = useState<any>(null);
    const [isDialogVisible, setDialogVisible] = useState<boolean>(false);
    const [editMarker, setEditMarker] = useState<boolean>(false);
    const [markerlabel, setMarkerLabel] = useState<any>('');
    const [color, setColor] = useState<any>('e80c0c');
    const [searchValue, setSearchValue] = useState<string>('');
    const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [dataToDelete, setDataToDelete] = useState<any | null>();
    const [selectedmarker, setSelectedMarker] = useState<any>(null);
    const [errors, setErrors] = useState<any>({
        markerlabel: '',
        marker: ''
    });
    const menu = useRef<Menu | null>(null);
    const router = useRouter();
    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    const settings = () => {
        router.push('/idms/settings?index=1');
    };
    const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>, task: any) => {
        setSelectedMarker(task);
        menu.current?.toggle(event);
    };
    useEffect(() => {
        const delay = 500; // debounce delay in ms

        const handler = setTimeout(() => {
            fetchList();
        }, delay);

        return () => {
            clearTimeout(handler); // cleanup on re-render or unmount
        };
    }, [dataPerPage, pageNo, searchValue]);

    const fetchList = async () => {
        setLoading(false);

        const body = {
            // search_by: 'name',
            // search: searchValue
        };

        const queryParams = {
            page: pageNo.toString(),
            per_page: dataPerPage.toString(),
            sort_order: 'desc',
            sort_by: 'created_at',
            search_by: 'marker_label',
            search: searchValue || ''
        };
        setLoading(true);

        const awaitPromise = commonService
            .postServiceWithParams(`/page-marker/list`, body, queryParams)
            .then((res: any) => {
                // showSuccess(res?.message);
                setMarkers(res?.data?.results);
                setTotalRecords(res?.data?.pagination?.total);
            })
            .catch((err: any) => {
                showError(err?.message);
            });
        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    }; // visible, mode, cur

    const createMarker = () => {
        // router.push('/idms/settings/folder_structure_settings/create-structure');
        setDialogVisible(true);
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

    const onSort = (e: any) => {
        setSort({ field: e.sortField, order: e.sortOrder === 1 ? 'ASC' : 'DESC' });
    };

    const onSelectionChange = (e: any) => {
        setSelectedStructure(e.value);
    };

    const handleChange = (e: any) => {
        setSearchValue(e.target.value);
    };

    const header = (
        <>
            <div className="flex justify-content-between align-items-center">
                <h5>Page Markers</h5>
                <div className="flex gap-3 "></div>
                <div className="flex gap-3">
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
                    <Button
                        type="button"
                        icon="pi pi-plus"
                        label="Create New"
                        outlined
                        className="w-full sm:w-auto flex-order-0 sm:flex-order-1"
                        onClick={() => (checkPermission('create_advanced_settings') ? createMarker() : showWarning("You don't have the required access to create"))}
                    />
                </div>
            </div>
        </>
    );

    const MarkerFooter = () => {
        return (
            <div>
                <Button
                    label="Submit"
                    // icon="pi pi-check"
                    onClick={() => onSaveClick()}
                    autoFocus
                />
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
    const onColorChange = (newColor: any, rowData: any) => {
        const updatedMarkers = markers.map((marker: any) => (marker.id === rowData.id ? { ...marker, color: newColor } : marker));
        setMarkers(updatedMarkers);
    };
    const colorPickerTemplate = (rowData: any) => {
        return <ColorPicker value={rowData.marker_color} style={{ pointerEvents: 'none' }} />;
    };

    const footer1 = renderFooter1();
    const onEditClick = () => {
        setSelectedRow({ ...selectedmarker }); // Clone the row data
        setDialogVisible(true); // Open the dialog
        setEditMarker(true);
        setSelectedMarkerId(selectedmarker.id);
    };

    // const onSaveClick = () => {
    //     setMarkers((prevMarkers: any) => prevMarkers.map((marker: any) => (marker.id === selectedRow.id ? selectedRow : marker)));
    //     setDialogVisible(false); // Close the dialog
    //     setEditMarker(false);
    // };

    const resetForm = () => {
        setMarkerLabel(''); // Clear the marker label
        setColor('e80c0c'); // Clear the marker color
        setSelectedRow(null); // Clear the selected row
    };

    const onSaveClick = async () => {
        const markerLabelValue = selectedRow ? selectedRow.marker_label.trim() : markerlabel.trim();
        const markerColorValue = selectedRow ? selectedRow.marker_color : color;

        setIsSubmitted(true);

        // Validate marker label
        if (!markerLabelValue || markerLabelValue.trim() === '') {
            showError('Marker label cannot be empty.');
            return; // Exit the function if validation fails
        }

        const body = {
            marker_label: markerLabelValue,
            marker_color: markerColorValue
        };
        if (editMarker && selectedMarkerId) {
            // If in edit mode, call the API to update the existing marker
            setLoading(true);
            const awaitPromise = commonService
                .patchService(`/page-marker/${selectedMarkerId}`, body)
                .then((res: any) => {
                    showSuccess(res?.message);
                    setDialogVisible(false);
                    setMarkerLabel('');
                    setColor('e80c0c');
                    setSelectedRow(null);
                    fetchList();
                })
                .catch((err: any) => {
                    // showError(err?.message);
                    setErrors((prevErrors: any) => ({
                        ...prevErrors,
                        markerlabel: err.message
                    }));

                    // setDialogVisible(false);
                });
            await Promise.all([awaitPromise, delay(500)]);

            setLoading(false);
        } else {
            // If not in edit mode, call the API to create a new marker
            setLoading(true);
            const awaitPromise = commonService
                .postService('/page-marker', body)
                .then((res: any) => {
                    showSuccess(res?.message);
                    setDialogVisible(false);
                    fetchList();
                    resetForm();
                })
                .catch((err: any) => {
                    setErrors((prevErrors: any) => ({
                        ...prevErrors,
                        markerlabel: err?.message
                    }));
                });
            await Promise.all([awaitPromise, delay(500)]);
            setLoading(false);
        }

        // setMarkers((prevMarkers: any) => prevMarkers.map((marker: any) => (marker.id === selectedRow.id ? selectedRow : marker)));
        // setDialogVisible(false); // Close the dialog
        setEditMarker(false);
    };

    const handleDelete = async () => {
        const rowData = dataToDelete;

        const payload: payload = {
            id: rowData?.id,
            is_active: false,
            is_delete: true
        };

        setLoading(true);
        const awaitPromise = commonService
            .deleteService(`/page-marker/${rowData?.id}`)
            ?.then((res) => {
                showSuccess(res?.message);
                handleDeleteClose();
                setDataToDelete(null);
                fetchList();
            })
            .catch((err) => {
                showError(err?.message);
                setDataToDelete(null);
                handleDeleteClose();
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const handleDeleteConfirm = async () => {
        setDataToDelete(selectedmarker);
        setDeleteConfirmVisible(true);
    };

    const editTemplate = (rowData: any) => {
        const menuItems = [
            {
                label: 'Edit',
                icon: 'pi pi-pencil',
                command: () => (checkPermission('edit_advanced_settings') ? onEditClick() : showWarning("You don't have the required access to edit"))
            },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                command: () => (checkPermission('delete_advanced_settings') ? handleDeleteConfirm() : showWarning("You don't have the required access to delete"))
            }
        ];
        return (
            <div className="flex">
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={(e) => toggleMenu(e, rowData)}></Button>
                <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
                {/* <Button icon="pi pi-pencil" className="p-button-text" onClick={() => (checkPermission('edit_advanced_settings') ? onEditClick(rowData) : showWarning("You don't have the required permissions to edit"))} />{' '}
                <Button icon="pi pi-trash" className="p-button-text" onClick={() => (checkPermission('delete_advanced_settings') ? handleDeleteConfirm(rowData) : showWarning("You don't have the required permissions to delete"))} /> */}
            </div>
        );
    };

    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
    };

    const deleteConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleDeleteClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={handleDelete} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} draggable={false} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                <p>The Page mark will be removed across the system. Are you sure you want to continue?</p>
            </Dialog>
        );
    };

    return (
        <>
            <Button label="Back to settings  " className="ml-2" link icon="pi pi-arrow-left" onClick={settings} />
            <div className="p-4">
                {loading && <Loader />}
                {confirmDeleteDialog()}
                <div className="grid ">
                    <div className="col-12 ">
                        <div className="card p-0 ">
                            <DataTable
                                stripedRows
                                value={markers}
                                sortField={sort.field}
                                sortOrder={sort.order === 'ASC' ? 1 : -1}
                                onSort={onSort}
                                header={header}
                                footer={footer1}
                                selection={selectedStructure}
                                onSelectionChange={onSelectionChange}
                                onPage={onPageChange}
                                // paginator
                                emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                                paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                                // paginatorLeft={paginatorLeft}
                                // paginatorRight={paginatorRight}
                                // currentPageReportTemplate={`Total ${totalRecords}`}
                                currentPageReportTemplate={`Showing {first} to {last} of ${totalRecords}`}
                                rows={dataPerPage}
                                rowsPerPageOptions={[5, 10, 15, 20]}
                                responsiveLayout="scroll"
                            >
                                <Column field="marker_label" header="Label" body={(rowData) => rowData?.marker_label || '-'} style={{ minWidth: '5rem' }}></Column>
                                <Column header="Marker" style={{ minWidth: '15rem' }} body={(rowData: any) => colorPickerTemplate(rowData)}></Column>

                                {/* <Column body={(rowData: any) => <ActionBodyTemplate rowData={rowData} deleteStructure={deleteStructure} />} header="Action" style={{ minWidth: '5rem' }}></Column> */}
                                <Column header="Action" body={editTemplate} style={{ minWidth: '10rem' }}></Column>
                            </DataTable>

                            {/* <Paginator
                                first={(pageNo - 1) * dataPerPage}
                                rows={dataPerPage}
                                totalRecords={totalRecords}
                                rowsPerPageOptions={[ 5, 10, 15, 20 ]}
                                onPageChange={onPageChange}
                                template="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
                                currentPageReportTemplate={`Showing {first} to {last} of ${totalRecords}`}
                            /> */}
                        </div>
                    </div>
                </div>
                {isDialogVisible && (
                    <Dialog
                        draggable={false}
                        visible={isDialogVisible}
                        style={{ width: '450px' }}
                        header={editMarker ? 'Edit Marker' : ' Create Marker'}
                        modal
                        footer={MarkerFooter}
                        onHide={() => {
                            setDialogVisible(false);
                            setEditMarker(false);
                            setSelectedRow(null);
                            setMarkerLabel('');
                            setColor('e80c0c');
                        }}
                    >
                        <div className="flex justify-content-center flex-column gap-2">
                            <label htmlFor="markerlabel" className="font-semibold">
                                Marker Label
                            </label>
                            <InputText
                                placeholder="Marker Label"
                                id="markerlabel"
                                value={selectedRow ? selectedRow.marker_label : markerlabel}
                                maxLength={40}
                                onChange={(e) =>
                                    selectedRow
                                        ? setSelectedRow((prev: any) => ({
                                              ...prev,
                                              marker_label: e.target.value
                                          }))
                                        : setMarkerLabel(e.target.value)
                                }
                                className="h-3rem"
                            />
                            {errors?.markerlabel && <small className="p-error">{errors?.markerlabel}</small>}
                            <label htmlFor="marker" className="mt-2 font-semibold">
                                Marker
                            </label>
                            <div className="p-inputgroup flex-1">
                                <InputText
                                    placeholder="Marker"
                                    id="marker"
                                    value={selectedRow ? selectedRow.marker_color : color}
                                    onChange={(e) =>
                                        selectedRow
                                            ? setSelectedRow((prev: any) => ({
                                                  ...prev,
                                                  marker_color: e.target.value
                                              }))
                                            : setColor(e.target.value)
                                    }
                                    className="w-screen"
                                />
                                <span className="p-inputgroup-addon">
                                    <ColorPicker
                                        value={selectedRow ? selectedRow.marker_color : color}
                                        format="hex"
                                        onChange={(e) =>
                                            selectedRow
                                                ? setSelectedRow((prev: any) => ({
                                                      ...prev,
                                                      marker_color: e.value
                                                  }))
                                                : setColor(e.target.value)
                                        }
                                    />
                                </span>
                            </div>
                        </div>
                    </Dialog>
                )}
            </div>
        </>
    );
};

export default PageMarker;
