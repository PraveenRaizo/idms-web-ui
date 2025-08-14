import React, { useEffect, useRef, useState } from 'react';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { commonService } from '@/app/helpers/common.service';
import useForm from '@/app/hooks/useForm';
import { TaskNotesValidation } from '@/app/hooks/validateRules';
import { ScrollPanel } from 'primereact/scrollpanel';
import { Card } from 'primereact/card';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/page';
import { Avatar } from 'primereact/avatar';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import Loader from '@/app/(main)/utilities/Loader';

interface WatcherOption {
    id: string;
    name: string;
}
interface CreateTaskNoteProps {
    taskId: string;
    showRightSide: boolean;
    setShowRightSide: React.Dispatch<React.SetStateAction<boolean>>;
    setShowTaskNote: React.Dispatch<React.SetStateAction<boolean>>;
    setShowTask: React.Dispatch<React.SetStateAction<boolean>>;
    watcherOptions: WatcherOption[];
}

interface TaskNote {
    id: string;
    note: string;
    task: string;
    createdAt: string;
    userName: string;
}

const CreateTaskNote: React.FC<CreateTaskNoteProps> = ({ taskId, setShowRightSide, setShowTaskNote, setShowTask, watcherOptions }) => {
    // const [taskNote, setNoteInput] = useState<string>("");
    const [taskNotes, setTaskNotes] = useState<TaskNote[]>([]);
    const [isloading, setisLoading] = useState<any>(false);
    const [editNoteId, setEditNoteId] = useState<string | null>(null);
    const [createdNoteId, setCreatedNoteId] = useState(null);
    const [currentNotes, setCurrentNotes] = useState<TaskNote | null>(null);
    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const [value, setValue] = useState('');
    const [filteredNames, setFilteredNames] = useState<any[]>([]);
    const [selectedNames, setSelectedNames] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [cursorPosition, setCursorPosition] = useState(0);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const menu = useRef<Menu | null>(null);

    const router = useRouter();

    const navigateToCreateTask = () => {
        router.back(); // Adjust the path if necessary
    };

    const initialValue = {
        tasknote: ''
    };

    const onSubmit = (values: any) => {
        // Close the dialog immediately after submit
        setShowTask(false);
    };

    const fetchTaskNotes = () => {
        // const body ={
        //     filter: {
        //         assigned_to: "83e254cc-03f2-4c88-96d1-0741a0750b4d",
        //         status:"todo"
        //     }
        // }
        // setisLoading(true);

        commonService

            .getServices(`/task/${taskId}`)
            .then((res) => {
                // Extracting task_notes from the response
                const taskNotes = res?.data?.task_notes || [];
                const userName = res?.data?.user?.user_name || '';

                // Map and format taskNotes if needed
                const formattedNotes = taskNotes.map((note: any) => ({
                    id: note.id,
                    note: note.notes,
                    createdAt: note.created_at,
                    userName: userName // Ensure you're using 'notes' from the API
                }));
                // Set the formatted notes in state
                setTaskNotes(formattedNotes);
            })
            .catch((err) => {
                showError(err.message);
            });
    };

    const CreateOrEditTaskNote = () => {
        setisLoading(true);

        const mentioned_users = Array.from(new Set(selectedNames.map((item) => item.id)));

        const body = {
            notes: values?.tasknote,
            task: taskId,
            mentioned_users: mentioned_users
        };

        const apiCall = editNoteId
            ? commonService.patchService(`/task-notes/${editNoteId}`, body) //  Use editNoteId for PATCH
            : commonService.postService(`/task-notes`, body); //  Use POST for creating

        apiCall
            .then((res: any) => {
                showSuccess(res?.message);

                if (editNoteId) {
                    // Update the edited note in the list
                    setTaskNotes((prevNotes) => prevNotes.map((note: any) => (note.id === editNoteId ? { ...note, note: values.tasknote } : note)));
                } else {
                    //  Add new note to the list after creation
                    const newNoteId = res?.data?.id;
                    const exists = taskNotes.some((note: any) => note.note.trim().toLowerCase() === values.tasknote.trim().toLowerCase() && note.task === taskId);
                    if (!exists) {
                        const newNote = {
                            id: newNoteId,
                            note: values.tasknote,
                            task: taskId,
                            createdAt: new Date().toISOString(), // Set current timestamp or get from API if available
                            userName: userDetails?.account_name
                        };
                        setTaskNotes((prevNotes) => [...prevNotes, newNote]);
                    }
                }

                setEditNoteId(null);
                setCurrentNotes(null);

                resetForm();
            })
            .catch((err: any) => {
                showError(err?.message);
            })
            .finally(() => {
                setisLoading(false);
            });
    };

    const handleSave = () => {
        CreateOrEditTaskNote();
    };

    const handleMention = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const text = e.target.value;
        const caret = e.target.selectionStart;
        const lastAt = text.lastIndexOf('@', caret);

        setValue(text);
        setCursorPosition(caret);

        setSelectedNames((prev) => prev.filter((user) => text.includes(`@${user.name}`)));

        if (lastAt !== -1 && (caret === lastAt + 1 || text[lastAt + 1] !== ' ')) {
            const typed = text.substring(lastAt + 1, caret).toLowerCase();
            // const filtered = names.filter((name) => name.toLowerCase().includes(typed));
            const filtered = watcherOptions.filter((item) => item?.name.toLowerCase().includes(typed));
            setFilteredNames(filtered);
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    };

    const handleSelect = (selectedData: any) => {
        const textBefore = value.substring(0, cursorPosition);
        const lastAt = textBefore.lastIndexOf('@');
        const textAfter = value.substring(cursorPosition);

        const newText = textBefore.substring(0, lastAt) + '@' + selectedData.name + ' ' + textAfter;

        setUpdateValue('tasknote', newText);
        setShowSuggestions(false);

        setSelectedNames((prev) => [...prev, selectedData]);

        // Set cursor position after inserted name
        setTimeout(() => {
            if (textareaRef.current) {
                textareaRef.current.focus();
                textareaRef.current.selectionStart = textareaRef.current.selectionEnd = lastAt + selectedData.name.length + 2;
            }
        }, 0);
    };

    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(initialValue, CreateOrEditTaskNote, TaskNotesValidation);

    const handleDeleteNote = (id: string) => {
        commonService
            .deleteService(`/task-notes/${id}`)
            .then((res) => {
                showSuccess(res.message);

                setTaskNotes((prevNotes) => prevNotes.filter((note) => note?.id !== id));
                // setCreatedNoteId(null);
            })
            .catch((err) => {
                showError(err.message);
            });
    };

    const handleToggleMenu = (event: React.MouseEvent, note: TaskNote) => {
        setCurrentNotes(note);
        menu?.current?.toggle(event);
    };

    const menuItems = [
        {
            label: 'Edit',
            icon: 'pi pi-pencil',
            command: () => {
                if (currentNotes) {
                    // setTaskNote(currentNotes?.note);
                    setUpdateValue('tasknote', currentNotes?.note);
                    setEditNoteId(currentNotes?.id);
                }
            }
        },
        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                if (currentNotes) {
                    handleDeleteNote(currentNotes?.id);
                }
            }
        }
    ];

    useEffect(() => {
        fetchTaskNotes();
    }, [taskId]);

    return (
        <div>
            {isloading && <Loader />}
            <h5>Task Notes</h5>
            <form onSubmit={handleSubmit}>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {taskNotes.map((note, index) => (
                        <>
                            <div key={note?.id || index} className="mb-1 p-1">
                                <div className="mr-3 mt-3 flex flex-row align-items-center justify-content-between">
                                    <div>
                                        <Avatar label={note?.userName.charAt(0)} shape="circle" />
                                        <span className="text-600  ml-2">{note?.userName}</span>
                                    </div>

                                    <span>
                                        <div>{convertDateFormat(note?.createdAt)}</div>
                                    </span>
                                </div>
                            </div>
                            <div className="col w-full">
                                <div className="flex justify-between align-items-start w-full">
                                    <span className="text-700 inline-block font-semibold p-3 white-space-normal border-round surface-200" style={{ wordBreak: 'break-word', width: '95%' }}>
                                        {note?.note}
                                    </span>
                                    <Button type="button" icon="pi pi-ellipsis-v" className="ml-2" rounded text onClick={(e) => handleToggleMenu(e, note)} />
                                </div>
                            </div>

                            <div className="flex  "></div>
                        </>
                    ))}
                </div>

                <div>
                    <InputTextarea
                        className="w-full mt-4"
                        style={{ height: '100px' }}
                        value={values?.tasknote}
                        name="tasknote"
                        onChange={(e) => {
                            handleChange(e);
                            handleMention(e);
                        }}
                        rows={3}
                        cols={50}
                        maxLength={300}
                        placeholder="Add Your Task Note"
                    />
                    {showSuggestions && filteredNames.length > 0 && (
                        <ul
                            style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                backgroundColor: '#fff',
                                border: '1px solid #ccc',
                                borderRadius: '4px',
                                padding: '5px',
                                marginTop: '4px',
                                zIndex: 1000,
                                width: '100%',
                                maxHeight: '150px',
                                overflowY: 'auto',
                                boxShadow: '0px 2px 6px rgba(0,0,0,0.1)'
                            }}
                        >
                            {filteredNames.map((items, index) => (
                                <li
                                    key={index}
                                    onClick={() => handleSelect(items)}
                                    style={{
                                        padding: '5px 10px',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #eee'
                                    }}
                                >
                                    {items.name}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                {errors?.tasknote && <p className="text-red-500">{errors?.tasknote}</p>}
                <div className="mt-2 flex justify-content-end">
                    <Button label={editNoteId ? 'Update' : 'Add'} type="submit" className="mt-2" />
                </div>

                <Menu ref={menu} popup model={menuItems} className="w-7rem" />

                <div className="w-full text-right mt-5">
                    {/* <Button
                        type="button"
                        className="p-button-secondary inline-block mr-2"
                        onClick={() => {
                            setShowTaskNote(false);
                            setShowRightSide(false);
                        }}
                    >
                        Previous
                    </Button> */}
                    <Button
                        onClick={() => {
                            setShowTask(false);
                        }}
                        className="p-button p-component p-button-primary inline-block"
                    >
                        Submit
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default CreateTaskNote;
