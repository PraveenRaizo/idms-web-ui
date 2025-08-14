import React, { useEffect, useRef, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputTextarea } from 'primereact/inputtextarea';
import { Card } from 'primereact/card';
import { Menu } from 'primereact/menu';
import { commonService } from '@/app/helpers/common.service';
import { showError, showSuccess } from '@/app/helpers/toast.helpers';
import { useParams } from 'next/navigation';
import { on } from 'node:stream';
import { VirtualScroller } from 'primereact/virtualscroller';
import { classNames } from 'primereact/utils';
import { DataScroller } from 'primereact/datascroller';
import { Tag } from 'primereact/tag';
import Loader from '@/app/(main)/utilities/Loader';
import convertDateFormat from '@/app/(main)/utilities/DateConverter';

interface NotesDialogProps {
    visible: boolean;
    onClose: () => void;
    mode: 'view' | 'add';
    notes: any[];
    // setNotes: (notes: any[]) => void;
    handleNotesAction: (action: 'add' | 'edit' | 'delete', note: any, updatedContent?: string) => void;
    treeData: any[]; //
    currentFolder: any | null;
}

export const findRootClaimFolder = (currentFolder: any, treeData: any[]): { rootId: string; departmentId: string } | null => {
    if (!currentFolder || !treeData || treeData.length === 0) {
        return null; // Return null if inputs are invalid
    }

    // Helper function to recursively locate the subtree containing the currentFolder
    const findSubtreeContainingFolder = (tree: any[], currentFolderKey: string): any | null => {
        for (const folder of tree) {
            if (folder.key === currentFolderKey) {
                return folder; // Found the current folder
            }
            if (folder.children && folder.children.length > 0) {
                const result = findSubtreeContainingFolder(folder.children, currentFolderKey);
                if (result) {
                    return folder; // Return the parent folder
                }
            }
        }
        return null;
    };

    // Helper function to find the root node of a subtree
    const findRootForSubtree = (node: any): any => {
        while (node) {
            if (node.data?.is_root) {
                return node; // Found the root node
            }
            node = findSubtreeContainingFolder(treeData, node.key);
        }
        return null;
    };

    // Locate the subtree containing the current folder
    const containingFolder = findSubtreeContainingFolder(treeData, currentFolder.key);
    if (!containingFolder) {
        return null; // Folder not found in the tree
    }

    // Find the root of the subtree containing the current folder
    const rootFolder = findRootForSubtree(containingFolder);

    if (rootFolder) {
        return {
            rootId: rootFolder.key,
            departmentId: rootFolder.data?.department?.id || ''
        };
    }

    return null; // Root folder not found
};

