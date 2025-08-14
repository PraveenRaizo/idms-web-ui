'use client';
import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import 'primeflex/primeflex.css'; // PrimeFlex CSS
import 'primereact/resources/primereact.min.css';
import 'primereact/resources/themes/saga-blue/theme.css';

import { useRouter, useSearchParams } from 'next/navigation';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { Card } from 'primereact/card';
import { MultiSelect } from 'primereact/multiselect';
import Loader from '../../utilities/Loader';
import { useDispatch } from 'react-redux';
import { setPermissions, setUserDetails } from '@/store/slices/user.slice';
import DrawerTree from './DrawerTree';
import { Dialog } from 'primereact/dialog';

import { useAppSelector } from '@/store/page';

interface SubPermission {
    id: string;
    permission_name: string;
    view: boolean;
    edit: boolean;
    delete: boolean;
    share: boolean;
    download: boolean;
    is_deleted?: boolean;
    created_at?: string;
    updated_at?: string;
    created_by?: string;
    updated_by?: string;
    deleted_at?: string;
}

interface Permission {
    id: string;
    permission_name: string;
    view: boolean;
    edit: boolean;
    delete: boolean;
    share: boolean;
    download: boolean;
    sub_permissions: SubPermission[];
    is_deleted?: boolean;
    created_at?: string;
    updated_at?: string;
    created_by?: string;
    updated_by?: string;
    deleted_at?: string;
}

