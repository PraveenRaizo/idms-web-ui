import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import React from 'react';
import { Tooltip } from 'primereact/tooltip';

const ViewUser = (props: any) => {
    const RolesTemplate = (userData: any) => {
        const roles = userData?.roles || [];
        const roleNames = roles.map((item: any) => item?.role_name).join(', ');

        return (
            <div>
                <Tooltip target=".roles-container" content={roles.length > 1 ? roleNames : undefined} position="right" />
                <div className="roles-container cursor-pointer">
                    {roles.map((item: any) => (
                        <div key={item?.id}>{item?.role_name}</div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div>
            <DataTable value={props?.userdata?.groups}>
                <Column field="group_name" header="Group"></Column>
                <Column body={RolesTemplate} field="roles" header="Roles"></Column>
            </DataTable>
        </div>
    );
};

export default ViewUser;
