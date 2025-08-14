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
import { ConfirmDialog } from 'primereact/confirmdialog';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';
import Loader from '@/app/(main)/utilities/Loader';

interface WatcherOption {
    id: string;
    name: string;
}

interface CreateTaskNoteProps {
    taskId: string;
    createdTaskId: string;
    // showRightSide: boolean;
    // setShowRightSide: React.Dispatch<React.SetStateAction<boolean>>;
    // setShowTaskNote: React.Dispatch<React.SetStateAction<boolean>>;
    setShowTask: React.Dispatch<React.SetStateAction<boolean>>;
}

interface TaskNote {
    id: string;
    note: string;
    notes: string;
    task: string;
    createdBy: string;
    createdAt: string;
    userName: string;
    taskId: string;
    setShowTask: string;
    createdTaskId: string;
    mentioned_users: string[];
}

const CreateTaskNote = (props: any) => {
    // const [taskNote, setNoteInput] = useState<string>("");
    const [taskNotes, setTaskNotes] = useState<TaskNote[]>([]);
    // const [isloading, setLoading] = useState<any>(false);
    const [createdTaskId, setCreatedTaskId] = useState(null);
    const [editNoteId, setEditNoteId] = useState<string | null>(null);
    const [createdNoteId, setCreatedNoteId] = useState(null);

    const [currentNotes, setCurrentNotes] = useState<TaskNote | null>(null);
    const userDetails = useAppSelector((state: any) => state?.user?.userdata);
    const [value, setValue] = useState('');

    // const [tasknotes, setTaskNotes] = useState<any>([]);
    // const [disable, setDisable] = useState(false);
    const [loading, setLoading] = useState<any>();
    const [confirmVisible, setConfirmVisible] = useState(false);
    const [noteIdToDelete, setNoteIdToDelete] = useState<string | null>(null);
    const [filteredNames, setFilteredNames] = useState<any[]>([]);
    const [selectedNames, setSelectedNames] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [cursorPosition, setCursorPosition] = useState(0);
    const [trueAddNotes, setTrueAddNotes] = useState(true);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [watcherOptions, setWatcherOptions] = useState<any>();
    const menu = useRef<Menu | null>(null);
    const viewMode = props.viewMode;

    const router = useRouter();
    const navigateToCreateTask = () => {
        router.back(); // Adjust the path if necessary
    };

    const names = ['Kimberley Arroyo', 'Julio Contreras', 'Carmen Contreras', 'Helen Pascall'];

    const initialValue = {
        tasknote: ''
    };

    const onSubmit = (values: any) => {
        // Close the dialog immediately after submit
        // setShowTask(false);
    };
    const EditTask = props?.createdTaskId;
    const getDetails = () => {
        setLoading(true);
        const queryParams = {
            per_page: '100'
        };
        commonService
            .postServiceWithParams(`/task-notes/list`, { filter: { task: EditTask?.id } }, queryParams)
            .then((res) => {
                const notesData = res?.data?.results || [];
                // Extract task notes and update state
                const formattedNotes = notesData?.map((note: any) => ({
                    id: note?.id,
                    createdAt: note?.created_at,
                    createdBy: note?.created_by?.account_name,
                    notes: note?.notes,
                    mentioned_users: note?.mentioned_users
                }));
                setTaskNotes(formattedNotes);

                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);
            });
    };
    useEffect(() => {
        getDetails();
        getWatchersList();
    }, []);

    const handleDeleteNote = (id: string) => {
        setLoading(true);
        commonService
            .deleteService(`/task-notes/${id}`)
            .then((res) => {
                showSuccess(res.message);
                setTaskNotes((prevNotes) => prevNotes.filter((note) => note?.id !== id));
                setUpdateValue('tasknote', null);
                setEditNoteId(null);
                setTrueAddNotes(true);
                setLoading(false);
            })
            .catch((err) => {
                setLoading(false);

                showError(err.message);
            });
    };

    const handleDelete = (id: string) => {
        setNoteIdToDelete(id);
        setConfirmVisible(true);
    };

    const confirmDelete = () => {
        if (noteIdToDelete) {
            handleDeleteNote(noteIdToDelete);
            setNoteIdToDelete(null);
            setConfirmVisible(false);
        }
    };
    const CreateOrEditTaskNote = () => {
        setLoading(true);
        const mentioned_users = Array.from(new Set(selectedNames.map((item) => item.id)));
        const body = {
            notes: values?.tasknote,
            task: EditTask.id,
            mentioned_users: mentioned_users
        };
        commonService
            .patchService(`/task-notes/${editNoteId}`, body)
            .then((res: any) => {
                showSuccess(res?.message);

                if (editNoteId) {
                    setTaskNotes((prevNotes) => prevNotes.map((note) => (note.id === editNoteId ? { ...note, notes: values.tasknote } : note)));
                }
                setEditNoteId(null);
                setCurrentNotes(null);
                setLoading(false);
                setSelectedNames([]);
                getDetails();
                setTrueAddNotes(true);

                // props.setEditTaskNoteVisible(false);
                //  setTrueAddNotes(false);
                resetForm();
            })
            .catch((err: any) => {
                showError(err?.message);
                setLoading(false);
            })
            .finally(() => {
                setLoading(false);
            });
    };
    const CreateTaskNote = () => {
        setLoading(true);
        const mentioned_users = Array.from(new Set(selectedNames.map((item) => item.id)));
        const body = {
            notes: values?.tasknote,
            task: EditTask?.id,
            mentioned_users: mentioned_users
        };
        commonService
            .postService('/task-notes', body)
            .then((res: any) => {
                showSuccess(res?.message);
                setEditNoteId(null);
                setCurrentNotes(null);
                setLoading(false);
                getDetails();

                // props.setEditTaskNoteVisible(false);
                // setTrueAddNotes(false);
                resetForm();
            })
            .catch((err: any) => {
                showError(err?.message);
                setLoading(false);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleSave = () => {
        CreateOrEditTaskNote();
    };

    const getWatchersList = () => {
        const queryParams = {
            per_page: '1000',
            page: '1',
            sort_order: 'desc',
            sort_by: 'created_at',
            search: ''
        };
        commonService
            .postServiceWithParams(
                `/accounts/list`,
                {
                    filter: {
                        is_active: true
                    }
                },
                queryParams
            )
            .then((res) => {
                const result = res?.data?.results?.map((item: any) => {
                    return {
                        id: item?.id,
                        name: item?.account_name
                    };
                });
                setWatcherOptions(result);
            })
            .catch((err) => {
                showError(err.message);
            });
    };

    const handleMention = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const text = e.target.value;
        const caret = e.target.selectionStart;
        const lastAt = text.lastIndexOf('@', caret);
        setValue(text);
        setCursorPosition(caret);

        setSelectedNames((prev) => {
            const merged = [...prev];

            // Deduplicate by ID
            const unique = Array.from(new Map(merged.map((u) => [u.id, u])).values());

            // Remove names not in current text
            const finalNames = unique.filter((user) => text.includes(`@${user.name}`));
            return finalNames;
        });

        if (lastAt !== -1 && (caret === lastAt + 1 || text[lastAt + 1] !== ' ')) {
            const typed = text.substring(lastAt + 1, caret).toLowerCase();
            // const filtered = names.filter((name) => name.toLowerCase().includes(typed));
            const filtered = watcherOptions.filter((item: any) => item?.name.toLowerCase().includes(typed));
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

    const { errors, values, handleChange, handleSubmit, resetForm, setUpdateValue } = useForm(initialValue, trueAddNotes ? CreateTaskNote : CreateOrEditTaskNote, TaskNotesValidation);

    const handleToggleMenu = (event: React.MouseEvent, note: TaskNote) => {
        setCurrentNotes(note);
        menu?.current?.toggle(event);
    };

    const handleEdit = (note: TaskNote) => {
        const mentionedUsersFromEdit = (() => {
            if (note.id) {
                const currentNote = taskNotes.find((n) => n.id === note.id);
                return (currentNote?.mentioned_users || []).map((u: any) => ({
                    id: u.id,
                    name: u.account_name
                }));
            }
            return [];
        })();
        setSelectedNames(mentionedUsersFromEdit);
        setEditNoteId(note.id);
        setUpdateValue('tasknote', note.notes);
    };

    const menuItems = [
        {
            label: 'Edit',
            icon: 'pi pi-pencil',
            command: () => {
                if (currentNotes) {
                    handleEdit(currentNotes);
                    setTrueAddNotes(false);
                    setShowSuggestions(false);
                }
            },
            disabled: currentNotes?.createdBy !== userDetails.user_name
        },
        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                if (currentNotes) {
                    handleDelete(currentNotes?.id);
                }
            },
            disabled: currentNotes?.createdBy !== userDetails.user_name
        }
    ];

    // useEffect(() => {
    //     // fetchTaskNotes();
    // }, []);

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                {' '}
                {/* <Button
                    onClick={() => {
                        setUpdateValue('tasknote', '');
                        setTrueAddNotes(true);
                        setEditNoteId(null);
                        setShowSuggestions(false);
                    }}
                    disabled={trueAddNotes}
                >
                    Add Notes
                </Button> */}
            </div>

            {/* <h5>Task Notes</h5> */}
            {loading && <Loader />}
            <form onSubmit={handleSubmit}>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {taskNotes?.length > 0 ? (
                        taskNotes
                            .slice() // create a shallow copy to avoid mutating original array
                            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                            .map((note, index) => (
                                <>
                                    <div key={note?.id || index} className="mb-1 p-1">
                                        <div className="mr-3 mt-3 flex flex-row align-items-center justify-content-between">
                                            <div>
                                                <Avatar label={note?.createdBy.charAt(0)} shape="circle" />
                                                <span className="text-600 ml-2">
                                                    {note?.createdBy} {convertDateFormat(note?.createdAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col w-full">
                                        <div className="flex justify-between align-items-start w-full">
                                            <span
                                                className="text-700 inline-block font-semibold p-3 border-round surface-200"
                                                style={{
                                                    wordBreak: 'break-word',
                                                    width: '95%',
                                                    whiteSpace: 'pre-wrap'
                                                }}
                                            >
                                                {note?.notes}
                                            </span>

                                            {!viewMode && <Button type="button" icon="pi pi-ellipsis-v" className="ml-2" rounded text onClick={(e) => handleToggleMenu(e, note)} />}
                                        </div>
                                    </div>
                                    <div className="text-600 ml-2">
                                        Edited on <span>{convertDateFormat(note?.createdAt)}</span>
                                    </div>
                                </>
                            ))
                    ) : (
                        <div className="text-center text-gray-500 mt-2">No task notes available</div>
                    )}
                </div>

                <div>
                    {editNoteId ? (
                        <>
                            {' '}
                            <InputTextarea
                                ref={textareaRef}
                                className="w-full mt-4"
                                style={{ height: '100px' }}
                                value={values?.tasknote}
                                name="tasknote"
                                onChange={(e: any) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    handleChange(e);
                                    handleMention(e);
                                }}
                                rows={3}
                                cols={50}
                                maxLength={300}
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
                        </>
                    ) : null}
                </div>
                <div>
                    {trueAddNotes && !viewMode && (
                        <>
                            <InputTextarea
                                className="w-full mt-4"
                                style={{ height: '100px' }}
                                value={values?.tasknote}
                                placeholder="Enter note here"
                                name="tasknote"
                                onChange={(e: any) => {
                                    const value = e.target.value;
                                    if (value.trim() === '' && value !== '') {
                                        return;
                                    }
                                    handleChange(e);
                                    handleMention(e);
                                }}
                                rows={3}
                                cols={50}
                                maxLength={300}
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
                                    {filteredNames.map((item, index) => (
                                        <li
                                            key={index}
                                            onClick={() => handleSelect(item)}
                                            style={{
                                                padding: '5px 10px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #eee'
                                            }}
                                        >
                                            {item.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </div>
                {errors?.tasknote && <p className="text-red-500">{errors?.tasknote}</p>}
                {trueAddNotes && !viewMode && (
                    <div className="mt-2 flex justify-content-end">
                        <Button label={'+ Add Notes'} className="mt-2" />
                    </div>
                )}
                {editNoteId && (
                    <div className="mt-2 flex justify-content-end">
                        <Button label={'Update'} className="mt-2" />
                    </div>
                )}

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
                    {/* <Button type="submit" onClick={() => props?.setEditTaskNoteVisible(false)} className="p-button p-component p-button-primary inline-block">
                        Submit
                    </Button> */}
                </div>
            </form>
            <ConfirmDialog
                visible={confirmVisible}
                onHide={() => setConfirmVisible(false)}
                message="Are you sure you want to delete this note?"
                header="Confirmation"
                icon="pi pi-exclamation-triangle"
                accept={confirmDelete}
                reject={() => setConfirmVisible(false)}
            />
        </div>
    );
};

export default CreateTaskNote;