function RoleEdit() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const roleIdEdit = searchParams.get('idEdit');
    const roleIdView = searchParams.get('idView');
    const [searchValue, setSearchValue] = useState('');
    const [roleName, setRoleName] = useState('');
    const [selectedValues, setSelectedValues] = useState<any>([]);
    const [groupslist, setGroupsList] = useState();
    const [groups, setGroups] = useState<any>();
    const [isLoading, setIsLoading] = useState<any>();
    const [gidnumber, setGidNumber] = useState<any>();

    const [adminarray, setAdminArray] = useState<any>();
    const [taskarray, setTaskArray] = useState<any>();
    const [documentarray, setDocumentarray] = useState<any>();
    const [settingsarray, setSettingsArray] = useState<any>();
    const [filearray, setFileArray] = useState<any>();
    const [folderarray, setFolderArray] = useState<any>();
    const [departmentarray, setDepartmentArray] = useState<any>();
    const [drawervisible, setDrawerVisible] = useState<boolean>(false);
    const [drawerdata, setDrawerdata] = useState<any>();
    const allpermissions = useAppSelector((state) => state?.user?.allpermissions);
    const [roleError, setRoleError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);

    // Example array of objects
    const dispatch = useDispatch();
    const settingsArray = [
        { id: 41, name: 'View General Settings' },
        { id: 42, name: 'Edit General Settings' },
        { id: 43, name: 'View Advanced Settings' },
        { id: 44, name: 'Edit Advanced Settings' }
    ];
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

    const onCheckboxChange = (e: any) => {
        const value = e.value;
        if (selectedValues.some((item: any) => item.id === value.id)) {
            setSelectedValues(selectedValues.filter((item: any) => item.id !== value.id));
        } else {
            setSelectedValues([...selectedValues, value]);
        }
    };
    useEffect(() => {
        // getAllPermissionsData();
        getDrawers();
        getUserGroups();
    }, []);
    const getUserGroups = () => {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
            per_page: '100'
        }).toString();

        commonService
            .postServiceWithParams(`/groups/list`, { filter: '' }, queryParams)
            .then((res) => {
                const results = res?.data?.results?.map((item: any) => {
                    return {
                        name: item?.group_name,
                        value: item?.id
                    };
                });
                setGroupsList(results);

                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
                showError(err?.message);
            });
    };

    const createRole = () => {
        const permissions = selectedValues?.map((item: any) => item.id.toString()); // Extract IDs
        let groupsdata;
        if (roleIdEdit) {
            groupsdata = groups?.map((item: any) => item.id.toString()); // Extract IDs
        }
        if (roleName === '') {
            showError("Role Name can't be empty");
            return;
        }
        // if (gidnumber === '') {
        //     showError("Gid Number can't be empty")g;
        //     return;
        // }
        // if (groups?.length == 0) {
        //     showError("Groups can't be empty");
        //     return;
        // }
        if (selectedValues?.length == 0) {
            showError('Please select atleast one permission to continue');
            return;
        }
        setIsLoading(true);
        const payload = {
            role_name: roleName,
            permissions: permissions
            // groups: roleIdEdit ? groupsdata : groups,
            // gid_number: Number(gidnumber)
        };

        if (!roleIdEdit) {
            commonService
                .postService(`/role`, payload)
                ?.then((res) => {
                    router.push('/idms/roles_permission');
                    getprofile();
                    setIsLoading(false);
                    showSuccess(res?.message);
                })
                .catch((err) => {
                    setIsLoading(false);

                    showError(err?.message);
                });
        } else {
            commonService
                .patchService(`/role/${roleIdEdit}`, payload)
                ?.then((res) => {
                    showSuccess(res?.message);
                    setIsLoading(false);
                    getprofile();
                    router.push('/idms/roles_permission');
                })
                .catch((err) => {
                    setIsLoading(false);

                    showError(err?.message);
                });
        }
    };
    const getprofile = async () => {
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                // dispatch(setUserDetails(res?.data));

                const combinedPermissions = res?.data?.groups_list
                    .flatMap((group: any) => group.roles) // Extract roles from each group
                    .flatMap((role: any) => role.permissions) // Extract permissions from each role
                    .reduce((unique: any, permission: any) => {
                        // Check if permission already exists in the unique array
                        if (!unique.some((p: any) => p.permission_name === permission.permission_name)) {
                            unique.push(permission);
                        }
                        return unique;
                    }, []);

                dispatch(setPermissions(combinedPermissions));
                // router.push(`/idms/dashboard?admin=true`);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };
    // const getAllPermissionsData = () => {
    //     setIsLoading(true);
    //     const queryParams = new URLSearchParams({
    //         per_page: '100'
    //     }).toString();

    //     commonService
    //         .postServiceWithParams(`/permission/list`, { filter: '' }, queryParams)
    //         .then((res) => {
    //             // setPermissionList(res?.data?.results);
    //             permissionlist = res?.data?.results;
    //             groupBy(res?.data?.results);
    //             // setGroupsList(results);

    //             setIsLoading(false);
    //         })
    //         .catch((err) => {
    //             setIsLoading(false);
    //             showError(err?.message);
    //         });
    // };

    const getRolePermissionData = () => {
        const payload = roleIdEdit ? roleIdEdit : roleIdView;
        commonService
            .getServices(`/role/${payload}`)
            ?.then((res) => {
                setRoleName(res.data.role_name);
                setGidNumber(res?.data?.gid_number);

                const groupslist = res?.data?.groups?.map((item: any) => ({
                    name: item?.group_name,
                    id: item?.id
                }));
                setGroups(groupslist);

                const cleanedData = res.data.permissions
                    .map((permission: Permission) => {
                        // Check if permission exists in permissionlist
                        const isPermissionIncluded = allpermissions?.find((item: any) => item?.id === permission?.id);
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

                // setSelectedValues(cleanedData);
                setSelectedValues(res.data.permissions);
            })
            .catch((err) => {
                showError(err?.message);
            });
    };

    useEffect(() => {
        // getRolelist();
        // getAllPermissionsData();
        groupBy(allpermissions);
        if (roleIdEdit || roleIdView) {
            getRolePermissionData();
        }
    }, [roleIdEdit, roleIdView]);

    const handleRoute = () => {
        router.push('/idms/roles_permission');
    };

    const handleSearch = (e: any) => {
        setSearchValue(e.target.value); // Update state with the input value
    };
    const handleRoleName = (e: any) => {
        const value = e.target.value;
        if (value.length > 0 && value[0] === ' ') {
            setRoleError('Role name cannot start with a space.');
            return;
        } else {
            setRoleName(value);
            setRoleError('');
        }
    };

    const groupBy = (data: any) => {
        const result = data?.reduce((acc: any, item: any) => {
            const key = item?.permission_group;

            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(item);
            return acc;
        }, {});
        const adminArray = result?.Administration?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });

        const taskarray = result?.['Task Management & Dashboard']?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });
        const documentarray = result?.Documents?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });
        const settingsArray = result?.Settings?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });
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
        const departmentArray = result?.Department?.map((item: any) => {
            return {
                name: item?.permission_name,
                id: item?.id
            };
        });
        setAdminArray(adminArray);
        setTaskArray(taskarray);
        setDocumentarray(documentarray);
        setSettingsArray(settingsArray);
        setFileArray(fileArray);
        setFolderArray(folderArray);
        // setDepartmentArray(departmentArray);
        return result;
    };

    const getDrawers = () => {
        commonService
            .getServices(`/department/role/list-all`)
            .then((res) => {
                setDepartmentArray(res?.data);
            })
            .catch((err) => {});
    };

    return (
        <div className="grid">
            {isLoading && <Loader />}
            <div className="w-full">
                <div className="py-3 mt-2">
                    <Button className="flex align-items-center" label="Back To Roles and Permissions" link icon="pi pi-arrow-left" onClick={handleRoute} />
                </div>
                <div className="card mx-2 ">
                    <h4 className="text-xl font-semibold">{roleIdEdit ? 'Edit Role' : roleIdView ? 'View Role' : 'Add Role'}</h4>
                    {/* <p className="mt-0 p-0 text-color surface text-lg">Enter Role Name</p> */}
                    <div className="flex  align-items-center  mb-1 gap-3 ">
                        <div className="flex flex-column ">
                            <label className="font-semibold">
                                Role Name <span className="text-red-500">*</span>
                            </label>
                            <InputText type="text" onChange={handleRoleName} placeholder="Enter Role name" className="p-inputtext w-full my-2" value={roleName} maxLength={50} />
                            {roleError && <p className="text-red-500 text-sm mt-1">{roleError}</p>}
                        </div>
                        {/* <div className="flex flex-column">
                            <label className="font-semibold">Gid Number</label>
                            <InputText type="number" onChange={(e) => setGidNumber(e.target.value)} placeholder="Enter Gid number" className="p-inputtext w-full my-2 " value={gidnumber} />
                        </div>
                        <div className="flex flex-column">
                            <label className="font-semibold">Groups</label>
                            <MultiSelect value={groups} onChange={(e) => setGroups(e.value)} options={groupslist} optionLabel="name" placeholder="Select Groups" maxSelectedLabels={3} className="w-20rem my-2 " />
                        </div> */}

                        {/* <span className="p-input-icon-left w-full lg:w-4 flex justify-content-end">
                            <i className="pi pi-search"></i>
                            <InputText id="search" type="text" onChange={handleSearch} placeholder="Search" className="w-full " value={searchValue} />
                        </span> */}
                    </div>
                    <div style={{ height: '37rem', overflowY: 'auto' }}>
                        <div className="flex ">
                            <Card title="Administration" className="flex m-2 px-5 " style={{ width: '25%' }}>
                                <div className="flex flex-column gap-3">
                                    {adminarray?.map((admin: any) => (
                                        <div key={admin?.id} className="flex align-items-center">
                                            <Checkbox disabled={!!roleIdView} inputId={`ingredient-${admin.id}`} name="admin" value={admin} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item?.id === admin.id)} />
                                            <label htmlFor={`ingredient-${admin.id}`} className="ml-2">
                                                {formatFieldLabel(admin.name)}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                            <Card title="Task Management & Dashboard" className="flex   m-2 px-5 " style={{ width: '30%' }}>
                                <div className=" flex flex-column gap-3">
                                    {taskarray?.map((task: any) => (
                                        <div key={task.id} className="flex ">
                                            <Checkbox disabled={!!roleIdView} inputId={`ingredient-${task.id}`} name="task" value={task} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === task.id)} />
                                            <label htmlFor={`ingredient-${task.id}`} className="ml-2">
                                                {formatFieldLabel(task.name)}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            <Card
                                title="Documents"
                                className="flex m-2 px-5 "
                                style={{
                                    width: '25%'
                                }}
                            >
                                <div className=" flex flex-column gap-3">
                                    {documentarray?.map((doc: any) => (
                                        <div key={doc.id} className="flex ">
                                            <Checkbox disabled={!!roleIdView} inputId={`ingredient-${doc.id}`} name="ingredients" value={doc} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === doc.id)} />
                                            <label htmlFor={`ingredient-${doc.id}`} className="ml-2">
                                                {formatFieldLabel(doc.name)}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                            <Card
                                title="Settings"
                                className="flex m-2 px-5 "
                                style={{
                                    width: '25%'
                                }}
                            >
                                <div className=" flex flex-column gap-3">
                                    {settingsarray?.map((setting: any) => (
                                        <div key={setting.id} className="flex ">
                                            <Checkbox disabled={!!roleIdView} inputId={`ingredient-${setting.id}`} name="ingredients" value={setting} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === setting.id)} />
                                            <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                                {formatFieldLabel(setting.name)}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                            <Card title="Drawer" className="flex m-2 px-5 ">
                                <div className=" flex flex-column gap-3">
                                    {departmentarray?.map((setting: any) => (
                                        <div key={setting.id} className="flex gap-2">
                                            {/* <Checkbox inputId={`ingredient-${setting.id}`} name="ingredients" value={setting} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === setting.id)} /> */}
                                            <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                                {formatFieldLabel(setting.department_name)}
                                            </label>

                                            <div
                                                onClick={() => {
                                                    if (setting.department_name === 'ATIC' || setting.department_name === 'Temp') {
                                                        setDrawerdata(setting);
                                                        setDrawerVisible(true);
                                                    }
                                                }}
                                            >
                                                <i className="pi pi-cog cursor-pointer"></i>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                        <div className="flex">
                            {/* <Card title="File Management" className="flex m-2 px-5 " style={{ width: '25%' }}>
                                <div className=" flex flex-column gap-3">
                                    {filearray?.map((setting: any) => (
                                        <div key={setting.id} className="flex ">
                                            <Checkbox inputId={`ingredient-${setting.id}`} name="ingredients" value={setting} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === setting.id)} />
                                            <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                                {formatFieldLabel(setting.name)}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </Card> */}
                            {/* <Card title="Folder Management" className="flex m-2 px-5 " style={{ width: '25%' }}>
                                <div className=" flex flex-column gap-3">
                                    {folderarray?.map((setting: any) => (
                                        <div key={setting.id} className="flex ">
                                            <Checkbox inputId={`ingredient-${setting.id}`} name="ingredients" value={setting} onChange={onCheckboxChange} checked={selectedValues.some((item: any) => item.id === setting.id)} />
                                            <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                                {formatFieldLabel(setting.name)}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </Card> */}
                            {/* <Card title="Drawer" className="flex m-2 px-5 " style={{ width: '25%' }}>
                                <div className=" flex flex-column gap-3">
                                    {departmentarray?.map((setting: any) => (
                                        <div key={setting.id} className="flex gap-2">
                                            <label htmlFor={`ingredient-${setting.id}`} className="ml-2">
                                                {formatFieldLabel(setting.department_name)}
                                            </label>

                                            <div
                                                onClick={() => {
                                                    if (setting.department_name === 'ATIC') {
                                                        setDrawerdata(setting);
                                                        setDrawerVisible(true);
                                                    }
                                                }}
                                            >
                                                <i className="pi pi-cog cursor-pointer"></i>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card> */}
                        </div>
                        {drawervisible && (
                            <Dialog
                                draggable={false}
                                header="Set Folder Permissions"
                                // footer={shareFooterContent}
                                className="mx-3 sm:mx-0 sm:w-3 md:w-10 lg:w-10"
                                visible={drawervisible}
                                onHide={() => {
                                    setDrawerVisible(false);
                                }}
                            >
                                <DrawerTree roleIdEdit={roleIdEdit} roleIdView={roleIdView} drawerdata={drawerdata} selectedValues={selectedValues} setSelectedValues={setSelectedValues} setDrawerVisible={setDrawerVisible} />
                            </Dialog>
                        )}
                    </div>
                    {!roleIdView && (
                        <div className="flex justify-content-end w-full mt-3 gap-2">
                            <Button label="Cancel" className="p-button-secondary" onClick={() => router.push('/idms/roles_permission')} />
                            <Button label="Apply" className="p-button-primary" onClick={createRole} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default RoleEdit;