const NotesDialog: React.FC<NotesDialogProps> = ({ visible, onClose, mode, handleNotesAction, treeData, currentFolder }) => {
    const [textContent, setTextContent] = useState<string>('');
    // const [currentFolder, setCurrentFolder] = useState<any | null>('');
    // const [treeData, setTreeData] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentNotes, setCurrentNotes] = useState<any>();
    const [notesList, setNotesList] = useState<any[]>([]);
    const [pageNo, setPageNo] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [dataPerPage, setDataPerPage] = useState<number>(10);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [editing, setEditing] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState(0); // Start at page 0
    // const [totalRecords, setTotalRecords] = useState(0); // To track to
    const menu = useRef<Menu | null>(null);
    const ds = useRef<any>(null);
    const notesListRef = useRef<any>(notesList);
    // const noteTemplate = (note: any,options:any) => {
    //     if (!note) {
    //         return <div className="p-4">Loading...</div>;
    //       }

    //       return (
    //         <div key={options.index} className="grid grid-nogutter mb-4">
    //           <Card footer={<Button label="View" icon="pi pi-eye" />} className="col-12">
    //             <p className="m-0">{note.note}</p>
    //           </Card>
    //         </div>
    //       );
    // };
    const noteTemplate = (note: any) => {
        return (
            // <div className="grid grid-nogutter mb-4">
            //     <Card footer={cardFooterContent(note)} className={`col-12 ${editing && currentNotes === note ? 'bg-yellow-600' : ''}`}>
            //         <p className="m-0 whitespace-pre-wrap">{note.note}</p>
            //     </Card>
            // </div>
            <div
                className="grid grid-nogutter mb-4"
                style={{
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    borderRadius: '0.5rem',
                    border: '1px solid #e5e7eb', // Tailwind's border-gray-200
                    backgroundColor: editing && currentNotes === note ? '#00000045' : '#ffffff',
                    padding: '1rem'
                }}
            >
                <div className="col-12 p-0">
                    <Card footer={cardFooterContent(note)} className={`col-12`} unstyled={true}>
                        <p className="m-0 whitespace-pre-wrap">
                            {note.note.split('\n').map((line: string, index: number) => (
                                <div style={{ width: '98%', wordWrap: 'break-word', wordBreak: 'break-word', paddingBottom: '7px' }} key={index}>
                                    {line}
                                    <br />
                                </div>
                            ))}
                        </p>
                    </Card>
                </div>
            </div>
        );
    };
    useEffect(() => {
        if (visible) {
            loadNotes(0); // Reset and load the first page when the dialog is opened
        }
    }, [visible]);

    // useEffect(() => {

    //     if (visible) {
    //         const rootClaimResults = findRootClaimFolder(currentFolder, treeData);

    //         // Fetch the list of notes when the dialog is opened in view mode
    //         const requestBody = {
    //             filter: {
    //                 folder: {
    //                     id: rootClaimResults?.rootId // Using currentFolder.key as the folder ID
    //                 }
    //             }
    //         };
    //         const queryParams:any = {
    //             page: pageNo.toString(),
    //             per_page: dataPerPage.toString(),

    //         };

    //         commonService
    //             .postService(`/folder-notes/list`, requestBody)
    //             .then((res: any) => {

    //                 // showSuccess(res?.message);
    //                 setNotesList(res?.data?.results);
    //                 setTotalRecords(res?.data?.pagination?.total);
    //             })
    //             .catch((err: any) => {

    //                 showError(err?.message);
    //             });
    //     }
    // }, [visible]); // visible, mode, currentFolder

    // const loadNotes = async (newPageNo: number) => {
    //     if (loading) return;

    //     setLoading(true);
    //     const rootClaimResults = findRootClaimFolder(currentFolder, treeData);

    //     const requestBody = {
    //         filter: {
    //             folder: {
    //                 id: rootClaimResults?.rootId,
    //             },
    //         },
    //     };

    //     const queryParams:any = {
    //         page: (newPageNo + 1).toString(), // Backend expects page numbers starting from 1
    //         per_page: dataPerPage,
    //     };

    //     try {
    //         const res: any = await commonService.postServiceWithParams('/folder-notes/list', requestBody, queryParams);
    //         const newNotes = res?.data?.results || [];

    //         // setNotesList((prev) => (newPageNo === 0 ? newNotes : [...prev, ...newNotes]));
    //         setNotesList(res?.data?.results)
    //         setTotalRecords(res?.data?.pagination?.total || 0);
    //     } catch (err:any) {
    //         console.error(err);
    //         showError(err?.message || 'Failed to load notes');
    //     } finally {
    //         setLoading(false);
    //     }
    // };
    const loadNotes = async (newPageNo: number) => {
        if (loading) return;

        setLoading(true);
        const rootClaimResults = findRootClaimFolder(currentFolder, treeData);

        const requestBody = {
            filter: {
                folder: {
                    id: rootClaimResults?.rootId
                }
            }
        };

        const queryParams: any = {
            page: (newPageNo + 1).toString(), // Backend expects pages starting from 1
            per_page: 10, // Number of items per page
            sort_order: 'desc',
            sort_by: 'created_at'
        };

        try {
            const res: any = await commonService.postServiceWithParams('/folder-notes/list', requestBody, queryParams);
            const newNotes = res?.data?.results || [];

            const formattedResults = res?.data?.results?.map((item: any) => ({
                ...item,
                created_at: convertDateFormat(item?.created_at)
            }));

            // setNotesList(formattedResults);
            // notesListRef.current = [...notesListRef.current, ...newNotes];
            // setNotesList((prev) => [...prev, ...newNotes,]); // Append new notes to the existing list
            setNotesList((prev) => {
                const uniqueNotes = [...formattedResults, ...prev].filter((note, index, self) => self.findIndex((n) => n.id === note.id) === index);
                return uniqueNotes;
            });
            setTotalRecords(res?.data?.pagination?.total || 0);
            setCurrentPage(newPageNo); // Update current page
        } catch (err: any) {
            showError(err?.message || 'Failed to load notes');
        } finally {
            setLoading(false);
        }
    };

    const onLazyLoad = (event: any) => {
        const newPageNo = Math.floor(event.first / 10); // Calculate the next page number
        if (newPageNo > pageNo) {
            setPageNo(newPageNo);
            loadNotes(newPageNo);
        }
    };

    const menuItems = [
        {
            label: 'Edit',
            icon: 'pi pi-pencil',
            command: () => {
                setTextContent(currentNotes.note);
                setEditing(true);
            }
        },
        {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
                if (currentNotes) {
                    // const requestBody = {
                    //     note: currentNotes.id,
                    //     folder: currentFolder.key,
                    //     department: currentFolder.data.department.id
                    // };
                    commonService
                        .deleteService(`/folder-notes/${currentNotes.id}`) // DELETE API call
                        .then((res: any) => {
                            showSuccess(res?.message);
                            handleNotesAction('delete', currentNotes); // Update local state
                            setNotesList([]);
                            onClose();
                        })
                        .catch((err: any) => {
                            showError(err?.message);
                        });
                } else {
                    showError('No note selected for deletion.');
                }
            }
        }
    ];

    const handleInputChange = (value: string) => {
        setTextContent(value);
        if (value.length >= 200) {
            setError('Note content cannot exceed 200 characters.');
        } else {
            setError(null);
        }
    };

    // const handleNotesSubmit = () => {
    //     if (editing && currentNotes) {
    //         setEditing(false);
    //         setTextContent('');
    //         handleNotesAction('edit', currentNotes, textContent);
    //     } else {
    //         const newNotes = {
    //             id: notes.length + 1,
    //             date_time: '12/30/2024, 6:55:41 PM',
    //             created_by: 'Carmen Contreras',
    //             drawer: 'ATIC',
    //             file_number: '100032',
    //             content: textContent
    //         };
    //         handleNotesAction('add', newNotes);
    //     }
    //      const requestBody = {
    //                 note:currentNotes,
    //                 folder:'',
    //                 department: ''
    //             };

    //             commonService
    //                 .postService(`/folder-notes`, requestBody)
    //                 .then((res: any) => {

    //                     showSuccess(res?.message);

    //                 })
    //                 .catch((err: any) => {

    //                     showError(err?.message);

    //                 });
    //     setTextContent('');

    //     // onClose();
    // };
    const handleNotesSubmit = () => {
        if (!textContent || !textContent.trim()) {
            setError('Note required');
            return;
        }

        setLoading(true);

        // const { parentId, departmentId } = rootFolderData;

        if (editing && currentNotes) {
            const rootClaimResults = findRootClaimFolder(currentFolder, treeData);
            // Handle Edit Note API
            const requestBody = {
                note: textContent,
                folder: rootClaimResults?.rootId,
                department: rootClaimResults?.departmentId
            };

            const params = {};

            commonService
                .patchServiceWithParams(`/folder-notes/${currentNotes.id}`, requestBody, params) // PUT request for edit
                .then((res: any) => {
                    showSuccess(res?.message || 'Note updated successfully');
                    handleNotesAction('edit', currentNotes, textContent); // Update local state
                    setLoading(false);
                    handleClose();
                })
                .catch((err: any) => {
                    showError(err?.message || 'Failed to update note');
                    setLoading(false);

                    handleClose();
                });
        } else {
            const rootClaimResults = findRootClaimFolder(currentFolder, treeData);
            // Handle Add Note API
            const requestBody = {
                note: textContent,
                folder: rootClaimResults?.rootId,
                department: rootClaimResults?.departmentId
            };

            commonService
                .postService(`/folder-notes`, requestBody) // POST request for add
                .then((res: any) => {
                    showSuccess(res?.message);
                    onClose();
                    setLoading(false);
                })
                .catch((err: any) => {
                    showError(err?.message);
                    setLoading(false);

                    onClose();
                });
        }

        // Reset state
        setEditing(false);
        setTextContent('');
        onClose(); // Close the dialog
    };

    const handleClose = () => {
        setTextContent('');
        setNotesList([]);
        setEditing(false); // Reset editing mode
        onClose();
        setError(null);
    };

    const handleTogglemenu = (event: React.MouseEvent<HTMLButtonElement>, note: any) => {
        // const requestBody = {
        //     note: textContent,
        //     folder:currentFolder.key,
        //     department:currentFolder.data.department.id
        // };

        // commonService
        //     .postService(`/folder-notes/list`, requestBody)
        //     .then((res: any) => {
        //         showSuccess(res?.message);
        //     })
        //     .catch((err: any) => {
        //         showError(err?.message);
        //     });
        menu.current?.toggle(event);
        setCurrentNotes(note);
    };

    const footerContent = (
        <div className="flex flex-column gap-3 mt-4 w-full">
            <div className="w-full">
                <InputTextarea className={`w-full ${error ? 'border-red-500' : ''}`} placeholder="Enter note here" autoResize value={textContent} onChange={(e) => handleInputChange(e.target.value)} rows={2} cols={20} maxLength={200} />
                {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
            </div>
            <div className="flex justify-content-end">
                <Button label={editing ? 'Submit' : 'Add Notes'} icon={editing ? 'pi pi-check' : 'pi pi-plus'} className="w-full sm:w-auto" onClick={handleNotesSubmit} disabled={!!error || textContent?.length < 1} />
            </div>
        </div>
    );
    const loadMore = () => {
        const nextPage = currentPage + 1;
        if (notesList.length < totalRecords) {
            loadNotes(nextPage);
        } else {
        }
    };
    const footer =
        notesList?.length < totalRecords ? (
            <div className="p-d-flex p-jc-center">
                <button onClick={loadMore} disabled={loading}>
                    {loading ? 'Loading...' : 'Load More'}
                </button>
            </div>
        ) : (
            <></>
        );
    const cardFooterContent = (note: any) => (
        <div className="flex justify-content-between">
            <div className="flex flex-column gap-2">
                <span className="font-bold">
                    {note.department.department_name} - {note.folder.file_number}
                </span>
                <span className="font-semibold m-0 text-sm">
                    {note.created_by.account_name} - {note.created_at}
                </span>
            </div>
            {mode === 'view' && (
                <div className="cursor-pointer flex align-items-center">
                    <Button type="button" icon="pi pi-ellipsis-v" className="" rounded text onClick={(e) => handleTogglemenu(e, note)}></Button>
                    <Menu ref={menu} popup model={menuItems} className="w-8rem"></Menu>
                </div>
            )}
        </div>
    );

    const headerElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2 ">
            {mode === 'view' ? <i className="pi pi-eye text-primary text-xl" style={{ marginTop: '2.5px' }} /> : <i className=" pi pi-file-edit text-primary text-xl" />}
            <span className="font-bold white-space-nowrap">{mode === 'view' ? 'View Notes' : 'Add Notes'}</span>
        </div>
    );
    return (
        <Dialog visible={visible} draggable={false} modal header={headerElement} className="mx-4 sm:mx-0 sm:w-3 md:w-6 lg:w-4" onHide={handleClose} footer={mode === 'add' || editing ? footerContent : null}>
            {loading && <Loader />}
            <div>
                {notesList?.length > 0 ? (
                    // Wrap everything in a single parent element, e.g., a fragment or a div
                    <>
                        {/* {notesList.map((note, index) => (
                        <div className="grid grid-nogutter mb-4" key={index}>
                            <Card 
                                footer={cardFooterContent(note)} 
                                className={`col-12 ${editing && currentNotes === note ? 'bg-yellow-600' : ''}`}
                            >
                                <p className="m-0">{note.note}</p>
                            </Card>
                        </div>
                    ))} */}
                        <DataScroller ref={ds} className="custom-datascroller" value={notesList} itemTemplate={noteTemplate} rows={100} loader style={{ overflowY: 'hidden' }} />
                    </>
                ) : (
                    <div className="text-center text-gray-500 text-lg">No notes available</div>
                )}
            </div>
        </Dialog>
    );
};

export default NotesDialog;
