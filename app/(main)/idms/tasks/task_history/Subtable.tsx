import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError } from '@/app/helpers/toast.helpers';
import useForm from '@/app/hooks/useForm';
import { TaskhistoryFilterValidation } from '@/app/hooks/validateRules';
import { TaskHistoryPopupData } from '@/demo/service/TaskService';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Checkbox, CheckboxChangeEvent } from 'primereact/checkbox';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import React, { useEffect, useState } from 'react';

const Subtable = (props: any) => {
    const subcategories = [
        { id: 1, name: 'Assigned To', fieldname: 'assigned_to' },
        { id: 2, name: 'Date Available', fieldname: 'date_initiated' },
        { id: 3, name: ' Date Captured', fieldname: 'document_date_captured' },
        { id: 4, name: 'Document Description', fieldname: 'document_description' },
        { id: 5, name: 'Document Name', fieldname: 'document_name' },
        { id: 6, name: 'Document Type', fieldname: 'document_type' },
        { id: 7, name: 'Modified Date', fieldname: 'modified_date' },
        { id: 8, name: 'File Name' },
        { id: 9, name: 'File Number', fieldname: 'file_number' },
        { id: 10, name: 'File Type Description' },
        { id: 11, name: 'Folder Description', fieldname: 'folder_description' },
        { id: 12, name: 'Folder Name', fieldname: 'folder_name' },
        { id: 13, name: 'intiated', fieldname: 'date_initiated' },
        { id: 14, name: 'Location Name', fieldname: 'department' },
        { id: 15, name: 'Operation', fieldname: 'operation' },
        { id: 16, name: 'Operation By User', fieldname: 'operation_by' },
        { id: 17, name: 'Operation Time', fieldname: 'created_at' },
        { id: 18, name: 'Priority', fieldname: 'priority' },
        { id: 19, name: 'Start Time', fieldname: 'created_at' },
        { id: 20, name: 'Status', fieldname: 'status' },
        { id: 21, name: 'Step', fieldname: 'step' },
        { id: 22, name: 'Task Id', fieldname: 'task_id' },
        { id: 23, name: 'Folder Type', fieldname: 'folder_type' },
        { id: 24, name: 'End Time', fieldname: 'due_date' },
        { id: 25, name: 'Description', fieldname: 'task_description' },
        { id: 26, name: 'Flow', fieldname: 'department' },
        { id: 27, name: 'Deadline', fieldname: 'due_date' }
        // { id: 39, name: 'Task Description' },

        // // { id: 3, name: 'Debug Status' },
        // // { id: 9, name: 'Attributes' },
        // { id: 41, name: 'Folder Type' }
    ];
    const [assignBySearch, setAssignBySearch] = useState('');   
    const [selectedsubcategories, setSelectedSubCategories] = useState<any>(subcategories);
    const [selectedsubColumns, setSelectedSubColumns] = useState<any>(subcategories ? subcategories : selectedsubcategories);
    const [subcolumnViewVisible, setSubColumnViewvisible] = useState<boolean>(false);
    const [departmentoptions, setDepartmentOptions] = useState<any>();
    const [tabledata, setTabledata] = useState<any>();
    const [visible, setVisible] = useState<boolean>(false);
    const [userlist, setUserlist] = useState<any>();
    const [filter, setFilter] = useState<boolean>(false);
    const [loading, setLoading] = useState<any>(false);

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchUsers();
        }, 500); // Adjust delay (in ms) as needed

        return () => {
            clearTimeout(handler); // Cleanup to avoid unnecessary calls
        };
    }, [assignBySearch]);

    useEffect(() => {
        getDrawers();
        fetchUsers();
        fetchSubtaskhistory();
    }, [props]);

    useEffect(() => {
        fetchSubtaskhistory();
    }, [filter]);
    const fetchSubtaskhistory = () => {
        setLoading(true);
        const openTaskfilter: any = {
            // status: status
        };
        const additionalFields = {
            assigned_to: values?.assigned_to?.id,
            file_number: values?.file_number,
            // step: values?.step?.id,
            date_initiated: values?.date_initiated && convertDateFormat(values?.date_initiated),
            due_date: values?.due_date && convertDateFormat(values?.due_date),
            // priority: values?.priority?.id,
            // task_description: values?.task_description?.id,
            department: values?.flow?.name,
            folder_name: values?.folder_name,
            document_name: values?.document_name
        };

        Object.entries(additionalFields).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                openTaskfilter[key] = value;
            }
        });
        commonService
            .postService(`/task-history/task/${props?.rowdata?.task?.id}`, { filter: openTaskfilter })
            .then((res) => {
                setTabledata(res?.data?.results);
                setVisible(false);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };

    const getDrawers = () => {
        commonService
            .getServices(`/department/list-all`)
            .then((res) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.department_name,
                        id: item?.id
                    };
                });
                setDepartmentOptions(result);
            })
            .catch((err) => {});
    };
    const fetchUsers = () => {
            commonService
                .postServiceWithParams(
                    `/team/division`,
                    { filter: {} },
                    {
                        per_page: 200,
                        page: 1,
                        sort_by: '',
                        sort_order: '',
                        search: assignBySearch || ''
                    }
                )
                .then((res) => {
                    const result = Array.from(
                        new Map(
                            res?.data?.results?.map((item: any) => {
                                return [
                                    item?.account?.id,
                                    {
                                        name: item?.account?.account_name,
                                        id: item?.account?.id,
                                        value: item
                                    }
                                ];
                            })
                        ).values()
                    );
                                
                    setUserlist(result);
                })
                .catch((err) => {});
        };
    const isISODateString = (value: any): boolean => {
        return typeof value === 'string' && !isNaN(Date.parse(value));
    };

    const onSubCategoryChange = (e: CheckboxChangeEvent) => {
        let _selectedCategories = [...selectedsubcategories];

        if (e.checked) {
            _selectedCategories.push(e.value);
        } else {
            _selectedCategories = _selectedCategories.filter((category) => category.id !== e.value.id); // Fix: use e.value.id
        }

        setSelectedSubCategories(_selectedCategories);
    };
    const initialValue = {
        file_number: '',
        assigned_to: null,
        date_initiated: null,
        document_name: '',
        flow: null,
        folder_name: ''
    };
    const columnViewHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Customise Column View</span>
        </div>
    );
    const handleApplyColumnView = () => {
        if (selectedsubcategories?.length < 2) {
            showError('Atleast 2 columns should be selected');
            return;
        }
        setSelectedSubColumns(selectedsubcategories?.sort((a: any, b: any) => a?.id - b?.id));
        setSubColumnViewvisible(false);
    };
    const isValuesEmpty = (obj: any) => {
        return Object.values(obj).every((val) => {
            if (val === null || val === '') return true;

            if (val instanceof Date) {
                return isNaN(val.getTime()); // invalid or empty date
            }

            if (typeof val === 'object' && !Array.isArray(val)) {
                // For objects like { id: null } or { start_date: null }
                return Object.values(val).every((v) => v === null || v === '');
            }

            return false; // strings, numbers, valid dates, etc.
        });
    };

    const SubcolumnViewFooterContent = (
        <div className="grid">
            {/* <div className="col-6">
                <Button className="w-full" label="Reset" onClick={() => setSubColumnViewvisible(false)} />
            </div> */}
            <div className="col-6">
                <Button className="w-full" label="Apply" onClick={handleApplyColumnView} />
            </div>
        </div>
    );

    const tableModelHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Task History</span>
        </div>
    );

    const rederHeaderPopup = () => {
        return (
            <div className="flex justify-content-between align-items-center">
                <h5 className="m-0">{props?.rowdata?.file_number}</h5>
                <div className="flex gap-3">
                    <Button type="button" icon="pi pi-filter" outlined onClick={() => setVisible(true)} />
                    <Button type="button" icon="pi pi-table" outlined onClick={() => setSubColumnViewvisible(true)} />
                </div>
            </div>
        );
    };
    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );
    const headerPopup = rederHeaderPopup();
    const SubRowTemplate = (rowData: any, fieldName: string) => {
        // return <> {fieldName === 'assigned_to' ? <span>{rowData?.assigned_to?.account_name} </span> : <span>{isISODateString(rowData?.history[fieldName]) ? convertDateFormat(rowData?.history[fieldName]) : rowData?.history[fieldName]}</span>}</>;
        return (
            <>
                {fieldName === 'assigned_to' ? (
                    <span>{rowData?.assigned_to?.account_name || 'N/A'} </span>
                ) : fieldName === 'task_id' ? (
                    <span>{rowData?.task?.task_id || 'N/A'}</span>
                ) : fieldName === 'document_description' ? (
                    <span>{rowData?.folder?.folder_properties?.document_description || 'N/A'}</span>
                ) : fieldName === 'folder_description' ? (
                    <span>{rowData?.folder?.parent?.folder_properties?.folder_description || 'N/A'}</span>
                ) : fieldName === 'operation_by' ? (
                    <span>{rowData?.created_by?.account_name || 'N/A'}</span>
                ) : fieldName === 'step' ? (
                    <span>{rowData?.step?.step_name || 'N/A'}</span>
                ) : (
                    <span>{isISODateString(rowData[fieldName]) ? convertDateFormat(rowData[fieldName]) : rowData[fieldName] || 'N/A'}</span>
                )}
            </>
        );
        // return <p></p>;
    };

    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, fetchSubtaskhistory, TaskhistoryFilterValidation);


    return (
        <div>
            <Dialog
                draggable={false}
                visible={subcolumnViewVisible}
                modal
                header={columnViewHeaderElement}
                footer={SubcolumnViewFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-7 lg:w-3 h-30rem"
                onHide={() => {
                    if (!subcolumnViewVisible) return;
                    setSubColumnViewvisible(false);
                }}
            >
                <div className="grid py-2 px-3">
                    <div className="col-12">
                        <div className="p-fluid formgrid grid flex flex-column gap-3 ">
                            {subcategories.map((category) => {
                                return (
                                    <div key={category.id} className="flex align-items-center ">
                                        <Checkbox inputId={category?.id.toString()} name="category" value={category} onChange={onSubCategoryChange} checked={selectedsubcategories?.some((item: any) => item?.id === category?.id)} />
                                        <label htmlFor={category?.id.toString()} className="ml-2">
                                            {category.name}
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </Dialog>
            {/* Table Modal */}
            <Dialog
                draggable={false}
                visible={props?.showpopup}
                modal
                header={tableModelHeaderElement}
                // header={filterHeaderElement}
                // footer={footerContent}
                style={{ height: '55vh', width: '70vw', padding: '0' }}
                onHide={() => {
                    if (!props?.showpopup) return;
                    props?.setShowPopup(false);
                }}
            >
                {loading && <Loader />}
                <div className="card p-0">
                    <DataTable
                        value={tabledata}
                        // expandedRows={expandedRows}
                        // onRowToggle={(e) => showTableModal(e.data)}
                        // paginator
                        rows={5}
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        currentPageReportTemplate="{first} to {last} of {totalRecords} cars"
                        rowsPerPageOptions={[5, 10, 25]}
                        // totalRecords={TaskData.length}
                        responsiveLayout="scroll"
                        // rowExpansionTemplate={rowExpansionTemplate}
                        dataKey="id"
                        header={headerPopup}
                        stripedRows
                        rowHover
                        // footer={footer1}
                        // loading={}
                        scrollable
                    >
                        {/* <Column header="Assigned To" field="assigned_to" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Date Available" field="date_available" dataType="date" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Document Name" field="document_name" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Description" field="description" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Document" field="document" style={{ minWidth: '10rem' }} sortable />
                        <Column header="Flow" field="flow" style={{ minWidth: '10rem', height: '4rem' }} className="font-bold" sortable /> */}
                        {selectedsubColumns?.map((item: any) => (
                            <Column key={item?.id} header={item?.name} field={item?.fieldname} body={(rowData) => SubRowTemplate(rowData, item?.fieldname)} style={{ minWidth: '13em' }} />
                        ))}
                    </DataTable>
                </div>
            </Dialog>
            <Dialog
                draggable={false}
                visible={visible}
                modal
                header={filterHeaderElement}
                // footer={footerContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                }}
            >
                {loading && <Loader />}

                <div className="grid py-2">
                    <div className="col-12">
                        <form onSubmit={handleSubmit}>
                            <div className="p-fluid formgrid grid">
                                {/* {!hideFile && ( */}
                                <div className="field col-12">
                                    <label htmlFor="file_number" className="text-900 font-semibold">
                                        File Number
                                    </label>
                                    <InputText id="file_number" type="text" onChange={handleChange} value={values?.file_number} name="file_number" />
                                </div>
                                {/* )} */}
                                <div className="field col-12">
                                    <label htmlFor="assigned_to" className="text-900 font-semibold">
                                        Assigned To
                                    </label>
                                    {/* <InputText id="assigned_to" type="text" onChange={handleChange} value={values?.file_number}/> */}
                                    <Dropdown
                                        value={values?.assigned_to}
                                        name="assigned_to"
                                        onChange={handleChange}
                                        options={userlist}
                                        optionLabel="name"
                                        placeholder=""
                                        className="w-full "
                                        filter
                                        filterBy="name"
                                        onFilter={(event) => {
                                            setAssignBySearch(event?.filter);
                                        }}
                                    />
                                </div>
                                <div className="field col-12">
                                    <label htmlFor="firstname2" className="text-900 font-semibold">
                                        Date Initiated
                                    </label>
                                    <Calendar value={values?.date_initiated} name="date_initiated" onChange={handleChange} showIcon />
                                </div>
                                {/* <div className="field col-12">
                                    <label htmlFor="document_name" className="text-900 font-semibold">
                                        Document name
                                    </label>
                                    <InputText value={values?.document_name} name="document_name" onChange={handleChange} id="document_name" type="text" />
                                </div> */}
                                <div className="field col-12">
                                    <label htmlFor="department" className="text-900 font-semibold">
                                        Flow
                                    </label>
                                    <Dropdown value={values?.flow} onChange={handleChange} name="flow" options={departmentoptions} optionLabel="name" placeholder="" className="w-full " />
                                </div>
                                {/* <div className="field col-12">
                                            <label htmlFor="folder_desc" className="text-900 font-semibold">
                                                Folder Desc
                                            </label>
                                            <InputText id="folder_desc" type="text" />
                                        </div> */}
                                {/* <div className="field col-12">
                                    <label htmlFor="folder_name" className="text-900 font-semibold">
                                        Folder Name
                                    </label>
                                    <InputText value={values?.folder_name} name="folder_name" onChange={handleChange} id="folder_name" type="text" />
                                </div> */}
                                {/* <div className="field col-12">
                                            <label htmlFor="page_desc" className="text-900 font-semibold">
                                                Page Desc
                                            </label>
                                            <InputText id="page_desc" type="text" />
                                        </div> */}
                            </div>
                            <div className="grid">
                                <div className="col-6">
                                    <Button
                                        className="w-full"
                                        label="Reset"
                                        onClick={() => {
                                            resetForm();
                                            setFilter(false);
                                        }}
                                    />
                                    {/* {filter && (
                        <Button
                            icon="pi pi-filter-slash"
                            tooltip="Clear Filter"
                            tooltipOptions={{
                                position: 'bottom'
                            }}
                            onClick={() => {
                                resetForm();
                                setFilter(false);
                            }}
                        />
                    )} */}
                                </div>
                                <div className="col-6">
                                    <Button className="w-full" label="Apply" type="submit" onClick={() => setFilter(true)} disabled={isValuesEmpty(values)} />
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </Dialog>
        </div>
    );
};

export default Subtable;
