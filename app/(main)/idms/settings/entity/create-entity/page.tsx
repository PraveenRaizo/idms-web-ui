'use client';
import React, { useState, useEffect, useRef } from 'react';
import { RadioButton } from 'primereact/radiobutton';
import { Divider } from 'primereact/divider';
import { InputText } from 'primereact/inputtext';
import { InputSwitch } from 'primereact/inputswitch';
import { Button } from 'primereact/button';
import { useRouter, useSearchParams } from 'next/navigation';
import { Dropdown } from 'primereact/dropdown';
import { Dialog } from 'primereact/dialog';
import { Tree, TreeCheckboxSelectionKeys, TreeExpandedEvent, TreeExpandedKeysType, TreeMultipleSelectionKeys } from 'primereact/tree';
import { TreeNode } from 'primereact/treenode';
import { NodeService } from '../../../../../../demo/service/NodeService';
import axios from 'axios';
import { Message } from 'primereact/message';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import styled from 'styled-components';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { commonService } from '@/app/helpers/common.service';
import Loader from '@/app/(main)/utilities/Loader';
import { v4 as uuidv4 } from 'uuid';
import useForm from '@/app/hooks/useForm';
import { EntityValidation, EntityValidationAIInput } from '@/app/hooks/validateRules';
import IDMSLoader from '@/layout/IDMSLoader';
import { Tooltip } from 'primereact/tooltip';
import ImagePreviewDialog from './ImagePreview';

// import './entity.css';

interface FolderStructurePreviewProps {
    rootFolderName: string;
}

interface Departments {
    id: string;
    name: string;
}

interface Field {
    fieldName: string;
    fieldType: string;
    placeholder: string;
    mandatory: boolean;
}

interface EditField extends Field {
    id: number;
}

// interface Folder {
//     name: string;
//     code: string;
// }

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

type MyTableComponentProps = {
    infoFields: Field[];
    fieldTypeOptionsNames: string[];
    roleId: string | null;
    handleFieldChange: (index: number, field: keyof Field, value: any) => void;
    removeInfoField: (index: number) => void;
    isViewMode: boolean;
};

const StyledDataTable = styled.div`
    .center-header {
        .p-column-header-content {
            display: flex;
            justify-content: center;
            align-items: center;
            text-align: center;
            border: none;
        }

        .p-column-title {
            display: inline-block;
            text-align: center;
            border: none;
        }
    }

    .p-datatable td {
        border: none !important;
    }

    .p-datatable th {
        border: none !important;
    }
`;

