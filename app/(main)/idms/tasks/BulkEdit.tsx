import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { AutoComplete } from 'primereact/autocomplete';
import { TabPanel, TabView } from 'primereact/tabview';
import useForm from '@/app/hooks/useForm';
import { Dialog } from 'primereact/dialog';
import { BulkEditValidation } from '@/app/hooks/validateRules';
import { commonService } from '@/app/helpers/common.service';
import Loader from '../../utilities/Loader';
import convertDateFormat from '../../utilities/DateConverter';
import { showError } from '@/app/helpers/toast.helpers';

const BulkEdit = (props: any) => {
    const [priority, setPriority] = useState<string>('high');
    const [status, setStatus] = useState<string>('');
    const [task, setTask] = useState<any>(null);
    const [activeIndex, setActiveIndex] = useState<any>(0);
    const [userlist, setUserlist] = useState<any>();
    const [loading, setLoading] = useState<boolean>(false);
    const [statusList, setStatusList] = useState<any>([]);
    const [isAssignedDisabled, setIsAssignedDisabled] = useState(false);
    const [assignedToError, setAssignedToError] = useState('');
    const [departmentnameoptions, setDepartmentNameOptions] = useState<any>();
    const [dropdownCreatedBySearch, setDropdownCreatedBySearch] = useState('');
    const [initialStatusName] = useState(() => props?.selectedStatusName?.toLowerCase() || 'Unassigned');

    const initialValue = {
        priority: null,
        status: null,
        assigned_to: null,
        due_date: null
    };

    const [user, setuser] = useState<any>({ name: 'Benjamin', value: 'benjamin' });
    const [filteredUsers, setFilteredUsers] = useState<any>();
    const parseDate = (date: string) => {
        let d = new Date(date);
        return d.toUTCString().split(' ').slice(1, 3).join(' ');
    };

    const requestBody = {
        task_ids: props?.selectedProducts?.map((item: any) => item?.id) || []
    };

    const requestBodyuser = {
        department: props?.selectedProducts?.map((item: any) => item?.division?.id) || []
    };

    const getStatusOptions = () => {
        const firstTaskId = requestBody.task_ids[0];
        commonService
            .postService(`/status/task-status`, { task: firstTaskId })
            .then((res: any) => {
                const mytaskresult = res?.data
                    ?.map((item: any) => {
                        return {
                            name: item?.name,
                            id: item?.id
                        };
                    })
                    ?.filter((item: any) => item?.name !== 'Unassigned');
                const alltaskresult = res?.data?.map((item: any) => {
                    return {
                        name: item?.name,
                        id: item?.id
                    };
                });
                setStatusList(props?.from === 'all_tasks' ? alltaskresult : mytaskresult);
                // setStatus(result[0]?.id);
            })
            .catch((err) => {});
    };
    const Status: any = [{}];
    // const Priority: string[] = ['High', 'Medium', 'Low', 'Least'];
    const Priority: any = [
        { name: '1', id: '1' },
        { name: '2', id: '2' },
        { name: '3', id: '3' },
        { name: '4', id: '4' },
        { name: '5', id: '5' }
    ];

    const fetchUsers = () => {
        const firstdepartmentid = requestBodyuser.department[0];
        commonService
            .getServices(`/division/${firstdepartmentid}`)
            .then((res) => {
                const result = res?.data?.accounts?.map((item: any) => {
                    return {
                        name: item?.account?.account_name,
                        id: item?.account?.id
                    };
                });
                // console.log('result', result);
                setUserlist(result);
            })
            .catch((err) => {});
    };

    useEffect(() => {
        fetchUsers();
        getStatusOptions();
    }, []);
    const fetchAlltasks = () => {
        props?.setPopUp(false);
    };
    const BulkUpdate = () => {
        setLoading(true);
        const date = new Date(values?.due_date);
        const due_date_without_time = date.toLocaleDateString('en-CA');
        const body: any = {};
        const additionalFields = {
            status: values?.status?.id,
            priority: values?.priority?.id,
            task_ids: props?.selectedProducts?.map((item: any) => item?.id),
            due_date: values?.due_date && due_date_without_time,
            // assigned_to: props?.from === 'all_tasks' ? (values?.status?.name === 'Unassigned' ? null : values?.assigned_to?.id) : null
            assigned_to: props?.from === 'all_tasks' ? values?.assigned_to?.id : null
        };
        // Object.entries(additionalFields).forEach(([key, value]) => {
        //     if (value !== undefined && value !== null && value !== '') {
        //         body[key] = value;
        //     }
        // });
        Object.entries(additionalFields).forEach(([key, value]) => {
            if (
                value !== undefined &&
                (value !== null || key === 'assigned_to') && // allow null for assigned_to
                value !== ''
            ) {
                body[key] = value;
            }
        });

        commonService
            .patchService(`/task/bulk-update`, body)
            .then((res) => {
                props?.setPopUp(false);
                props?.setSelectedProducts(null);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };
    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(initialValue, BulkUpdate, BulkEditValidation);
    const BulkEditfooterContent = (
        <div>
            {activeIndex === 1 && <Button label="Back" onClick={() => setActiveIndex(0)} outlined />}
            {/* <Button label="Cancel" onClick={() => setPopUp(false)} /> */}

            {activeIndex === 0 ? <Button label="Next" onClick={() => setActiveIndex(1)} /> : <Button label="Submit" onClick={() => props?.setPopUp(false)} />}
        </div>
    );

    useEffect(() => {
        if (values?.status?.name === 'Unassigned') {
            setIsAssignedDisabled(true);
            handleChange({ target: { name: 'assigned_to', value: null } }); // Clear value
        } else {
            setIsAssignedDisabled(false);
        }
    }, [values?.status]);

    const isValuesEmpty = (obj: any) => {
        return Object.entries(obj).every(([key, val]) => {
            if (val === null || val === '') return true;

            if (val instanceof Date && !isNaN(val.getTime())) return false; // valid date

            if (typeof val === 'object' && !Array.isArray(val)) {
                return Object.keys(val).length === 0;
            }

            return false;
        });
    };

    const filterdateformat = (dateString: any) => {
        const date = new Date(dateString);

        const mm = String(date.getMonth() + 1).padStart(2, '0'); // getMonth is 0-based
        const dd = String(date.getDate()).padStart(2, '0');
        const yyyy = date.getFullYear();

        const formattedDate = `${mm}-${dd}-${yyyy}`;
        return formattedDate;
    };
    return (
        <>
            {' '}
            <Dialog
                draggable={false}
                visible={props?.popUp}
                modal
                header={props?.BulkEditHeaderElement}
                // footer={BulkEditfooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-6"
                onHide={() => {
                    if (!props?.popUp) return;
                    props?.setPopUp(false);
                }}
            >
                <div>
                    {loading && <Loader />}
                    <form onSubmit={handleSubmit}>
                        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                            <TabPanel header="Edit" disabled>
                                <div className="grid p-fluid formgrid">
                                    <div className="col-6 field mt-0">
                                        <label htmlFor="members" className="text-900 font-semibold">
                                            Priority
                                        </label>
                                        <Dropdown value={values?.priority} name="priority" optionLabel="name" onChange={handleChange} options={Priority} placeholder="Priority" className="w-full " showClear />
                                    </div>

                                    <div className="col-6 field mt-0">
                                        <label htmlFor="members" className="text-900 font-semibold">
                                            Status
                                        </label>

                                        <Dropdown value={values?.status} name="status" optionLabel="name" onChange={handleChange} options={statusList} placeholder="Status" className="w-full " showClear />
                                    </div>

                                    {props?.from === 'all_tasks' && (
                                        <>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="assigned_to" className="text-900 font-semibold">
                                                    Assigned To
                                                </label>

                                                {/* <AutoComplete field="name" value={user} suggestions={filteredUsers} completeMethod={search} onChange={(e) => setuser(e.value)} /> */}
                                                <Dropdown
                                                    value={values?.assigned_to}
                                                    name="assigned_to"
                                                    onChange={(e) => {
                                                        handleChange(e);
                                                        setAssignedToError('');
                                                    }}
                                                    options={userlist}
                                                    optionLabel="name"
                                                    placeholder="Assignee"
                                                    className="w-full "
                                                    disabled={isAssignedDisabled}
                                                    showClear
                                                />
                                                {assignedToError && <small className="p-error">{assignedToError}</small>}
                                            </div>
                                            <div className="col-6 field mt-0">
                                                <label htmlFor="start" className="text-900 font-semibold">
                                                    Due Date
                                                </label>
                                                <Calendar
                                                    dateFormat="mm-dd-yy" // Desired date format
                                                    showTime={false}
                                                    inputId="end"
                                                    placeholder="Due Date"
                                                    value={values?.due_date} // Ensure local time
                                                    name="due_date"
                                                    minDate={new Date()}
                                                    onChange={
                                                        // (e) =>
                                                        // setTask((prevState: any) => ({
                                                        //     ...prevState,
                                                        //     endDate: e.value ? `${e.value.getFullYear()}-${(e.value.getMonth() + 1).toString().padStart(2, '0')}-${e.value.getDate().toString().padStart(2, '0')}` : null
                                                        // }))
                                                        handleChange
                                                    }
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </TabPanel>
                            <TabPanel header="Confirm" disabled>
                                <DataTable value={props?.selectedProducts} showGridlines>
                                    <Column field="task_id" header="Task Id"></Column>

                                    <Column field="file_number" header="File Number"></Column>
                                    <Column field="priority" header="Priority" body={(rowdata: any) => (values?.priority?.name ? values?.priority?.name : rowdata?.priority)}></Column>
                                    <Column field="status" header="Status" body={(rowdata: any) => (values?.status?.name ? values?.status?.name : rowdata?.status?.name)}></Column>
                                    <Column field="" header="Due Date" body={(rowdata: any) => (values?.due_date ? filterdateformat(values?.due_date) : filterdateformat(rowdata?.due_date))}></Column>

                                    <Column
                                        field=""
                                        header="Assigned To"
                                        body={(rowdata: any) => {
                                            const statusName = values?.status?.name || rowdata?.status?.name;

                                            if (statusName === 'Unassigned') {
                                                return '';
                                            }

                                            return values?.assigned_to?.name || rowdata?.assigned_to?.account_name || '';
                                        }}
                                    />

                                    {/* <Column field="" header="Assigned To" body={(rowdata: any) => (values?.assigned_to?.name ? values?.assigned_to?.name : rowdata?.assigned_to?.account_name)}></Column> */}
                                </DataTable>
                            </TabPanel>
                        </TabView>
                        <div className="flex justify-content-end gap-3">
                            <div className="">{activeIndex === 1 && <Button label="Back" onClick={() => setActiveIndex(0)} outlined />}</div>
                            {/* <Button label="Cancel" onClick={() => setPopUp(false)} /> */}
                            {activeIndex === 0 ? (
                                <div>
                                    {/* <Button label="Next" disabled={!Object.values(values || {}).some(Boolean)} onClick={() => setActiveIndex(1)} />{' '} */}
                                    <Button
                                        onClick={(e) => {
                                            e.preventDefault();

                                            const currentStatus = initialStatusName;
                                            // console.log('currentStatus', currentStatus); // e.g., 'unassigned'
                                            const newStatus = values?.status?.name?.toLowerCase(); // e.g., 'to do', 'in progress'
                                            const isAssigned = values?.assigned_to;

                                            const isAssignedRequired = props?.from === 'all_tasks' && currentStatus === 'unassigned' && newStatus && newStatus !== 'unassigned' && !isAssigned;

                                            if (isAssignedRequired) {
                                                setAssignedToError('Assigned To is required when changing from Unassigned');
                                                return; // Prevent navigation
                                            }

                                            // Clear error and move forward
                                            setAssignedToError('');
                                            setActiveIndex(1); // Move to Confirm tab
                                        }}
                                        outlined
                                        disabled={isValuesEmpty(values)} // Or replace with isNextDisabled() if needed
                                    >
                                        Next
                                    </Button>
                                </div>
                            ) : (
                                <div>
                                    <Button label="Submit" type="submit" className="mr-3" />
                                </div>
                            )}
                        </div>
                    </form>
                </div>
            </Dialog>
        </>
    );
};

export default BulkEdit;
