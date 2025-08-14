import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import React from 'react';
import { Tooltip } from 'primereact/tooltip';

const ViewTeam = (props: any) => {
    const RolesTemplate = (teamData: any) => {
        return <div>{teamData?.account?.email}</div>;
    };
    const NameTemplate = (teamData: any) => {
        return <div>{teamData?.account?.account_name}</div>;
    };

    return (
        <div>
            <p>
                <span className="text-900 font-semibold">Team Name :</span> <span>{props?.data?.team_name}</span>
            </p>
            {props?.data?.division?.division_name && (
                <p>
                    <span className="text-900 font-semibold">Department :</span> <span>{props?.data?.division?.division_name}</span>
                </p>
            )}
            <DataTable value={props?.data?.team_member}>
                <Column body={NameTemplate} field="account_name" header="Name"></Column>
                <Column body={RolesTemplate} field="team_member" header="Email"></Column>
            </DataTable>
        </div>
    );
};

export default ViewTeam;
