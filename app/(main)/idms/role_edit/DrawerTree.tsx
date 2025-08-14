import React, { useState, useEffect } from 'react';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { commonService } from '@/app/helpers/common.service';
import { showError } from '@/app/helpers/toast.helpers';
import { Dropdown } from 'primereact/dropdown';
import { TreeNode } from 'primereact/treenode';
import Loader from '../../utilities/Loader';

interface PermissionTreeTableProps {
    drawerdata: any;
    selectedValues: any;
    setSelectedValues: any;
    setDrawerVisible: any;
    roleIdEdit?: any;
    roleIdView?: any;
}

// drawerdata={drawerdata} selectedvalues={selectedValues} setSelectedValues={setSelectedValues}

const DrawerTree: React.FC<PermissionTreeTableProps> = ({ drawerdata, selectedValues, setSelectedValues, setDrawerVisible, roleIdEdit, roleIdView }) => {
    const [nodes, setNodes] = useState<any>([]);
    const [permissionsData, setPermissionsData] = useState<any>([]);
    const [headerChecks, setHeaderChecks] = useState<{ [key: string]: boolean }>({});
    const [folderStructureData, setFolderStructureData] = useState<any>(null);
    const [folderTypeOptionsData, setFolderTypeOptionsData] = useState<any>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedFolderType, setSelectedFolderType] = useState<any>(null);

    useEffect(() => {
        getDrawerStructure();
    }, []);

    const getDrawerStructure = () => {
        setLoading(true);
        const getFolderTypes = (departmentId: string) => {
            commonService
                .postService(`/folder-type/list-department-folder-type`, {
                    department: departmentId
                })
                .then((res) => {
                    setFolderTypeOptionsData(res.data);
                })
                .catch((err: any) => {
                    showError(err?.message);
                })
                .finally(() => {
                    setLoading(false);
                });
        };

        getFolderTypes(drawerdata?.id);
    };

    const extractPermissions = (entity_settings: any) => {
        if (!entity_settings?.length) return [];
        const uniquePermissions = new Map<string, { id: string; type: string; label: string }>();
        entity_settings.forEach((setting: any) => {
            setting.permissions.forEach((perm: any) => {
                const type = perm.permission_name?.split(':')[1];
                if (!uniquePermissions.has(type)) {
                    uniquePermissions.set(type, {
                        id: perm.id,
                        type,
                        label: type.charAt(0).toUpperCase() + type.slice(1)
                    });
                }
            });
        });
        return Array.from(uniquePermissions.values());
    };

    const folderTypeOptions = folderTypeOptionsData.map((foldertype: any) => ({
        label: foldertype.name,
        value: { id: foldertype.id, folderTypeName: foldertype.name }
    }));

    // const transformData = (item: any, permissionsData: any, selectedValues: any): any => {
    //     const folderSettings = item.entity_settings?.find((setting: any) => setting.entity_type === 'folder');
    //     // Simply return the transformed data without checking checkboxes here

    //     const resultdata = item?.entity_settings?.filter((item: any) => item?.entity_type !== 'folder');

    //     let childdata: any;
    //     if (item.sub_folder?.length > 0) {
    //         childdata = { ...item.sub_folder.map((child: any) => transformData(child, permissionsData, selectedValues)), resultdata };
    //     }

    //     return {
    //         key: item.id,
    //         data: {
    //             name: item.folder_name,
    //             // permissions: item.entity_settings?.[0]?.permissions || []
    //             permissions: folderSettings?.permissions || []
    //         },
    //         children: item.sub_folder?.length > 0 ? item.sub_folder.map((child: any) => transformData(child, permissionsData, selectedValues)) : []
    //     };
    // };
    const transformData = (item: any, permissionsData: any, selectedValues: any): any => {
        const folderSettings = item.entity_settings?.find((setting: any) => setting.entity_type === 'folder');
        // Extract documents from entity_settings
        const documentNodes =
            item.entity_settings
                ?.filter((setting: any) => setting.entity_type === 'document' && !setting?.is_deleted && setting?.is_active)
                ?.map((doc: any) => ({
                    key: doc.id,
                    data: {
                        name: doc.name,
                        entityType: doc.entity_type === 'document' ? 'document' : 'folder',
                        permissions: doc.permissions || []
                    },
                    children: []
                })) || [];

        // Process subfolders recursively
        const subFolderNodes = item.sub_folder?.map((child: any) => transformData(child, permissionsData, selectedValues)) || [];
        return {
            key: item.id,
            data: {
                name: item.folder_name,
                permissions: folderSettings?.permissions || []
            },

            children: [...subFolderNodes, ...documentNodes] // Combine folders and documents
        };
    };
    const initializeSelectedNodes = (data: any[], selectedValues: any[]): any[] => {
        return data.map((node) => {
            // Iterate over the permissions in node.data.permissions and compare with selectedValues
            const updatedPermissions = node.data.permissions.reduce((acc: any, permission: any) => {
                // Find matching permission in selectedValues
                const selectedPermission = selectedValues.find((selected: any) => selected.id === permission.id);
                if (selectedPermission) {
                    const permissionType = selectedPermission.permission_name.split(':')[1]; // Extract permission type
                    acc[permissionType] = true; // Mark the box for that permission type
                }
                return acc;
            }, {});

            return {
                ...node,
                data: {
                    ...node.data,
                    ...updatedPermissions // Apply the updated permission state (checkboxes) to the node
                },
                children: initializeSelectedNodes(node.children || [], selectedValues) // Recurse for child nodes
            };
        });
    };

    const toggleHeaderCheckbox = (type: string) => {
        const newHeaderState = !headerChecks[type];
        setHeaderChecks((prev) => ({ ...prev, [type]: newHeaderState }));

        // Update all child checkboxes for this column
        const updatedNodes = toggleColumn(nodes, type, newHeaderState);
        setNodes([...updatedNodes]);
    };

    const toggleColumn: any = (data: any[], type: string, isChecked: boolean) =>
        data.map((node) => ({
            ...node,
            data: {
                ...node.data,
                [type]: isChecked
            },
            children: toggleColumn(node.children || [], type, isChecked)
        }));

    /** 
        const toggleChildCheckbox = (nodeKey: string, type: string, isChecked: boolean) => {
            const updatedNodes = updateNode(nodes, nodeKey, type, isChecked);

            // Ensure parent states are updated after toggling
            const nodesWithUpdatedParents = updateParentNodes(updatedNodes, type);

            // Recalculate header checkbox states
            const allChecked = checkAllCheckedForColumn(nodesWithUpdatedParents, type);
            setHeaderChecks((prev) => ({ ...prev, [type]: allChecked }));

            setNodes([...nodesWithUpdatedParents]);
        };
    */

    const toggleChildCheckbox = (nodeKey: string, type: string, isChecked: boolean) => {
        const updatedNodes = updateNode(nodes, nodeKey, type, isChecked);

        // Ensure parent states are updated after toggling
        const nodesWithUpdatedParents = updateParentNodes(updatedNodes, type);

        // Recalculate header checkbox states
        const allChecked = checkAllCheckedForColumn(nodesWithUpdatedParents, type);
        setHeaderChecks((prev) => ({ ...prev, [type]: allChecked }));

        // If unchecked, remove the matching id from selectedValues
        if (!isChecked) {
            // Iterate over nodes to match permissions
            const updatedSelectedValues = selectedValues.filter((selected: any) => {
                return !nodes.some((node: any) => node.data.permissions.some((permission: any) => permission.id === selected.id && permission.permission_name.includes(type)));
            });

            setSelectedValues(updatedSelectedValues);
        }

        setNodes([...nodesWithUpdatedParents]);
    };

    /* OLD LOGIC: Unselecting all children won't unselect the top level folders, but selecting bottom level folder will auto-select top level folders
    const updateParentNodes = (data: any[], type: string) => {
        // Helper function to check if any child has the type selected
        const isAnyChildChecked = (children: any[], type: string): boolean => {
            return children.some((child: any) => child.data[type] || isAnyChildChecked(child.children || [], type));
        };

        const updateParentsRecursively = (nodes: any[]): any[] => {
            return nodes.map((node) => {
                if (node.children?.length) {
                    const children = updateParentsRecursively(node.children);
                    const isParentChecked = isAnyChildChecked(children, type);

                    return {
                        ...node,
                        data: {
                            ...node.data,
                            [type]: isParentChecked || node.data[type] // Parent should remain selected if already manually checked
                        },
                        children
                    };
                }
                return node;
            });
        };

        return updateParentsRecursively(data);
    };
    */

    /* NEW LOGIC: Unselecting all children will unselect the top level folders, but selecting bottom level folder will not auto select top level folders
        const updateParentNodes = (nodes: any[], type: string): any[] => {
        const clone = JSON.parse(JSON.stringify(nodes)); // Deep copy

        const updateRecursively = (node: any) => {
            if (node.children && node.children.length > 0) {
                node.children.forEach(updateRecursively);

                const allChildrenUnchecked = node.children.every((child: any) => !child.data[type]);

                if (allChildrenUnchecked) {
                    node.data[type] = false;
                }
            }
        };

        clone.forEach(updateRecursively);
        return clone;
    };
    */

    // COMBINED LOGIC: Unselecting all children will unselect the top level folders, but selecting bottom level folder will auto-select top level folders
    const updateParentNodes = (data: any[], type: string): any[] => {
        // Deep clone to avoid mutating original tree
        const clone = JSON.parse(JSON.stringify(data));

        // Recursive function to update parent node states based on children
        const updateRecursively = (node: any): any => {
            if (node.children && node.children.length > 0) {
                node.children = node.children.map(updateRecursively);

                const isAnyChildChecked = node.children.some((child: any) => child.data[type]);
                const areAllChildrenUnchecked = node.children.every((child: any) => !child.data[type]);

                // Rule 1: If any child is selected, parent should be selected too
                if (isAnyChildChecked) {
                    node.data[type] = true;
                }

                // Rule 2: If all children are unselected, unselect the parent
                if (areAllChildrenUnchecked) {
                    node.data[type] = false;
                }
            }

            return node;
        };

        return clone.map(updateRecursively);
    };

    const updateNode: any = (data: any[], key: string, type: string, isChecked: boolean) =>
        data.map((node) => {
            if (node.key === key) {
                return {
                    ...node,
                    data: {
                        ...node.data,
                        [type]: isChecked
                    },
                    // Toggle all children to match the parent state
                    children: toggleColumn(node.children || [], type, isChecked)
                };
            } else {
                return {
                    ...node,
                    // Recursively update children
                    children: updateNode(node.children || [], key, type, isChecked)
                };
            }
        });

    const checkAllCheckedForColumn = (data: any[], type: string): boolean => {
        let allChecked = true;
        const checkRecursively = (nodes: any[]) => {
            for (const node of nodes) {
                if (!node.data[type]) {
                    allChecked = false;
                    break;
                }
                if (node.children?.length) {
                    checkRecursively(node.children);
                }
            }
        };
        checkRecursively(data);
        return allChecked;
    };

    const checkboxTemplate = (node: any, perm: any) => (
        <Checkbox
            disabled={!!roleIdView}
            checked={!!node.data[perm.type]}
            onChange={(e) => {
                if (e.checked !== undefined) toggleChildCheckbox(node.key, perm.type, e.checked);
            }}
        />
    );

    const extractFolderPermissionIds = (folder: any) => {
        let permissionIds: any = [];

        // Collect permission IDs from the current folder's entity_settings
        if (folder.entity_settings) {
            folder.entity_settings.forEach((setting: any) => {
                if (setting.permissions) {
                    permissionIds.push(...setting.permissions.map((perm: any) => perm.id));
                }
            });
        }

        // Recursively process subfolders
        if (folder.sub_folder && Array.isArray(folder.sub_folder)) {
            folder.sub_folder.forEach((subFolder: any) => {
                permissionIds = permissionIds.concat(extractFolderPermissionIds(subFolder));
            });
        }

        return permissionIds;
    };

    const handleSubmit = () => {
        const selectedPermissions = extractSelectedPermissions(nodes);

        // Create an array of objects representing the permissions to be submitted
        const selectedPermissionObjects = selectedPermissions.map((item: any) => ({
            id: item.id,
            permission_name: item.permission_name // Assuming you want to keep the permission_name as it is
        }));

        setSelectedValues((prevSelectedValues: any[]) => {
            // identify the drawer related permissions from folder structure
            const folderPermissionIds = extractFolderPermissionIds(folderStructureData || {});

            // filter out the drawer permissions from selectedValues if they are no longer selected
            const updatedValues = prevSelectedValues.filter((item: any) => {
                if (folderPermissionIds.includes(item.id)) {
                    return selectedPermissionObjects.some((selected: any) => selected.id === item.id);
                }
                return true;
            });

            // add the new selected drawer permissions to updatedValues
            const finalValues = [...updatedValues, ...selectedPermissionObjects.filter((item: any) => !updatedValues.some((existing: any) => existing.id === item.id))];

            return finalValues;
        });

        setDrawerVisible(false);
    };
    const nameColumnTemplate = (node: any) => {
        const icon = node.data.entityType === 'document' ? 'pi-file' : 'pi-folder';
        return (
            <span className="flex align-items-center gap-2">
                {' '}
                <i className={`pi ${icon} text-yellow-600`}></i>
                <span style={{ display: 'flex', textAlign: 'left', justifyContent: 'flex-end' }}>{node.data.name}</span>
            </span>
        );
    };
    const extractSelectedPermissions = (data: any[]) => {
        const selected: any[] = [];

        const extractRecursively = (nodes: any[]) => {
            for (const node of nodes) {
                if (!node.data || !node.data.permissions) continue;

                const selectedPerms = permissionsData
                    .filter((perm: any) => node.data[perm.type])
                    .map((perm: any) => {
                        const matchingPermission = node.data.permissions.find((p: any) => p.permission_name.endsWith(perm.type));

                        return matchingPermission
                            ? {
                                  nodeKey: node.key,
                                  permissionType: perm.type,
                                  id: matchingPermission.id,
                                  permission_name: matchingPermission.permission_name
                              }
                            : null;
                    })
                    .filter(Boolean);

                selected.push(...selectedPerms);

                if (node.children?.length) {
                    extractRecursively(node.children);
                }
            }
        };

        extractRecursively(data);
        return selected;
    };

    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    const handleFolderChange = async (folderType: { id: string; folderTypeName: string }) => {
        setLoading(true);

        const body = {
            department: drawerdata.id,
            folder_type: folderType.id
        };

        const apiCallPromise = commonService
            .postService(`/folder-structure/department`, body)
            .then((res) => {
                if (res?.data) {
                    setFolderStructureData(res.data);
                    const firstLevelPermissions = extractPermissions(res.data.entity_settings);
                    setPermissionsData(firstLevelPermissions);
                    const transformed = transformData(res.data, firstLevelPermissions, selectedValues);

                    // apply the selection state to nodes based on navigation
                    const initializedNodes = initializeSelectedNodes([transformed], selectedValues);
                    setNodes(initializedNodes);

                    // Initialize header checkbox states
                    const initialChecks = firstLevelPermissions.reduce((acc: any, perm: any) => {
                        acc[perm.type] = false; // Start as unchecked
                        return acc;
                    }, {});
                    setHeaderChecks(initialChecks);
                }
            })
            .catch((err) => {
                showError(err.message);
            });

        await Promise.all([apiCallPromise, delay(500)]);

        setLoading(false);
    };

    return (
        <div className="card">
            {loading && <Loader />}
            <div className="font-semibold mb-3">
                Drawer: <span>{drawerdata?.department_name}</span>
            </div>
            <Dropdown
                value={selectedFolderType} // The selected object
                onChange={(e) => {
                    setSelectedFolderType(e.value); // Update the selected department
                    handleFolderChange(e.value);
                }}
                options={folderTypeOptions} // Array of objects with id and name
                placeholder="Select Folder Type"
                className="w-30rem mb-2"
                // disabled={isViewMode}
            />
            <TreeTable value={nodes} scrollable scrollHeight="500px" resizableColumns>
                <Column field="name" header="Name" expander style={{ minWidth: '250px', flexGrow: 1, display: 'flex', alignItems: 'center' }} body={nameColumnTemplate} />
                {permissionsData.map((perm: any) => (
                    <Column
                        key={perm.id}
                        header={
                            <div className="flex gap-2">
                                <Checkbox disabled={!!roleIdView} checked={headerChecks[perm.type] || false} onChange={() => toggleHeaderCheckbox(perm.type)} />
                                <span>{perm.label}</span>
                            </div>
                        }
                        body={(node) => checkboxTemplate(node, perm)}
                    />
                ))}
            </TreeTable>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '9px' }}> {!roleIdView && <Button label="Submit" className="p-mt-3" onClick={handleSubmit} />}</div>
        </div>
    );
};

export default DrawerTree;
