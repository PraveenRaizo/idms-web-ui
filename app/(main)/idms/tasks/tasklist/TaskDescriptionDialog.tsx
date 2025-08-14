import React, { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';

interface AddDepartmentDialogProps {
    viewvisible?: boolean;
    setViewvisible: (value: boolean) => void;
    departmentId?: String;
    getTaskNameRefresh: () => void;
}

const TaskDescriptionDialog: React.FC<AddDepartmentDialogProps> = ({ viewvisible, setViewvisible, departmentId, getTaskNameRefresh }) => {
    const [departmentName, setDepartmentName] = useState('');
    const [departmentValue, setDepartmentValue] = useState<any>(null);
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [departmentOptions, setDepartmentOptions] = useState([]);
    const [error, setError] = useState('');
    const [errorDrawerName, setErrorDrawerName] = useState('');
    const [errortaskDesc, setErrortaskDesc] = useState('');

    useEffect(() => {
        fetchDepartments();
    }, []);
    const fetchDepartments = async () => {
        setIsLoading(true);
        await commonService
            .postServiceWithParams(
                '/division/list',
                { filter: { created_by: '' } },
                {
                    per_page: 100,
                    page: 1,
                    sort_by: '',
                    sort_order: '',
                    search: ''
                }
            )
            .then((res) => {
                const divisionData = res?.data?.results?.map((result: any) => {
                    const resultData = {
                        value: result?.id,
                        label: result?.division_name
                    };
                    return resultData;
                });
                setDepartmentOptions(divisionData);
                // setDepartmentsData(res.data.results);
                // setTotalRecords(res?.data?.pagination?.total || 0);
            })
            .catch((err) => {})
            .finally(() => {
                setIsLoading(false);
            });
    };
    const resetForm = () => {
        setDepartmentName('');
        setDepartmentValue(null);
        setDescription('');
        setError('');
        setErrorDrawerName('');
        setErrortaskDesc('');
    };

    const addDepartment = () => {
        let hasError = false;

        if (!departmentName) {
            setError('Please enter Task name');
            hasError = true;
        } else {
            setError('');
        }

        if (!description.trim()) {
            setErrortaskDesc('Please enter Task Description');
            hasError = true;
        } else {
            setErrortaskDesc('');
        }

        if (hasError) return;

        const body = {
            task_name: departmentName,
            task_description: description,
            division: departmentId
        };

        setIsLoading(true);
        commonService
            .postService('/task-master', body)
            .then((res: any) => {
                showSuccess(res?.message);
                resetForm();
                getTaskNameRefresh();
                setViewvisible(false);
            })
            .catch((err: any) => {
                showError(err?.message || 'Error occurred');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    return (
        <Dialog
            visible={viewvisible}
            modal
            draggable={false}
            header={'Add Task Description'}
            style={{ width: '25rem', maxHeight: '80vh' }}
            onHide={() => {
                setViewvisible(false);
                resetForm();
            }}
        >
            <div className="grid p-3">
                <div className="col-12 flex flex-column gap-2">
                    <div className="field">
                        <label htmlFor="department_name">
                            Enter Task Name <span className="text-red-500">*</span>
                        </label>
                        <InputText
                            id="department_name"
                            className="mt-2 w-full"
                            maxLength={50}
                            value={departmentName}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value.length > 0 && value[0] === ' ') {
                                    setError('Task name cannot start with a space.');
                                    return;
                                } else {
                                    setDepartmentName(value);
                                    setError('');
                                }
                            }}
                        />
                        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                    </div>

                    {/* <div className="field">
                        <label htmlFor="drawer_code">
                            Select Department <span className="text-red-500">*</span>
                        </label>
                        <Dropdown
                            value={departmentValue}
                            options={departmentOptions}
                            optionLabel="label"
                            placeholder=""
                            onChange={(e) => {
                                setDepartmentValue(e.value);
                                setErrorDrawerName('');
                            }}
                            className="mt-2 w-full"
                        />
                        {errorDrawerName && <p className="text-red-500 text-sm mt-1">{errorDrawerName}</p>}
                    </div> */}

                    <div>
                        <label htmlFor="description">
                            Enter Task Description <span className="text-red-500">*</span>
                        </label>
                        <InputTextarea
                            id="description"
                            className="mt-2 w-full"
                            value={description}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value.length > 0 && value[0] === ' ') {
                                    setErrortaskDesc('Task Description cannot start with a space.');
                                    return;
                                } else {
                                    setDescription(value);
                                    setErrortaskDesc('');
                                }
                            }}
                            rows={5}
                            cols={30}
                        />
                        {errortaskDesc && <p className="text-red-500 text-sm mt-1">{errortaskDesc}</p>}
                    </div>
                </div>

                <div className="flex justify-content-end gap-2 w-full mt-3">
                    <Button type="button" onClick={addDepartment} loading={isLoading}>
                        Add
                    </Button>
                </div>
            </div>
        </Dialog>
    );
};

export default TaskDescriptionDialog;
