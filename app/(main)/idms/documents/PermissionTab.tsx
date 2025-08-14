// import React, { useState, useEffect } from 'react';
// import { Checkbox } from 'primereact/checkbox';
// import { DataTable } from 'primereact/datatable';
// import { Column } from 'primereact/column';
// import { Button } from 'primereact/button';

// interface Permission {
//     id: string;
//     permission_name: string;
//     permission_description: string;
// }

// interface User {
//     id: string;
//     account_name: string;
//     email: string;
//     user_name: string;
//     permissions: Permission[];
// }

// interface UserRow {
//     id: string;
//     account_name: string;
//     email: string;
//     user_name: string;
//     view?: boolean;
//     edit?: boolean;
//     delete?: boolean;
//     share?: boolean;
//     download?: boolean;
//     create?: boolean;
// }

// const PermissionsTable = (permissiondata: any) => {
//     const [data, setData] = useState<any>([]);

//     useEffect(() => {
//         // Fetch permissions data from API
//         const fetchPermissions = async () => {
//             // const response = await fetch('/api/permissions'); // Replace with your API endpoint
//             // const users: User[] = await response.json();

//             // Transform API data to match DataTable structure
//             const transformedData: UserRow[] = permissiondata?.data[0]?.roles?.map((user: any) => {
//                 const permissions = user.permissions.reduce((acc: any, permission: any) => {
//                     if (permission.permission_name?.includes('view')) acc.view = true;
//                     if (permission.permission_name?.includes('edit')) acc.edit = true;
//                     if (permission.permission_name?.includes('delete')) acc.delete = true;
//                     if (permission.permission_name?.includes('share')) acc.share = true;
//                     if (permission.permission_name?.includes('download')) acc.download = true;
//                     if (permission.permission_name?.includes('create')) acc.create = true;

//                     return acc;
//                 }, {} as Record<string, boolean>);

//                 return {
//                     id: user.id,
//                     account_name: permissiondata?.data[0]?.users[0]?.account_name,
//                     email: user.email,
//                     user_name: user.user_name,
//                     ...permissions
//                 };
//             });

//             setData(transformedData);
//         };

//         fetchPermissions();
//     }, []);

//     const onRowCheckboxChange = (e: any, rowIndex: number, permission: keyof UserRow) => {
//         const updatedData = [...data];
//         updatedData[rowIndex][permission] = e.checked;
//         setData(updatedData);
//     };

//     const rowCheckboxTemplate = (rowData: UserRow, options: { rowIndex: number }, permission: keyof UserRow) => <Checkbox checked={!!rowData[permission]} onChange={(e) => onRowCheckboxChange(e, options.rowIndex, permission)} disabled />;

//     const headerCheckboxTemplate = (permission: keyof UserRow, label: string) => <div style={{ textAlign: 'center' }}>{label}</div>;

//     return (
//         <div>
//             <DataTable value={data} responsiveLayout="scroll" className="overflow-x-auto">
//                 <Column field="account_name" header="Account Name" />
//                 {/* <Column field="email" header="Email" /> */}

//                 <Column body={(rowData, options) => rowCheckboxTemplate(rowData, options, 'view')} headerStyle={{ textAlign: 'center' }} header={headerCheckboxTemplate('view', 'View')} />

//                 <Column body={(rowData, options) => rowCheckboxTemplate(rowData, options, 'edit')} headerStyle={{ textAlign: 'center' }} header={headerCheckboxTemplate('edit', 'Edit')} />

//                 <Column body={(rowData, options) => rowCheckboxTemplate(rowData, options, 'delete')} headerStyle={{ textAlign: 'center' }} header={headerCheckboxTemplate('delete', 'Delete')} />

//                 <Column body={(rowData, options) => rowCheckboxTemplate(rowData, options, 'share')} headerStyle={{ textAlign: 'center' }} header={headerCheckboxTemplate('share', 'Share')} />

//                 <Column body={(rowData, options) => rowCheckboxTemplate(rowData, options, 'download')} headerStyle={{ textAlign: 'center' }} header={headerCheckboxTemplate('download', 'Download')} />
//                 <Column body={(rowData, options) => rowCheckboxTemplate(rowData, options, 'create')} headerStyle={{ textAlign: 'center' }} header={headerCheckboxTemplate('create', 'Create')} />
//             </DataTable>

//             {/* <div className="flex justify-content-end gap-3 w-full mt-5">
//
//                     Cancel
//                 </Button>

//
//             </div> */}
//         </div>
//     );
// };

// export default PermissionsTable;

import React, { useState, useEffect } from 'react';
import { Checkbox } from 'primereact/checkbox';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

interface Permission {
    id: string;
    permission_name: string;
}

interface Role {
    id: string;
    role_name: string;
    permissions: Permission[];
}

interface RoleRow {
    id: string;
    role_name: string;
    view?: boolean;
    edit?: boolean;
    delete?: boolean;
    share?: boolean;
    download?: boolean;
    create?: boolean;
}

const PermissionsTable = ({ permissiondata }: { permissiondata: any }) => {
    const [data, setData] = useState<RoleRow[]>([]);
    const [accName, setAccName] = useState<any>();
    useEffect(() => {
        if (!permissiondata) return;
        setAccName(permissiondata[0]?.users[0]?.account_name);
        const transformedData: RoleRow[] = permissiondata.flatMap((group: any) =>
            group.roles.map((role: Role) => {
                const permissions = role.permissions.reduce((acc: any, permission: Permission) => {
                    if (permission.permission_name.includes('view')) acc.view = true;
                    if (permission.permission_name.includes('edit')) acc.edit = true;
                    if (permission.permission_name.includes('delete')) acc.delete = true;
                    if (permission.permission_name.includes('share')) acc.share = true;
                    if (permission.permission_name.includes('download')) acc.download = true;
                    if (permission.permission_name.includes('create')) acc.create = true;
                    return acc;
                }, {} as Record<string, boolean>);

                return {
                    id: role.id,

                    role_name: role.role_name,
                    ...permissions
                };
            })
        );

        setData(transformedData);
    }, [permissiondata]);
    const rowCheckboxTemplate = (rowData: RoleRow, permission: keyof RoleRow) => <Checkbox checked={!!rowData[permission]} disabled />;
    const headerCheckboxTemplate = (label: string) => <div style={{ textAlign: 'center' }}>{label}</div>;

    return (
        <div>
            <p>
                Account Name: <span>{accName}</span>
            </p>
            <DataTable value={data} responsiveLayout="scroll" className="overflow-x-auto">
                <Column field="role_name" header="Role Name" />

                {/* <Column body={(rowData) => rowCheckboxTemplate(rowData, 'share')} header={headerCheckboxTemplate('Share')} /> */}
                <Column body={(rowData) => rowCheckboxTemplate(rowData, 'download')} header={headerCheckboxTemplate('Download')} />
                <Column body={(rowData) => rowCheckboxTemplate(rowData, 'view')} header={headerCheckboxTemplate('View')} />
                <Column body={(rowData) => rowCheckboxTemplate(rowData, 'edit')} header={headerCheckboxTemplate('Edit')} />
                <Column body={(rowData) => rowCheckboxTemplate(rowData, 'create')} header={headerCheckboxTemplate('Create')} />
                <Column body={(rowData) => rowCheckboxTemplate(rowData, 'delete')} header={headerCheckboxTemplate('Delete')} />
            </DataTable>
        </div>
    );
};

export default PermissionsTable;
