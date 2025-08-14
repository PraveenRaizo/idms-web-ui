'use client';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { useState } from 'react';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';
import { Checkbox } from 'primereact/checkbox';
import { Divider } from 'primereact/divider';
import { InputNumber } from 'primereact/inputnumber';

function CreateWorkflow() {
    const [workflowName, setWorkflowName] = useState('');
    const [hours, setHours] = useState<any>('hour');
    const [hrstext, setHrsText] = useState<any>();
    const [department, setDepartment] = useState('');
    const [version, setVersion] = useState(1.0);
    const [workflowDuration, setWorkflowDuration] = useState('5hr');
    const [emailAlert, setEmailAlert] = useState(false);
    const [autoMaskPii, setAutoMaskPii] = useState(false);
    const [reporter, setReporter] = useState(0);
    const departments = [{ label: 'No Fault', value: 'No Fault' }];
    const reporters = [
        { label: 'Erica Gutierrez', value: 'Erica Gutierrez' },
        { label: 'Carmen Contreras', value: 'Carmen Contreras' }
    ];
    const Hours = [
        { name: 'hr', value: 'hour' },
        { name: 'days', value: 'days' }
    ];
    const teams = [{ label: 'No Fault Claims', value: 'No Fault Claims' }];
    const users = [{ label: 'Gloria', value: 'Gloria' }];
    const transitionConditions = [{ label: 'Mail Room Approved', value: 'Mail Room Approved' }];
    let [steps, setSteps] = useState([
        {
            team: null,
            estimate: 8,
            escalateTo: null,
            transitionCondition: null,
            id: Math.random()
        }
    ]);
    const deleteStep = (data: any) => {
        let updatedSteps = steps.filter((x: any) => x?.id !== data?.id);
        setSteps([...updatedSteps]);
    };

    const addStep = () => {
        setSteps([...steps, { team: null, estimate: 8, escalateTo: null, transitionCondition: null, id: Math.random() }]);
    };

    const router = useRouter();
    const settings = () => {
        router.push('/idms/general_settings/workflow_management');
    };
    return (
        <div className="p-4">
            <Button label="Back to Workflow Management  " link icon="pi pi-arrow-left" onClick={settings} />
            <h2>Create New Workflow</h2>
            <div className="card">
                <div className="grid" style={{ gap: '1rem' }}>
                    {/* <div className='card w-full'> */}
                    <div className="field col-12 md:col-2">
                        <label htmlFor="workflowName">Workflow Name</label>
                        <InputText type="text" id="workflowName" className="w-full" value={workflowName} placeholder="No Fault Claims" onChange={(e) => setWorkflowName(e.target.value)} />
                    </div>
                    <div className="field col-12 md:col-2">
                        <label htmlFor="department">Drawer</label>
                        <div className="block">
                            <Dropdown
                                id="department"
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                options={[
                                    { label: 'BI', value: 'bi' },
                                    { label: 'PD', value: 'pd' },
                                    { label: 'NF', value: 'nf' },
                                    { label: 'CUS', value: 'cus' },
                                    { label: 'Subrogation', value: 'sub' }
                                ]}
                                placeholder="Select Department"
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>
                    <div className="field col-12 md:col-2">
                        <label htmlFor="version">Version</label>
                        <InputText type="text" id="version" className="w-full" value={version.toString()} onChange={(e) => setVersion(Number(e.target.value))} />
                    </div>
                    <div className="field col-12 md:col-2">
                        {/* <label htmlFor="workflowDuration">Workflow Duration</label>
                    <InputText type="text" id="workflowDuration" className="w-full" value={workflowDuration.toString()} onChange={(e) => setWorkflowDuration(Number(e.target.value))} /> */}

                        <label>Workflow Duration</label>
                        <InputText type="text" id="workflowDuration" className="w-full" value={workflowDuration} onChange={(e) => setWorkflowDuration(e.target.value)} />
                    </div>
                    <div className="field col-12 md:col-2">
                        <label htmlFor="reporter">Reporter</label>
                        <div className="block">
                            <Dropdown
                                type="text"
                                id="reporter"
                                value={reporter}
                                onChange={(e) => setReporter(e.target.value)}
                                options={[
                                    { label: 'Erica Gutierrez', value: 'bi' },
                                    { label: ' Carmen Contreras', value: 'pd' }
                                ]}
                                placeholder="Select Reporter"
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>
                    <Divider />
                    <div className="col-12 px-4">
                        <h3>Workflow Steps</h3>
                        {steps.map((step: any, index: any) => (
                            <div key={index} className="p-fluid p-grid ">
                                {/* <h5> {index + 1}</h5>  */}
                                <div className="formgrid grid" style={{ gap: '1rem' }}>
                                    <div className="field col-0"></div>
                                    {/* <div className="col-1 w-12px">
                                        <span className={index === 0 ? 'md:mt-5' : ''}>{index + 1}.</span>
                                    </div> */}
                                    <div className="field col-12 md:col-2">
                                        {/* <label htmlFor="team">Team</label> */}
                                        {/* <InputText type="text" id="team" value={workflowName} onChange={(e) => setWorkflowName(e.target.value)} /> */}

                                        {index === 0 && (
                                            <label htmlFor={`team-${index}`} className="ml-4">
                                                Team
                                            </label>
                                        )}
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <div className="mt-2">
                                                <span className={index === 0 ? 'md:mt-5' : ''}>{index + 1}.</span>
                                            </div>
                                            <div>
                                                <Dropdown
                                                    id={`team-${index}`}
                                                    value={step.team}
                                                    options={teams}
                                                    onChange={(e) => {
                                                        const updatedSteps = [...steps];
                                                        updatedSteps[index].team = e.value;
                                                        setSteps(updatedSteps);
                                                    }}
                                                    placeholder="Select Team"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="field col-12 md:col-2">
                                        {/* <label htmlFor="estimate ">Estimate </label> */}
                                        {index === 0 && <label htmlFor={`estimate-${index}`}>Estimate</label>}
                                        <div className="block">
                                            {/* <Dropdown className="display-block" type="text" id="estimate" value={workflowDuration.toString()} onChange={(e) => setWorkflowDuration(Number(e.target.value))} style={{ width: '100%' }} /> */}
                                            <InputNumber
                                                id={`estimate-${index}`}
                                                value={step.estimate}
                                                onValueChange={(e) => {
                                                    const updatedSteps = [...steps];
                                                    updatedSteps[index].estimate = e.value ?? 0;
                                                    setSteps(updatedSteps);
                                                }}
                                                suffix=" hr"
                                            />
                                        </div>
                                    </div>
                                    <div className="field col-12 md:col-2">
                                        {/* <label htmlFor="estimate to">Estimate To</label> */}
                                        {index === 0 && <label htmlFor={`escalateTo-${index}`}>Escalate To</label>}
                                        <div className="block">
                                            {/* <Dropdown type="text" id="estimate to" value={workflowDuration.toString()} onChange={(e) => setWorkflowDuration(Number(e.target.value))} style={{ width: '100%' }} /> */}
                                            <Dropdown
                                                id={`escalateTo-${index}`}
                                                value={step.escalateTo}
                                                options={users}
                                                onChange={(e) => {
                                                    const updatedSteps = [...steps];
                                                    updatedSteps[index].escalateTo = e.value;
                                                    setSteps(updatedSteps);
                                                }}
                                                placeholder="Select User"
                                            />
                                        </div>
                                    </div>
                                    {(steps?.length !== index + 1 || index === 0) && (
                                        <div className="field col-12 md:col-3">
                                            {/* <label htmlFor="transition  Condition">Transition Condition</label> */}
                                            {index === 0 && <label htmlFor={`transitionCondition-${index}`}>Transition Condition</label>}
                                            <div className="block">
                                                {/* <Dropdown type="text" id="transition" value={workflowDuration.toString()} onChange={(e) => setWorkflowDuration(Number(e.target.value))} style={{ width: '100%' }} /> */}
                                                <Dropdown
                                                    id={`transitionCondition-${index}`}
                                                    value={step.transitionCondition}
                                                    options={transitionConditions}
                                                    onChange={(e) => {
                                                        const updatedSteps = [...steps];
                                                        updatedSteps[index].transitionCondition = e.value;
                                                        setSteps(updatedSteps);
                                                    }}
                                                    placeholder="Select Condition"
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {steps.length > 1 && (
                                        <div className=" col-12 md:col-1 align-self-center ">
                                            <Button
                                                icon="pi pi-trash" // PrimeIcons trash icon
                                                className="p-button-primary p-button-text" // Primary color
                                                onClick={() => deleteStep(step)}
                                                // style={{marginTop:'2rem'}}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        <Button label="Add Another" icon="pi pi-plus" className="p-button-text" onClick={addStep} />
                        <div className="flex align-items-center gap-3 mt-3">
                            <div className="p-field-checkbox">
                                <Checkbox inputId="emailAlert" checked={emailAlert} onChange={(e) => setEmailAlert(e.checked ?? false)} />
                                <label htmlFor="emailAlert" className="ml-2">
                                    E-mail Alert
                                </label>
                            </div>
                            <div className="p-field-checkbox">
                                <Checkbox inputId="autoMaskPii" checked={autoMaskPii} onChange={(e) => setAutoMaskPii(e.checked ?? false)} />
                                <label htmlFor="autoMaskPii" className="ml-2">
                                    Auto Mask PII
                                </label>
                            </div>
                        </div>
                        <div className="flex justify-content-end gap-2">
                            <Button label="Cancel" className="p-button-secondary" />
                            <Button label="Save" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CreateWorkflow;
