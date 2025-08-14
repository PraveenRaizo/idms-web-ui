import Loader from '@/app/(main)/utilities/Loader';
import { commonService } from '@/app/helpers/common.service';
import { showError } from '@/app/helpers/toast.helpers';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { FileUpload, FileUploadHeaderTemplateOptions } from 'primereact/fileupload';
import { InputText } from 'primereact/inputtext';
import { Tooltip } from 'primereact/tooltip';
import { Tree, TreeExpandedKeysType } from 'primereact/tree';
import { TreeNode } from 'primereact/treenode';
import React, { useEffect, useMemo, useState } from 'react';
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
const ImportDocument = (props: any) => {
    const [documentTypeoptions, setDocumenttypeOptions] = useState<any>([]);
    const [filetype, setFiletype] = useState<any>();
    const [folderTreeData, setFolderTreeData] = useState<TreeNode[]>([]);
    const [treevisible, setTreevisible] = useState<boolean>(false);
    const [expandedKeys, setExpandedKeys] = useState<TreeExpandedKeysType>({ '0': true });
    const [selectedLocationFolderId, setSelectedLocationFolderId] = useState<string>('');
    const [selectedKey, setSelectedKey] = useState<any>();
    const [selectedLocation, setSelectedLocation] = useState<any>();
    const [structureErrmsg, setStructureErrmsg] = useState<any>();

    const { fileUploadRef, onTemplateUpload, onTemplateSelect, onTemplateClear, itemTemplate, currentFolder, selectedFile, setisLoading, setDocumentTypeId, file } = props;

    const headerTemplate = (options: FileUploadHeaderTemplateOptions) => {
        const { className, chooseButton, uploadButton, cancelButton } = options;
        return (
            <div className={className} style={{ backgroundColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {chooseButton}
            </div>
        );
    };

    const emptyTemplate = () => {
        return (
            <div className="flex align-items-center flex-column">
                <i className="pi pi-download mt-1 p-3" style={{ fontSize: '3em', borderRadius: '50%', backgroundColor: 'var(--surface-b)', color: 'var(--surface-d)' }}></i>
                <span style={{ fontSize: '1em', fontWeight: 'bold', color: 'var(--text-color-secondary)' }} className="my-5">
                    Choose a file or drag it here.
                </span>
            </div>
        );
    };
    const chooseOptions = {
        label: 'Click to browse',
        className: 'custom-choose-btn p-button-text font-bold'
    };
    const uploadOptions = {
        label: 'Upload',
        className: 'custom-upload-btn p-button-text'
    };

    const cancelOptions = {
        label: 'Cancel',
        className: 'custom-cancel-btn p-button-danger p-button-text'
    };
    const importHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-3">
            <span className="font-bold white-space-nowrap">Select Document Type</span>
        </div>
    );
    // const importFooterContent = (
    //     <div className="grid px-3">
    //         <div className="col-6">
    //             <Button className="w-full p-button-secondary" label="Cancel" onClick={() => setOpenfiletypestructure(false)} />
    //         </div>
    //         <div className="col-6">
    //             <Button
    //                 className="w-full"
    //                 label="Import"
    //                 onClick={() => {
    //                     setOpenfiletypestructure(true);
    //                     submitImportDialog();
    //                 }}
    //             />
    //         </div>
    //     </div>
    // );
    // const getFileType = () => {
    //     setisLoading(true);
    //     const params = {
    //         per_page: 100
    //     };

    //     commonService
    //         .postServiceWithParams(
    //             `/folder-type/list`,
    //             {
    //                 filter: { department: department?.id }
    //             },
    //             params
    //         )
    //         .then((res: any) => {
    //             const result = res?.data?.results;
    //             const total = res?.data?.pagination?.total;

    //             setFileTypeOptions(result);
    //             setisLoading(false);
    //         })
    //         .catch((err) => {
    //             console.error(err);
    //         })
    //         .finally(() => {
    //             setisLoading(false);
    //         });
    // };
    // const mapFolderToTreeNode = (folder: Folder): TreeNode => {
    //     return {
    //         key: folder.id, // Unique identifier
    //         label: folder.folder_name, // Display name
    //         data: {
    //             version: folder.version,
    //             sub_folder_count: folder.sub_folder_count,
    //             is_root: folder.is_root,
    //             created_at: folder.created_at,
    //             updated_at: folder.updated_at,
    //             is_active: folder.is_active,
    //             is_deleted: folder.is_deleted,
    //             is_multiple: folder.is_multiple,
    //             department: folder.department,
    //             created_by: folder.created_by
    //         },
    //         children:
    //             folder.sub_folder && folder.sub_folder.length > 0
    //                 ? folder.sub_folder.map(mapFolderToTreeNode) // Recursively map subfolders
    //                 : undefined, // Use undefined if no subfolders
    //         selectable: true, // Optional: Set true/false based on your needs
    //         // icon: folder.is_root ? 'pi pi-folder' : 'pi pi-folder-open', // Customize icons
    //         leaf: folder.sub_folder_count && folder.sub_folder_count > 0 ? false : true
    //     };
    // };
    const getDocumentType = async () => {
        try {
            const response = await commonService?.postService(`/entity-setting/list-by-department`, {
                structure: file?.data?.structure?.id
            });

            // const formattedOptions =
            //     data?.map(({ name, id, structure_path, structure }: any) => ({
            //         name,
            //         id,
            //         path: structure_path,
            //         structure
            //     })) || [];

            setDocumenttypeOptions(response?.data);
        } catch (error) {
            console.error('Failed to fetch document types:', error);
        }
    };
    const mapFolderToTreeNode = (folder: any): TreeNode => {
        const folderSettings = folder.entity_settings?.find((setting: any) => setting.entity_type === 'folder');

        // Map documents inside this folder
        const documentNodes: TreeNode[] =
            folder.entity_settings
                ?.filter((setting: any) => setting.entity_type === 'document')
                .map((doc: any) => ({
                    key: doc.id,
                    label: doc.name,
                    data: {
                        name: doc.name,
                        entityType: 'document',
                        permissions: doc.permissions || []
                    },
                    selectable: true,
                    leaf: true
                })) || [];

        // Recursively map subfolders
        const subFolderNodes: TreeNode[] = folder.sub_folder?.map(mapFolderToTreeNode) || [];

        return {
            key: folder.id,
            label: folder.folder_name,
            data: {
                name: folder.folder_name,
                version: folder.version,
                sub_folder_count: folder.sub_folder_count,
                is_root: folder.is_root,
                created_at: folder.created_at,
                updated_at: folder.updated_at,
                is_active: folder.is_active,
                is_deleted: folder.is_deleted,
                is_multiple: folder.is_multiple,
                department: folder.department,
                created_by: folder.created_by,
                entityType: 'folder',
                permissions: folderSettings?.permissions || []
            },
            children: [...subFolderNodes, ...documentNodes],
            selectable: false,
            leaf: subFolderNodes.length === 0 && documentNodes.length === 0
        };
    };
    const findNodeByKey = (key: any, nodes: TreeNode[]): TreeNode | null => {
        for (const node of nodes) {
            if (node.key === key) return node;
            if (node.children) {
                const found = findNodeByKey(key, node.children);
                if (found) return found;
            }
        }
        return null;
    };
    const fetchNextLevelData = async (folderId: any) => {
        try {
            const response = await commonService.getServices(`/entity-setting/${folderId}`);
            if (response) {
                commonService
                    .getServices(`/folder-structure/${response?.data.structure.id}`)
                    .then((res) => {
                        const { data } = res;
                        setSelectedLocation(data.folder_path);
                    })
                    .catch((err: any) => {
                        showError(err?.message);
                    });
            }

            return response?.data?.sub_folder || [];
        } catch (err) {
            console.error('Error fetching next level data:', err);

            return [];
        }
    };

    const handleNodeExpand = async (e: any) => {
        const nodeId = e.node.key;
        const sub_folder_count = e.node.data.sub_folder_count;
        if (sub_folder_count > 0 && !e.node.children) {
            setisLoading(true);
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

            // await Promise.all([awaitPromise, delay(500)]);
            // setVisible(true);
            setisLoading(false);
        }
    };
    const handleFolderChange = (filetypeid: any) => {
        // rootFolderData: { id: string; rootFolderName: string }
        setisLoading(true);
        // setSelectedRootFolder(rootFolderData);

        const body = {
            // department: department.id,
            folder_type: filetypeid?.id
        };
        commonService
            .postService(`/folder-structure/department`, body)
            .then((res) => {
                const transformedTreeData: TreeNode = mapFolderToTreeNode(res.data);
                setStructureErrmsg(null);
                setFolderTreeData([transformedTreeData]);
                // setTreevisible(true);
                // showSuccess(res?.message);
                setisLoading(false);
            })
            .catch((err: any) => {
                showError(err?.message);
                setStructureErrmsg(err?.message);
                setFolderTreeData([]);
                setisLoading(false);
            });

        // await Promise.all([awaitPromise, delay(500)]);
    };
    const nodeTemplate = (node: TreeNode) => {
        // Check if the node is expanded, based on expandedKeys
        const isExpanded = (node.key !== undefined && expandedKeys[node.key]) || false;
        return (
            <div className="custom-node cursor-pointer">
                {node?.data?.entityType === 'folder' ? <i className={isExpanded ? 'pi pi-folder-open text-yellow-500 mr-2' : 'pi pi-folder text-yellow-500 mr-2'}></i> : <i className="pi pi-file text-yellow-500  mr-2"></i>}

                {node.label}
            </div>
        );
    };
    const handleNodeClick = (e: any) => {
        const nodeKey = e.node.key;

        // const path = traceNodePath(nodeKey, folderTreeData);
        setSelectedLocationFolderId(nodeKey);
        // if (path) {
        //     setSelectedLocation(`${path.join(' / ')}`);
        //     values.location = `${path.join('/')}`;
        //     setVisible(false);
        // } else {
        //     showError('Could not trace the path for the selected node');
        // }
    };
    useEffect(() => {
        getDocumentType();
    }, []);

    useEffect(() => {
        setFiletype(null);
        setSelectedLocation(null);
    }, [selectedFile]);

    return (
        <div className="grid p-3">
            <div className="col-12">
                <FileUpload
                    ref={fileUploadRef}
                    name="demo[]"
                    url="/api/upload"
                    accept="application/pdf"
                    // maxFileSize={20971520}
                    maxFileSize={1073741824}
                    onUpload={onTemplateUpload}
                    onSelect={onTemplateSelect}
                    onError={onTemplateClear}
                    onClear={onTemplateClear}
                    headerTemplate={headerTemplate}
                    itemTemplate={itemTemplate}
                    emptyTemplate={emptyTemplate}
                    chooseOptions={chooseOptions}
                    uploadOptions={uploadOptions}
                    cancelOptions={cancelOptions}
                />
                {/* {openFileTypeStructure && (
                    <> */}
                <div className="field mt-3">
                    <label htmlFor="filetype" className="text-900 font-semibold">
                        Document Type <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2 flex-column">
                        <Dropdown
                            id="filetype"
                            value={filetype}
                            onChange={(e) => {
                                setFiletype(e?.target?.value);
                                setDocumentTypeId(e?.target?.value);
                                props?.setImportError(null);
                                // handleFolderChange(e?.target?.value);
                            }}
                            options={documentTypeoptions}
                            optionLabel="name"
                            placeholder="File Type"
                            className="w-full "
                            name="fileType"
                            filter
                            disabled={!selectedFile || !selectedFile?.length}
                            showClear
                        />
                        {props?.importerror && <p className="text-red-500 text-sm mt-1">{props?.importerror}</p>}
                        {/* <Tooltip /> */}
                        {/* <Button
                            onClick={() => {
                                structureErrmsg ? showError(structureErrmsg) : setTreevisible(true);
                            }}
                            disabled={!selectedFile || !selectedFile?.length || structureErrmsg}
                            tooltip="Select Document type"
                            tooltipOptions={{ position: 'bottom' }}
                        >
                            <i className="pi pi-folder-open"></i>
                        </Button> */}
                    </div>
                </div>
                <Tooltip target=".location-tooltip" />
                {/* <div className=" field location-tooltip " data-pr-tooltip={selectedLocation} data-pr-position="top">
                    <label htmlFor="location" className="text-900 font-semibold">
                        Location
                    </label>

                    <div className="flex">
                        <InputText id="location" className="w-full" name="location" type="text" maxLength={40} value={selectedLocation?.length > 40 ? `${selectedLocation.slice(0, 40)}...` : selectedLocation} disabled />
                    </div>
                </div> */}
                {/* </>
                )} */}

                {/* <Dialog
                    visible={treevisible}
                    modal
                    draggable={false}
                    header={importHeaderElement}
                    // footer={importFooterContent}
                    className="w-4 "
                    onHide={() => {
                        if (!treevisible) return;
                        setTreevisible(false);
                    }}
                >
                    <div>
                        {folderTreeData?.length > 0 ? (
                            <Tree
                                value={folderTreeData}
                                expandedKeys={expandedKeys}
                                selectionMode="single"
                                selectionKeys={selectedKey}
                                onSelectionChange={(e) => {
                                    setSelectedKey(e.value);
                                    setDocumentTypeId(e?.value);
                                    const node = e.value;
                                    fetchNextLevelData(e.value);
                                    const fullNode = findNodeByKey(node, folderTreeData);
                                }}
                                onToggle={(e) => setExpandedKeys(e.value)}
                                onNodeDoubleClick={handleNodeClick}
                                onExpand={handleNodeExpand}
                                nodeTemplate={nodeTemplate}
                            />
                        ) : (
                            <div className="border-1 border-round border-300">
                                <div className="text-center p-4 text-gray-500">No data found</div>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-content-end mt-2">{folderTreeData?.length !== 0 && <Button onClick={() => setTreevisible(false)}>Add</Button>}</div>
                </Dialog> */}
            </div>
        </div>
    );
};

export default ImportDocument;
