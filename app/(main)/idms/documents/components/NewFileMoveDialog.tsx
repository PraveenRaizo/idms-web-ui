import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import useForm from '@/app/hooks/useForm';
import { NewFileValidation } from '@/app/hooks/validateRules';
import IDMSLoader from '@/layout/IDMSLoader';
import { set } from 'date-fns';

import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Splitter, SplitterPanel } from 'primereact/splitter';
import { Tooltip } from 'primereact/tooltip';
import { Tree, TreeExpandedKeysType } from 'primereact/tree';
import { TreeNode } from 'primereact/treenode';
import React, { useEffect, useState } from 'react';

interface Departments {
    id: string;
    name: string;
}

interface Folder {
    id: string;
    folder_name: string;
    version: string;
    sub_folder_count: number;
    is_root: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    is_active: boolean;
    is_deleted: boolean;
    is_multiple: boolean;
    created_by: {
        id: string;
        account_name: string;
        user_name: string;
        email: string;
        otp: string;
        otp_expired_at: string;
        is_active: boolean;
        is_deleted: boolean;
        language: string;
        client: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
    };
    department: {
        id: string;
        department_name: string;
        code: string;
        department_description: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
        is_active: boolean;
        is_deleted: boolean;
    };
    sub_folder: Folder[]; // Nested subfolders
}
const NewFileMoveDialog = (props: any) => {
    // const {handleSubmit} = useForm(
    //     {
    //         file_name:'',
    //         file_number:'',
    //         drawer:''
    //     }

    // )

    const [selectedNodeKey, setSelectedNodeKey] = useState(null);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [value, setValue] = useState('');
    const [departments, setDepartments] = useState<Departments[]>([]);
    const [serviceprovidervisible, setServiceProviderVisible] = useState<any>();
    const [newserviceprovidervalue, setNewServiceproviderValue] = useState<any>();
    const [claimantvisible, setClaimantVisible] = useState<any>();
    const [newclaimantvalue, setNewClaimantValue] = useState<any>();
    const [visible, setVisible] = useState<boolean>(false);
    const [treedata, setTreedata] = useState<any[]>([]);
    const [filename, setFilename] = useState<any>();
    const [subclaim, setSubCliam] = useState<any>();
    const [expandedKeys, setExpandedkeys] = useState<any>();
    // const [expandedKeys, setExpandedKeys] = useState<TreeExpandedKeysType>({ '0': true });
    const [selectedDepartment, setSelectedDepartment] = useState<Departments>({ id: '', name: '' });
    const [documentTypeoptions, setDocumenttypeOptions] = useState<any>();
    const [draweroptions, setDrawerOptions] = useState<any>();
    const [searchValue, setSearchValue] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [folderStructure, setFolderStructure] = useState<any[]>([]);
    const [treeData, setTreeData] = useState<TreeNode[]>([]);
    const [losstypeoptions, setLosstypeOptions] = useState<any>();
    const [permissiondata, setPermissiondata] = useState<any>();

    const file = props?.file;
    const setMoveVisible = props?.setMoveVisible;
    const fetchLatestClaimData = props?.fetchLatestClaimData;

    const initialValue = {
        filevalue: null,
        filename: null,
        drawervalue: null,
        documenttype: null,
        claimantname: '',
        serviceprovidername: '',
        subclaim: '',
        losstype: null
    };
    const checkFolderFilePermission = (permissionName: string) => {
        // if (!permissiondata || permissiondata.length === 0) {
        //     return true; // Allow all permissions if data is missing
        // }
        return permissiondata?.some((group: any) => group.roles?.some((role: any) => role.permissions?.some((permission: any) => permission.permission_name.endsWith(`:${permissionName}`))));
    };
    // const buildTreeFromPath = (path: any) => {
    //     let parts = path.split(' / '); // Splitting the path by separator
    //     let tree: any[] = [];
    //     let currentLevel = tree;
    //     let keyCounter = 0; // Start key numbering from 1
    //     let expandedNodes: { [key: number]: boolean } = {}; // Track expanded nodes

    //     parts.forEach((part: any) => {
    //         let existingNode = currentLevel.find((node) => node.label === part);
    //         if (!existingNode) {
    //             let newNode = { key: keyCounter, label: part, children: [] };
    //             expandedNodes[keyCounter] = true; // Mark as expanded
    //             currentLevel.push(newNode);
    //             currentLevel = newNode.children;
    //             keyCounter++;
    //         } else {
    //             currentLevel = existingNode.children;
    //         }
    //     });

    //     setExpandedkeys(expandedNodes); // Auto-expand generated keys
    //     return tree;
    // };
    const buildTreeFromPath = (path: any) => {
        let parts = path.split(' / ');
        let tree: any[] = [];
        let currentLevel = tree;
        let keyCounter = 0;
        let expandedNodes: { [key: number]: boolean } = {};

        parts.forEach((part: any, index: number) => {
            let existingNode = currentLevel.find((node) => node.label === part);

            if (!existingNode) {
                let newNode = { key: keyCounter, label: part, children: [] };

                // Only mark as expanded if it's NOT the last part
                if (index < parts.length - 1) {
                    expandedNodes[keyCounter] = true;
                }

                currentLevel.push(newNode);
                currentLevel = newNode.children;
                keyCounter++;
            } else {
                currentLevel = existingNode.children;
            }
        });

        setExpandedkeys(expandedNodes);
        return tree;
    };
    const updateTree = (nodes: any[] = [], key: string, newChild: any): any[] => {
        return nodes.map((node) => {
            if (node.key === key) {
                return { ...node, children: [...(node.children || []), newChild] }; // Ensure children exists
            } else if (node.children && node.children.length > 0) {
                return { ...node, children: updateTree(node.children, key, newChild) };
            }
            return node;
        });
    };

    const handleNewfile = () => {
        setLoading(true);
        const body = {
            id: file?.id,
            file_number: values?.filevalue,
            claimant_name: values?.filename,
            sub_claim_number: values?.subclaim,
            file_type: values?.documenttype?.name,
            loss_type: values?.losstype?.id,
            value: {
                claimant: values?.claimantname,
                service_provider: values?.serviceprovidername
            }
        };
        commonService
            .postService(`/folder/move-file`, body)
            .then((res) => {
                showSuccess(res?.message);
                fetchLatestClaimData();
                setTimeout(() => {
                    setMoveVisible(false);
                }, 1000);
                setLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setLoading(false);
            });
    };
    const { errors, values, handleSubmit, handleChange, resetForm, setUpdateValue } = useForm(initialValue, handleNewfile, NewFileValidation);

    useEffect(() => {
        if (values?.losstype) {
            getDocumentType(values?.drawervalue?.id);
        }
    }, [values?.losstype]);
    const getPermission = async (id: any) => {
        // setisLoading(true);
        try {
            const res = await commonService.getServices(`/entity-setting/file-folder/permissions/${id}`);
            setPermissiondata(res?.data);
            // setisLoading(false);
            return res?.data;
        } catch (err) {
            // setisLoading(false);

            return null; // Return something meaningful in case of error
        }
    };
    useEffect(() => {
        if (values?.documenttype) {
            const newTreeData = buildTreeFromPath(values.documenttype.path);
            setTreedata(newTreeData);
            const foldername = values?.documenttype?.structure?.folder_name;
            const enityfoldername = values?.documenttype?.structure?.entity_settings?.find((item: any) => item?.name === foldername && item?.entity_type === 'folder');

            if (enityfoldername) {
                getPermission(enityfoldername?.id);
            }
        }
    }, [values?.documenttype]);

    // Function to fetch department list
    const getDocumentType = (id: any) => {
        commonService
            ?.postService(`/entity-setting/list-by-department`, {
                department: id,
                loss_type: values?.losstype?.name
            })
            .then((res) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.name,
                        id: item?.id,
                        path: item?.structure_path,
                        structure: item?.structure
                    };
                });
                setDocumenttypeOptions(result);
            })
            .catch((err) => {});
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
                const defaultvalue = result?.find((item: any) => item?.name === 'ATIC');
                setUpdateValue('drawervalue', defaultvalue);
                setDrawerOptions(result);
            })
            .catch((err) => {});
    };
    const getLossType = () => {
        commonService
            ?.getServices(`/folder-structure/loss-type`)
            .then((res) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        id: item?.key,
                        name: item?.value
                    };
                });
                // setDocumenttypeOptions(result);
                setLosstypeOptions(result);
            })
            .catch((err) => {});
    };
    useEffect(() => {
        getDrawers();
        getLossType();
    }, []);
    const nodeTemplate = (node: any) => {
        // Check if the node is expanded, based on expandedKeys
        const isExpanded = (node.key !== undefined && expandedKeys[node.key]) || false;

        return (
            <div className="custom-node cursor-pointer flex align-items-center">
                <i className={isExpanded ? 'pi pi-folder-open text-yellow-500 mr-2' : 'pi pi-folder text-yellow-500 mr-2'}></i>
                {node.label}
            </div>
        );
    };
    useEffect(() => {
        setUpdateValue('documenttype', null);
        setUpdateValue('claimantname', null);
        setUpdateValue('serviceprovidername', null);
    }, [values?.losstype]);
    return (
        <form onSubmit={handleSubmit}>
            {loading && <Loader />}

            {/* <Splitter style={{ height: '450px' }}> */}
            {/* <SplitterPanel size={50} minSize={40} style={{ height: '100px' }} className="p-3"> */}
            <div className="flex">
                <div className="w-full">
                    <div className={'flex flex-column gap-3'}>
                        <div className="flex flex-column gap-2">
                            <label>
                                File Number <span className="text-red-500">*</span>
                            </label>
                            <InputText name="filevalue" value={values?.filevalue} className="w-full" style={{ width: '100%' }} type="text" maxLength={8} onChange={handleChange} placeholder="Enter File Number" />
                            {errors?.filevalue && <small className="p-error">{errors?.filevalue}</small>}
                        </div>

                        <div className={'flex flex-column gap-2 mt-2'}>
                            <label>
                                File Name <span className="text-red-500">*</span>
                            </label>
                            <InputText className="w-full" style={{ width: '100%' }} name="filename" value={values?.filename} placeholder="Enter a claimant name" type="text" maxLength={50} onChange={handleChange} />
                            {errors?.filename && <small className="p-error">{errors?.filename}</small>}
                        </div>
                        <div className={'flex flex-column gap-2 mt-2'}>
                            <label htmlFor="drawer">
                                Sub Claim <span className="text-red-500">*</span>
                            </label>

                            <InputText name="subclaim" value={values?.subclaim} type="text" placeholder="Enter a subclaim number" className="w-full" onChange={handleChange} />
                            {errors?.subclaim && <small className="p-error">{errors?.subclaim}</small>}
                        </div>

                        <div className={'flex flex-column gap-2 mt-2'}>
                            <label>
                                Drawer <span className="text-red-500">*</span>
                            </label>
                            <Dropdown value={values?.drawervalue} name="drawervalue" options={draweroptions} optionLabel="name" placeholder="Select a Drawer" onChange={handleChange} />
                            {errors?.drawervalue && <small className="p-error">{errors?.drawervalue}</small>}
                        </div>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="drawer">
                                Loss Type <span className="text-red-500">*</span>
                            </label>
                            {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}
                            <Dropdown value={values?.losstype} name="losstype" onChange={handleChange} options={losstypeoptions} optionLabel="name" placeholder="Select a  Loss Type" className="w-full" />
                            {/* <small id="drawer-help">Enter your username to reset your password.</small> */}
                            {errors?.losstype && <small className="p-error">{errors?.losstype}</small>}
                        </div>
                        <div className={'flex flex-column gap-2 mt-2'}>
                            <label>
                                Document Type <span className="text-red-500">*</span>
                            </label>
                            <Dropdown
                                name="documenttype"
                                value={values?.documenttype}
                                onChange={handleChange}
                                options={documentTypeoptions}
                                optionLabel="name"
                                placeholder="Select a Document Type"
                                className="w-full"
                                filter
                                disabled={!values?.losstype}
                            />
                            {errors?.documenttype && <small className="p-error">{errors?.documenttype}</small>}
                        </div>
                        {values?.documenttype?.path
                            ?.split('/')
                            ?.map((item: any) => item.trim())
                            ?.includes('Claimant') && (
                            <div className="flex flex-column gap-2 mt-2">
                                <label htmlFor="drawer">
                                    Claimant <span className="text-red-500">*</span>
                                </label>
                                <div className="flex ">
                                    <InputText name="claimantname" value={values?.claimantname} type="text" placeholder="Enter a claimant name" onChange={handleChange} className="w-full" />
                                </div>
                                {errors?.claimantname && <small className="p-error">{errors?.claimantname}</small>}
                            </div>
                        )}
                        {values?.documenttype?.path
                            ?.split('/')
                            ?.map((item: any) => item.trim())
                            ?.includes('Service Provider') && (
                            <div className="flex flex-column gap-2 mt-2">
                                <label htmlFor="drawer">
                                    Service Provider <span className="text-red-500">*</span>
                                </label>
                                <div className="flex ">
                                    <InputText name="serviceprovidername" value={values?.serviceprovidername} type="text" placeholder="Enter a service provider name" onChange={handleChange} className="w-full" />
                                </div>
                                {errors?.serviceprovidername && <small className="p-error">{errors?.serviceprovidername}</small>}
                            </div>
                        )}
                    </div>
                </div>
                <Divider layout="vertical" />

                {/* </SplitterPanel> */}
                {/* <SplitterPanel size={50} className="p-3" style={{ height: '100%' }}> */}
                <div className="w-full">
                    <div className="flex flex-column gap-3">
                        <div className="flex flex-column  gap-2">
                            <label>Location</label>
                            <Tooltip target=".location-tooltip" />
                            <div className="location-tooltip" data-pr-tooltip={values?.documenttype?.path} data-pr-position="top">
                                <InputText
                                    value={values?.documenttype?.path.length > 60 ? `${values?.documenttype?.path.slice(0, 60)}...` : values?.documenttype?.path}
                                    onChange={(e) => setNewServiceproviderValue(e.target.value)}
                                    disabled
                                    className="w-full"
                                />
                            </div>
                        </div>
                        <h5>Folder Preview</h5>
                        {/* <div className="border p-3 rounded" style={{ height: '100%', overflowY: 'auto' }}> */}
                        {treedata?.length > 0 && values?.documenttype ? (
                            <Tree value={treedata} className="w-full " onExpand={(e) => {}} expandedKeys={expandedKeys} onToggle={(e) => setExpandedkeys(e.value)} nodeTemplate={nodeTemplate} />
                        ) : (
                            <div className="border-1 border-round border-300">
                                <div className="text-center p-4 text-gray-500">No data found</div>
                            </div>
                        )}
                        {/* </div> */}
                    </div>
                    {/* </SplitterPanel>
            </Splitter> */}
                </div>
            </div>

            <div className="flex gap-2 justify-content-end mt-4">
                <Button type="submit" icon="pi pi-arrow-right" label="Move" />
            </div>
        </form>
    );
};

export default NewFileMoveDialog;
