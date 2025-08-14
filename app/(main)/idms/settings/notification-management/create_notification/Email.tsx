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
    const [triggerConditiondValues, setTriggerConditiondValues] = useState<any>({});
    const [timeConfig, setTimeConfig] = useState('');
    const [befaftOptions, setBefaftOptions] = useState('before');
    const [eventStart, setEventStart] = useState('task_start');
    const [emailSubject, setEmailSubject] = useState<any>();
    const [text, setText] = useState<any>(
        ` <p>Dear (Assigne Name),</p>
        <p>You have been assigned a new task(Task ID) in the (IDMS).please</p>
        <p>Find the task details below:</p>
        <h3>Task Details:</h3>
        <ul>Task Title:(Task Title)</ul>
        <ul>Assigned By:(Assignor Name)</ul>
        <ul>Assigned On:(Assignment Date)</ul>
        <ul>Due Date:(Due Date)</ul>
        <p>Task Description:</p>
        <p>(Task Description)</p>
        
        <p>Priority Level:(Priority Level)</p>
        <p>Comments:(Additional Commnets)</p>
        <p>Please log into the IDMS portal to view and manage your task</p>
        
        <p>Thank You,</p>
        <p>(company Name)</p>`
    );

    const assigneeOptions = [{ name: 'Assignee', value: 'assignee' }];
    const TriggerConditionOptions = [{ hr: 'Task Assigned', value: 'task_assigned' }];
    const Hours = [
        { name: 'hr', value: 'hour' },
        { name: 'days', value: 'days' }
    ];
    const BeforeAfterOptions = [
        { name: 'After', value: 'after' },
        { name: 'Before', value: 'before' }
    ];
    const EventStartOptions = [{ name: 'Task Start', value: 'task_start' }];
    const handleDropdownChange = (e: any, fieldName: any) => {
        const value = e.value;
        setSelectedValues((prev: any) => ({
            ...prev,
            [fieldName]: value
        }));

        // Also update formData if needed for form submission
        setFormData((prev) => ({
            ...prev,
            [fieldName]: value
        }));
    };

    const handleTriggerConditionDropdown = (e: any, fieldName: any) => {
        const value = e.value;
        setTriggerConditiondValues((prev: any) => ({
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
                <div className=" grid">
                    <div className="md:col-5">
                        <div className="flex flex-column gap-1">
                            <label htmlFor="notification">Notification Label</label>
                            <InputText value={notificationLabel} id="notification" aria-describedby="username-help" placeholder="Workflow Task Assignment" onChange={(e) => setNotificationlabel(e.target.value)} />
                        </div>
                        <p className="mt-4">Recipients</p>
                        <div className="">
                            <div className="flex flex-column gap-3">
                                {fields.map((field: any, index: any) => (
                                    <div key={index}>
                                        <div>
                                            {' '}
                                            <label className="mr-2">{index + 1}.</label>
                                            <Dropdown value={selectedValues[field.name] || null} onChange={(e) => handleDropdownChange(e, field.name)} options={assigneeOptions} optionLabel="name" placeholder="Select " className="w-full md:w-14rem" />
                                            {index !== 0 && (
                                                <span onClick={() => deleteField(index)} className="ml-3 bg-surface-100 p-1 cursor-pointer">
                                                    <i className="pi pi-trash "></i>
                                                </span>
                                            )}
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
                        <Divider />
                        <div className="flex flex-column gap-2">
                            <label>Trigger Condition</label>
                            <Dropdown
                                value={triggerConditiondValues['trigger'] || null}
                                options={TriggerConditionOptions}
                                optionLabel="name"
                                placeholder="Select a Condition"
                                className="w-full md:w-14rem mt-2"
                                onChange={(e) => handleTriggerConditionDropdown(e, 'trigger')}
                            />
                        </div>
                        <div className="flex gap-3 flex-column mt-3">
                            <label>Time Configuration</label>
                            <div className="flex gap-3">
                                <div className="flex align-items-center">
                                    <RadioButton inputId="immediate" name="immediate" value="Immediate" onChange={(e) => setTimeConfig(e.value)} checked={timeConfig === 'immediate'} />
                                    <label htmlFor="ingredient1" className="ml-2">
                                        Immediate
                                    </label>
                                </div>
                                <div className="flex align-items-center">
                                    <RadioButton inputId="relative" name="relative" value="Relative" onChange={(e) => setTimeConfig(e.value)} checked={timeConfig === 'relative'} />
                                    <label htmlFor="ingredient2" className="ml-2">
                                        Relative Timing
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className="grid mt-3">
                            <div className="col-12 md:col-4">
                                <div className="flex flex-column gap-2">
                                    <label>Before/After</label>
                                    <Dropdown value={befaftOptions} options={BeforeAfterOptions} optionLabel="name" placeholder="Select a Condition" className="w-full  mt-2" onChange={(e) => setBefaftOptions(e.target.value)} />
                                </div>
                            </div>
                            <div className="col-12 md:col-4">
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
                            <div className="col-12 md:col-4">
                                <div className="flex flex-column gap-2">
                                    <label>Event Start</label>
                                    <Dropdown value={eventStart} options={EventStartOptions} optionLabel="name" placeholder="Select a Condition" className="w-full  mt-2" onChange={(e) => setEventStart(e.target.value)} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <Divider layout="vertical" className="hidden md:block col-1" />
                    <div className="md:col-5 mt-3 md:mt-0">
                        <div className="flex flex-column gap-1">
                            <label htmlFor="notification">E-Mail Subject</label>
                            <InputText value={emailSubject} id="notification" aria-describedby="username-help" placeholder="Alert: A New Task has been assigned" onChange={(e) => setEmailSubject(e.target.value)} />
                        </div>

                        <div className="mt-2">
                            <div className="mb-2">
                                <label htmlFor="notification">E-Mail Message</label>
                            </div>
                            <Editor value={text} onTextChange={(e: any) => setText(e.htmlValue)} headerTemplate={header} style={{ height: '320px' }} />
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 justify-content-end mt-3 md:mt-0">
                    <Button label="Cancel" className="p-button-secondary -2" />
                    <Button type="submit" label="Save" />
                </div>
            </form>
        </div>
    );
};

export default Email;