const MyTableComponent: React.FC<MyTableComponentProps> = ({ infoFields, fieldTypeOptionsNames, roleId, handleFieldChange, removeInfoField, isViewMode }) => {
    const fieldNameTemplate = (rowData: any, options: any) => (
        <div className="flex items-center gap-2">
            <span className="mt-2">{options.rowIndex + 1}.</span>
            <InputText maxLength={50} type="text" className="w-full" placeholder="Placeholder" value={rowData.fieldName} disabled={isViewMode} onChange={(e) => handleFieldChange(options.rowIndex, 'fieldName', e.target.value)} />
        </div>
    );

    const fieldTypeTemplate = (rowData: any, options: any) => (
        <Dropdown options={fieldTypeOptionsNames} placeholder="Select here" value={rowData.fieldType} disabled={isViewMode} onChange={(e) => handleFieldChange(options.rowIndex, 'fieldType', e.value)} className="w-full" />
    );

    const placeholderTemplate = (rowData: any, options: any) => (
        <InputText maxLength={50} type="text" className="w-full" placeholder="Placeholder" value={rowData.placeholder} disabled={isViewMode} onChange={(e) => handleFieldChange(options.rowIndex, 'placeholder', e.target.value)} />
    );

    const mandatoryTemplate = (rowData: any, options: any) => <InputSwitch checked={rowData.mandatory} disabled={isViewMode} onChange={(e) => handleFieldChange(options.rowIndex, 'mandatory', e.value)} onFocus={(e) => e.target.blur()} />;

    const actionsTemplate = (rowData: any, options: any) => <Button type="button" icon="pi pi-trash" className="p-button-text p-button-danger" hidden={isViewMode} onClick={() => removeInfoField(options.rowIndex)} />;

    return (
        <StyledDataTable>
            <DataTable
                value={infoFields}
                scrollable
                scrollHeight="25rem"
                className="mt-2 w-full h-30rem"
                responsiveLayout="scroll"
                tableStyle={{ tableLayout: 'fixed' }} // Ensures that the column widths are fixed
            >
                <Column
                    header="Info Fields"
                    body={fieldNameTemplate}
                    style={{ width: '20%' }}
                    className="p-2"
                    headerClassName="center-header" // Center the header text
                />
                <Column
                    header="Field Type"
                    body={fieldTypeTemplate}
                    style={{ width: '20%' }}
                    className="p-2"
                    headerClassName="center-header" // Center the header text
                />
                <Column
                    header="Placeholder"
                    body={placeholderTemplate}
                    style={{ width: '20%' }}
                    className="p-2"
                    headerClassName="center-header" // Center the header text
                />
                <Column
                    header="Mandatory"
                    body={mandatoryTemplate}
                    style={{ width: '20%' }}
                    className="p-2 text-center"
                    headerClassName="center-header" // Center the header text
                />
                <Column
                    header="Actions"
                    body={actionsTemplate}
                    style={{ width: '20%' }}
                    className="p-2 text-center"
                    headerClassName="center-header" // Center the header text
                    hidden={isViewMode}
                />
            </DataTable>
        </StyledDataTable>
    );
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function CreateEntity() {
    const searchParams = useSearchParams();
    const roleId = searchParams.get('id');
    const isViewMode = !!roleId;
    const toast = useRef<Toast | null>(null);

    // Folder Tree Data
    const [loading, setLoading] = useState<boolean>(false);
    const [visible, setVisible] = useState<boolean>(false);
    const [expandedKeys, setExpandedKeys] = useState<TreeExpandedKeysType>({ '0': true });
    const [selectedEntity, setSelectedEntity] = useState<'folder' | 'document'>('folder');
    const [rootFoldersActive, setRootFoldersActive] = useState<any[]>([]);
    const [selectedRootFolder, setSelectedRootFolder] = useState<{ id: string; rootFolderName: string }>();

    const [folderTreeData, setFolderTreeData] = useState<TreeNode[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<string>('');
    const [selectedLocationFolderId, setSelectedLocationFolderId] = useState<string>('');
    const [structure, setStructure] = useState<string>('');
    const [name, setName] = useState<string>('');
    const [aiInputAltSave, setAiInputAltSave] = useState<string>('');
    const [description, setDescription] = useState<String>('');
    const [searchValue, setSearchValue] = useState<string>('');
    const [departments, setDepartments] = useState<Departments[]>([]);
    const [selectedDepartment, setSelectedDepartment] = useState<Departments>({ id: '', name: '' });
    const [lossTypeOptionsData, setLossTypeOptionsData] = useState<any>([]);
    const [selectedLossType, setSelectedLossType] = useState<any>(null);
    const [divisionOptionsData, setDivisionOptionsData] = useState<any>([]);
    const [selectedDivision, setSelectedDivision] = useState<any>(null);
    const [selectedFolderType, setSelectedFolderType] = useState<any>(null);
    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any>([]);
    const [visibleImage, setVisibleImage] = useState(false);
    const [departmentType, setDepartmentType] = useState<any>(null);
    const router = useRouter();

    // State for form fields
    const [folderName, setFolderName] = useState('');
    const [documentName, setDocumentName] = useState('');
    const [infoFields, setInfoFields] = useState<Field[]>([{ fieldName: '', fieldType: '', placeholder: '', mandatory: false }]);

    // Options for field types
    const fieldTypeOptions = [
        { name: 'Textbox', code: 'TEXT_BOX' },
        { name: 'Datetime', code: 'DATE_TIME' },
        { name: 'Textarea', code: 'TEXT_AREA' }
    ];

    const fieldTypeOptionsNames: string[] = fieldTypeOptions.map((data) => {
        return data.name;
    });

    useEffect(() => {
        fetchEntityData();
    }, [roleId]);

    console.log('departmentType', departmentType);

    const fetchEntityData = async () => {
        if (roleId) {
            setLoading(true);

            const awaitPromise = commonService
                .getServices(`/entity-setting/${roleId}`)
                .then((res) => {
                    const { data } = res;

                    setAiInputAltSave(data?.document_title);

                    commonService
                        .getServices(`/folder-structure/${data.structure.id}`)
                        .then((res) => {
                            const { data } = res;
                            setSelectedLocation(data.folder_path);
                            if (!isViewMode) getLossType(data?.department?.id, data?.folder_type?.id);
                        })

                        .catch((err: any) => {
                            showError(err?.message);
                        });

                    // Transform infoFields to match the expected structure
                    const transformedFields = (data.folder_properties || []).map((field: any) => ({
                        id: field.id,
                        fieldName: field.label,
                        fieldType: field.field_type,
                        placeholder: field.placeholder,
                        mandatory: field.is_mandatory
                    })) as EditField[];

                    // // Populate form fields based on the fetched data
                    setSelectedEntity(data.entity_type); // 'Folder' or 'Document'
                    // setFields(transformedFields);
                    setInfoFields(transformedFields);
                    // setFolderName(data.folder_name || '');
                    // setSelectedRootFolderPath(data.location?.path || '');
                    setName(data.name || '');
                    setDescription(data.description);
                    setDepartmentType(data?.division?.id);
                    setSelectedDivision(data.division?.division_name);
                })
                .catch((err: any) => {
                    showError(err?.message);
                });

            await Promise.all([awaitPromise, delay(500)]);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedDepartment && selectedFolderType) {
            // getLossType(selectedDepartment, selectedFolderType);
        }
    }, [selectedDepartment, selectedFolderType]);

    const createEntity = async () => {
        setLoading(true);

        if (infoFields.length === 0) {
            showError('Please add Info fields');
        }

        const payload = {
            entity_type: selectedEntity,
            name: name,
            structure: selectedLocationFolderId,
            folder_properties: infoFields.map((field) => ({
                ...((field as EditField).id ? { id: (field as EditField).id } : { id: uuidv4() }),
                field_name: field.fieldName,
                field_type: field.fieldType,
                placeholder: field.placeholder,
                is_mandatory: field.mandatory
            }))
        };

        const awaitPromise = commonService
            .patchService(`/entity-setting/${roleId}`, payload)
            .then((res) => {
                showSuccess(res?.message);
                router.push('/idms/settings/entity');
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    // const formatTreeData = (nodes: any[]): TreeNode[] => {
    //     if (!nodes || !Array.isArray(nodes)) return [];
    //     return nodes.map((node) => ({
    //         label: node.name || 'Unnamed Folder',
    //         key: node.id || Math.random(),
    //         children: formatTreeData(node.children || [])
    //     }));
    // };

    const mapFolderToTreeNode = (folder: Folder): TreeNode => {
        return {
            key: folder.id, // Unique identifier
            label: folder.folder_name, // Display name
            data: {
                version: folder.version,
                sub_folder_count: folder.sub_folder_count,
                is_root: folder.is_root,
                created_at: folder.created_at,
                updated_at: folder.updated_at,
                is_active: folder.is_active,
                is_deleted: folder.is_deleted,
                is_multiple: folder.is_multiple,
                department: folder.department,
                created_by: folder.created_by
            },
            children:
                folder.sub_folder && folder.sub_folder.length > 0
                    ? folder.sub_folder.map(mapFolderToTreeNode) // Recursively map subfolders
                    : undefined, // Use undefined if no subfolders
            selectable: true, // Optional: Set true/false based on your needs
            // icon: folder.is_root ? 'pi pi-folder' : 'pi pi-folder-open', // Customize icons
            leaf: folder.sub_folder_count && folder.sub_folder_count > 0 ? false : true
        };
    };

    const handleFolderChange = async (folderType: { id: string; folderTypeName: string }) => {
        // rootFolderData: { id: string; rootFolderName: string }
        setLoading(true);
        // setSelectedRootFolder(rootFolderData);

        const body = {
            department: selectedDepartment.id,
            folder_type: folderType.id
        };

        const awaitPromise = commonService
            .postService(`/folder-structure/department`, body)
            .then((res) => {
                const transformedTreeData: TreeNode = mapFolderToTreeNode(res.data);
                setFolderTreeData([transformedTreeData]);
                // showSuccess(res?.message);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    // const getLossType = async (department: any) => {
    //     // console.log('department', department);
    //     setLoading(true);

    //     const body = {
    //         department: department.id
    //     };

    //     const awaitPromise = commonService
    //         .postService(`/loss-type/list-department-loss-type`, body)
    //         .then((res) => {
    //             console.log('loss type: ', res.data);
    //             setLossTypeOptionsData(res.data);
    //         })
    //         .catch((err: any) => {
    //             showError(err?.message);
    //         })
    //         .finally(() => {
    //             setLoading(false);
    //         });
    //     await Promise.all([awaitPromise, delay(500)]);
    // };

    const getDivisions = async (departmentId: string, fileTypeId: string) => {
        setLoading(true);
        const body = {
            filter: {
                department: departmentId,
                file_type: fileTypeId
            }
        };

        const params = {
            per_page: 10,
            page: 1,
            sort_order: 'desc',
            sort_by: 'created_at'
            // search: searchTerm ? searchTerm : ''
        };

        const awaitPromise = commonService
            .postServiceWithParams(`/division/list`, body, params)
            .then((res) => {
                setDivisionOptionsData(res?.data?.results);
                console.log('feee', res?.data?.results);
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
        await Promise.all([awaitPromise, delay(500)]);
    };

    const getLossType = async (department: any, folderType: any) => {
        setLoading(true);

        const body = {
            department: department.id,
            folder_type: folderType?.id
        };

        const awaitPromise = commonService
            .postService(`/division/list`, body)
            .then((res) => {
                setLossTypeOptionsData(res?.data?.results);
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
        await Promise.all([awaitPromise, delay(500)]);
    };

    const getFolderTypes = (departmentId: string) => {
        setLoading(true);
        commonService
            .postServiceWithParams(
                `/folder-type/list`,
                {
                    filter: { department: departmentId }
                },
                {}
            )
            .then((res) => {
                console.log('kjsd', res?.data?.results);

                setFolderTypeOptionsData(res?.data?.results);
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const entityinfo = () => {
        router.push('/idms/settings/entity');
    };

    const addInfoField = () => {
        setInfoFields([...infoFields, { fieldName: '', fieldType: 'Text Box', placeholder: '', mandatory: false }]);
    };

    // // Handler for removing an info field
    const removeInfoField = (index: number) => {
        const updatedFields = [...infoFields];
        updatedFields.splice(index, 1);
        setInfoFields(updatedFields);
    };

    // const handleFieldChange = (index:number, key:any, value:any) => {
    //     const updatedFields = [...fields];
    //      updatedFields[index][key] = value;
    //     setFields(updatedFields);
    // };

    const handleEntityChange = (entity: 'folder' | 'document') => {
        setSelectedEntity(entity);
        // setFields(entity === 'Document' ? documentFields : FolderFields);
    };

    const handleFieldChange = (index: number, key: keyof Field, value: any) => {
        const updatedFields = [...infoFields];
        updatedFields[index] = { ...updatedFields[index], [key]: value };
        setInfoFields(updatedFields);
    };

    // const handleSubmit = async () => {
    //     setVisible(false);
    //     await createEntity();
    // };

    const handleSave = async () => {
        const invalidField = infoFields.find((field) => !field.fieldName || !field.fieldType);

        // if (!selectedLossType) {
        //     showError('Please select Loss Type');
        //     return;
        // }

        // for now division is option
        // if (!selectedDivision) {
        //     showError('Please select Division');
        //     return;
        // }

        // if (!departmentType) {
        //     showError('Please select Department');
        //     return;
        // }

        if (invalidField) {
            showError('Please ensure all Field Name and Field Type are provided with values');
            return;
        }

        if (infoFields.length === 0) {
            showError('Please ensure atleast one folder/document property is added');
            return;
        }

        const payload = {
            name: name,
            entity_type: selectedEntity, // Match with `entity_type` in DTO
            structure: selectedLocationFolderId,
            structure_path: selectedLocation,
            description: description,
            // loss_type: selectedLossType?.id,
            // division: selectedDivision?.id,
            document_title: aiInputAltSave,
            division: departmentType?.id,
            folder_properties: infoFields.map((field) => ({
                label: field.fieldName, // Map to `field_name`
                field_type: field.fieldType, // Map to `field_type`
                placeholder: field.placeholder, // Map to `placeholder`
                is_mandatory: field.mandatory // Map to `is_mandatory`
            }))
        };

        setLoading(true);

        const awaitPromise = commonService
            .postService(`/entity-setting`, payload)
            .then((res) => {
                showSuccess(res?.message);
                router.push('/idms/settings/entity');
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setLoading(false);
    };

    const { handleChange, handleSubmit, resetForm, values, errors } = useForm(
        {
            name: '',
            location: '',
            description: '',
            aiInput: '',
            departmentTypeName: null
        },
        handleSave, // Callback after successful validation
        selectedEntity === 'folder' ? EntityValidation : EntityValidationAIInput // Validation function
    );

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Configure Location</span>
        </div>
    );

    const openConfigurationDialog = async () => {
        const body = {
            search_by: 'department_name'
            // search: searchValue
        };
        setLoading(true);
        const awaitPromise = commonService
            .postService(`/department/list`, body)
            .then((res) => {
                const departmentNames: Departments[] = res.data.results.map((item: any) => {
                    return {
                        id: item.id,
                        name: item.department_name
                    };
                });
                console.log();

                setDepartments(departmentNames);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setVisible(true);
        setLoading(false);
    };

    const departmentOptions = departments.map((dept: any) => ({
        label: dept.name, // Displayed in the dropdown
        value: { id: dept.id, rootFolderName: dept.name } // Passed to the backend
    }));

    const lossTypeOptions = lossTypeOptionsData.map((losstype: any) => ({
        label: losstype.name,
        value: { id: losstype.id, lossTypeName: losstype.name }
    }));

    const divisionOptions = divisionOptionsData.map((division: any) => ({
        label: division.division_name,
        value: { id: division.id, name: division.division_name }
    }));

    const folderTypeOptions = folderTypeOptionsData.map((foldertype: any) => ({
        label: foldertype.name,
        value: { id: foldertype.id, folderTypeName: foldertype.name }
    }));

    const traceNodePath = (key: string | number, nodes: TreeNode[], currentPath: string[] = []): string[] | null => {
        for (const node of nodes) {
            const newPath = [...currentPath, node.label || ''];

            if (node.key === key) {
                return newPath;
            }

            if (node.children) {
                const childPath = traceNodePath(key, node.children, newPath);
                if (childPath) {
                    return childPath;
                }
            }
        }

        return null;
    };

    const handleNodeClick = (e: any) => {
        const nodeKey = e.node.key;
        const path = traceNodePath(nodeKey, folderTreeData);
        setSelectedLocationFolderId(nodeKey);
        if (path) {
            setSelectedLocation(`${path.join(' / ')}`);
            values.location = `${path.join('/')}`;
            setVisible(false);
        } else {
            showError('Could not trace the path for the selected node');
        }
    };

    const handleNodeExpand = async (e: any) => {
        const nodeId = e.node.key;
        const sub_folder_count = e.node.data.sub_folder_count;
        if (sub_folder_count > 0 && !e.node.children) {
            setLoading(true);
            const awaitPromise = commonService
                .getServices(`/folder-structure/${nodeId}`)
                .then((res) => {
                    const { data } = res;
                    const expandedSubFolders = data.sub_folder || [];
                    const transformedSubFolders = expandedSubFolders.map(mapFolderToTreeNode);

                    // Recursively update the tree data with new children for the expanded node
                    const updateTreeWithExpandedNode = (nodes: TreeNode[], id: string, newChildren: TreeNode[]): TreeNode[] => {
                        return nodes.map((node) => {
                            if (node.key === id) {
                                return { ...node, children: newChildren, leaf: false };
                            }
                            if (node.children) {
                                return { ...node, children: updateTreeWithExpandedNode(node.children, id, newChildren) };
                            }
                            return node;
                        });
                    };
                    const updatedTreeData = updateTreeWithExpandedNode(folderTreeData, nodeId, transformedSubFolders);
                    setFolderTreeData(updatedTreeData);
                })
                .catch((err: any) => {
                    showError(err?.message);
                });

            await Promise.all([awaitPromise, delay(500)]);
            // setVisible(true);
            setLoading(false);
        }
    };

    const nodeTemplate = (node: TreeNode) => {
        // Check if the node is expanded, based on expandedKeys
        const isExpanded = (node.key !== undefined && expandedKeys[node.key]) || false;

        return (
            <div className="custom-node cursor-pointer">
                <i className={isExpanded ? 'pi pi-folder-open text-yellow-500 mr-2' : 'pi pi-folder text-yellow-500 mr-2'}></i>
                {node.label}
            </div>
        );
    };

    return (
        <>
            <form>
                <Toast ref={toast} />
                <Button type="button" label="Back To Entity Info" className="mr-1" link icon="pi pi-arrow-left" onClick={entityinfo} />
                <h4 className="p=0 m-2">{roleId ? 'Entity Info' : 'Create Entity'}</h4>
                <div className="card mx-2">
                    <p className="mb-4">Entity Type</p>
                    <div className="mb-3">
                        <div className="flex flex-wrap gap-3">
                            <div className="flex align-items-center">
                                <RadioButton name="document" value="document" disabled={isViewMode} onChange={() => handleEntityChange('document')} checked={selectedEntity === 'document'} />
                                <label htmlFor="document" className="ml-2">
                                    Document
                                </label>
                            </div>
                            <div className="flex align-items-center">
                                <RadioButton name="folder" value="folder" disabled={isViewMode} onChange={() => handleEntityChange('folder')} checked={selectedEntity === 'folder'} />
                                <label htmlFor="folder" className="ml-2">
                                    Folder
                                </label>
                            </div>
                        </div>
                    </div>
                    {/* </div> */}
                    <Divider />

                    <div className="grid mt-1">
                        {/* <div className='flex '> */}
                        <div className="col-4 md:col-4 flex flex-column gap-2">
                            {selectedEntity === 'folder' ? <label>Folder Name</label> : <label>Document Name</label>}
                            {/* <InputText type="text" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} disabled={isViewMode} className="w-full" /> */}
                            <InputText
                                name="name"
                                type="text"
                                maxLength={100}
                                value={isViewMode ? name : values.name}
                                onChange={(e) => {
                                    handleChange(e);
                                    setName(e.target.value);
                                }}
                                className={`w-full ${errors?.name ? 'error' : ''}`}
                                disabled={isViewMode}
                            />
                            {!isViewMode && <>{errors?.name && <small className="text-red-500">{errors.name}</small>}</>}
                        </div>

                        {/* Description Input */}
                        <div className="col-4 md:col-4 flex flex-column gap-2">
                            <label>Description</label>
                            <Tooltip target=".description-tooltip" />

                            <div className="description-tooltip" data-pr-tooltip={description ? String(description) : ''} data-pr-position="top">
                                <InputText
                                    name="description"
                                    type="text"
                                    maxLength={100} // Adjust as needed for description length
                                    // value={isViewMode ? description : values.description}
                                    value={isViewMode ? (description?.length > 40 ? `${description.slice(0, 40)}...` : description) : values.description}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setDescription(e.target.value);
                                    }}
                                    className={`w-full ${errors?.description ? 'error' : ''}`}
                                    disabled={isViewMode}
                                />
                            </div>
                            {!isViewMode && <>{errors?.description && <small className="text-red-500">{errors.description}</small>}</>}
                        </div>

                        <div className="col-4 md:col-4 flex flex-column gap-2">
                            <label>Location</label>
                            <Tooltip target=".location-tooltip" />
                            {/* <InputText type="text" className="w-full" value={selectedRootFolderPath} readOnly onClick={() => openConfigurationDialog()} /> */}
                            {/* <InputText type="text" className="w-full" value={selectedLocation} readOnly onClick={openConfigurationDialog} disabled={isViewMode} /> */}
                            <div className="location-tooltip" data-pr-tooltip={selectedLocation} data-pr-position="top">
                                <InputText
                                    name="location"
                                    type="text"
                                    maxLength={40}
                                    value={isViewMode ? (selectedLocation?.length > 40 ? `${selectedLocation.slice(0, 40)}...` : selectedLocation) : values.location}
                                    onChange={(e) => {
                                        handleChange(e);
                                    }}
                                    onClick={openConfigurationDialog}
                                    className={`w-full ${errors?.location ? 'error' : ''} `}
                                    disabled={isViewMode}
                                />
                            </div>

                            {!isViewMode && values.location === '' && errors?.location && <small className="text-red-500">{errors.location}</small>}
                        </div>

                        {/* {lossTypeOptionsData.length !== 0 && (
                            <div className="field col-4">
                                <label htmlFor="User">Loss Type</label>
                                <Dropdown value={selectedDepartment?.id||null} onChange={(e) => handleFolderChange(e.value)} options={departmentOptions}  placeholder="Select Department" className="w-full" />

                        {selectedEntity !== 'folder' && (
                            <>
                                {' '}
                                <div className="col-4 md:col-4 flex flex-column gap-2">
                                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        {' '}
                                        <label>Document Title</label>
                                        <Tooltip target=".logo" mouseTrack mouseTrackLeft={10} />
                                        <div style={{ cursor: 'pointer' }} onClick={() => setVisibleImage(true)}>
                                            <i className="pi pi-image logo" data-pr-tooltip="Document title preview" style={{ fontSize: '1rem', color: 'blue' }}></i>
                                        </div>
                                        {visibleImage && <>{visibleImage && <ImagePreviewDialog visibleImage={visibleImage} onHide={() => setVisibleImage(false)} />}</>}
                                    </div>

                                    <InputText
                                        name="aiInput"
                                        type="text"
                                        maxLength={100}
                                        value={isViewMode ? aiInputAltSave : values.aiInput}
                                        onChange={(e) => {
                                            handleChange(e);
                                            setAiInputAltSave(e.target.value);
                                        }}
                                        className={`w-full ${errors?.aiInput ? 'error' : ''}`}
                                        disabled={isViewMode}
                                    />

                                    {!isViewMode && <>{errors?.aiInput && <small className="text-red-500">{errors.aiInput}</small>}</>}
                                </div>
                            </>
                        )}
                        */}

                        {selectedEntity === 'document' && !isViewMode && (
                            <div className="field col-4">
                                <label htmlFor="User">Department Name</label>
                                {/* <Dropdown value={selectedDepartment?.id||null} onChange={(e) => handleFolderChange(e.value)} options={departmentOptions}  placeholder="Select Department" className="w-full" /> */}

                                <Dropdown
                                    value={departmentType} // The selected object
                                    onChange={(e) => {
                                        setDepartmentType(e.value); // Update the selected department
                                        // handleFolderChange(e.value);
                                        handleChange(e);
                                    }}
                                    options={divisionOptions} // Array of objects with id and name
                                    placeholder="Select Department"
                                    className="w-full"
                                    disabled={isViewMode}
                                />
                            </div>
                        )}

                        {isViewMode && selectedDivision && (
                            <div className="field col-4">
                                <label htmlFor="User">Department</label>
                                <InputText value={selectedDivision} disabled className="w-full" />
                            </div>
                        )}
                        {selectedEntity !== 'folder' && (
                            <div className="col-4 md:col-4 flex flex-column gap-2">
                                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                    <label>Document Title</label>
                                    <Tooltip target=".logo" mouseTrack mouseTrackLeft={10} />
                                    <div style={{ cursor: 'pointer' }} onClick={() => setVisibleImage(true)}>
                                        <i className="pi pi-image logo" data-pr-tooltip="Document title preview" style={{ fontSize: '1rem', color: 'blue' }}></i>
                                    </div>
                                    {visibleImage && <ImagePreviewDialog visibleImage={visibleImage} onHide={() => setVisibleImage(false)} />}
                                </div>

                                <InputText
                                    name="aiInput"
                                    type="text"
                                    maxLength={100}
                                    value={isViewMode ? aiInputAltSave : values.aiInput}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setAiInputAltSave(e.target.value);
                                    }}
                                    className={`w-full ${errors?.aiInput ? 'error' : ''}`}
                                    disabled={isViewMode}
                                />

                                {!isViewMode && errors?.aiInput && <small className="text-red-500">{errors.aiInput}</small>}
                            </div>
                        )}

                        {/* {divisionOptionsData.length !== 0 && !isViewMode && (
                            <>
                                <div className="field col-4">
                                    <label htmlFor="User">Department</label>
                                    <Dropdown
                                        value={selectedDivision}
                                        onChange={(e) => {
                                            setSelectedDivision(e.value);
                                        }}
                                        options={divisionOptions}
                                        placeholder="Select Department"
                                        className="w-full"
                                        disabled={isViewMode}
                                    />
                                </div>
                            </>
                        )} */}

                        <Dialog
                            visible={visible}
                            draggable={false}
                            modal
                            header={headerElement}
                            style={{ width: '35rem', maxHeight: '80vh' }}
                            onHide={() => {
                                if (!visible) return;
                                setVisible(false);
                            }}
                            baseZIndex={500}
                        >
                            <div className="grid py-2">
                                <div className="col-12">
                                    <div className="p-fluid formgrid grid">
                                        <div className="field col-12">
                                            <label htmlFor="User">Drawer</label>
                                            {/* <Dropdown value={selectedDepartment?.id||null} onChange={(e) => handleFolderChange(e.value)} options={departmentOptions}  placeholder="Select Department" className="w-full" /> */}
                                            <Dropdown
                                                value={selectedDepartment} // The selected object
                                                onChange={(e) => {
                                                    setSelectedDepartment(e.value); // Update the selected department
                                                    getFolderTypes(e.value.id);
                                                    // getLossType(e.value);
                                                }}
                                                options={departmentOptions} // Array of objects with id and name
                                                placeholder="Select Drawer"
                                                className="w-full"
                                                disabled={isViewMode}
                                            />
                                        </div>

                                        {folderTypeOptionsData.length !== 0 && (
                                            <div className="field col-12">
                                                <label htmlFor="User">File Type</label>
                                                {/* <Dropdown value={selectedDepartment?.id||null} onChange={(e) => handleFolderChange(e.value)} options={departmentOptions}  placeholder="Select Department" className="w-full" /> */}
                                                <Dropdown
                                                    value={selectedFolderType} // The selected object
                                                    onChange={(e) => {
                                                        console.log('e.value', e?.value);

                                                        setSelectedFolderType(e.value); // Update the selected department
                                                        handleFolderChange(e.value);
                                                        getDivisions(selectedDepartment.id, e.value.id);
                                                    }}
                                                    options={folderTypeOptions} // Array of objects with id and name
                                                    placeholder="Select File Type"
                                                    className="w-full"
                                                    disabled={isViewMode}
                                                    filter
                                                />
                                            </div>
                                        )}

                                        <div className="flex w-full">
                                            <div className="card border-none w-full">
                                                <div className="flex items-center">
                                                    <h5>Preview</h5>
                                                    <Tooltip target=".info-icon" />
                                                    <i
                                                        className="info-icon pi pi-info-circle ml-2 mt-1 cursor-pointer"
                                                        data-pr-tooltip="Double click on a folder from the preview to select its path as location" // Tooltip message
                                                    ></i>
                                                </div>

                                                <Tree value={folderTreeData} expandedKeys={expandedKeys} onToggle={(e) => setExpandedKeys(e.value)} onNodeDoubleClick={handleNodeClick} onExpand={handleNodeExpand} nodeTemplate={nodeTemplate} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Dialog>
                    </div>

                    {/* Add Another Button */}

                    <div className="mt-3 col-12">{!isViewMode && <Button type="button" label="Add Another" icon="pi pi-plus" outlined onClick={addInfoField} hidden={isViewMode} />}</div>

                    {/* Render Info Fields */}
                    <MyTableComponent infoFields={infoFields} fieldTypeOptionsNames={fieldTypeOptionsNames} roleId={roleId} handleFieldChange={handleFieldChange} removeInfoField={removeInfoField} isViewMode={isViewMode} />

                    <div className="flex gap-2 justify-content-end">
                        {!isViewMode && (
                            <>
                                <Button type="button" label="Cancel" className="p-button-secondary" hidden={!isViewMode} onClick={() => router.push('/idms/settings/entity')} />
                                <Button type="submit" label="Save" disabled={isViewMode} hidden={!isViewMode} onClick={handleSubmit} />
                            </>
                        )}
                    </div>
                </div>
                {loading && <Loader />}
            </form>
        </>
    );
}
