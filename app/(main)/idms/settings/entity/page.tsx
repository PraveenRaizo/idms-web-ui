'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable, SortOrder } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { ProductService } from '../../../../../demo/service/ProductService';
import { Demo } from '../../../../../types/demo';
import { Paginator, PaginatorCurrentPageReportOptions, PaginatorNextPageLinkOptions, PaginatorPageChangeEvent, PaginatorPageLinksOptions, PaginatorPrevPageLinkOptions, PaginatorRowsPerPageDropdownOptions } from 'primereact/paginator';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import { InputSwitch } from 'primereact/inputswitch';
import { Menu } from 'primereact/menu';
import { Toast } from 'primereact/toast';
import axios from 'axios';
import { showError, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { commonService } from '@/app/helpers/common.service';
import IDMSLoader from '@/layout/IDMSLoader';
import { Checkbox } from 'primereact/checkbox';
import Loader from '@/app/(main)/utilities/Loader';
import { format, parse } from 'date-fns';
import { useAppSelector } from '@/store/page';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import { debounce } from '@/app/helpers/debounce';

interface Entity {
    created_at: Date;
    document_name: string;
    folder_name: string;
    id: number;
    location: {
        path: string;
    };
    updated_at: Date;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const formatDate = (dateString: string) => format(new Date(dateString), 'MM-dd-yyyy HH:MM');

export default function EntityInfo() {
    const router = useRouter();
    const [reloadTrigger, setReloadTrigger] = useState(0);
    const [searchValue, setSearchValue] = useState<string>('');
    const [searchChangeValue, setSearchChangeValue] = useState<string>('');
    const [selectedNotifications, setSelectedNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pageNo, setPageNo] = useState<number>(1);
    const [dataPerPage, setDataPerPage] = useState<number>(5);
    const [totalRecords, setTotalRecords] = useState<number>(5);

    const [pageInput, setPageInput] = useState<string>(`${pageNo}`);
    const [pageInputTooltip] = useState<string>("Press 'Enter' key to go to this page.");

    const [sortOrder, setSort] = useState<string>('DESC');
    const [sortBy, setSortBy] = useState<string>('created_at');

    const [viewpermission, setViewPermission] = useState<boolean>(false);
    const [filearray, setFileArray] = useState<any>();
    const [folderarray, setFolderArray] = useState<any>();
    const [isLoading, setIsLoading] = useState<any>();
    const toast = useRef<Toast | null>(null);
    const [entity, setEntity] = useState<Entity[]>([]);
    let [permissionlist, setPermissionList] = useState<any>();
    const [selectedValues, setSelectedValues] = useState<any>([]);
    const [entityId, setEntityId] = useState<any>();
    const [entityType, setEntitytype] = useState<any>();
    const [initialLoad, setInitialLoad] = useState<boolean>(true);

    const permission = useAppSelector((state: any) => state?.user?.permissions);

    const checkPermission = (permissionName: any) => {
        return permission?.some((permission: any) => permission.permission_name === permissionName);
    };
    interface ActionBodyTemplateProps {
        rowData: any;
        deleteEntity: (id: number) => void;
    }
    useEffect(() => {
        fetchEntities();
        getAllPermissionsData();
    }, [dataPerPage, pageNo, sortBy, sortOrder, reloadTrigger]);

    useEffect(() => {
        const delay = 500; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (initialLoad) return;
            if (pageNo == 1) fetchEntities();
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
    useEffect(() => {
        getAllPermissionsData();
    }, []);

    const ActionBodyTemplate: React.FC<ActionBodyTemplateProps> = ({ rowData, deleteEntity }) => {
        const router = useRouter();
        const menu = useRef<Menu | null>(null);

        const menuItems = [
            { label: 'View', icon: 'pi pi-eye', command: () => router.push(`/idms/settings/entity/create-entity?id=${rowData.id}`) },
            {
                label: 'Delete',
                icon: 'pi pi-trash',
                visible: true,
                command: () => {
                    checkPermission('delete_general_settings') ? confirm1(rowData.id) : showWarning("You don't have the required access to delete ");
                }
            }
            // {
            //     label: 'Add Permission',
            //     icon: 'pi pi-plus-circle',
            //     command: () => {
            //         setViewPermission(true);
            //         getPermissionSelected(rowData);
            //         setEntityId(rowData?.id);
            //         // setEntitytype(rowData?.entity_type);
            //     }
            // }
        ];

        const toggleMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
            menu.current?.toggle(event);
        };

        return (
            <>
                <Button type="button" icon="pi pi-ellipsis-v" className="z-3 ml-auto sm:ml-0" rounded text onClick={toggleMenu} />
                <Menu ref={menu} popup model={menuItems} className="w-12rem" />
            </>
        );
    };

    const getPermissionSelected = (data: any) => {
        const cleanedData = data.permissions
            .map((permission: any) => {
                // Check if permission exists in permissionlist
                const isPermissionIncluded = permissionlist?.find((item: any) => item?.id === permission?.id);

                // if (isPermissionIncluded) {
                //     return {
                //         id: permission?.id,
                //         name: permission?.permission_name
                //         // Add other necessary properties here
                //     };
                // }

                return isPermissionIncluded; // Exclude if not matched
            })
            .filter(Boolean); // Remove null values

        setSelectedValues(cleanedData);
    };
    const backToSettings = () => {
        router.push('/idms/settings?index=0');
    };

    const fetchEntities = async () => {
        setLoading(true);

        const body = {
            // search_by: 'name',
            // search: searchValue
        };

        const queryParams = new URLSearchParams({
            page: pageNo.toString(), // Convert numbers to strings for URL parameters
            per_page: dataPerPage.toString(),

            sort_by: String(sortBy),
            sort_order: String(sortOrder),

            search_by: 'name',
            search: searchValue || ''
        }).toString();

        const awaitPromise = commonService
            .postServiceWithParams(`/entity-setting/list`, body, queryParams)
            .then((res) => {
                const formattedResults = res?.data?.results?.map((item: any) => ({
                    ...item,
                    created_at: convertDateFormat(item?.created_at)
                }));
                // setEntity(formattedResults);
                setEntity(res?.data?.results);
                setTotalRecords(res.data.pagination.total);
                setInitialLoad(false);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };
    const getAllPermissionsData = () => {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
            per_page: '100'
        }).toString();

        commonService
            .postServiceWithParams(`/permission/list`, { filter: '' }, queryParams)
            .then((res) => {
                // setPermissionList(res?.data?.results);
                permissionlist = res?.data?.results;
                setPermissionList(res?.data?.results);
                groupBy(res?.data?.results);
                // setGroupsList(results);

                setIsLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setIsLoading(false);
                showError(err?.message);
            });
    };

    const groupBy = (data: any) => {
        const result = data.reduce((acc: any, item: any) => {
            const key = item?.permission_group;

            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(item);
            return acc;
        }, {});

        const fileArray = result?.['File Management']?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });
        const folderArray = result?.['Folder Management']?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });

        setFileArray(fileArray);
        setFolderArray(folderArray);
        return result;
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
    const createEntity = () => {
        router.push('/idms/settings/entity/create-entity');
    };

    const onSelectionChange = (e: any) => {
        setSelectedNotifications(e.value);
    };

    const handleChange = (e: any) => {
        // setSearchChangeValue(e.target.value);
        setSearchValue(e.target.value);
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

    // const onPageInputChange = (e: any) => {
    //     setCurrentPage(e.target.value);
    // };

    // const onPageChange = (e: PaginatorPageChangeEvent, index: number) => {
    //     setFirst(first.map((f, i) => (index === i ? e.first : f)));
    //     setRows(rows.map((r, i) => (index === i ? e.rows : r)));
    // };

    // Delete entity is not needed anymore!!!!!

    const confirm1 = (rowData: any) => {
        confirmDialog({
            message: 'Do you really need to delete ?',
            header: 'Warning',
            // icon: 'pi pi-exclamation-triangle',
            accept: () => deleteEntity(rowData),
            reject: () => {}
        });
    };
    const deleteEntity = async (id: number) => {
        setLoading(true);

        const apiCallPromise = commonService
            .deleteService(`/entity-setting/${id}`)
            .then((res) => {
                showSuccess('Entity deleted successfully');
                setReloadTrigger((prev) => prev + 1);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);
        setLoading(false);

        // try {
        //     const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/entity-setting/delete/${id}`, {
        //         method: 'DELETE'
        //     });
        //     if (!res.ok) {
        //         throw new Error('Failed to delete folder structure.');
        //     }
        //     const data = await res.json();
        //     await fetchEntities();
        //     toast.current?.show({ severity: 'success', summary: 'Success', detail: 'Folder structure deleted successfully', life: 3000 });
        // } catch (err) {
        //     console.error('Error Deleting Folder Structure:', err);
        //     toast.current?.show({ severity: 'warn', summary: 'Error', detail: 'Failed to delete the folder structure', life: 3000 });
        // } finally {
        //     setLoading(false);
        // }
    };

    // const onGlobalFilterChange = (e: any) => {
    //     setGlobalFilterValue1(e.target.value);
    // };
    const sort = (e: any) => {
        setSortBy(e.sortField);

        e.sortOrder === 1 ? setSort('ASC') : setSort('DESC');
    };

    const renderHeader1 = () => {
        return (
            <div className="flex justify-content-between align-items-center">
                <h5>Entity Info</h5>
                <div className="flex gap-3">
                    <span className="p-input-icon-left w-full sm:w-20rem flex-order-1 sm:flex-order-0">
                        <i className="pi pi-search"></i>
                        <InputText
                            value={searchValue}
                            onChange={handleChange}
                            // onKeyUp={handleSearchKeyUp}
                            placeholder="Search by entity"
                            className="w-full"
                        />
                    </span>
                    <Button type="button" label="Create Entity" icon="pi pi-plus" outlined onClick={() => (checkPermission('create_general_settings') ? createEntity() : showWarning("You don't have the required access to create"))} />
                </div>
            </div>
        );
    };

    const header1 = renderHeader1();

    const DateTemplate = (rowData: any) => {
        return <p>{rowData?.created_at ? convertDateFormat(rowData?.created_at) : '-'}</p>;
    };

    const capitalizeFirstLetter = (str: string) => {
        return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
    };

    const EntityTemplate = (rowData: any) => {
        return <p>{rowData?.entity_type ? capitalizeFirstLetter(rowData.entity_type) : '-'}</p>;
    };
    // const locationTemplate = (rowData: Entity) => {
    //     const path = rowData.location?.path || 'N/A';
    //     const trimmedPath = path.length > 30 ? `${path.substring(0, 30)}...` : path;

    //     return <span title={path}>{trimmedPath}</span>;
    // };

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
    const handleSubmitPermissions = () => {
        setIsLoading(true);
        const permissions = selectedValues?.map((item: any) => {
            return item?.id;
        });
        commonService
            .postService(`/entity-setting/update-permissions`, {
                entity_id: entityId,
                permissions: permissions
            })
            .then((res) => {
                showSuccess(res?.message);
                setIsLoading(false);
                fetchEntities();
                setViewPermission(false);
            })
            .catch((err) => {
                setIsLoading(false);
                showError(err?.message);
            });
    };
    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap"> Add Permission</span>
        </div>
    );
    const footer = (
        <div className="flex justify-content-between gap-3">
            <Button className="flex-1 p-button-secondary" label="Cancel" onClick={() => setViewPermission(false)}></Button>
            <Button className="flex-1" label="Apply" onClick={handleSubmitPermissions}></Button>
        </div>
    );

    // const onSort = (e: any) => {
    //     setSortField(e.sortField);
    //     // setSortOrder(e.sortOrder);
    //     e.sortOrder === 1 ? setSortOrder('ASC') : setSortOrder('DESC');
    // };

    return (
        <>
            <Toast ref={toast} />
            {loading && <Loader />}
            <ConfirmDialog />

            <Button label="Back To Settings" className="mb-2 mr-2" link icon="pi pi-arrow-left" onClick={backToSettings} />
            <div className="grid">
                <div className="col-12">
                    <div className="card p-0 ml-2">
                        <DataTable
                            stripedRows
                            value={entity}
                            selectionMode={'multiple'}
                            selection={selectedNotifications}
                            onSelectionChange={onSelectionChange}
                            header={header1}
                            footer={footer1}
                            onSort={sort}
                            sortField={sortBy}
                            sortOrder={sortOrder === 'ASC' ? 1 : -1}
                            emptyMessage={() => <div className="flex justify-content-center align-items-center font-bold">No Result Found</div>}
                        >
                            {/* <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column> */}
                            <Column field="name" header="Entity" body={(rowData) => rowData?.name || '-'} sortable></Column>
                            <Column field="structure.folder_name" body={(rowData) => rowData?.structure.folder_name || '-'} header="Entity Location"></Column>
                            {/* body={(rowData) => rowData.structure || 'N/A'} */}
                            <Column body={EntityTemplate} field="entity_type" header="Entity Type" sortable></Column>
                            {/* <Column
                                field="loss_type.name"
                                header="Loss Type"
                                body={(rowData) => {
                                    return rowData?.loss_type?.name || '-';
                                }}
                                sortable
                                style={{ minWidth: '5rem' }}
                            ></Column> */}
                            <Column
                                field="division.division_name"
                                header="Department"
                                body={(rowData) => {
                                    return rowData?.division?.division_name || '-';
                                }}
                                sortable
                                style={{ minWidth: '5rem' }}
                            ></Column>
                            <Column body={DateTemplate} field="created_at" header="Created On" sortable></Column>
                            {/* <Column field='created_at' header="Created At" sortable></Column>
                            <Column field='updated_at' header="Updated At" sortable></Column> */}
                            <Column body={(rowData) => <ActionBodyTemplate rowData={rowData} deleteEntity={deleteEntity} />} header="Action" headerClassName="w-10rem" />
                        </DataTable>
                    </div>
                </div>
            </div>
            <Dialog
                visible={viewpermission}
                draggable={false}
                modal
                header={headerElement}
                footer={footer}
                style={{ width: '30rem', maxHeight: '80vh' }}
                onHide={() => {
                    if (!viewpermission) return;
                    setViewPermission(false);
                }}
            >
                {isLoading && <Loader />}
                <div className=" flex flex-column gap-3">
                    {entityType !== 'document'
                        ? folderarray?.map((setting: any) => (
                              <div key={setting.id} className="flex ">
                                  <Checkbox inputId={`ingredient-${setting.id}`} name="ingredients" value={setting} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === setting.id)} />
                                  <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                      {formatFieldLabel(setting.name)}
                                  </label>
                              </div>
                          ))
                        : filearray?.map((setting: any) => (
                              <div key={setting.id} className="flex ">
                                  <Checkbox inputId={`ingredient-${setting.id}`} name="ingredients" value={setting} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === setting.id)} />
                                  <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                      {formatFieldLabel(setting.name)}
                                  </label>
                              </div>
                          ))}
                </div>
            </Dialog>
        </>
    );
}
