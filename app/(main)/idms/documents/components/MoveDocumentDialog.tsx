import { InputText } from 'primereact/inputtext';
import { Tree, TreeExpandedKeysType } from 'primereact/tree';
import { useEffect, useState } from 'react';
// import { NodeService } from '../../role_edit/NodeService';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { commonService } from '@/app/helpers/common.service';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import useForm from '@/app/hooks/useForm';
import { MoveVlaidation, MoveVlaidationBasedonStructure } from '@/app/hooks/validateRules';
import path from 'path';
import { ListBox } from 'primereact/listbox';
import Loader from '@/app/(main)/utilities/Loader';
import { showError, showWarning } from '@/app/helpers/toast.helpers';
import { Tooltip } from 'primereact/tooltip';
import axios from 'axios';
import { debounce } from '@/app/helpers/debounce';
import { TreeNode } from 'primereact/treenode';

const MoveDocument = (props: any) => {
    const [value, setValue] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [nodes, setNodes] = useState([]);
    const [claimantoptions, setClaimantOptions] = useState<any>([]);
    const [serviceprovideoptions, setServiceProviderOptions] = useState<any>('');

    const [documentTypeoptions, setDocumenttypeOptions] = useState<any>();
    const [losstypeoptions, setLosstypeOptions] = useState<any>();
    const [draweroptions, setDrawerOptions] = useState<any>();
    const [claimantvisible, setClaimantVisible] = useState<any>();
    const [newclaimantvalue, setNewClaimantValue] = useState<any>();
    const [serviceprovidervisible, setServiceProviderVisible] = useState<any>();
    const [newserviceprovidervalue, setNewServiceproviderValue] = useState<any>();
    const [isLoading, setIsLoading] = useState<any>();
    const [searcherror, setSearchError] = useState<any>();
    const [treedata, setTreedata] = useState<any[]>([]);
    const [filename, setFilename] = useState<any>();
    const [subclaim, setSubCliam] = useState<any>();
    const [expandedKeys, setExpandedkeys] = useState<any>();
    const [drawerid, setDrawerId] = useState<any>();
    const [permissiondata, setPermissiondata] = useState<any>();
    const [subclaimnumberoptions, setSubClaimNumberOptions] = useState<any>([]);
    const [previousfilevalue, setpreviousfilevalue] = useState<any>();
    const [FileTypeoptions, setFileTypeOptions] = useState<any>([]);
    const [structureErrmsg, setStructureErrmsg] = useState<any>();
    const [treevisible, setTreevisible] = useState<boolean>(false);
    const [folderTreeData, setFolderTreeData] = useState<TreeNode[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<any>();
    const [selectedKey, setSelectedKey] = useState<any>();
    const [documenttypeid, setDocumentTypeId] = useState<any>();
    const [expandeddocumentTypeKeys, setdocumentTypeExpandedKeys] = useState<TreeExpandedKeysType>({ '0': true });
    const [showFileType, setShowFiletype] = useState<boolean>(false);
    const [filetype, setFileType] = useState<any>();
    const file = props?.file;
    const setMoveData = props?.SetMoveData;
    const setMoveVisible = props?.setMoveVisible;
    const serviceProvidername = props?.metadata?.find((item: any) => item?.key === 'provider_name')?.value;
    // const handleSearch = () => {

    //     if (!value.trim()) {
    //         setSuggestions([]);
    //         setShowSuggestions(false);
    //         return;
    //     }

    //     const results = allItems.filter((item) => item.toLowerCase().includes(value.toLowerCase()));
    //     setSuggestions(results);
    //     setShowSuggestions(results.length > 0);
    // };
    const initialValue = {
        filevalue: null,
        drawervalue: null,
        documenttype: null,
        claimantname: null,
        serviceprovidername: null,
        subclaim: null,
        filetype: null,
        filename: null
        // losstype: null
    };
    const checkFolderFilePermission = (permissionName: string) => {
        // if (!permissiondata || permissiondata.length === 0) {
        //     return true; // Allow all permissions if data is missing
        // }
        return permissiondata?.some((group: any) => group.roles?.some((role: any) => role.permissions?.some((permission: any) => permission.permission_name.endsWith(`:${permissionName}`))));
    };
    // const getDocumentType = async (id: string) => {
    //     try {
    //         const { data } = await commonService?.postService(`/entity-setting/list-by-department`, {
    //             department: id,
    //             loss_type: values?.losstype?.name
    //         });

    //         const formattedOptions =
    //             data?.map(({ name, id, structure_path, structure }: any) => ({
    //                 name,
    //                 id,
    //                 path: structure_path,
    //                 structure
    //             })) || [];

    //         setDocumenttypeOptions(formattedOptions);
    //     } catch (error) {
    //         console.error('Failed to fetch document types:', error);
    //     }
    // };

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
                // const defaultlosstype = result?.find((item: any) => item?.id === file?.loss_type);
                // setUpdateValue('losstype', defaultlosstype);
                // setDocumenttypeOptions(result);
                setLosstypeOptions(result);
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
                const defaultdrawer = result?.find((item: any) => item?.name === 'ATIC');
                setUpdateValue('drawervalue', defaultdrawer);
                setDrawerOptions(result);
                setShowFiletype(true);
            })
            .catch((err) => {});
    };
    useEffect(() => {
        getDrawers();
        getLossType();
        // NodeService.getTreeNodes().then((data: any) => setNodes(data));
    }, []);

    // const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    //     setSearchError('');
    //     if (e.key === 'Enter') {
    //         e.preventDefault();
    //         handleSearch();
    //     }
    //     console.log(values?.filevalue);
    // };
    const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && values?.filevalue === '') {
            e.preventDefault();
            setpreviousfilevalue('');
            setFilename('');
            setUpdateValue('subclaim', null);
            setUpdateValue('losstype', null);
            setSubClaimNumberOptions([]);
            setUpdateValue('claimantname', null);
            setUpdateValue('serviceprovidername', null);
            // setUpdateValue('documenttype', null);

            setSuggestions([]);
            setShowSuggestions(false);
        }
    };
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value);

        if (!e.target.value.trim()) {
            setShowSuggestions(false);
            setSuggestions([]);
        }
    };
    const handleSearch = () => {
        // setSelectedListKey('');
        // const trimmedSearchData = value.trim();
        // e.preventDefault();
        // if (!values?.filevalue) {
        //     return;
        // }
        setpreviousfilevalue(values?.filevalue);
        if (!values?.filevalue) {
            setSuggestions([]);
            setShowSuggestions(false);
            setIsLoading(false);
            return;
        }
        if (values?.filevalue === previousfilevalue) {
            return;
        }
        setIsLoading(true);

        // if (!trimmedSearchData || (trimmedSearchData.length < 7)) {
        //     setSearchError(!trimmedSearchData ? 'Please enter data for search' : 'Search data must be at least 7 characters long or "Temp"');
        //     setSelectedListKey(listData[0].key);
        //     return;
        // }
        const params = {
            file_number: values?.filevalue || ''
        };
        setFilename('');
        axios
            ?.get(`${process?.env?.NEXT_PUBLIC_SCAN_URL}/get-wicms-claim-information?file_number=${params?.file_number}`)
            .then((res) => {
                const results = res?.data?.data?.sub_claim_list?.map((item: any) => {
                    return {
                        name: item?.sub_claim_number,
                        id: item?.sub_claim_name,
                        losstype: item?.loss_type
                        // filename: item?.insured_name
                        // subclaim: item?.sub_claim_number
                    };
                });
                const claimantnameresults = res?.data?.data?.sub_claim_list?.map((item: any) => {
                    return {
                        name: item?.sub_claim_name,
                        id: item?.sub_claim_number,
                        losstype: item?.loss_type
                        // filename: item?.insured_name
                        // subclaim: item?.sub_claim_number
                    };
                });
                // setSuggestions(results);
                // setShowSuggestions(results.length > 0);
                // results?.length === 0 && setSearchError('No Claim Found');
                setSubClaimNumberOptions(results);
                setClaimantOptions(claimantnameresults);
                setShowFiletype(true);
                setFilename(res?.data?.data?.claimant_name);
                setServiceProviderOptions([{ name: serviceProvidername, id: serviceProvidername }]);
                setUpdateValue('subclaim', null);
                setUpdateValue('losstype', null);
                setUpdateValue('claimantname', null);
                setUpdateValue('serviceprovidername', null);
                // setUpdateValue('documenttype', null);
                setIsLoading(false);
            })
            .catch((err) => {
                setShowFiletype(false);

                setFilename('');
                setUpdateValue('subclaim', null);
                setUpdateValue('losstype', null);
                setSubClaimNumberOptions([]);
                setUpdateValue('claimantname', null);
                setUpdateValue('serviceprovidername', null);
                // setUpdateValue('documenttype', null);
                setIsLoading(false);
                showError(err?.response?.data?.message);
            });
        // setSearch(searchData);
    };
    // const handleSearch = (e: any) => {
    //     // setSelectedListKey('');
    //     // const trimmedSearchData = value.trim();
    //     e.preventDefault();

    //     // if (!values?.filevalue) {
    //     //     return;
    //     // }
    //     if (!values?.filevalue) {
    //         setSuggestions([]);
    //         setShowSuggestions(false);
    //         setIsLoading(false);
    //         return;
    //     }
    //     setIsLoading(true);

    //     // if (!trimmedSearchData || (trimmedSearchData.length < 7)) {
    //     //     setSearchError(!trimmedSearchData ? 'Please enter data for search' : 'Search data must be at least 7 characters long or "Temp"');
    //     //     setSelectedListKey(listData[0].key);
    //     //     return;
    //     // }
    //     const body = {
    //         filter: {
    //             // is_temp: isTemp
    //         }
    //     };
    //     commonService
    //         ?.postServiceWithParams('/folder/list/', body, {
    //             // per_page: perPage,
    //             // page: page,
    //             // sort_order: 'desc',
    //             // sort_by: 'created_at',
    //             search: values?.filevalue || ''
    //         })
    //         .then((res) => {
    //             const results = res?.data?.results?.map((item: any) => {
    //                 return {
    //                     name: item?.file_number,
    //                     id: item?.id,
    //                     filename: item?.insured_name
    //                     // subclaim: item?.sub_claim_number
    //                 };
    //             });
    //             setSuggestions(results);
    //             setShowSuggestions(results.length > 0);
    //             results?.length === 0 && setSearchError('No Claim Found');
    //             setIsLoading(false);
    //         })
    //         .catch((err) => {
    //             setIsLoading(false);
    //         });
    //     // setSearch(searchData);
    // };

    const handleSelect = (item: any) => {
        setFilename(item?.value);

        // getFileStructure(item?.value?.id);
        // ClaimantDropdownoptions();
        ServiceProviderDropdownoptions();
        setUpdateValue('filevalue', item?.value?.name);
        setShowSuggestions(false);
    };
    // const ClaimantDropdownoptions = () => {
    //     const queryParams = new URLSearchParams({
    //         // Convert numbers to strings for URL parameters
    //         per_page: '10'
    //     }).toString();
    //     commonService
    //         .postServiceWithParams(
    //             `/folder/sub-claimant/list`,
    //             {
    //                 claimant_number: values?.filevalue
    //             },
    //             queryParams
    //         )
    //         .then((res) => {
    //             const result = res?.data?.map((item: any) => {
    //                 return {
    //                     name: item?.sub_claimant_name,
    //                     id: item?.sub_claimant_name
    //                 };
    //             });
    //             setClaimantOptions(result);
    //         })
    //         .catch((err) => {});
    // };
    const ServiceProviderDropdownoptions = () => {
        const queryParams = new URLSearchParams({
            // Convert numbers to strings for URL parameters
            per_page: '10'
        }).toString();
        commonService
            .postServiceWithParams(
                `/folder/service-provider/list`,
                {
                    claimant_number: values?.filevalue
                },
                queryParams
            )
            .then((res) => {
                const result = res?.data?.map((item: any) => {
                    return {
                        name: item?.service_provider,
                        id: item?.service_provider
                    };
                });
                const mergedresult = result?.includes(serviceProvidername) ? result : [...result, { name: serviceProvidername, id: serviceProvidername }];
                setServiceProviderOptions(mergedresult);
            })
            .catch((err) => {});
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
        let parts = path?.split('/');
        let tree: any[] = [];
        let currentLevel = tree;
        let keyCounter = 0;
        let expandedNodes: { [key: number]: boolean } = {};

        parts?.forEach((part: any, index: number) => {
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

    const addNewClaimantOption = () => {
        if (newclaimantvalue.trim()) {
            const newEntry = { name: newclaimantvalue, id: newclaimantvalue.toLowerCase() };
            setUpdateValue('claimantname', newEntry);
            setClaimantOptions([newEntry, ...claimantoptions]);
            // setDrawerValue(newEntry.value);
            setNewClaimantValue('');
            setClaimantVisible(false);
        }
    };
    const addNewServiceProvidertOption = () => {
        if (newserviceprovidervalue.trim()) {
            const newEntry = { name: newserviceprovidervalue, id: newserviceprovidervalue.toLowerCase() };
            setUpdateValue('serviceprovidername', newEntry);
            setServiceProviderOptions([newEntry, ...serviceprovideoptions]);
            // setDrawerValue(newEntry.value);
            setNewServiceproviderValue('');
            setServiceProviderVisible(false);
        }
    };

    const handleMove = () => {
        // if (!checkFolderFilePermission('view')) {
        //     showWarning("You don't have permission to move to this folder");
        //     return;
        // }

        setIsLoading(true);
        const body = {
            id: file?.key ? file?.key : file?.id,
            file_number: values?.filevalue,
            // claimant_name: filename,
            // file_number: values?.filevalue,
            file_name: values?.filename ? values?.filename : filename,
            sub_claim_number: values?.subclaim?.name,
            file_type: documenttypeid?.id,
            folder_type: values?.filetype?.name,
            // loss_type: values?.losstype?.id,
            value: {
                claimant: values?.claimantname?.name,
                service_provider: values?.serviceprovidername?.name
            }
        };
        commonService
            .postService(`/folder/move-file`, body)
            .then((res) => {
                setIsLoading(false);
                setMoveVisible(false);
                setMoveData(res?.data);
            })
            .catch((err) => {
                setIsLoading(false);
                showError(err?.message);
            });
    };

    const { errors, values, setPatchValue, setUpdateValue, handleSubmit, handleChange, resetForm } = useForm(
        initialValue,
        handleMove,
        filetype?.name == 'Better Business Bureaus' || filetype?.name == 'Department of Financial Services' ? MoveVlaidationBasedonStructure : MoveVlaidation
    );

    // useEffect(() => {
    //     if (!values?.drawervalue) {
    //         return;
    //     }
    //     getDocumentType(values?.drawervalue?.id);
    //     // NodeService.getTreeNodes().then((data: any) => setNodes(data));
    // }, [values?.losstype]);
    useEffect(() => {
        if (values?.drawervalue?.id) {
            getFileType();
        }
    }, [values?.drawervalue]);
    useEffect(() => {
        if (values?.filevalue === '') {
            setSuggestions([]);
            setShowSuggestions(false);
        }

        // NodeService.getTreeNodes().then((data: any) => setNodes(data));
    }, [values?.filevalue]);

    useEffect(() => {
        if (values?.documenttype) {
            const newTreeData = buildTreeFromPath(values.documenttype);

            setTreedata(newTreeData);
            // const foldername = values?.documenttype?.structure?.folder_name;
            // const enityfoldername = values?.documenttype?.structure?.entity_settings?.find((item: any) => item?.name === foldername && item?.entity_type === 'folder');

            // if (enityfoldername) {
            //     getPermission(enityfoldername?.id);
            // }
        }
    }, [values?.documenttype]);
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
    const nodeTemplate1 = (node: TreeNode) => {
        // Check if the node is expanded, based on expandedKeys
        const isExpanded = (node.key !== undefined && expandeddocumentTypeKeys[node.key]) || false;
        return (
            <div className="custom-node cursor-pointer">
                {node?.data?.entityType === 'folder' ? <i className={isExpanded ? 'pi pi-folder-open text-yellow-500 mr-2' : 'pi pi-folder text-yellow-500 mr-2'}></i> : <i className="pi pi-file text-yellow-500  mr-2"></i>}

                {node.label}
            </div>
        );
    };

    useEffect(() => {
        if (values?.filetype?.name == 'Better Business Bureaus' || values?.filetype?.name == 'Department of Financial Services') {
            return;
        }

        const delay = 1000; // Debounce delay in milliseconds
        const performSearch = (text: string) => {
            // Perform your search logic here
            if (values?.filevalue?.length >= 3) {
                handleSearch();
            }
        };
        const debouncedSearch = debounce(performSearch, delay);
        const timeoutId = setTimeout(() => debouncedSearch(values?.filevalue), delay);
        return () => {
            clearTimeout(timeoutId);
        };
    }, [values?.filevalue]);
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
                        setUpdateValue('documenttype', data.folder_path);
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
            setIsLoading(true);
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
            setIsLoading(false);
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
    const importHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-3">
            <span className="font-bold white-space-nowrap">Select Document Type</span>
        </div>
    );
    const handleFolderChange = (filetypeid: any) => {
        // rootFolderData: { id: string; rootFolderName: string }
        setIsLoading(true);
        // setSelectedRootFolder(rootFolderData);

        const body = {
            department: values?.drawervalue.id,
            folder_type: filetypeid
        };
        commonService
            .postService(`/folder-structure/department`, body)
            .then((res) => {
                const transformedTreeData: TreeNode = mapFolderToTreeNode(res.data);
                setStructureErrmsg(null);
                setFolderTreeData([transformedTreeData]);
                setTreevisible(true);
                // showSuccess(res?.message);
                setIsLoading(false);
            })
            .catch((err: any) => {
                setTreevisible(false);
                showError(err?.message);
                setStructureErrmsg(err?.message);
                setFolderTreeData([]);
                setIsLoading(false);
            });

        // await Promise.all([awaitPromise, delay(500)]);
    };
    useEffect(() => {
        if (values?.filetype?.id) {
            handleFolderChange(values?.filetype?.id);
        }
        if (!values?.filetype) {
            setUpdateValue('documenttype', null);
            setTreedata([]);
            setSelectedKey(null);
        }
    }, [values?.filetype]);
    // useEffect(() => {
    //     setUpdateValue('documenttype', null);
    //     // if (
    //     //     values?.documenttype?.path
    //     //         ?.split('/')
    //     //         ?.map((item: any) => item.trim())
    //     //         ?.includes('Service Provider') === false
    //     // ) {
    //     //     setUpdateValue('serviceprovidername', null);
    //     // }
    //     // if (
    //     //     values?.documenttype?.path
    //     //         ?.split('/')
    //     //         ?.map((item: any) => item.trim())
    //     //         ?.includes('Claimant') === false
    //     // ) {
    //     //     setUpdateValue('claimantname', null);
    //     // }
    // }, [values?.losstype]);

    useEffect(() => {
        const losstypevalue = losstypeoptions?.find((item: any) => item?.id === values?.subclaim?.losstype);
        const claimantvalue = claimantoptions?.find((item: any) => item?.id === values?.subclaim?.name);
        setUpdateValue('losstype', losstypevalue);
        setUpdateValue('claimantname', claimantvalue);
    }, [values?.subclaim]);
    const getFileType = () => {
        setIsLoading(true);
        const params = {
            per_page: 100
        };

        commonService
            .postServiceWithParams(
                `/folder-type/list`,
                {
                    filter: { department: values?.drawervalue?.id }
                },
                params
            )
            .then((res: any) => {
                const result = res?.data?.results;
                const total = res?.data?.pagination?.total;

                setFileTypeOptions(result);
                setIsLoading(false);
            })
            .catch((err) => {
                console.error(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    const handleNodeClick = (e: any) => {
        const nodeKey = e.node.key;

        // const path = traceNodePath(nodeKey, folderTreeData);
        // setSelectedLocationFolderId(nodeKey);
        // if (path) {
        //     setSelectedLocation(`${path.join(' / ')}`);
        //     values.location = `${path.join('/')}`;
        //     setVisible(false);
        // } else {
        //     showError('Could not trace the path for the selected node');
        // }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className=" flex ">
                <div className="w-full">
                    <div className={'flex flex-column gap-3'}>
                        <div className="flex flex-column gap-2">
                            <label htmlFor="drawer">
                                Drawer <span className="text-red-500">*</span>
                            </label>
                            {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}
                            <Dropdown value={values?.drawervalue} name="drawervalue" onChange={handleChange} options={draweroptions} optionLabel="name" placeholder="Select a Drawer" className="w-full" />
                            {/* <small id="drawer-help">Enter your username to reset your password.</small> */}
                            {errors?.drawervalue && <small className="p-error">{errors?.drawervalue}</small>}
                        </div>

                        <div className="field mt-3">
                            <label htmlFor="filetype" className="text-900">
                                File Type
                            </label>
                            <div className="flex gap-2">
                                <Dropdown
                                    id="filetype"
                                    value={values?.filetype}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setFileType(e?.value);
                                    }}
                                    options={FileTypeoptions}
                                    optionLabel="name"
                                    placeholder="File Type"
                                    className="w-full "
                                    name="filetype"
                                    filter
                                    showClear
                                    disabled={!showFileType}
                                />
                                {/* <Tooltip />
                                <Button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        // structureErrmsg ? showError(structureErrmsg) : setTreevisible(true);
                                    }}
                                    disabled={!showFileType}
                                    tooltip="Select Document type"
                                    tooltipOptions={{ position: 'bottom' }}
                                >
                                    <i className="pi pi-folder-open"></i>
                                </Button> */}
                            </div>
                            {errors?.filetype && <small className="p-error">{errors?.filetype}</small>}
                        </div>

                        {values?.filetype && documenttypeid && (
                            <div className="flex flex-column gap-2 ">
                                <label htmlFor="drawer">
                                    Document Type <span className="text-red-500"></span>
                                </label>
                                <InputText value={values?.filetype ? documenttypeid?.name : ''} disabled />
                                {/* <Dropdown
                        name="documenttype"
                        value={values?.documenttype}
                        onChange={handleChange}
                        options={documentTypeoptions}
                        optionLabel="name"
                        placeholder="Select a Document Type"
                        className="w-full"
                        filter
                        // disabled={!values?.losstype}
                    /> */}
                                {/* {errors?.documenttype && <small className="p-error">{errors?.documenttype}</small>} */}
                            </div>
                        )}

                        <div className=" flex flex-column gap-2 ">
                            <label htmlFor="drawer">
                                File Number <span className="text-red-500">*</span>
                            </label>

                            <div className=" p-inputgroup">
                                <InputText
                                    type="text"
                                    value={values?.filevalue}
                                    name="filevalue"
                                    onChange={handleChange}
                                    // onKeyDown={handleKeyDown}
                                    onKeyUp={handleKeyUp}
                                    // minLength={7}
                                    maxLength={20}
                                    placeholder="Enter File Number"
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        border: '1px solid #ccc',
                                        borderRadius: '4px'
                                    }}
                                />
                                {isLoading && <Loader />}
                                {/* <Button icon="pi pi-search" onClick={handleSearch} disabled={!values?.filevalue} /> */}
                            </div>
                            {/* {searcherror && <small className="p-error">{searcherror}</small>}

                            {showSuggestions && suggestions.length > 0 && (
                                <ListBox
                                    value={null} // No preselected value
                                    options={suggestions}
                                    optionLabel="name"
                                    onChange={(e) => handleSelect(e)}
                                    className="w-full"
                                    listStyle={{ maxHeight: '100px' }}
                                />
                            )} */}
                            {errors?.filevalue && <small className="p-error">{errors?.filevalue}</small>}
                        </div>
                        {values?.filetype?.name == 'Better Business Bureaus' || values?.filetype?.name == 'Department of Financial Services' ? (
                            <div className="flex flex-column gap-2 ">
                                <label htmlFor="drawer">
                                    File Name<span className="text-red-500">*</span>
                                </label>
                                {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}
                                <div className="flex ">
                                    <InputText
                                        value={values?.filename}
                                        type="text"
                                        className="w-full"
                                        placeholder="File Name fetched from File"
                                        onChange={handleChange}
                                        name="filename"
                                        disabled={values?.filetype?.name == 'Better Business Bureaus' || values?.filetype?.name == 'Department of Financial Services' ? false : true}
                                    />
                                </div>
                                {errors?.filename && <small className="p-error">{errors?.filename}</small>}
                            </div>
                        ) : (
                            <div className="flex flex-column gap-2 ">
                                <label htmlFor="drawer">File Name</label>
                                {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}
                                <div className="flex ">
                                    <InputText value={filename} type="text" className="w-full" placeholder="File Name fetched from File" disabled />
                                </div>
                            </div>
                        )}
                        {filetype?.name == 'Better Business Bureaus' || filetype?.name == 'Department of Financial Services' ? (
                            <></>
                        ) : (
                            <div className={'flex flex-column gap-2 mt-2'}>
                                <label htmlFor="drawer">
                                    Sub Claim <span className="text-red-500">*</span>
                                </label>

                                {/* <InputText name="subclaim" value={values?.subclaim} type="text" placeholder="Enter a subclaim number" className="w-full" onChange={handleChange} /> */}
                                <Dropdown name="subclaim" value={values?.subclaim} onChange={handleChange} options={subclaimnumberoptions} optionLabel="name" placeholder="Select a Subclaim number" className="w-full" filter />
                                {errors?.subclaim && <small className="p-error">{errors?.subclaim}</small>}
                            </div>
                        )}

                        {/* <div className="flex flex-column gap-2">
                            <label htmlFor="drawer">
                                Loss Type <span className="text-red-500">*</span>
                            </label>
                            <Dropdown value={values?.losstype} name="losstype" onChange={handleChange} options={losstypeoptions} optionLabel="name" placeholder="Select a Loss Type" className="w-full" />
                            {errors?.losstype && <small className="p-error">{errors?.losstype}</small>}
                        </div> */}

                        {values?.documenttype
                            ?.split('/')
                            ?.map((item: any) => item.trim())
                            ?.includes('Claimant') && (
                            <>
                                {/* <div className="flex flex-column gap-2 mt-2">
                                    <label htmlFor="drawer">Sub Claim</label>
                                    <div className="flex ">
                                        <InputText name="subclaim" value={values?.subclaim} type="text" placeholder="Enter a subclaim number" className="w-full" onChange={handleChange} />
                                    </div>
                                    {errors?.subclaim && <small className="p-error">{errors?.subclaim}</small>}
                                </div> */}
                                <div className="flex flex-column gap-2 mt-2">
                                    <label htmlFor="drawer">
                                        Claimant <span className="text-red-500">*</span>
                                    </label>
                                    {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}

                                    <div className="flex ">
                                        <Dropdown
                                            name="claimantname"
                                            value={values?.claimantname}
                                            onChange={handleChange}
                                            options={claimantoptions}
                                            optionLabel="name"
                                            placeholder="Select a Claimant"
                                            className="w-full"
                                            disabled={!values?.claimantvalue}
                                            // emptyFilterMessage="No Options available"
                                        />
                                        {/* <small id="drawer-help">Enter your username to reset your password.</small> */}
                                        <Tooltip target="#add" position="top" content="Add new claimant" />
                                        {!values?.claimantvalue ? (
                                            <></>
                                        ) : (
                                            <Button
                                                id="add"
                                                icon="pi pi-plus"
                                                className="ml-2"
                                                onClick={(e: any) => {
                                                    e.preventDefault();
                                                    setClaimantVisible(true);
                                                }}
                                            />
                                        )}
                                        {/* <InputText name="claimantname" value={values?.claimantname} type="text" placeholder="Enter a claimant name" onChange={handleChange} className="w-full" /> */}
                                    </div>

                                    {errors?.claimantname && <small className="p-error">{errors?.claimantname}</small>}

                                    <Dialog header="Add New Claimant" draggable={false} visible={claimantvisible} onHide={() => setClaimantVisible(false)}>
                                        <div className="p-fluid">
                                            <InputText value={newclaimantvalue} onChange={(e) => setNewClaimantValue(e.target.value)} placeholder="Enter new type" />
                                            <Button label="Add" className="mt-2" onClick={addNewClaimantOption} disabled={newclaimantvalue ? false : true} />
                                        </div>
                                    </Dialog>
                                </div>
                            </>
                        )}

                        {values?.documenttype
                            ?.split('/')
                            ?.map((item: any) => item.trim())
                            ?.includes('Service Provider') && (
                            <div className="flex flex-column gap-2 mt-2">
                                <label htmlFor="drawer">Service Provider</label>
                                {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}
                                <div className="flex ">
                                    <Dropdown
                                        name="serviceprovidername"
                                        value={values?.serviceprovidername}
                                        onChange={handleChange}
                                        options={serviceprovideoptions}
                                        optionLabel="name"
                                        placeholder="Select a Service provider"
                                        className="w-full"
                                        emptyFilterMessage={<div className="flex justify-content-center align-items-center font-bold">No records found</div>}
                                    />
                                    {/* <small id="drawer-help">Enter your username to reset your password.</small> */}
                                    <Button icon="pi pi-plus" className="ml-2" onClick={() => setServiceProviderVisible(true)} />
                                    {/* <InputText name="serviceprovidername" value={values?.serviceprovidername} type="text" placeholder="Enter a service provider name" onChange={handleChange} className="w-full" /> */}
                                </div>
                                {errors?.serviceprovidername && <small className="p-error">{errors?.serviceprovidername}</small>}

                                <Dialog header="Add New Service Provider" draggable={false} visible={serviceprovidervisible} onHide={() => setServiceProviderVisible(false)}>
                                    <div className="p-fluid">
                                        <InputText value={newserviceprovidervalue} onChange={(e) => setNewServiceproviderValue(e.target.value)} placeholder="Enter new type" />
                                        <Button label="Add" className="mt-2" onClick={addNewServiceProvidertOption} />
                                    </div>
                                </Dialog>
                            </div>
                        )}
                    </div>
                </div>
                <Divider layout="vertical" />
                <div className="w-full">
                    <div className="flex flex-column gap-3">
                        <div className="flex flex-column gap-2 ">
                            <label htmlFor="drawer">Location</label>
                            <Tooltip target=".location-tooltip" />
                            <div className="location-tooltip" data-pr-tooltip={values?.documenttype} data-pr-position="top">
                                {/* <InputText id="drawer" aria-describedby="drawer-help" /> */}
                                <InputText value={values?.documenttype?.length > 60 ? `${values?.documenttype.slice(0, 60)}...` : values?.documenttype || ''} onChange={(e) => setNewServiceproviderValue(e.target.value)} disabled className="w-full" />
                            </div>

                            {/* <small id="drawer-help">Enter your username to reset your password.</small> */}
                        </div>
                        <h5>Folder Preview</h5>
                        {treedata?.length > 0 && values?.documenttype ? (
                            <Tree value={treedata} className="w-full" onExpand={(e) => {}} expandedKeys={expandedKeys} onToggle={(e) => setExpandedkeys(e.value)} nodeTemplate={nodeTemplate} />
                        ) : (
                            <div className="border-1 border-round border-300">
                                <div className="text-center p-4 text-gray-500">No data found</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex gap-2 justify-content-end mt-2">
                <Button type="submit" icon="pi pi-arrow-right" label="Move" />
            </div>

            <Dialog
                visible={treevisible}
                modal
                draggable={false}
                header={importHeaderElement}
                // footer={importFooterContent}New
                closable={false}
                closeOnEscape={false}
                className="w-4 "
                onHide={() => {
                    if (!treevisible) return;
                    setTreevisible(false);
                }}
            >
                <div className="max-h-25rem overflow-y-auto">
                    {folderTreeData?.length > 0 ? (
                        <Tree
                            value={folderTreeData}
                            expandedKeys={expandeddocumentTypeKeys}
                            selectionMode="single"
                            selectionKeys={selectedKey}
                            onSelectionChange={(e) => {
                                setSelectedKey(e.value);
                                // console.log('selection change: ', e)
                                const node = e.value;
                                fetchNextLevelData(e.value);
                                const fullNode = findNodeByKey(node, folderTreeData);
                            }}
                            onSelect={(e) => {
                                // console.log('node',e.node)
                                const data = { id: e?.node?.key, name: e?.node?.label };
                                setDocumentTypeId(data);
                            }}
                            onToggle={(e) => setdocumentTypeExpandedKeys(e.value)}
                            onNodeDoubleClick={handleNodeClick}
                            onExpand={handleNodeExpand}
                            nodeTemplate={nodeTemplate1}
                        />
                    ) : (
                        <div className="border-1 border-round border-300">
                            <div className="text-center p-4 text-gray-500">No data found</div>
                        </div>
                    )}
                </div>
                <div className="flex justify-content-end mt-2 gap-2">
                    <Button
                        label="Cancel"
                        className="p-button-secondary"
                        onClick={() => {
                            setTreevisible(false);
                            setFolderTreeData([]);
                            setTreedata([]);
                            // setSelectedLocation(null);
                            values.filetype = null;
                        }}
                        outlined
                    />
                    {folderTreeData?.length !== 0 && (
                        <Button onClick={() => setTreevisible(false)} disabled={!selectedKey}>
                            Add
                        </Button>
                    )}
                </div>
            </Dialog>
        </form>
    );
};

export default MoveDocument;
