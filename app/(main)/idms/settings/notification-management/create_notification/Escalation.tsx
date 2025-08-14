'use client';

import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Dropdown } from 'primereact/dropdown';
import { Editor } from 'primereact/editor';
import { InputText } from 'primereact/inputtext';
import { RadioButton } from 'primereact/radiobutton';
import { useState } from 'react';

const Email = () => {
    const [notificationLabel, setNotificationlabel] = useState<any>();
    const [hours, setHours] = useState<any>('hour');
    const [hrstext, setHrsText] = useState<any>();
    const [formData, setFormData] = useState({});
    const [fields, setFields] = useState<any>([{ name: 'city1', label: 'Select City 1', type: 'dropdown' }]);
    const [selectedValues, setSelectedValues] = useState<any>({});
    const [escalationValue, setEscalationValue] = useState<any>({});
    const [timeConfig, setTimeConfig] = useState('');
    const [befaftOptions, setBefaftOptions] = useState('before');
    const [eventStart, setEventStart] = useState('task_start');
    const [emailSubject, setEmailSubject] = useState<any>();
    const [text, setText] = useState<any>();

    const assigneeOptions = [{ name: 'Assignee', value: 'assignee' }];
    const EscalationOptions = [{ name: 'Task Assigned', value: 'task_assigned' }];
    const Hours = [
        { name: 'hr', value: 'hour' },
        { name: 'days', value: 'days' }
    ];
    const BeforeAfterOptions = [
        { name: 'After', value: 'after' },
        { name: 'Before', value: 'before' }
    ];
    const EventStartOptions = [{ name: 'Task Start', value: 'task_start' }];
    const handleDropdownChange = (e: any, index: any, fieldName: any) => {
        const value = e.value;
        setFields((prevFields: any) => prevFields.map((field: any, i: any) => (i === index ? { ...field, [fieldName]: value } : field)));
    };

    const handleEscalationDropdown = (e: any, fieldName: any) => {
        const value = e.value;
        setEscalationValue((prev: any) => ({
            ...prev,
            [fieldName]: value
        }));
    };
    const handleHoursOptions = (e: any, fieldName: any) => {
        const value = e.value;
        setHours((prev: any) => ({
            ...prev,
            [fieldName]: value
        }));
    };

    const handleInputChange = (e: any, index: any, fieldName: any) => {
        const value = e.target.value;
        setFields((prevFields: any) => prevFields.map((field: any, i: any) => (i === index ? { ...field, [fieldName]: value } : field)));
    };

    // Function to add a new field dynamically
    const addField = () => {
        const newField = {
            name: `city${fields.length + 1}`, // Unique name for each new dropdown
            label: `Select City ${fields.length + 1}`,
            type: 'dropdown'
        };
        setFields((prevFields: any) => [...prevFields, newField]);
    };

    const deleteField = (index: any) => {
        const updatedFields = fields.filter((_: any, i: any) => i !== index);
        const updatedSelectedValues = { ...selectedValues };
        delete updatedSelectedValues[fields[index].name]; // Remove the value associated with the deleted field
        setFields(updatedFields);
        setSelectedValues(updatedSelectedValues);
    };
    const handleEditSubmit = () => {};
    const handleAttach = (event: any) => {
        const file = event.target.files[0];
        if (file) {
            // Process the file, such as uploading or inserting as a link
        }
    };
    const renderHeader = () => {
        return (
            <span className="ql-formats">
                <select className="ql-size">
                    <option value="small"></option>
                    <option selected></option>
                    <option value="large"></option>
                    <option value="huge"></option>
                </select>
                <button className="ql-bold" aria-label="Bold"></button>
                <button className="ql-italic" aria-label="Italic"></button>
                <button className="ql-list" value="ordered" aria-label="Ordered List"></button>
                <button className="ql-list" value="bullet" aria-label="Unordered List"></button>
                <label htmlFor="file-input" className="custom-attach-button" aria-label="Attach">
                    <i className="pi pi-paperclip mt-1 ml-1 cursor-pointer"></i>
                </label>
                <input type="file" id="file-input" style={{ display: 'none' }} onChange={handleAttach} />
            </span>
        );
    };
    const header = renderHeader();

    return (
        <div>
            <div className="font-semibold text-xl pt-1 pb-3">Email Alert</div>
            <form onSubmit={handleEditSubmit}>
                <div className="grid">
                    <div className="col-12 md:col-5">
                        <div className="flex flex-column gap-1">
                            <label htmlFor="notification">Notification Label</label>
                            <InputText value={notificationLabel} id="notification" aria-describedby="username-help" onChange={(e) => setNotificationlabel(e.target.value)} />
                        </div>
                        <div className="flex flex-column gap-2 mt-3">
                            <label>Escalations from Workflow</label>
                            <Dropdown value={escalationValue['trigger'] || null} options={EscalationOptions} optionLabel="name" placeholder="Select a Condition" className="w-full " onChange={(e) => handleEscalationDropdown(e, 'trigger')} />
                        </div>
                        <Divider className="mt-5" />

                        <p className="mt-4 font-semibold text-xl">Escalation levels</p>
                        <div className="">
                            <div className="flex flex-column gap-3 align-items-center">
                                {fields.map((field: any, index: any) => (
                                    <div key={index}>
                                        <div>
                                            <div className="md:flex align-items-center gap-2">
                                                <label className="mr-2">{index + 1}.</label>
                                                <div className="field">
                                                    <label>Escalate To</label>
                                                    <div>
                                                        <Dropdown
                                                            value={field.selectedValue}
                                                            onChange={(e) => handleDropdownChange(e, index, 'selectedValue')}
                                                            options={assigneeOptions}
                                                            optionLabel="name"
                                                            placeholder="Select"
                                                            className=" md:w-10rem mt-2"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="field">
                                                    <label>Time Frame</label>
                                                    <div className="flex gap-2">
                                                        <InputText value={field.hrsText} onChange={(e) => handleInputChange(e, index, 'hrsText')} className="w-6 h-2.5rem mt-2" placeholder="Enter hours/days" />
                                                        <Dropdown value={field.hours} onChange={(e) => handleDropdownChange(e, index, 'hours')} options={Hours} optionLabel="name" placeholder="Select a Condition" className="mt-2 w-3" />
                                                    </div>
                                                </div>
                                                {/* {index !== 0 && ( */}
                                                <div onClick={() => deleteField(index)} className="bg-surface-100 p-1 cursor-pointer mt-4" style={{ visibility: index !== 0 ? 'initial' : 'hidden' }}>
                                                    <i className="pi pi-trash"></i>
                                                </div>
                                                {/* )} */}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <p onClick={addField} className="m-4 text-primary font-semibold cursor-pointer">
                            {' '}
                            <i className="pi pi-plus mr-2"></i>
                            Add Another
                        </p>

                        {/* <div className="grid mt-3">
                            <div className="col-4">
                                <div className="flex flex-column gap-2">
                                    <label>Before/After</label>
                                    <Dropdown value={befaftOptions} options={BeforeAfterOptions} optionLabel="name" placeholder="Select a Condition" className="w-full  mt-2" onChange={(e) => setBefaftOptions(e.target.value)} />
                                </div>
                            </div>
                            <div className="col-4">
                                <div className="flex flex-column gap-2">
                                    <label>No of Hrs/Days</label>
                                    <div className="flex">
                                        <InputText id="hrs" aria-describedby="username-help" onChange={(e) => setHrsText(e.target.value)} className="w-6 h-2.5rem mt-2" />

                                        <Dropdown
                                            value={hours || null}
                                            options={Hours}
                                            optionLabel="name"
                                            placeholder="Select a Condition"
                                            className=" mt-2"
                                            onChange={(e) => {
                                                setHours(e.target.value);
                                 
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="col-4">
                                <div className="flex flex-column gap-2">
                                    <label>Event Start</label>
                                    <Dropdown value={eventStart} options={EventStartOptions} optionLabel="name" placeholder="Select a Condition" className="w-full  mt-2" onChange={(e) => setEventStart(e.target.value)} />
                                </div>
                            </div>
                        </div> */}
                    </div>
                    <Divider layout="vertical" className="hidden md:block col-1" />
                    <div className="col-span-1 md:col-5">
                        <div className="flex flex-column gap-1">
                            <label htmlFor="notification">E-Mail Subject</label>
                            <InputText value={emailSubject} id="notification" aria-describedby="username-help" onChange={(e) => setEmailSubject(e.target.value)} />
                        </div>

                        <div className="mt-2">
                            <div className="mb-2">
                                <label htmlFor="notification">E-Mail Message</label>
                            </div>
                            <Editor value={text} onTextChange={(e: any) => setText(e.htmlValue)} headerTemplate={header} style={{ height: '250px' }} />
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 justify-content-end mt-5">
                    <Button label="Cancel" className="p-button-secondary-2" />
                    <Button type="submit" label="Save" />
                </div>
            </form>
        </div>
    );
};

export default Email;
