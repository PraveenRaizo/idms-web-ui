'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Divider } from 'primereact/divider';
import { Tree, TreeCheckboxSelectionKeys, TreeEventNodeEvent, TreeMultipleSelectionKeys, TreeNodeTemplateOptions, TreeSelectionEvent, TreeTogglerTemplateOptions } from 'primereact/tree';
import React, { useEffect, useRef, useState, useContext, useMemo, createRef, SetStateAction } from 'react';
import { LayoutContext } from '@/layout/context/layoutcontext';
import { Button } from 'primereact/button';
import 'primeflex/primeflex.css';
import { TabPanel, TabView } from 'primereact/tabview';
import { InputText } from 'primereact/inputtext';
import { basicInformationFieldAndValue, folderDataSample, notes, notesData, panelDataSample } from './sampleData';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { ContextMenu } from 'primereact/contextmenu';
import type { ContextMenu as ContextMenuType } from 'primereact/contextmenu';
import { Dropdown, DropdownChangeEvent } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Checkbox, CheckboxChangeEvent } from 'primereact/checkbox';
import { Column } from 'primereact/column';
import { Splitter, SplitterPanel } from 'primereact/splitter';
import { Card } from 'primereact/card';
// import PdfViewer from './viewer';
// import { TaskContext } from '../tasks/tasklist/context/taskcontext';
// import CreateTask from '../tasks/tasklist/CreateTask';
import { Calendar } from 'primereact/calendar';
import { Nullable } from 'primereact/ts-helpers';
import { FileUpload, FileUploadHeaderTemplateOptions, FileUploadUploadEvent, ItemTemplateOptions } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';
import { classNames } from 'primereact/utils';
import { RadioButton } from 'primereact/radiobutton';
import { Chips } from 'primereact/chips';
import CustomBreadcrumb from './breadcrumb';
import LinkFilesDialog from './linkdialog';
import Search from './search/SearchDialog';
import { Panel } from 'primereact/panel';
import { TreeNode } from 'primereact/treenode';
import { Badge } from 'primereact/badge';
import { Tooltip } from 'primereact/tooltip';
import { ListBox } from 'primereact/listbox';
import { MultiSelect } from 'primereact/multiselect';
import EditableTable from './editableTable';
import axios from 'axios';
import { showError, showInfo, showSuccess, showWarning } from '@/app/helpers/toast.helpers';
import { commonService } from '@/app/helpers/common.service';
import Loader from '@/app/(main)/utilities/Loader';
import NotesDialog, { findRootClaimFolder } from './components/NotesDialog';
import { useDispatch } from 'react-redux';
import IDMSLoader from '@/layout/IDMSLoader';
import LinkedFilesDialog from './components/LinkedFilesDialog';
import { getCookie, setCookie } from '@/app/helpers/cookies';
import FilterDialog from './filters/FilterDialog';
import FileMarkDialog from './FileMarkDialog';
import PermissionsTable from './PermissionTab';
import { ColorPicker } from 'primereact/colorpicker';
import MarkPageDialog from './components/MarkPageDialog';
import { arrayBuffer } from 'stream/consumers';
import { useAppSelector } from '@/store/page';
import { setFolderDetails, setPermissions, setSelectedFileProgress, setSelectedFoldersDetails, setSelectedTasks, setTaskDetails, setUserDetails } from '@/store/slices/user.slice';
import { v4 as uuidv4 } from 'uuid';
import MoveDocumentDialog from './components/MoveDocumentDialog';
import NewFileMoveDialog from './components/NewFileMoveDialog';
import DuplicateFilesDialog from './components/DuplicateFilesDialog';
// import { openPdfEditor } from '../../utilities/PDFEditor';
import CreateTaskNote from '../tasks/tasklist/CreateTaskNote';

import styled from 'styled-components';
import FilesInfoDialog from './components/FileInfoDialog';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import convertDateFormat, { convertDateFormatUSA } from '../../utilities/DateConverter';
import { openPdfEditor } from '../../utilities/PDFEditor';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { useTour } from '@/layout/context/Tourcontext';
import { set } from 'date-fns';
import { string } from 'yup';
import ImportDocument from './components/ImportDocument';
import { Skeleton } from 'primereact/skeleton';
import DuplicateLinkDialog from './components/DuplicateLinkDialog';

const StyledTreeNodeWrapper = styled.div`
    .p-tree .p-tree-container .p-treenode .p-treenode-content.p-highlight {
        background-color: transparent;
        color: #212529;
    }

    .p-tree .p-tree-container .p-treenode .p-treenode-content {
        border-radius: 4px;
        transition: box-shadow 0.15s;
        padding: 0;
    }
`;

const PDFCard = dynamic(() => import('./viewer'), { ssr: false });
interface PermissionRow {
    name: string;
    view: boolean;
    edit: boolean;
    delete: boolean;
    share: boolean;
    download: boolean;
}
interface RenameDialogProps {
    renameVisible: any;
    setRenameVisible: any;
    folderName: any;
    setFolderName: any;
    onRenameSubmit: any;
    isFolder: boolean;
    fileName: any;
    onFileRenameSubmit: any;
    setFileName: any;
    renameError: any;
    setRenameError: any;
}

interface Task {
    task_name?: string;
    // Include other properties if needed
}

interface CreateTaskProps {
    setTaskResponse: React.Dispatch<SetStateAction<any[] | null>>;
}
interface FolderCreationProps {
    existingFolders: string[]; // Array of existing folder names
    currentFolder: { key: string }; // The current folder context
    commonService: any; // Service for API calls
    showSuccess: (message: string) => void; // Function to show success message
    showError: (message: string) => void; // Function to show error message
    setnewFolderPopup: (state: boolean) => void; // Function to toggle popup visibility
}

// const FolderCreation: React.FC<FolderCreationProps> = ({
//     existingFolders, // Folder names to check for duplicates
//     currentFolder,
//     commonService,
//     showSuccess,
//     showError,
//     setnewFolderPopup
// }) => {
//     const [newfolderName, setNewFolderName] = useState('');
//     const [error, setError] = useState('');
// };

interface NotesDialog {
    visible: boolean;
    onClose: () => void;
    mode: 'view' | 'add';
    notes: any[];
    setNotes?: (notes: any[]) => void; // Make setNotes optional
    handleNotesAction: (action: 'add' | 'edit' | 'delete', note: any, updatedContent?: string) => void;
    treeData: any[];
    currentFolder: any | null;
}

interface CustomTreeNode extends TreeNode {
    type?: string;
    label?: string;
    [key: string]: any; // Optional: Add this for flexibility if other custom properties are used.
}

interface folderNameOptions {
    id: string;
    name: string;
}

const sambaUrl = process.env.NEXT_PUBLIC_SAMBA_URL;

const RenameDialog: React.FC<RenameDialogProps> = ({ renameVisible, setRenameVisible, folderName, setFolderName, onRenameSubmit, isFolder, fileName, onFileRenameSubmit, setFileName, renameError, setRenameError }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isNameChanged, setIsNameChanged] = useState(false); // State to track name change

    const getFileNameWithoutExtension = (fileName: string) => {
        const dotIndex = fileName?.lastIndexOf('.');
        return dotIndex === -1 ? fileName : fileName?.substring(0, dotIndex);
    };

    const getFileExtension = (fileName: string) => {
        const dotIndex = fileName?.lastIndexOf('.');
        return dotIndex === -1 ? '' : fileName?.substring(dotIndex);
    };

    const handleFocusAndSelect = () => {
        if (inputRef.current) {
            inputRef.current.focus();

            if (!isFolder) {
                // For file, select the file name without the extension
                const nameWithoutExtension = getFileNameWithoutExtension(fileName);
                inputRef.current.setSelectionRange(0, nameWithoutExtension.length);
            } else {
                // For folder, select the entire name
                inputRef.current.select();
            }
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;

        // Prevent the user from typing space at the start
        if (newValue.startsWith(' ') && newValue.length === 1) {
            return; // Don't allow space if it's the first character
        }

        if (isFolder) {
            setIsNameChanged(newValue !== folderName && newValue.length > 0); // Track changes for folders
            setFolderName(newValue);
        } else {
            const originalBaseName = getFileNameWithoutExtension(fileName);
            const extension = getFileExtension(fileName);
            setIsNameChanged(newValue !== originalBaseName && newValue.length > 0); // Track changes for files
            setFileName(newValue + extension);
        }
    };

    const renameHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">Rename {isFolder ? 'Folder' : 'File'}</span>
        </div>
    );

    const handleSubmit = () => {
        if (isFolder) {
            setFolderName((prev: string) => prev.trim());
            onRenameSubmit();
        } else {
            const originalBaseName = getFileNameWithoutExtension(fileName);
            const extension = getFileExtension(fileName);
            const newValue = originalBaseName.trim() + extension;
            setFileName(newValue);
            onFileRenameSubmit(newValue);
        }
    };

    return (
        <Dialog
            visible={renameVisible}
            draggable={false}
            header={renameHeaderElement}
            onHide={() => {
                setRenameVisible(false);
                setRenameError('');
                setIsNameChanged(false); // Reset name change state
            }}
            onShow={handleFocusAndSelect}
        >
            <div className="grid p-2">
                <div className="col-12">
                    <span className="font-bold white-space-nowrap">{isFolder ? 'Folder Name' : 'File Name'}</span>
                </div>
                <div className="col-12">
                    <div className="p-inputgroup flex-1">
                        <InputText
                            ref={inputRef} // Attach the ref
                            className="w-full"
                            placeholder=""
                            maxLength={50}
                            value={isFolder ? folderName : getFileNameWithoutExtension(fileName)}
                            onChange={handleInputChange} // Handle input change
                        />
                        {!isFolder && <Button disabled className="p-button-secondary" label={getFileExtension(fileName)} />}
                    </div>
                    {/* {renameError && <p className="text-red-500 text-sm mt-1">{renameError}</p>} */}
                </div>
                <div className="col-12 flex justify-content-end">
                    <Button
                        label="Rename"
                        className="font-bold"
                        // onClick={isFolder ? onRenameSubmit : onFileRenameSubmit}
                        onClick={handleSubmit}
                        disabled={!isNameChanged} // Disable if name is not changed or empty
                    />
                </div>
            </div>
        </Dialog>
    );
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Tree Data fixed from backend type data without using seperate latestClaims input object array

function Documents() {
    const [treeContextMenuOpen, setTreeContextMenuOpen] = useState(false);

    const router = useRouter();
    const dispatch = useDispatch();
    const [currentStep, setCurrentStep] = useState(1);
    // const [taskResponse, setTaskResponse] = useState(null);

    const toast = useRef<Toast | null>(null);
    const ref = useRef<Panel>(null);
    const [treeData, setTreeData] = useState<any[]>([]);
    const [listData, setListData] = useState<any[]>([]);
    const [latestClaimData, setLatestClaimData] = useState<any>();
    const [currentFolder, setCurrentFolder] = useState<any | null>('');
    const [breadcrumbItems, setBreadcrumbItems] = useState<any[]>([]);
    const [selectedKey, setSelectedKey] = useState<any>(); // Selected nodes in the tree
    const [chronologicalExpandedKeys, setChronologicalExpandedKeys] = useState<{ [key: string]: boolean }>({});
    const [panelSelectedKey, setPanelSelectedKey] = useState<any>();
    const [relatedFilesSelectedKey, setRelatedFilesSelectedKey] = useState<any>();
    const [treeContextMenuSelectionKey, setTreeContextMenuSelectionKey] = useState<any>();
    const [selectedListKey, setSelectedListKey] = useState<string | null>();
    const [activeKey, setActiveKey] = useState<string | undefined>(); // selected Panel
    const [showAddNoteDialog, setShowAddNoteDialog] = useState<boolean>(false);
    const [showScanDialog, setShowScanDialog] = useState<boolean>(false);
    const fileMenu = useRef<ContextMenuType | null>(null);
    const folderMenu = useRef<ContextMenuType | null>(null);
    const pasteMenu = useRef<ContextMenuType | null>(null);
    const clickTimeout = useRef<NodeJS.Timeout | null>(null);
    const fileMenuWrapperRef = useRef<HTMLDivElement>(null);
    const folderMenuWrapperRef = useRef<HTMLDivElement>(null);
    const pasteMenuWrapperRef = useRef<HTMLDivElement>(null);
    const treeFileMenu = useRef<ContextMenuType | null>(null);
    const treeFolderMenu = useRef<ContextMenuType | null>(null);
    const panelMenu = useRef<ContextMenuType | null>(null);
    const panelMenuWrapperRef = useRef<HTMLDivElement>(null);
    const treeFileMenuWrapperRef = useRef<HTMLDivElement>(null);
    const treeFolderMenuWrapperRef = useRef<HTMLDivElement>(null);
    const [scanner, setScanner] = useState<string>('');
    const [location, setLocation] = useState<string>('');
    const [source, setSource] = useState<any>();
    const [output, setOutput] = useState<string>('');
    const [resolution, setResolution] = useState<string>('');
    const [isPropertiesOpen, setIsPropertiesOpen] = useState<boolean>(false);
    const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
    const { setLayoutState } = useContext(LayoutContext);
    const [isHovered, setIsHovered] = useState(false);
    const [selectedItemType, setSelectedItemType] = useState<'file' | 'folder' | 'document' | null>(null);
    const [pdfView, setPdfView] = useState<boolean>(false);
    const [pdfUrl, setPdfUrl] = useState<string>('');
    const [file, setFile] = useState<any>({});
    const [folder, setFolder] = useState<any>({});
    const [visible, setVisible] = useState<boolean>(true);
    const [filterVisible, setFilterVisible] = useState<boolean>(false);
    const [linkVisible, setLinkVisible] = useState<boolean>(false);
    const [duplicateLinkVisible, setDuplicateLinkVisible] = useState<boolean>(false);
    const [confirmlinkopen, setConfirmLinkOpen] = useState<boolean>(false);
    const [fileName, setFileName] = useState<string>('');
    const [folderName, setFolderName] = useState<any>('');
    const [showChildNodes, setShowChildNodes] = useState(false); // Toggle child nodes visibility
    const [searchVisible, setSearchVisible] = useState<boolean>(false);
    const [isListVisible, setIsListVisible] = useState<boolean>(true);
    let [searchData, setSearchData] = useState<string>('');
    const [search, setSearch] = useState<boolean>(false);
    const [allPanelCloseChange, setAllPanelCloseChange] = useState<boolean>(false);
    // const [isTemp, setIsTemp] = useState<boolean>(true);
    const [perPage, setPerPage] = useState<number>(5);
    const [page, setPage] = useState<number>(1);
    const [startDate, setStartDate] = useState<Nullable<Date>>(null);
    const [endDate, setEndDate] = useState<Nullable<Date>>(null);
    const [priority, setPriority] = useState<string>('');
    const [department, setDepartment] = useState<string>('');
    const [drawer, setDrawer] = useState<string>('');
    const [team, setTeam] = useState<string>('');
    const [shareLink, setShareLink] = useState<string>('');
    const [shareEmail, setShareEmail] = useState<string[]>([]);
    const [emailError, setEmailError] = useState<string>('');
    const [messageError, setMessageError] = useState<string>('');
    const [shareMessage, setShareMessage] = useState<string>('');
    const [importVisible, setImportVisible] = useState<boolean>(false);
    const [exportVisible, setExportVisible] = useState<boolean>(false);
    const [renameVisible, setRenameVisible] = useState<boolean>(false);
    const [shareVisible, setShareVisible] = useState<boolean>(false);
    const [notesVisible, setNotesVisible] = useState<boolean>(false);
    const [showPreview, setShowPreview] = useState<boolean>(false);
    const [radioSelect, setRadioSelect] = useState<string>('pdf');
    const [popUp, setPopUp] = useState<boolean>(false);
    const [clickedTask, setClickedTask] = useState<any>({});
    const [createdTaskId, setcreatedTaskId] = useState(null);
    // const { updateTaskStatus, removeTask, onTaskSelect, showDialog, markAsCompleted } = useContext(TaskContext);
    const [panelData, setPanelData] = useState<any>([]);
    const [metadata, setMetadata] = useState<any>([]);
    const [newfolderpopup, setnewFolderPopup] = useState<boolean>(false);
    const [newfolderName, setNewFolderName] = useState<string>('');
    const [folders, setFolders] = useState<any>([]);
    const [fileType, setFileType] = useState<any>();
    const [error, setError] = useState<string>('');
    const [exportCheckboxStatus, setExportCheckboxStatus] = useState<boolean>(false);
    const [isFolder, setIsFolder] = useState<boolean>(false);
    const [treeView, setTreeView] = useState<boolean>(false);
    const [breadcrumbs, setBreadcrumbs] = useState<any>([]);
    const [totalSize, setTotalSize] = useState(0);
    const fileUploadRef = useRef<FileUpload>(null);
    const inputRefs = useRef<any>([]);
    const [selectedFile, setSelectedFile] = useState<File[] | null>(null);
    const [tableArray, setTableArray] = useState<any>([]);
    const [selectedvalues, setSelectedValues] = useState<any>(null);
    const [propertiesdata, setPropertiesdata] = useState<any>();
    const [folderId, setFolderId] = useState<any>();
    const [basicInfo, setBasicInfo] = useState<any>();
    const [pickeropen, setPickerOpen] = useState(false);
    const [folderIdPicker, setFolderIdPicker] = useState<string>('');
    const [permissiondata, setPermissiondata] = useState<any>();
    const [fileMarks, setFileMarks] = useState<any>();
    const [markPageOptionVisible, setMarkPageOptionVisible] = useState<boolean>(false);
    const [markPageDialogVisible, setMarkPageDialogVisible] = useState<boolean>(false);
    const [pageToMark, setPageToMark] = useState<any>();
    const [chronologicalMode, setChronologicalMode] = useState<boolean>(false);
    const [selectedPanelId, setSelectedPanelId] = useState<string | undefined>('');
    // const [chronologicalTreeData, setChronologicalTreeData] = useState<TreeNode[]>([]);
    const [chronologicalTreeData, setChronologicalTreeData] = useState<any>('');
    const [pdfBuffer, setPdfBuffer] = useState<Uint8Array>();
    const [showDuplicateDialog, setShowDuplicateDialog] = useState<boolean>(false);
    const [showInfoDialog, setShowInfoDialog] = useState<boolean>(false);
    const [duplicateData, setDuplicateData] = useState<any>([]);
    const [addconfirmvisible, setAddConfirmVisible] = useState<any>();
    const [fetchLoading, setIsFetchLoading] = useState<boolean>(false);
    const [linkedfileslength, setLinkedFilesLength] = useState<any>();
    const [taskResponse, setTaskResponse] = useState<any[]>([]);

    const [identifiedtasks, setIdentifiedtasks] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [forceLoader, setForceLoader] = useState<boolean>(false);
    const lastTreeClickEvent = useRef<MouseEvent | null>(null);
    const [treeimportkey, settreeImportKey] = useState<any>();
    const [customFileName, setCustomFileName] = useState<any>('Attachment');
    const [moveData, SetMoveData] = useState<any>();
    const [totalrecords, setTotalrecords] = useState<any>();
    const [errors, setErrors] = useState<any>({});
    const [openFileTypeStructure, setOpenfiletypestructure] = useState<boolean>(false);
    const [skeletenLoading, setSkeletenLoading] = useState<boolean>(false);
    const [skeletenLoadingListData, setSkeletenLoadingListData] = useState<boolean>(false);
    const [rootfolder, setRootfolder] = useState<any>();
    // State to track the header checkboxes
    const [globalPermissions, setGlobalPermissions] = useState<Record<'view' | 'edit' | 'delete' | 'share' | 'download', boolean>>({
        view: false,
        edit: false,
        delete: false,
        share: false,
        download: false
    });
    const [dialogState, setDialogState] = useState<any>({
        visible: false,
        mode: 'view'
    });
    const [notes, setNotes] = useState<any[]>(notesData);
    const [dynamicformData, setDynamicFormData] = useState<any>({});
    const [dynamicPropertiesformData, setPropertiesDynamicFormData] = useState<any>({});
    const [formData1, setFormData1] = useState({
        documentDate: '08/12/2024',
        receiveDateTime: '08/12/2024, 10:25AM',
        documentType: 'Medical Bill Package - F2 -> Service Provider Name & Bill',
        documentDescription: 'Medical Bill Package for Claimant Rivera James for claim 102023-01 PD',
        envelopeId: '212172401',
        referNum: 'REF6363679',
        conversionId: '212172401',
        brNumber: 'BR03416720'
    });
    const [isloading, setisLoading] = useState<any>(false);
    const [searchError, setSearchError] = useState('');

    const [selectedRename, setSelectedRename] = useState<Set<{ id: string; is_manual: boolean; fileName: string; folderName: string }>>(new Set());
    // right click states:
    const [selectedItems, setSelectedItems] = useState<Set<{ id: string; is_manual: boolean; file_name: string }>>(new Set());
    const [copyOrCutItems, setCopyOrCutItems] = useState<Set<string>>(new Set());
    const [rightClickSelectedItem, setRightClickSelectedItem] = useState<string>('');
    // const [folderItemsVisibility, setFolderItemsVisibility] = useState<any>({});
    const [cutMode, setCutMode] = useState<boolean>(false);
    const [copyMode, setCopyMode] = useState<boolean>(false);
    const [isConfidence, setIsConfidence] = useState<boolean>(false);
    const [confidenceScore, setConfidenceScore] = useState<string>('');
    // const [fileItemsVisibility, setFileItemsVisibility] = useState<any>({});

    // const [folderPermissions, setFolderPermissions] = useState([]);

    const [isContextMenuOpen, setIsContextMenuOpen] = useState<boolean>(false);
    const [documentOrFolderDeleteDialogVisible, setDocumentOrFolderDeleteDialogVisible] = useState<boolean>(false);

    const tooltipRef = useRef(null);

    const permissions = useAppSelector((state: any) => state?.user?.permissions);
    const folderPermissions = useAppSelector((state: any) => state?.user?.folderFilePermissions);
    const permissionsLoaded = true;

    const userId = useAppSelector((state: any) => {
        return state?.user?.userdata?.id;
    });
    const checkPermission = (permissionName: any) => {
        return permissions?.some((permission: any) => permission.permission_name === permissionName);
    };

    const checkFolderFilePermission = (permissionName: string) => {
        // if (!permissiondata || permissiondata.length === 0) {
        //     return true; // Allow all permissions if data is missing
        // }
        return permissiondata?.some((group: any) => group.roles?.some((role: any) => role.permissions?.some((permission: any) => permission.permission_name.endsWith(`:${permissionName}`))));
    };

    const [navigatoroptions, setNavigatorOptions] = useState<any>();
    const [renameError, setRenameError] = useState<any>('');

    const [selectedFolderOptions, setSelectedFolderOptions] = useState<any[]>([]);
    const [selectedFileOptions, setSelectedFileOptions] = useState<any>();

    const [selectedDocumentOption, setSelectedDocumentOption] = useState('');
    const [selectedAutoExpandOption, setSelectedAutoExpandOption] = useState('');
    const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
    const [PanelExpandedKeys, setPanelExpandedKeys] = useState<Record<string, boolean>>({});
    const [manualClosedKeys, setManualClosedKeys] = useState<Record<string, boolean>>({});
    const [manualExpandedKeys, setManualExpandedKeys] = useState<any>({});

    const [metadataopen, setMetadataopen] = useState<boolean>(false);
    const [newmetaField, setNewMetaField] = useState<any>({ key: '', value: '' });
    const [addmetafielderror, setAddMetaFieldError] = useState<any>();
    const [typeError, setTypeError] = useState<any>();

    const [folderNameOptions, setFolderNameOptions] = useState<folderNameOptions[]>([]);
    const [selectedFolderName, setSelectedFolderName] = useState<folderNameOptions>({ id: '', name: '' });
    const [claimantName, setClaimantName] = useState<any>();
    const [selectedItem, setSelectedItem] = useState<any>();
    const [moveVisible, setMoveVisible] = useState<any>();
    const [showTask, setShowTask] = useState<boolean>(false);
    const [claimNo, setClaimNo] = useState<any>();
    const [bypassAutoExpand, setBypassAutoExpand] = useState<boolean>(false);
    const [nodePermissions, setNodePermissions] = useState<{ [key: string]: boolean }>({});
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
    const [freezeConfirmVisible, setFreezeConfirmVisible] = useState<boolean>(false);
    const [freezeTree, setFreezeTree] = useState<boolean>(false);
    const [dataToDelete, setDataToDelete] = useState<any | null>();
    const [panelClickableName, setPanelClickableName] = useState<any>('');
    const [firstTreeNodeClickedName, setFirstTreeNodeClickedName] = useState<any>('');
    const [enableFreezeProperty, setEnableFreezeProperty] = useState<boolean>(false);
    const [pandelData, setPandelData] = useState<any>();
    const [importerror, setImportError] = useState<any>();
    // const [permissionsLoaded, setPermissionsLoaded] = useState<boolean>(false);
    const [highlight, setHighlight] = useState(false);
    useEffect(() => {
        if (firstTreeNodeClickedName) {
            const numberB = firstTreeNodeClickedName.match(/\d+/)?.[0];

            if (numberB) {
                if (numberB) {
                    setEnableFreezeProperty(true);
                    return;
                }
            }
            setEnableFreezeProperty(false);
        }
    }, [firstTreeNodeClickedName]);

    const [documenttypeid, setDocumentTypeId] = useState<any>();

    const [values, setValues] = useState({
        fileNumber: '',
        priority: '',
        status: '',
        taskName: '',
        taskDescription: '',
        flow: '',
        step: '',
        fromUser: '',
        assignedTo: '',
        dateInitiated: '',
        dueDate: ''
    });

    const selectedTasks = useAppSelector((state: any) => state?.user?.selectedfolders);
    const selectedFileProgress = useAppSelector((state: any) => state?.user?.selectedFileProgress);
    const selectedfolderId = useAppSelector((state: any) => state?.user?.selectedTasks);
    const userdata = useAppSelector((state: any) => state?.user?.userdata);
    const getprofile = async () => {
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                // dispatch(setUserDetails(res?.data));

                const combinedPermissions = res?.data?.groups_list
                    .flatMap((group: any) => group.roles) // Extract roles from each group
                    .flatMap((role: any) => role.permissions) // Extract permissions from each role
                    .reduce((unique: any, permission: any) => {
                        // Check if permission already exists in the unique array
                        if (!unique.some((p: any) => p.id === permission.id)) {
                            unique.push(permission);
                        }
                        return unique;
                    }, []);
                dispatch(setPermissions(combinedPermissions));
                // router.push(`/idms/dashboard?admin=true`);
            })
            .catch((err) => {
                // showError(err?.message);
            });
    };

    const isAnyFieldFilled = () => {
        return Object.values(values).some((value) => value !== '');
    };
    const { run } = useTour();
    const handleDialogClose = () => {
        if (isAnyFieldFilled()) {
            confirmDialog({
                message: 'Changes will not be Saved Are you sure you want to close?',
                header: 'Unsaved Changes',
                icon: 'pi pi-exclamation-circle',
                acceptLabel: 'Yes',
                rejectLabel: 'No',
                accept: () => setShowTask(false),
                reject: () => {} // Do nothing, keep the dialog open
            });
        } else {
            confirmDialog({
                message: 'Are you sure you want to close?',
                header: 'Confirmation',
                icon: 'pi pi-exclamation-circle',
                acceptLabel: 'Yes',
                rejectLabel: 'No',
                accept: () => setShowTask(false),
                reject: () => {} // Do nothing
            });
        }
    };

    const [fileInfoData, setFileInfoData] = useState<any>({});

    useEffect(() => {
        if (!exportVisible) {
            setCustomFileName('Attachment'); // Reset when dialog closes
        }
    }, [exportVisible]);

    // useEffect(() => {

    //     if (selectedTasks) {
    //         handleAdvancedSearchResult(selectedTasks);
    //         dispatch(setSelectedFoldersDetails(null));
    //         setIsListVisible(false);
    //     }

    // }, [selectedTasks]);
    const handleAddClose = () => {
        setAddConfirmVisible(false);
    };
    const AddConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleAddClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={addNewField} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };
    const handleAddConfirm = () => {
        if (newmetaField.key.trim() && source) {
            setAddConfirmVisible(true);
        } else {
            if (!source) {
                setTypeError('Please select the type');
            }
            if (!newmetaField.key.trim()) {
                setAddMetaFieldError('Please enter the label name');
            }
        }
    };

    const ConfirmAdd = () => {
        return (
            <Dialog visible={addconfirmvisible} style={{ width: '300px' }} header="Confirm Add" modal footer={AddConfirmDialogFooter} onHide={handleAddClose}>
                <p>Are you sure you want to add this? The data cannot be changed later</p>
            </Dialog>
        );
    };
    // const addNewField = () => {
    //     // if (newmetaField.key.trim() && source) {
    //     //     setMetadata((prev: any) => [{ id: Date.now(), key: newmetaField.key, type: source, value: newmetaField.value || null }, ...prev]);
    //     //     // setMetadata((prev: any) => ({
    //     //     //     ...prev,
    //     //     //     [newmetaField.key]: { id: uuidv4(), type: source, value: newmetaField.value || null }
    //     //     // }));
    //     //     // Set default value for the new field
    //     //     // setDynamicFormData((prev: any) => ({ [newmetaField.key]: newmetaField.value || '', ...prev }));
    //     //     setDynamicFormData((prev: any) => ({
    //     //         ...prev,
    //     //         [newmetaField.key]: { id: uuidv4(), type: source, value: newmetaField.value || null }
    //     //     }));

    //     //     setSource(null);
    //     //     setAddConfirmVisible(false);
    //     //     closeMetaDialog();
    //     // } else {
    //     // }

    // };
    const addNewField = () => {
        if (newmetaField.key.trim() && source) {
            const newId = uuidv4();

            setDynamicFormData((prev: any) => ({
                ...prev,
                [newId]: {
                    key: newmetaField.key.trim(),
                    type: source,
                    value: newmetaField.value || null
                }
            }));

            setMetadata((prev: any) => [{ id: newId, key: newmetaField.key.trim(), type: source, value: newmetaField.value || null }, ...prev]);

            setSource(null);
            setAddConfirmVisible(false);
            closeMetaDialog();
        } else {
            if (!newmetaField.key.trim()) {
                setAddMetaFieldError('Please enter the label name');
            }
            if (!source) {
                setTypeError('Please select the type');
            }
        }
    };

    const closeMetaDialog = () => {
        setMetadataopen(false);
        setNewMetaField({ key: '', value: '' });
        setAddMetaFieldError('');
        setTypeError('');
    };

    const openDialog = (mode: 'view' | 'add') => {
        setDialogState({ visible: true, mode });
    };

    const closeDialog = () => {
        setDialogState({ visible: false, mode: 'view' });
    };

    const navigateToFullTextsearch = () => {
        router.push('/idms/documents/search');
    };

    const convertToTreeData1 = (nodes: any) => {
        const leaf = (node: any) => {
            // If it's a folder, check the sub folder count
            if (node?.entity_type === 'folder') {
                return node?.sub_folder_count === 0; // True if no subfolders, false if subfolders exist
            }

            return false; // Default case (in case other conditions don't apply)
        };

        return nodes.map((node: any) => {
            const children = node?.sub_folder ? convertToTreeData1(node?.sub_folder) : [];
            const files = node?.files
                ? node?.files.map((file: any) => ({
                      key: file.id,
                      label: file.folder_name,
                      icon: null,
                      data: file,
                      leaf: leaf(node) // Files (including documents) should always show an expand icon
                  }))
                : [];

            // Handle documents with pages
            const pages = node?.pages
                ? node?.pages.map((page: any) => ({
                      key: page.id,
                      label: page.page_name,
                      icon: null,
                      data: page,
                      leaf: true // Pages should not have an expand icon
                  }))
                : [];

            return {
                key: node.id,
                label: node.folder_name || node.page_name, // Use folder or page name
                icon: null,
                children: [...children, ...files, ...pages], // Include pages in children
                data: node,
                // leaf: (node?.entity_type === 'folder' && node?.sub_folder_count === 0) || node?.folder_path?.split('/')[0] === 'Temp'
                leaf: leaf(node)
            };
        });
    };

    // const convertTreeDataToRelatedFiles = (nodes: any) => {
    //     if (!nodes || nodes.length === 0) return [];

    //     return nodes.map((node: any) => {
    //         const children = node?.sub_folder ? convertToTreeData1(node?.sub_folder) : [];
    //         const files = node?.files
    //             ? node?.files.map((file: any) => ({
    //                   key: file.id,
    //                   label: file.folder_name,
    //                   icon: null,
    //                   data: file,
    //                   leaf: false
    //               }))
    //             : [];

    //         const pages = node?.pages
    //             ? node?.pages.map((page: any) => ({
    //                   key: page.id,
    //                   label: page.page_name,
    //                   icon: null,
    //                   data: page,
    //                   leaf: true
    //               }))
    //             : [];

    //         // Construct root node first and then append children
    //         return {
    //             key: node.id,
    //             label: node.folder_name || node.page_name,
    //             icon: null,
    //             data: node,
    //             children: [
    //                 {
    //                     key: `${node.id}-root`,
    //                     label: node.folder_name || node.page_name, // Current folder as root
    //                     icon: null,
    //                     data: node,
    //                     children: [...children, ...files, ...pages], // Append children to root
    //                     leaf: false
    //                 }
    //             ],
    //             leaf: (node?.entity_type === 'folder' && node?.sub_folder_count === 0) || node?.folder_path?.split('/')[0] === 'Temp'
    //         };
    //     });
    // };

    const findNodeByKey = (key: string, nodes: any[]): any | null => {
        for (const node of nodes) {
            if (node.key === key) {
                return node; // Return the node if the key matches
            }
            if (node.children) {
                const found = findNodeByKey(key, node.children); // Search in children
                if (found) {
                    return found; // Return the found node
                }
            }
        }
        return null; // Return null if no node matches the key
    };

    const findNodeByKeyPanel = (tree: any[], key: string): any | null => {
        for (const node of tree) {
            if (node.index === key) {
                return node;
            }
            if (node.children?.length) {
                const found = findNodeByKeyPanel(node.children, key);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    };

    const handlePropertiesChange = (key: any, value: any) => {
        setPropertiesDynamicFormData((prevData: any) => ({
            ...prevData,
            [key]: value // Update the value for the specific key
        }));
        setErrors((prev: any) => ({
            ...prev,
            [key]: ''
        }));
    };
    // const handleChange = (key: any, value: any) => {
    //     setDynamicFormData((prevData: any) => ({
    //         ...prevData,
    //         [key]: value // Update the value for the specific key
    //     }));
    // };
    const handleChange = (id: string, newValue: any) => {
        setDynamicFormData((prev: any) => ({
            ...prev,
            [id]: {
                ...prev[id],
                value: newValue
            }
        }));
    };
    const findNodeByIdInitial = (nodes: any[], id: string): any | null => {
        for (const node of nodes) {
            if (node.key === id) return node;
            const foundChild = findNodeByIdInitial(node.children || [], id);
            if (foundChild) return foundChild;
        }
        return null;
    };
    const findNodeByIdMove = (nodes: any[], id: string): any | null => {
        for (const node of nodes) {
            if (node.key === id) return node;
            const foundChild = findNodeByIdInitial(node.children || [], id);
            if (foundChild) return foundChild;
        }
        return {};
    };

    const findNodeById = (nodes: any[], id: string): any | null => {
        for (const node of nodes) {
            if (node.id === id) return node;
            const foundChild = findNodeById(node.children || [], id);
            if (foundChild) return foundChild;
        }
        return null;
    };

    const updateNodeInTree = (nodes: any[], key: string, updatedNode: any): any[] => {
        return nodes.map((node) => {
            if (node.key === key) {
                // If this is the node to update, replace it with the updated node
                return { ...updatedNode };
            }
            if (node.children) {
                // Recursively update child nodes
                return {
                    ...node,
                    children: updateNodeInTree(node.children, key, updatedNode)
                };
            }
            return node;
        });
    };

    const fetchNextLevelData = async (folderId: string, level?: number) => {
        setisLoading(true);
        try {
            const response = await commonService.getServices(`/folder/${folderId}`);
            setisLoading(false);

            return response?.data?.sub_folder || [];
        } catch (err) {
            console.error('Error fetching next level data:', err);
            setisLoading(false);

            return [];
        }
    };

    const fetchNextLevelDataWithoutLoader = async (folderId: string, level?: number) => {
        // setisLoading(true);
        try {
            const response = await commonService.getServices(`/folder/${folderId}`);
            // setisLoading(false);
            setFreezeTree(response?.data?.is_freezed);

            return response?.data?.sub_folder || [];
        } catch (err) {
            console.error('Error fetching next level data:', err);
            // setisLoading(false);

            return [];
        }
    };

    const fetchOriginalData = async (folderId: string, level?: number) => {
        try {
            const response = await commonService.getServices(`/folder/${folderId}`);
            return response?.data || [];
        } catch (err) {
            console.error('Error fetching next level data:', err);
            return [];
        }
    };

    const updateNodeChildren = (nodes: any[], nodeId: string, newChildren: any[]): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                return {
                    ...node,
                    children: [...(node.children || []), ...newChildren]
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateNodeChildren(node.children, nodeId, newChildren)
                };
            }
            return node;
        });
    };

    const updateTreeNodeChildren = (nodes: any[], nodeId: string, newChildren: any[]): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                return {
                    ...node,
                    children: [...(node.children || []), ...newChildren]
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateTreeNodeChildren(node.children, nodeId, newChildren)
                };
            }
            return node;
        });
    };

    const replaceTreeNodeChildren = (nodes: any[], nodeId: string, newChildren: any[]): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                return {
                    ...node,
                    children: newChildren
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: replaceTreeNodeChildren(node.children, nodeId, newChildren)
                };
            }
            return node;
        });
    };

    const rebuildTreeWithoutLoader: any = async (parentId: string, expandedKeys: Record<string, boolean>, parentNode?: any) => {
        try {
            // Fetch the next level of data for the current folder
            const nextLevelData = await fetchNextLevelDataWithoutLoader(parentId);

            const convertedChildren = convertToTreeData1(nextLevelData);
            const filteredChildren = await removeNoViewNodes(convertedChildren);

            const rebuiltChildren = await Promise.all(
                filteredChildren.map(async (child: any) => {
                    if (child.data?.entity_type === 'document') {
                        // Fetch splitted pages if the node is a document
                        if (expandedKeys[child.key]) {
                            try {
                                const res = await commonService.getServiceWithParams(`/marked-page/document/${child.data.id}`, {});
                                const pages = res?.data || [];
                                const convertedPages = pages.map((page: any) => ({
                                    key: page.id,
                                    label: page.page_name,
                                    color: page.page_mark?.marker_color,
                                    icon: null,
                                    data: { ...page, entity_type: 'document' },
                                    leaf: true,
                                    parent_id: child.data.id
                                }));
                                return { ...child, children: convertedPages };
                            } catch (error) {
                                console.error(`Error fetching pages for document ${child.key}:`, error);
                            }
                        }
                    } else if (expandedKeys[child.key] && child.data?.sub_folder_count > 0) {
                        // Recursively fetch and rebuild child nodes
                        const rebuiltSubtree = await rebuildTreeWithoutLoader(child.key, expandedKeys, child);
                        return { ...child, children: rebuiltSubtree.children || rebuiltSubtree };
                    }
                    return child; // Return the child as is if not expanded or no subfolders
                })
            );

            // Include the parent node if provided, wrapping the rebuilt children
            if (parentNode) {
                return { ...parentNode, children: rebuiltChildren };
            }

            return rebuiltChildren;
        } catch (error) {
            console.error('Error rebuilding tree for parent:', parentId, error);
            throw error;
        }
    };

    const findFolderByKey = (tree: any[], targetKey: string): any | null => {
        for (const node of tree) {
            if (String(node.key) === String(targetKey)) {
                return node; // Directly return the matching node
            }

            if (node.children?.length) {
                const foundNode = findFolderByKey([node.children], targetKey);
                if (foundNode) {
                    return foundNode;
                }
            }
        }
        // }
        return null; // Return null if not found
    };

    const updateCurrentFolder = (currentFolder: any, reconstructedTree: any[]): any => {
        const updatedFolder = findFolderByKey(reconstructedTree, currentFolder.key);

        if (!updatedFolder) {
            console.error('Updated Folder not found in reconstructed tree.');
            return currentFolder; // Return original if not found
        }

        return updatedFolder;
    };

    const updateTreeDataSync = (currentFolder: any) => {
        const updatedTreeData = treeData.map((rootNode: any) => {
            if (rootNode.key === currentFolder.key) {
                return currentFolder;
            }
            return rootNode;
        });

        return updatedTreeData;
    };

    const updatePanelData = (panelData: any[], reconstructedTree: any[]): any => {
        const updatedPanelData = panelData.map((panelDataItem: any) => {
            const updatedPanelItem = findFolderByKey(reconstructedTree, panelDataItem.key);
            if (updatedPanelItem) {
                return updatedPanelItem;
            }
            return panelDataItem;
        });

        return updatedPanelData;
    };

    const handleSync = async () => {
        setisLoading(true);
        getprofile();
        try {
            const reconstructedTreePromises = treeData.map((rootNode: any) => rebuildTreeWithoutLoader(rootNode.key, expandedKeys, rootNode));
            let reconstructedTrees = await Promise.all(reconstructedTreePromises);
            reconstructedTrees = reconstructedTrees.map((tree) => {
                if (tree.label?.startsWith('Temp') && Array.isArray(tree.children)) {
                    return {
                        ...tree,
                        children: [...tree.children].reverse()
                    };
                }
                return tree;
            });
            const updatedCurrentFolder = updateCurrentFolder(currentFolder, reconstructedTrees);
            setTreeData(reconstructedTrees);
            const updatedPanelData = updatePanelData(panelData, reconstructedTrees);

            setPanelData(updatedPanelData);
            setCurrentFolder(updatedCurrentFolder);
            showSuccess('Tree synced successfully');
        } catch (error) {
            console.error('Error during tree refresh:', error);
            showError('Failed to refresh tree. Please try again.');
        } finally {
            setisLoading(false);
        }
    };
    const handleSyncWithoutToaster = async () => {
        setisLoading(true);
        getprofile();
        try {
            const reconstructedTreePromises = treeData.map((rootNode: any) => rebuildTreeWithoutLoader(rootNode.key, expandedKeys, rootNode));
            let reconstructedTrees = await Promise.all(reconstructedTreePromises);
            reconstructedTrees = reconstructedTrees.map((tree) => {
                if (tree.label?.startsWith('Temp') && Array.isArray(tree.children)) {
                    return {
                        ...tree,
                        children: [...tree.children].reverse()
                    };
                }
                return tree;
            });
            const updatedCurrentFolder = updateCurrentFolder(currentFolder, reconstructedTrees);
            setTreeData(reconstructedTrees);
            const updatedPanelData = updatePanelData(panelData, reconstructedTrees);
            setPanelData(updatedPanelData);
            setCurrentFolder(updatedCurrentFolder);
            // showSuccess('Tree synced successfully');
        } catch (error) {
            console.error('Error during tree refresh:', error);
            showError('Failed to refresh tree. Please try again.');
        } finally {
            setisLoading(false);
        }
    };

    const handlePropertiesUpdateSync = async () => {
        setisLoading(true);
        getprofile();
        try {
            const reconstructedTreePromises = treeData.map((rootNode: any) => rebuildTreeWithoutLoader(rootNode.key, expandedKeys, rootNode));
            const reconstructedTrees = await Promise.all(reconstructedTreePromises);
            const updatedCurrentFolder = updateCurrentFolder(currentFolder, reconstructedTrees);
            setTreeData(reconstructedTrees);
            const updatedPanelData = updatePanelData(panelData, reconstructedTrees);
            setPanelData(updatedPanelData);
            setCurrentFolder(updatedCurrentFolder);
            // showSuccess('Tree synced successfully');
        } catch (error) {
            console.error('Error during tree refresh:', error);
            // showError('Failed to refresh tree. Please try again.');
        } finally {
            setisLoading(false);
        }
    };

    const handlePanelClickRefresh = async (data: any) => {
        setisLoading(true);
        getprofile();
        try {
            let rebuiltCurrentFolder: any = {};

            const reconstructedPanelData = await Promise.all(
                panelData.map(async (panelDataItem: any) => {
                    if (panelDataItem.key === data.key) {
                        let rebuiltPanelDataItem: any = await rebuildTreeWithoutLoader(panelDataItem.key, expandedKeys, panelDataItem);
                        // const rebuiltPanelDataItem = await Promise.all(rebuiltPanelDataItemPromise);
                        if (rebuiltPanelDataItem.label?.startsWith('Temp') && Array.isArray(rebuiltPanelDataItem.children)) {
                            rebuiltPanelDataItem = {
                                ...rebuiltPanelDataItem,
                                children: [...rebuiltPanelDataItem.children].reverse()
                            };
                        }
                        rebuiltCurrentFolder = rebuiltPanelDataItem;
                        return rebuiltPanelDataItem;
                    }
                    return panelDataItem;
                })
            );
            const updateInTreeData = updateTreeDataSync(rebuiltCurrentFolder);
            setTreeData(updateInTreeData);
            setPanelData(reconstructedPanelData);
            setCurrentFolder(rebuiltCurrentFolder);
        } catch (error) {
            console.error('Error during panel data sync');
            showError('Failed to sync panel data');
        } finally {
            setisLoading(false);
        }
    };

    const handlePanelClickRefreshWithoutLoader = async (data: any) => {
        setisLoading(true);
        getprofile();

        try {
            let rebuiltCurrentFolder: any = {};

            if (panelData?.length > 0) {
                const reconstructedPanelData = await Promise.all(
                    panelData.map(async (panelDataItem: any) => {
                        if (panelDataItem.key === data.key) {
                            let rebuiltPanelDataItem: any = await rebuildTreeWithoutLoader(panelDataItem.key, expandedKeys, panelDataItem);
                            if (rebuiltPanelDataItem.label?.startsWith('Temp') && Array.isArray(rebuiltPanelDataItem.children)) {
                                rebuiltPanelDataItem = {
                                    ...rebuiltPanelDataItem,
                                    children: [...rebuiltPanelDataItem.children].reverse()
                                };
                            }
                            rebuiltCurrentFolder = rebuiltPanelDataItem;
                            return rebuiltPanelDataItem;
                        }
                        return panelDataItem;
                    })
                );
                const updateInTreeData = updateTreeDataSync(rebuiltCurrentFolder);
                setTreeData(updateInTreeData);
                setPanelData(reconstructedPanelData);
                setCurrentFolder(rebuiltCurrentFolder);
                return rebuiltCurrentFolder;
            } else {
                const fullNodeFromTree = findNodeByKey(data.key, treeData);
                if (!fullNodeFromTree) {
                    showError('Folder not found in tree');
                    setisLoading(false);
                    return;
                }
                let rebuiltFolder = await rebuildTreeWithoutLoader(data.key, expandedKeys, fullNodeFromTree);

                rebuiltFolder = {
                    ...rebuiltFolder,
                    children: [...rebuiltFolder.children].reverse(),
                    data: {
                        is_root: true
                    }
                };

                const updatedTree = treeData.map((item) => (item.key === rebuiltFolder.key ? rebuiltFolder : item));

                setTreeData(updatedTree);
                setCurrentFolder(rebuiltFolder);
                return rebuiltFolder;
            }
        } catch (error) {
            console.error('Error during panel data sync');
            showError('Failed to sync panel data');
        } finally {
            // setisLoading(false);
        }
    };

    const onNodeExpand2 = async (event: any) => {
        const node = event;

        const getPermission = (permissions: any[]) => {
            if (!Array.isArray(permissions)) {
                console.error('Error: Expected permissions to be an array, got:', permissions);
                return null; // Return null instead of an empty array
            }

            // Find the first permission that ends with ":view"
            const permission = permissions.find((permissionData) => permissionData.permission_name?.endsWith(':view'));

            return permission ? permission.id : null; // Return ID or null
        };

        const hasViewPermission = (view_permission_id: string) => {
            return permissions.some((permission: any) => permission.id === view_permission_id);
        };

        const checkPermission = (permissionName: string, permissionValidation: any[]) => {
            if (!permissionValidation || permissionValidation.length === 0) {
                return true;
            }
            return permissionValidation?.some((group: any) => group.roles?.some((role: any) => role.permissions?.some((permission: any) => permission.permission_name.endsWith(`:${permissionName}`))));
        };

        const checkPermission2 = (permissionName: any) => {
            return permissions?.some((permission: any) => permission.permission_name === permissionName);
        };

        const manual_document_permissions = checkPermission2('view_manual_documents');

        const currentNode = findNodeByIdInitial(currentFolder.children, node.key);
        settreeImportKey(event?.key);
        const permissionValidation = await getPropertiesData(node);

        if (!checkPermission('view', permissionValidation)) {
            showWarning("You don't have the required access");
            return;
        }

        if (currentNode?.data.entity_type === 'document') {
            if (currentNode.children && currentNode.children.length > 0) {
                return;
            }
            try {
                setisLoading(true);
                const res = await commonService.getServiceWithParams(`/marked-page/document/${currentNode.data.id}`, {});
                const pages = res?.data || [];

                const convertedPages = pages.map((page: any) => ({
                    key: page.id,
                    label: page.page_name,
                    color: page.page_mark?.marker_color,
                    icon: null,
                    data: { ...page, entity_type: 'document' },
                    leaf: true,
                    parent_id: currentNode.data.id
                }));

                const updatedCurrentFolder = updateTreeNodeChildren(currentFolder.children, node.key, convertedPages);
                setCurrentFolder({ ...currentFolder, children: updatedCurrentFolder });

                const updatedTreeData = updateTreeNodeChildren(treeData, node.key, convertedPages);
                setTreeData(updatedTreeData);

                const updatedPanelData = updateTreeNodeChildren(panelData, node.key, convertedPages);
                setPanelData(updatedPanelData);
            } catch (error) {
                showError('Error fetching document pages');
            } finally {
                setisLoading(false);
            }
        } else if (currentNode?.data?.sub_folder_count > 0 && currentNode?.children.length === 0) {
            try {
                setisLoading(true);
                // Fetching children
                const additionalChildren = await fetchNextLevelData(currentNode.key);
                let convertedChildren = convertToTreeData1(additionalChildren);

                const filteredChildren = await removeNoViewNodes(convertedChildren);
                filteredChildren.forEach((child) => {
                    if (child.data.entity_type === 'document') {
                        child.leaf = false;
                    }
                });
                // **After filtering children, ensure parent is correctly marked as leaf**
                if (filteredChildren.length === 0) {
                    currentNode.leaf = true;
                }

                // **Update the tree with the processed children (with correct counts)**
                // const updatedCurrentFolder = updateTreeNodeChildren(currentFolder.children, node.key, filteredChildren);
                // **Recalculate sub-folder count for verification**
                // const updatedParentNode = findNodeByIdInitial(currentFolder.children, node.key);
                // if (updatedParentNode) {
                //     updatedParentNode.data.sub_folder_count = filteredChildren.length;
                //     if (updatedParentNode.data.entity_type === "document" && ) {
                //         updatedParentNode.leaf = false;
                //     } else {
                //         updatedParentNode.leaf = filteredChildren.length === 0;
                //     }
                // }

                // setCurrentFolder((prev: any) => ({ ...prev, children: updatedCurrentFolder }));
                setCurrentFolder((prev: any) => ({
                    ...prev,
                    children: updateTreeNodeChildren(prev.children, node.key, filteredChildren)
                }));

                const updatedTreeData = updateTreeNodeChildren(treeData, node.key, filteredChildren);
                setTreeData(updatedTreeData);

                const updatedPanelData = updateTreeNodeChildren(panelData, node.key, filteredChildren);
                setPanelData(updatedPanelData);
            } catch (error) {
                showError('Error fetching subfolders');
            } finally {
                setisLoading(false);
            }
        }
    };

    const hasSubFolders = (node: any) => {
        return node.children?.some((child: any) => child.data?.entity_type === 'folder') || false;
    };

    const hasChildren = (node: any) => {
        return node.children && node.children.length > 0;
    };

    const getAutoExpandedKeys = (nodes: any, keys: Record<string, boolean> = {}) => {
        nodes.forEach((node: any) => {
            if (node.data?.entity_type === 'folder') {
                if (
                    (selectedAutoExpandOption === 'File' && hasSubFolders(node)) || // Expand only folders containing subfolders
                    (selectedAutoExpandOption === 'Folder' && hasChildren(node)) // Expand all folders
                ) {
                    keys[node.key] = true;
                }
                getAutoExpandedKeys(node.children || [], keys);
            }
        });
        return keys;
    };

    useEffect(() => {
        if (bypassAutoExpand) return;

        if (currentFolder) {
            const autoExpandedKeys = getAutoExpandedKeys([currentFolder]);

            // Ensure manually collapsed keys are NOT re-expanded
            Object.keys(manualClosedKeys).forEach((key) => {
                delete autoExpandedKeys[key];
            });

            setExpandedKeys((prevKeys) => ({
                ...autoExpandedKeys,
                ...manualExpandedKeys // Merge manually expanded keys
            }));
        }
    }, [currentFolder]);

    const generateMovedTreeData = (pastedTreeData: any) => {
        let dataRemovedTree: any = pastedTreeData;
        dataRemovedTree = removePreviousChildPreviously(dataRemovedTree, file?.key ? file?.key : file?.id);
        return dataRemovedTree;
    };

    useEffect(() => {
        if (moveData) {
            const convertedChildren = convertToTreeData1([moveData]);
            const parent_id = convertedChildren[0]?.data?.parent?.id;
            if (treeView) {
                const cuttedWholeTreeData = generateMovedTreeData(treeData);
                const pastedWholeTreeData = updateTreeNodeChildren(cuttedWholeTreeData, parent_id, convertedChildren);
                const countUpdatedWholeTreeData = updateSubFolderCount(pastedWholeTreeData, parent_id);
                setTreeData(countUpdatedWholeTreeData);
                const cuttedWholePanelData = generateMovedTreeData(panelData);
                const pastedWholePanelData = updateTreeNodeChildren(cuttedWholePanelData, parent_id, convertedChildren);
                const countUpdatedWHolePanelData = updateSubFolderCount(pastedWholePanelData, parent_id);
                setPanelData(countUpdatedWHolePanelData);

                // updating current folder data
                const cuttedTreeData = generateMovedTreeData(currentFolder.children);
                const pastedTreeData = updateTreeNodeChildren(cuttedTreeData, parent_id, convertedChildren);
                const countUpdatedTreeData = updateSubFolderCount(pastedTreeData, parent_id);
                setCurrentFolder((prev: any) => ({ ...prev, ...currentFolder, children: countUpdatedTreeData }));

                if (currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root) {
                    fetchLatestClaimData();
                }
            } else {
                let selectedNode = findNodeByIdInitial(treeData, file?.data);
                const cuttedTreeData = generateMovedTreeData(treeData);
                const pastedTreeData = updateNodeChildren(cuttedTreeData, parent_id, convertedChildren);
                const countUpdatedTreeData = updateSubFolderCount(pastedTreeData, parent_id);
                setTreeData(countUpdatedTreeData);

                // const cuttedPanelData = generateMovedTreeData(panelData);
                // const pastedPanelData = updateNodeChildren(cuttedPanelData, parent_id, convertedChildren);
                // const countUpdatedPanelData = updateSubFolderCount(pastedPanelData, parent_id);
                // setPanelData(countUpdatedPanelData);

                if (currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root) {
                    fetchLatestClaimData();
                }
                selectedNode = findNodeByIdInitial(countUpdatedTreeData, currentFolder?.key);

                // const result = currentFolder?.children.filter((item: any) => item?.key !== moveData?.id);

                // selectedNode.data.sub_folder_count = selectedNode.data.sub_folder_count + 1;
                setCurrentFolder(selectedNode);
            }
        }
    }, [moveData]);

    useEffect(() => {
        const handleStartLoader = () => setisLoading(true);
        const handleCloseLoader = () => setisLoading(false);

        window.addEventListener('pdfEditorStartLoading', handleStartLoader);
        window.addEventListener('closePdfViewerLoader', handleCloseLoader);

        return () => {
            window.removeEventListener('pdfEditorStartLoading', handleStartLoader);
            window.removeEventListener('closePdfViewerLoader', handleCloseLoader);
        };
    }, []);

    const handleToggle = (e: any) => {
        setExpandedKeys((prevKeys) => {
            const newKeys = { ...prevKeys };

            Object.keys(prevKeys).forEach((key) => {
                if (!e.value[key]) {
                    delete newKeys[key]; // Ensure manually closed folders stay closed
                    setManualClosedKeys((prev) => ({ ...prev, [key]: true })); // Track manually closed folders
                }
            });

            setManualExpandedKeys(e.value); // Store manually expanded state separately

            return { ...newKeys, ...e.value };
        });
    };

    const markChildrenSelected = (children: any[], isSelected: boolean) => {
        const updatedSelection = { ...selectedKey };
        children.forEach((child) => {
            if (isSelected) {
                updatedSelection[child.key] = true; // Mark child as selected
            } else {
                delete updatedSelection[child.key]; // Unselect child if not selected
            }

            // If the child has its own children, recursively mark them
            if (child.children && child.children.length > 0) {
                markChildrenSelected(child.children, isSelected); // Recursively mark nested children
            }
        });

        // Update the selection state after modifying the selected keys
        setSelectedKey({ ...updatedSelection });
    };

    const onNodeExpand3 = async (event: any) => {
        const node = event;
        const currentNode = findNodeByIdInitial(currentFolder.children, node.key);
        settreeImportKey(event?.key);

        if (!currentNode) return;

        // Create a fresh copy of the selectedKey to ensure immutability
        const updatedSelection = { ...selectedKey };

        // Recursive function to mark children and nested children as selected
        const markChildrenSelected = (children: any[], isSelected: boolean) => {
            children.forEach((child) => {
                if (isSelected) {
                    updatedSelection[child.key] = true; // Mark child as selected
                } else {
                    delete updatedSelection[child.key]; // Unselect child if not selected
                }

                // If the child has its own children, recursively mark them
                if (child.children && child.children.length > 0) {
                    markChildrenSelected(child.children, isSelected); // Recursively mark nested children
                }
            });
        };

        // For document-type nodes
        if (currentNode?.data.entity_type === 'document') {
            if (currentNode.children && currentNode.children.length > 0) return; // Already loaded

            try {
                const res = await commonService.getServiceWithParams(`/marked-page/document/${currentNode.data.id}`, {});
                const pages = res?.data || [];

                const convertedPages = pages.map((page: any) => ({
                    key: page.id,
                    label: page.page_name,
                    icon: null,
                    data: { ...page, entity_type: 'document' },
                    leaf: true
                }));

                // Append the pages to the current document node
                const updatedTreeData = updateTreeNodeChildren(currentFolder.children, node.key, convertedPages);

                // Mark new children as selected if the parent is selected
                if (selectedKey[node.key]) {
                    markChildrenSelected(convertedPages, true); // Mark all pages and nested children as selected
                }

                // Update the selectedKey and currentFolder state
                setSelectedKey({ ...updatedSelection });
                setCurrentFolder({ ...currentFolder, children: updatedTreeData });
            } catch (error) {
                showError('Error fetching document pages');
            }
        }
        // For folder-type nodes
        else if (currentNode?.data?.sub_folder_count > 0 && currentNode?.children.length === 0) {
            try {
                const additionalChildren = await fetchNextLevelData(currentNode.key);
                const convertedChildren = convertToTreeData1(additionalChildren);
                const updatedTreeData = updateTreeNodeChildren(currentFolder.children, node.key, convertedChildren);

                // Mark new children as selected if the parent is selected
                if (selectedKey[node.key]) {
                    markChildrenSelected(convertedChildren, true); // Mark all nested children as selected
                }

                // Update the selectedKey and currentFolder state
                setSelectedKey({ ...updatedSelection });
                setCurrentFolder({ ...currentFolder, children: updatedTreeData });
            } catch (error) {
                showError('Error fetching folder data');
            }
        } else {
            // If children are already loaded, recursively select them
            if (selectedKey[node.key]) {
                markChildrenSelected(currentNode.children, true); // Mark children as selected if parent is selected
            }

            // Update the selectedKey
            setSelectedKey({ ...updatedSelection });
        }
    };

    const onChronologicalTreeExpand = async (event: any) => {
        const node = event.node;
        const currentNode = findNodeByIdInitial(chronologicalTreeData, node.key);

        if (currentNode?.data.entity_type === 'document') {
            if (currentNode.children && currentNode.children.length > 0) {
                return;
            }
            try {
                const res = await commonService.getServiceWithParams(`/marked-page/document/${currentNode.data.id}`, {});
                const pages = res?.data || [];

                const convertedPages = pages.map((page: any) => ({
                    key: page.id,
                    label: page.page_name,
                    icon: null,
                    data: { ...page, entity_type: 'document' },
                    leaf: true,
                    parent_id: currentNode.data.id
                }));

                const updatedTreeData = updateTreeNodeChildren(chronologicalTreeData, node.key, convertedPages);
                setChronologicalTreeData(updatedTreeData);
            } catch (error) {
                showError('Error fetching document pages');
            }
        }
    };

    const handleChronologicalView = async () => {
        setChronologicalMode(!chronologicalMode);
        setChronologicalExpandedKeys({});
        setisLoading(true);

        try {
            const res = await commonService.getServices(`/folder/chronological-order/${selectedPanelId}`);
            const allDocs = res.data;

            const filteredDocs: any[] = [];

            for (const file of allDocs) {
                const permissionValidation = await getPropertiesData(file);

                const hasViewPermission = permissionValidation?.some((group: any) => group.roles?.some((role: any) => role.permissions?.some((perm: any) => perm.permission_name.endsWith(':view'))));

                if (hasViewPermission) {
                    filteredDocs.push({
                        key: file.id,
                        label: file.folder_name,
                        icon: null,
                        data: { ...file, entity_type: 'document' },
                        leaf: false
                    });
                }
            }

            setChronologicalTreeData(filteredDocs);
        } catch (err: any) {
            showError(err.message || 'Error fetching chronological view');
        } finally {
            await delay(500);
            setisLoading(false);
        }
    };

    const onSelectionChange = async (event: any) => {
        let selectedNode = findNodeByIdInitial(treeData, event.value);
        if (!selectedNode) {
            console.error('Node not found for id: ', event.value);
            return;
        }
        if (copyOrCutItems?.has(selectedNode.key)) {
            return;
        }

        if (selectedNode?.data?.sub_folder_count > 0 && (!selectedNode.children || selectedNode.children.length === 0)) {
            // Fetch next 2 levels of data
            const additionalChildren = await fetchNextLevelData(selectedNode.key);
            // Convert the additional data into tree format
            const convertedChildren = convertToTreeData1(additionalChildren);
            const filteredChildren = await removeNoViewNodes(convertedChildren);

            // Update treeData with the fetched children
            const updatedTreeData = updateNodeChildren(treeData, selectedNode.key, filteredChildren);
            setTreeData(updatedTreeData); // Trigger re-render

            selectedNode = findNodeByIdInitial(updatedTreeData, event.value);
        } else {
        }

        setCurrentFolder(selectedNode);
        setSelectedKey(event.value);
        // updateBreadcrumbs(selectedNode);
    };

    const updateBreadcrumbs = (node: any) => {
        const path = [];
        let current = node;
        while (current) {
            path.unshift({
                label: current.label,
                id: current.key,
                command: () => onSelectionChange({ value: current.key })
            });
            current = findNodeById(treeData, current.key);
        }
        setBreadcrumbItems(path);
    };

    const convertToOptions = (options: any) => {
        return options.map((item: any) => ({
            value: item.value,
            label: item.value
        }));
    };

    const removeNoViewNodes = async (tree: any[]) => {
        // Function to fetch permissions based on node ID

        const getPermission = (permissions: any[]) => {
            if (!Array.isArray(permissions)) {
                console.error('Error: Expected permissions to be an array, got:', permissions);
                return null; // Return null instead of an empty array
            }

            // Find the first permission that ends with ":view"
            const permission = permissions.find((permissionData) => permissionData.permission_name?.endsWith(':view'));

            return permission ? permission.id : null; // Return ID or null
        };

        const hasViewPermission = (view_permission_id: string) => {
            return folderPermissions.some((permission: any) => permission.id === view_permission_id);
        };

        const manual_document_permissions = checkPermission('view_manual_documents');

        // Recursive function to filter tree nodes
        const filterTree = async (nodes: any[]) => {
            const filteredNodes: any[] = [];

            for (const node of nodes) {
                const { entity_setting, is_manual, entity_type, folder_path } = node.data || {};

                let includeNode = true;
                let children: any[] = [];
                let removedChildCount = 0;

                // Check if node has view permission
                if (entity_setting?.permissions) {
                    const view_permission_id: any = getPermission(entity_setting.permissions);

                    if (view_permission_id && !hasViewPermission(view_permission_id)) {
                        includeNode = false;
                    }
                }

                // If children exist, process them
                if (node.children && node.children.length > 0) {
                    const filteredChildren = await filterTree(node.children);
                    removedChildCount = node.children.length - filteredChildren.length;
                    children = filteredChildren;
                }

                if (is_manual && !manual_document_permissions) {
                    includeNode = false;
                }

                let updatedNode = {
                    ...node,
                    data: { ...node.data },
                    children: [...children]
                };

                // If no children but sub_folder_count > 0, fetch next level and update sub_folder_count
                if (children.length === 0 && node.data.sub_folder_count > 0) {
                    const fetchedData = await fetchNextLevelDataWithoutLoader(node.key);
                    const fetchedChildren = convertToTreeData1(fetchedData); // Convert to tree format

                    // Check permission of fetched children
                    const validFetchedChildren = [];
                    for (const child of fetchedChildren) {
                        const { entity_setting, is_manual } = child.data || {};
                        let childHasPermission = true;
                        if (entity_setting?.permissions) {
                            const child_view_permission_id: any = getPermission(entity_setting.permissions);
                            childHasPermission = hasViewPermission(child_view_permission_id);
                        }

                        // Check manual document permissions
                        if (is_manual && !manual_document_permissions) {
                            childHasPermission = false;
                        }

                        if (childHasPermission) {
                            validFetchedChildren.push(child);
                        }
                    }
                    // Update sub_folder_count based on valid fetched children
                    updatedNode = {
                        ...updatedNode,
                        data: {
                            ...updatedNode.data,
                            sub_folder_count: validFetchedChildren.length
                        }
                    };
                }

                // Update sub_folder_count if children were removed due to permission issues
                if (removedChildCount > 0) {
                    updatedNode.data.sub_folder_count = Math.max(0, (updatedNode.data.sub_folder_count || 0) - removedChildCount);
                }

                if (entity_type === 'document' && folder_path && !folder_path.includes('Temp')) {
                    updatedNode.leaf = false;
                } else if (updatedNode.data.sub_folder_count === 0 && children.length === 0) {
                    updatedNode.leaf = true;
                }

                if (includeNode || children.length > 0) {
                    filteredNodes.push(updatedNode);
                }
            }

            return filteredNodes;
        };

        return await filterTree(tree);
    };

    useEffect(() => {
        setForceLoader(true); // Show the loader immediately
        setTimeout(() => setForceLoader(false), 3000); // Simulate a delay of 3 seconds
    }, []);

    const fetchLatestClaimData = async () => {
        if (selectedFileProgress?.file_number) return;
        setIsFetchLoading(true);
        if (!currentFolder) {
            setSkeletenLoading(true);
        }
        setSkeletenLoadingListData(true);
        const body = {
            filter: {
                // is_temp: isTemp
            }
        };
        commonService
            .postServiceWithParams('/folder/list/', body, {
                per_page: perPage,
                page: page,
                sort_order: 'desc',
                sort_by: 'updated_at',
                search: searchData || ''
            })
            .then(async (res) => {
                let latestClaimData: any;
                let initialFolder: any;
                if (!checkPermission('view_temp')) {
                    latestClaimData = res?.data?.results?.filter((item: any) => !item?.folder_name?.startsWith('Temp'));
                } else {
                    latestClaimData = res?.data?.results;
                }
                setTotalrecords(res?.data?.pagination?.total);
                if (latestClaimData && latestClaimData.length > 0) {
                    const initialTreeData = convertToTreeData1(latestClaimData); // Convert latest claim data to tree structure
                    removeNoViewNodes(initialTreeData) // Remove nodes without view permission
                        .then(async (filteredTree) => {
                            // Now, filteredTree contains the tree with nodes having the ':view' permission
                            const mergedTreeData = [
                                ...treeData.filter((item) => !initialTreeData.some((newItem: { key: any }) => newItem.key === item.key)), // Keep existing items not in newTreeData
                                ...filteredTree // Add the filtered tree data
                            ];

                            setTreeData(mergedTreeData); // Update the tree data
                            setListData(filteredTree); // Set the filtered list data
                            // Set the first item as current folder if no search data
                            let tasksTreedata: any;

                            if (selectedTasks) {
                                tasksTreedata = convertToTreeData1(selectedTasks);
                                initialFolder = tasksTreedata[0];
                                const selectedFolderIdLastIndex = selectedfolderId.length - 1;
                                setCurrentFolder(initialFolder);
                                setSelectedKey(initialFolder?.key);
                                setSelectedListKey(initialFolder?.key);
                                await handleAdvancedSearchResult(selectedTasks, 'tasksopen', initialFolder);
                                await Promise.all(
                                    selectedfolderId?.map((item: any, index: any) => {
                                        return selectedTasksOpen(item, index === selectedFolderIdLastIndex, initialFolder);
                                    })
                                );
                                dispatch(setSelectedFoldersDetails(null));
                                dispatch(setSelectedTasks(null));
                                setIsListVisible(false);
                                // setIsFetchLoading(false);
                                setSkeletenLoading(false);
                                setSkeletenLoadingListData(false);
                                return;
                            }
                            initialFolder = filteredTree[0];
                            if (panelData?.length === 0) {
                                setActiveKey(initialFolder?.key);
                                setPandelData(initialFolder?.key);
                                setFreezeTree(initialFolder?.data?.is_freezed);
                            }

                            if (!searchData) {
                                setCurrentFolder(initialFolder);
                                getBasicInfo(initialFolder);
                                setSelectedKey(initialFolder?.key);
                                setBreadcrumbs([{ label: initialFolder?.label, key: initialFolder?.key }]);
                                setSelectedListKey(initialFolder?.key); // This should only execute for `isTemp === true`
                                setSearchData('');
                            } else {
                                if (panelData?.length === 0) {
                                    setCurrentFolder(null);
                                }
                            }
                            setSkeletenLoading(false);
                            setSkeletenLoadingListData(false);
                            setIsListVisible(true);
                        })
                        .catch((error) => {
                            console.error('Error filtering tree data:', error);
                            setIsFetchLoading(false);
                            setSkeletenLoading(false);
                            setSkeletenLoadingListData(false);
                        });
                } else {
                    if (searchData.length > 0) {
                        setSearchError('No claim found');
                    }
                    if (searchData && listData[0]?.label?.startsWith('Temp')) {
                        setSelectedListKey(listData[0].key);
                    }
                    if (!currentFolder) {
                        setIsListVisible(false);
                    } else {
                        setSelectedListKey(listData[0].key);
                    }
                    setSkeletenLoading(false);
                    setSkeletenLoadingListData(false);
                }

                setIsFetchLoading(false);
            })
            .catch((error) => {
                console.error('Error fetching folder data:', error);
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error in fetching data',
                    detail: error.message,
                    life: 3000
                });
                setIsFetchLoading(false);
                setSkeletenLoading(false);
                setSkeletenLoadingListData(false);
            });
    };

    // useEffect(() => {
    //     commonService
    //         .getServices(`/groups/user/${userId}`)
    //         .then((res) => {
    //             const groups = res?.data || [];

    //             const combinedPermissions = groups
    //                 .flatMap((group: any) => group.roles || [])
    //                 .flatMap((role: any) => role.permissions || [])
    //                 .reduce((unique: any[], permission: any) => {
    //                     if (!unique.some((p: any) => p.id === permission.id)) {
    //                         unique.push(permission);
    //                     }
    //                     return unique;
    //                 }, []);

    //             setFolderPermissions(combinedPermissions);
    //             setPermissionsLoaded(true);
    //         })
    //         .catch((err) => {
    //             showError(err?.message);
    //         });
    // }, []);

    // useEffect(() => {
    //     if (permissionsLoaded) {
    //         fetchLatestClaimData();
    //     }
    // }, [permissionsLoaded, search, allPanelCloseChange]);

    const fetchClaimByClaimNumber = async (claimNumber: string) => {
        setIsFetchLoading(true);
        setSkeletenLoading(true);
        setSkeletenLoadingListData(true);
        setBypassAutoExpand(true);
        try {
            const body = { filter: {} };

            const res = await commonService.postServiceWithParams('/folder/list/', body, {
                per_page: perPage,
                page: 1,
                sort_order: 'desc',
                sort_by: 'created_at',
                search: claimNumber
            });

            let matchedClaimData = res?.data?.results || [];

            if (!checkPermission('view_temp')) {
                matchedClaimData = matchedClaimData.filter((item: any) => !item?.folder_name?.startsWith('Temp'));
            }

            if (matchedClaimData.length === 0) {
                setSearchError('No claim found');
                setIsFetchLoading(false);
                return;
            }
            const rootId = matchedClaimData[0].id;
            const matchedTempId = selectedFileProgress?.temp_id;

            const treeRes = await commonService.getServices(`/folder/${rootId}/full-tree`);
            const expandedTreeData = convertToTreeData1([treeRes.data]);
            // const expandedRoot = expandedTreeData[0];
            const filteredTree = await removeNoViewNodes(expandedTreeData);
            const expandedRoot = filteredTree[0];

            commonService
                .getServices(`/folder/list-file-marks/${rootId}`)
                .then((res) => {
                    setFileMarks(res.data);
                })
                .catch((error) => {
                    showError(error.message);
                });

            commonService
                .getServices(`/folder/basic-info/${treeRes?.data?.id}`)
                .then((res) => {
                    setBasicInfo(res?.data);
                })
                .catch((err) => {});

            setClaimNo(treeRes?.data?.folder_name);

            // --- Find node by temp_id ---
            let matchedNode: any = null;
            let parentKeys: string[] = [];

            const findNodeByTempId = (node: any, path: string[] = []): boolean => {
                if (node.data?.temp_id && node.data.temp_id === matchedTempId) {
                    matchedNode = node;
                    parentKeys = path;
                    return true;
                }

                if (node.children) {
                    for (const child of node.children) {
                        if (findNodeByTempId(child, [...path, node.key])) {
                            return true;
                        }
                    }
                }
                return false;
            };

            findNodeByTempId(expandedRoot);

            // setTreeData((prev: any) =>
            //     {
            //
            //        return prev.map((tree: any) => (tree.key === expandedRoot.key ? expandedRoot : tree))
            //     }
            // );

            setTreeData([expandedRoot]);

            ensurePanelTreeInitialized(expandedRoot.key, expandedRoot);

            const filebarOpen = navigatoroptions?.filebar_open;
            let mergedPanelData: any[] = [];

            if (filebarOpen === 'open_new_at_the_bottom') {
                mergedPanelData = [...(panelData || []).filter((item: any) => item.key !== expandedRoot.key), expandedRoot];
            } else {
                mergedPanelData = [expandedRoot, ...(panelData || []).filter((item: any) => item.key !== expandedRoot.key)];
            }

            setPanelData(mergedPanelData);

            setExpandedKeys((prev) => {
                const next = { ...prev };
                parentKeys.forEach((key) => {
                    next[key] = true;
                });
                return next;
            });

            if (matchedNode) {
                setSelectedKey({ [matchedNode.key]: true });
                setSelectedListKey(matchedNode.key);
            } else {
                showInfo('Selected file has been moved from this location');
            }

            setCurrentFolder(expandedRoot);
            setSelectedPanelId(expandedRoot.key);
            setActiveKey(expandedRoot.key);
            setIsListVisible(false);

            if (matchedNode?.data?.is_locked && matchedNode?.data?.locked_by?.id !== userId) {
                showInfo('Selected file is locked by another user');
                setisLoading(false);
                return;
            }

            // --- Open PDF if matchedNode is a document ---
            if (matchedNode?.data?.entity_type === 'document') {
                const pdfTimerId = uuidv4();
                const parentNode = findNodeByKey(matchedNode.parent_id, expandedRoot.children);
                // const fullPath = matchedNode.data.page_number
                //     ? `${sambaUrl}${matchedNode.data.folder_path}?page_number=${matchedNode.data.page_number}&user_id=${userdata?.id}&timer_id=${pdfTimerId}&temp_id=${matchedNode.data?.temp_id}`
                //     : `${sambaUrl}${matchedNode.data.folder_path}?user_id=${userdata?.id}&timer_id=${pdfTimerId}&temp_id=${matchedNode.data?.temp_id}&doc_id=${matchedNode?.data?.id}&display_name=${matchedNode?.data?.display_folder_name}&date_time=${convertDateFormat(matchedNode?.data?.created_at)}&account_name=${userdata?.account_name}`;

                // const is_freeze = matchedNode?.data?.is_locked && matchedNode?.data?.locked_by?.id !== userdata?.id;

                const fullPath = !matchedNode?.data.page_number
                    ? matchedNode?.data?.annotations_document_path
                        ? `${sambaUrl}${matchedNode?.data?.annotations_document_path}?user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${matchedNode?.data?.id}&display_name=${
                              matchedNode?.data?.display_folder_name
                          }&date_time=${convertDateFormat(matchedNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${expandedRoot?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                              matchedNode?.data?.temp_id
                          }`
                        : matchedNode?.data?.redact_document_path
                        ? `${sambaUrl}${matchedNode?.data?.redact_document_path}?user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${matchedNode?.data?.id}&display_name=${
                              matchedNode?.data?.display_folder_name
                          }&date_time=${convertDateFormat(matchedNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${expandedRoot?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                              matchedNode?.data?.temp_id
                          }`
                        : `${sambaUrl}${matchedNode?.data?.folder_path}?user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${matchedNode?.data?.id}&display_name=${
                              matchedNode?.data?.display_folder_name
                          }&date_time=${convertDateFormat(matchedNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${expandedRoot?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                              matchedNode?.data?.temp_id
                          }`
                    : parentNode.data.annotations_document_path
                    ? `${sambaUrl}${parentNode.data.annotations_document_path}?page_number=${matchedNode?.data?.page_number}&user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${parentNode?.data?.id}&display_name=${
                          parentNode?.data?.display_folder_name
                      }&date_time=${convertDateFormat(parentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${expandedRoot?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                          parentNode?.data?.temp_id
                      }`
                    : parentNode.data.redact_document_path
                    ? `${sambaUrl}${parentNode.data.redact_document_path}?page_number=${matchedNode?.data?.page_number}&user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${parentNode?.data?.id}&display_name=${
                          parentNode?.data?.display_folder_name
                      }&date_time=${convertDateFormat(parentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${expandedRoot?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                          parentNode?.data?.temp_id
                      }`
                    : `${sambaUrl}${parentNode.data.folder_path}?page_number=${matchedNode?.data?.page_number}&user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${parentNode?.data?.id}&display_name=${
                          parentNode?.data?.display_folder_name
                      }&date_time=${convertDateFormat(parentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${expandedRoot?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                          parentNode?.data?.temp_id
                      }`;
                setPdfUrl(fullPath);

                await sendTimeToPDFEditor(matchedNode.data, parentNode, pdfTimerId, fullPath);
                try {
                    openPdfEditor(fullPath);
                    localStorage.setItem('pdfEditorLoading', 'true');
                    window.dispatchEvent(new Event('pdfEditorStartLoading'));
                } catch (error) {
                    console.error('Error opening PDF:', error);
                    showInfo('Unable to open PDF viewer. Please make sure the IDMS PDF Editor is installed.');
                }
            }
        } catch (err: any) {
            console.error('Error in fetchClaimByClaimNumber:', err);
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: err.message || 'Something went wrong',
                life: 3000
            });
        } finally {
            setSkeletenLoading(false);
            setIsFetchLoading(false);
            setSkeletenLoadingListData(false);
        }
    };

    // useEffect(() => {
    //     if (selectedFileProgress?.file_number) {
    //         fetchClaimByClaimNumber(selectedFileProgress.file_number);
    //         dispatch(setSelectedFileProgress(null));
    //     }
    // }, [selectedFileProgress]);

    // combined useEffect for fileProgress and normal fetchLatestClaimData
    useEffect(() => {
        if (!permissionsLoaded) return;

        if (selectedFileProgress?.file_number) {
            fetchClaimByClaimNumber(selectedFileProgress.file_number).then(() => {
                dispatch(setSelectedFileProgress(null));
            });
        } else {
            fetchLatestClaimData();
        }
    }, [permissionsLoaded, search, allPanelCloseChange]);

    const handleAdvancedSearchResult = async (searchResult: any, action?: any, initialFolder?: any) => {
        let folderToUse = initialFolder;

        setPanelData([]);
        if (searchResult && searchResult.length > 0) {
            setFreezeTree(searchResult?.[0]?.is_freezed);
            let initialTreeData = convertToTreeData1(searchResult);
            initialTreeData = await removeNoViewNodes(initialTreeData);
            const initializedTreeData = initialTreeData.map((item: any) => {
                ensurePanelTreeInitialized(item.key, item);
                return {
                    ...item,
                    children: item.children
                };
            });

            const collectKeysToRemove = (nodes: any[], keysToRemove: Set<string>) => {
                nodes.forEach((node) => {
                    keysToRemove.add(node.key);
                    if (node.children && node.children.length > 0) {
                        collectKeysToRemove(node.children, keysToRemove); // Recursive call for children
                    }
                });
            };

            const keysToRemove = new Set<string>();

            initializedTreeData.forEach((newTreeNode: any) => {
                const existingTreeNode = treeData.find((treeNode: any) => treeNode.key === newTreeNode.key);

                if (existingTreeNode) {
                    collectKeysToRemove([existingTreeNode], keysToRemove);
                }
            });

            setExpandedKeys((prevExpandedKeys: any) => {
                const updatedExpandedKeys = { ...prevExpandedKeys };
                keysToRemove.forEach((key) => {
                    delete updatedExpandedKeys[key];
                });
                return updatedExpandedKeys;
            });

            setManualExpandedKeys((prevManualExpandedKeys: any) => {
                const updatedManualExpandedKeys = { ...prevManualExpandedKeys };
                keysToRemove.forEach((key) => {
                    delete updatedManualExpandedKeys[key];
                });
                return updatedManualExpandedKeys;
            });

            setTreeData((prevTreeData: any) => {
                const mergedTreeData = [...prevTreeData.filter((item: any) => !initialTreeData.some((newItem: any) => newItem.key === item.key)), ...initialTreeData];
                return mergedTreeData;
            });

            const panelId: string = selectedPanelId || initializedTreeData[0]?.key || '';

            const filebarOpen = navigatoroptions?.filebar_open;

            let mergedPanelData: any[] = [];

            if (filebarOpen === 'open_new_at_the_bottom') {
                mergedPanelData = [...(panelData || []).filter((item: any) => !initializedTreeData.some((newItem: any) => newItem.key === item.key)), ...initializedTreeData];
            } else {
                mergedPanelData = [...initializedTreeData, ...(panelData || []).filter((item: any) => !initializedTreeData.some((newItem: any) => newItem.key === item.key))];
            }

            setPanelData(mergedPanelData);

            if (!folderToUse && mergedPanelData.length > 0) {
                folderToUse = {
                    id: mergedPanelData[0]?.key,
                    ...mergedPanelData[0]?.data
                };
            }

            if (mergedPanelData.length > 0) {
                const firstPanel = mergedPanelData[0];
                setSelectedPanelId(firstPanel.key);
                // if (action !== 'tasksopen') {
                onPanelClick(firstPanel.key, firstPanel);
                // }
            }

            setListData([]);
            setIsListVisible(false);
        }
    };

    // useEffect(() => {
    //     setLayoutState((prevLayoutState) => ({
    //         ...prevLayoutState,
    //         staticMenuDesktopInactive: true
    //     }));
    //     return () => {
    //         setLayoutState((prevLayoutState) => ({
    //             ...prevLayoutState,
    //             staticMenuDesktopInactive: false
    //         }));
    //     };
    // }, [setLayoutState]);

    const handleCreateNewFolder = async () => {
        const maxLength = 50;
        if (!folderNameOptions) return;
        // Check if the folder name is empty
        if (claimantName?.length < 0) {
            setError('Claimant name is required.');
            return;
        }

        // Check if the folder name is empty
        if (claimantName && claimantName?.length === 0) {
            setError('Claimant name is required.');
            return;
        }

        // Check if the folder name exceeds 50 characters
        if (claimantName?.length > maxLength) {
            setError(`Claimant name cannot exceed ${maxLength} characters.`);
            return;
        }

        // Allow only alphanumeric characters
        const alphanumericRegex = /^[a-zA-Z0-9 _-]+$/;
        if (claimantName?.length > 0 && !alphanumericRegex.test(claimantName)) {
            setError('Claimant name can only contain letters and numbers.');
            return;
        }
        const requestBody = {
            parent_id: treeView ? treeimportkey : currentFolder.key,
            folder_name: claimantName?.length > 0 ? selectedFolderName.name + '-' + claimantName : selectedFolderName.name,
            entity_type: 'folder',
            structure: selectedFolderName.id
        };
        setisLoading(true);
        commonService
            .postService(`/folder/manual-folder`, requestBody)
            .then((res: any) => {
                showSuccess(res?.message);
                setisLoading(false);
                setnewFolderPopup(false);
                const convertedChildren = convertToTreeData1(res?.data);
                const parent_id = convertedChildren[0]?.data?.parent?.id;

                if (treeView) {
                    // updating current folder data
                    const updatedTreeData = updateTreeNodeChildren(currentFolder.children, parent_id, convertedChildren);
                    const countUpdatedTreeData = updateSubFolderCount(updatedTreeData, parent_id);
                    setCurrentFolder((prev: any) => ({ ...prev, ...currentFolder, children: countUpdatedTreeData }));
                    setFolderNameOptions([]);
                    setSelectedFolderName({ id: '', name: '' });
                    setClaimantName('');
                    setNewFolderName('');
                } else {
                    let selectedNode = findNodeByIdInitial(treeData, parent_id);

                    const updatedTreeData = updateNodeChildren(treeData, parent_id, convertedChildren);
                    const countUpdatedTreeData = updateSubFolderCount(updatedTreeData, parent_id);
                    setTreeData(countUpdatedTreeData);

                    const updatedPanelData = updateNodeChildren(panelData, parent_id, convertedChildren);
                    const countUpdatedPanelData = updateSubFolderCount(updatedPanelData, parent_id);
                    setPanelData(countUpdatedPanelData);

                    selectedNode = findNodeByIdInitial(updatedTreeData, parent_id);
                    selectedNode.data.sub_folder_count = selectedNode.data.sub_folder_count + 1;
                    setCurrentFolder(selectedNode);

                    setClaimantName('');
                    setSelectedFolderName({ id: '', name: '' });
                    setFolderNameOptions([]);
                    setNewFolderName('');
                }
            })
            .catch((err: any) => {
                showError(err?.message);
                setisLoading(false);
                setnewFolderPopup(false);
                setNewFolderName('');
            });

        setNewFolderName('');
        setClaimantName('');
    };

    const sendTimeToPDFEditor = (documentDetails: any, parentNode: any, id: string, fullPath: string) => {
        let isSplittedOrMarkedPage: boolean = !documentDetails?.page_number ? false : true;
        if (!documentDetails?.mark_name === false) {
            isSplittedOrMarkedPage = true;
        }

        return commonService
            .postService(`/pdf-timer`, {
                id: id,

                start_time: new Date(),

                folder: isSplittedOrMarkedPage ? (!documentDetails?.mark_name ? parentNode?.key : documentDetails?.parent_id) : documentDetails?.id,
                folder_name: documentDetails?.folder_name || documentDetails?.page_name || documentDetails?.label,
                url: fullPath
            })
            .then((res: any) => {
                // return id; // Return the generated ID after successful service call
            })
            .catch((err: any) => {
                console.error('Error in sendTimeToPDFEditor:', err?.message);
                throw new Error(err?.message || 'Failed to send time to PDF editor'); // Propagate the error
            });
    };

    const sendTimeToPDFEditorTask = (documentDetails: any, parentNode: any, id: string, fullPath: string) => {
        let isSplittedOrMarkedPage: boolean = !documentDetails?.page_number ? false : true;
        if (!documentDetails?.mark_name === false) {
            isSplittedOrMarkedPage = true;
        }

        return commonService
            .postService(`/pdf-timer`, {
                id: id,

                start_time: new Date(),

                folder: isSplittedOrMarkedPage ? (!documentDetails?.mark_name ? parentNode?.key : documentDetails?.parent_id) : documentDetails?.key,
                folder_name: documentDetails?.folder_name || documentDetails?.page_name || documentDetails?.label,
                url: fullPath
            })
            .then((res: any) => {
                // return id; // Return the generated ID after successful service call
            })
            .catch((err: any) => {
                console.error('Error in sendTimeToPDFEditor:', err?.message);
                throw new Error(err?.message || 'Failed to send time to PDF editor'); // Propagate the error
            });
    };

    const selectedTasksOpen = async (file: any, isLastTask: boolean = false, folderToUse?: any) => {
        let splittedPageFormatMarkedPage: any = null;
        let splittedPageParentNode: any = null;
        setBypassAutoExpand(true);
        const markedPageId = file?.folder?.id;
        if (!file?.root_id?.id) {
            showError("Selected task's document found in any tree.");
            return;
        }
        if (freezeTree) {
            setisLoading(false);
        } else {
            setisLoading(true);
        }

        setisLoading(true);
        const parentNode = findNodeByKey(file?.parent_id, folderToUse?.children);
        const pdfTimerId = uuidv4();

        const apiCallPromise = commonService
            .getServices(`/folder/${file?.root_id?.id}/full-tree`)
            .then(async (res) => {
                const expandedTreeData = convertToTreeData1([res.data]);

                const fetchSplitPages = async (node: any) => {
                    if (node.data.entity_type === 'document' && !node.data.is_manual && !node.data.page_number) {
                        const res = await commonService.getServiceWithParams(`/marked-page/document/${node.data.id}`, {});
                        const pages = res?.data || [];

                        const convertedPages = pages.map((page: any) => ({
                            key: page.id,
                            label: page.page_name,
                            color: page.page_mark?.marker_color,
                            icon: null,
                            data: { ...page, entity_type: 'document' },
                            leaf: true,
                            parent_id: node.data.id
                        }));

                        node.children = convertedPages; // Append the split pages

                        const matchedPage = convertedPages.find((page: any) => page.key === markedPageId);
                        if (matchedPage) {
                            splittedPageFormatMarkedPage = matchedPage;
                            splittedPageParentNode = node; // Store the parent node
                        }
                    }

                    if (node.children) {
                        for (const child of node.children) {
                            await fetchSplitPages(child); // Recursively fetch for all child nodes
                        }
                    }
                };

                await fetchSplitPages(expandedTreeData[0]);

                const isTaskStillInTree = (node: any, targetKey: string): boolean => {
                    if (node.key === targetKey) return true;
                    if (node.children) {
                        return node.children.some((child: any) => isTaskStillInTree(child, targetKey));
                    }
                    return false;
                };

                const fileExists = isTaskStillInTree(expandedTreeData[0], markedPageId);
                if (!fileExists) {
                    showInfo("The selected task's document has been moved to a different location");
                    setisLoading(false);
                    return;
                }

                const collectParentKeys = (node: any, targetKey: string, path: string[] = []): string[] => {
                    if (node.key === targetKey) {
                        return path;
                    }
                    if (node.children) {
                        for (const child of node.children) {
                            const result = collectParentKeys(child, targetKey, [...path, node.key]);
                            if (result.length) {
                                return result;
                            }
                        }
                    }
                    return [];
                };

                const parentKeys = collectParentKeys(expandedTreeData[0], markedPageId);

                const updateTreeWithExpandedData = (treeArray: any[], expandedTreeRoot: any) => {
                    const updatedTreeArray = treeArray.map((tree: any) => {
                        return tree.key === expandedTreeRoot.key ? expandedTreeRoot : tree;
                    });
                    return updatedTreeArray;
                };

                setTreeData((prev: any) => updateTreeWithExpandedData(prev, expandedTreeData[0]));
                setPanelData((prev: any) => updateTreeWithExpandedData(prev, expandedTreeData[0]));
                setCurrentFolder(expandedTreeData[0]);

                setSelectedPanelId(file?.root_id?.id);

                getBasicInfo(expandedTreeData[0]);
                // getBasicInfoForTasks(file);
                setActiveKey(file?.root_id?.id);

                // Set expanded keys
                setExpandedKeys((prev) => {
                    const newExpandedKeys = { ...prev };
                    parentKeys.forEach((key) => {
                        newExpandedKeys[key] = true;
                    });
                    return newExpandedKeys;
                });

                if (isLastTask) {
                    setSelectedKey({ [file?.folder?.id]: true });

                    const fullPath = splittedPageFormatMarkedPage
                        ? `${sambaUrl}${splittedPageParentNode.data.folder_path}?page_number=${splittedPageFormatMarkedPage.data.page_number}&user_id=${userdata?.id}&timer_id=${pdfTimerId}`
                        : !file.page_number
                        ? `${sambaUrl}${file.folder.folder_path}?user_id=${userdata?.id}&timer_id=${pdfTimerId}`
                        : `${sambaUrl}${splittedPageParentNode?.data?.folder_path}?page_number=${file.page_number}&user_id=${userdata?.id}&timer_id=${pdfTimerId}`;

                    setPdfUrl(fullPath);
                    await sendTimeToPDFEditor(file?.folder, parentNode, pdfTimerId, fullPath);
                    try {
                        openPdfEditor(fullPath);
                        localStorage.setItem('pdfEditorLoading', 'true'); // optional
                        window.dispatchEvent(new Event('pdfEditorStartLoading'));
                    } catch (error) {
                        console.error('Error opening PDF:', error);
                        showInfo('Unable to open PDF viewer. Please make sure the IDMS PDF Editor is installed.');
                    }
                }
            })
            .catch((err) => {
                showError(err?.message);
            });

        await Promise.all([apiCallPromise, delay]);

        // setTimeout(() => {
        //     setBypassAutoExpand(false);
        // }, 0);

        // setisLoading(false);

        setFile(file);
        setPdfView(false);
        setVisible(false);
    };

    const openCreatedTask = async (task: any) => {
        let splittedPageFormatMarkedPage: any = null;
        let splittedPageParentNode: any = null;
        if (task?.is_locked && task?.data?.locked_by?.id !== userId) {
            showError('This file is locked by someone else');
            return;
        }
        if (!task?.is_locked) {
            try {
                await commonService.postService(`/task/lock-unlock`, { task_id: task?.data?.id });
            } catch (error: any) {}
        }

        const document_id = task?.data?.folder?.id;
        const task_id = task?.data?.id;
        setBypassAutoExpand(true);
        const findDocumentClaimFileId = () => {
            const panelTreeArray = Object.values(panelTree);
            const panelId: string | undefined = panelTreeArray
                .flatMap((panelTreeData: any) => {
                    return panelTreeData?.map((panelTreeData2: any) => {
                        const childrenArray = panelTreeData2?.children || [];
                        const matchingChild = childrenArray.find((childrenArrayData: any) => childrenArrayData.key === task_id);
                        return matchingChild ? panelTreeData2?.data?.id : null;
                    });
                })
                .find((id: string | null) => id !== null); // Find the first non-null value

            return panelId;
        };
        const panelId = findDocumentClaimFileId();

        let parentNode: any;
        let documentNode: any;
        const apiCallPromise = commonService.getServices(`/folder/${panelId}/full-tree`).then(async (res) => {
            const expandedTreeData = convertToTreeData1([res.data]);

            const collectParentKeys = (node: any, targetKey: string, path: string[] = []): string[] => {
                if (node.key === targetKey) {
                    return path;
                }
                if (node.children) {
                    for (const child of node.children) {
                        const result = collectParentKeys(child, targetKey, [...path, node.key]);
                        if (result.length) {
                            return result;
                        }
                    }
                }
                return [];
            };

            const parentKeys = collectParentKeys(expandedTreeData[0], document_id);
            parentNode = findNodeByKey(parentKeys[parentKeys.length - 1], expandedTreeData[0]?.children);
            documentNode = findNodeByKey(document_id, expandedTreeData[0]?.children);
          
            const updateTreeWithExpandedData = (treeArray: any[], expandedTreeRoot: any) => {
                const updatedTreeArray = treeArray.map((tree: any) => {
                    return tree.key === expandedTreeRoot.key ? expandedTreeRoot : tree;
                });

                return updatedTreeArray;
            };

            setTreeData((prev: any) => updateTreeWithExpandedData(prev, expandedTreeData[0]));
            setPanelData((prev: any) => updateTreeWithExpandedData(prev, expandedTreeData[0]));
            setCurrentFolder(expandedTreeData[0]);
            setSelectedPanelId(panelId);
            setActiveKey(panelId);
            // Set expanded keys
            setExpandedKeys((prev) => {
                const newExpandedKeys = { ...prev };
                parentKeys.forEach((key) => {
                    newExpandedKeys[key] = true;
                });
                return newExpandedKeys;
            });
            setSelectedKey({ [document_id]: true });

            // showSuccess('Marked page expanded and selected successfully.');
        });

        await Promise.all([apiCallPromise, delay]);
        setTimeout(() => {
            setBypassAutoExpand(false);
        }, 0);

        // setisLoading(false);
        if (documentNode?.data?.is_locked && documentNode?.data?.locked_by?.id !== userId) {
            setisLoading(false);
            showInfo('This file is locked by someone else');
            return;
        }
        setFile(documentNode);
        setPdfView(false);
        setVisible(false);
        const pdfTimerId = uuidv4();

        const fullPath = 
            `${sambaUrl}${documentNode?.data?.folder_path}?user_id=${userdata?.id}&doc_id=${documentNode?.data?.id}&display_name=${documentNode?.data?.display_folder_name}&date_time=${convertDateFormat(documentNode?.data?.created_at)}&account_name=${
                  userdata?.account_name
              }&timer_id=${pdfTimerId}&is_freeze=${freezeTree}&temp_id=${documentNode?.data?.temp_id}`
            
        setPdfUrl(fullPath);

        await sendTimeToPDFEditorTask(documentNode, parentNode, pdfTimerId, fullPath);
        try {
            openPdfEditor(fullPath);
            localStorage.setItem('pdfEditorLoading', 'true'); // optional
            window.dispatchEvent(new Event('pdfEditorStartLoading'));
        } catch (error) {
            console.error('Error opening PDF:', error);
            showInfo('Unable to open PDF viewer. Please make sure the IDMS PDF Editor is installed.');
        }
    };

    const markedPageOpen = async (file: any) => {
        let splittedPageFormatMarkedPage: any = null;
        let splittedPageParentNode: any = null;
        setBypassAutoExpand(true);
        const markedPageId = file.key;
        const findMarkedPageClaimFileId = () => {
            const panelTreeArray = Object.values(panelTree);
            const panelId: string | undefined = panelTreeArray
                .flatMap((panelTreeData: any) => {
                    return panelTreeData?.map((panelTreeData2: any) => {
                        const childrenArray = panelTreeData2?.children || [];
                        const matchingChild = childrenArray.find((childrenArrayData: any) => childrenArrayData.key === markedPageId);
                        return matchingChild ? panelTreeData2?.data?.id : null;
                    });
                })
                .find((id: string | null) => id !== null); // Find the first non-null value

            return panelId;
        };

        const panelId = findMarkedPageClaimFileId();
        if (!panelId) {
            showError('Marked page not found in any tree.');
            return;
        }
        if (freezeTree) {
            setisLoading(false);
        } else {
            setisLoading(true);
        }

        const apiCallPromise = commonService.getServices(`/folder/${panelId}/full-tree`).then(async (res) => {
            const expandedTreeData = convertToTreeData1([res.data]);

            const fetchSplitPages = async (node: any) => {
                if (node.data.entity_type === 'document' && !node.data.page_number) {
                    // && !node.data.is_manual
                    const res = await commonService.getServiceWithParams(`/marked-page/document/${node.data.id}`, {});
                    const pages = res?.data || [];

                    const convertedPages = pages.map((page: any) => ({
                        key: page.id,
                        label: page.page_name,
                        color: page.page_mark?.marker_color,
                        icon: null,
                        data: { ...page, entity_type: 'document' },
                        leaf: true,
                        parent_id: node.data.id
                    }));

                    node.children = convertedPages; // Append the split pages

                    const matchedPage = convertedPages.find((page: any) => page.key === markedPageId);
                    if (matchedPage) {
                        splittedPageFormatMarkedPage = matchedPage;
                        splittedPageParentNode = node; // Store the parent node
                    }
                }

                if (node.children) {
                    for (const child of node.children) {
                        await fetchSplitPages(child); // Recursively fetch for all child nodes
                    }
                }
            };

            await fetchSplitPages(expandedTreeData[0]);

            const collectParentKeys = (node: any, targetKey: string, path: string[] = []): string[] => {
                if (node.key === targetKey) {
                    return path;
                }
                if (node.children) {
                    for (const child of node.children) {
                        const result = collectParentKeys(child, targetKey, [...path, node.key]);
                        if (result.length) {
                            return result;
                        }
                    }
                }
                return [];
            };

            const parentKeys = collectParentKeys(expandedTreeData[0], markedPageId);

            const updateTreeWithExpandedData = (treeArray: any[], expandedTreeRoot: any) => {
                const updatedTreeArray = treeArray.map((tree: any) => {
                    return tree.key === expandedTreeRoot.key ? expandedTreeRoot : tree;
                });

                return updatedTreeArray;
            };

            setTreeData((prev: any) => updateTreeWithExpandedData(prev, expandedTreeData[0]));
            setPanelData((prev: any) => updateTreeWithExpandedData(prev, expandedTreeData[0]));
            setCurrentFolder(expandedTreeData[0]);
            setSelectedPanelId(panelId);
            setActiveKey(panelId);
            // Set expanded keys
            setExpandedKeys((prev) => {
                const newExpandedKeys = { ...prev };
                parentKeys.forEach((key) => {
                    newExpandedKeys[key] = true;
                });
                return newExpandedKeys;
            });
            setSelectedKey({ [markedPageId]: true });

            // showSuccess('Marked page expanded and selected successfully.');
        });

        await Promise.all([apiCallPromise, delay]);

        setTimeout(() => {
            setBypassAutoExpand(false);
        }, 0);

        // setisLoading(false);
        const parentNode = findNodeByKey(file?.parent_id, currentFolder?.children);
        if (parentNode?.data?.is_locked && parentNode?.data?.locked_by?.id !== userId) {
            setisLoading(false);
            showInfo('This file is locked by someone else');
            return;
        }
        setFile(file);
        setPdfView(false);
        setVisible(false);
        const pdfTimerId = uuidv4();
        // const is_freeze = splittedPageParentNode?.data?.is_locked && splittedPageParentNode?.data?.locked_by?.id !== userdata?.id;

        const fullPath = splittedPageFormatMarkedPage
            ? `${sambaUrl}${splittedPageParentNode.data.folder_path}?page_number=${splittedPageFormatMarkedPage.data.page_number}&user_id=${userdata?.id}&doc_id=${splittedPageParentNode?.data?.id}&display_name=${
                  splittedPageParentNode?.data?.display_folder_name
              }&date_time=${convertDateFormat(splittedPageParentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${freezeTree}&temp_id=${splittedPageParentNode.data?.temp_id}`
            : !file.page_number
            ? `${sambaUrl}${file.folder_path}?user_id=${userdata?.id}&doc_id=${file.id}&display_name=${file?.display_folder_name}&date_time=${convertDateFormat(file.created_at)}&account_name=${
                  userdata?.account_name
              }&timer_id=${pdfTimerId}&is_freeze=${freezeTree}&temp_id=${splittedPageParentNode.data?.temp_id}`
            : `${sambaUrl}${splittedPageParentNode?.data?.folder_path}?page_number=${file.page_number}&user_id=${userdata?.id}&doc_id=${splittedPageParentNode?.data?.id}&display_name=${
                  splittedPageParentNode?.data?.display_folder_name
              }&date_time=${convertDateFormat(splittedPageParentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${freezeTree}&temp_id=${splittedPageParentNode.data?.temp_id}`;
        setPdfUrl(fullPath);

        await sendTimeToPDFEditor(file, parentNode, pdfTimerId, fullPath);
        try {
            openPdfEditor(fullPath);
            localStorage.setItem('pdfEditorLoading', 'true'); // optional
            window.dispatchEvent(new Event('pdfEditorStartLoading'));
        } catch (error) {
            console.error('Error opening PDF:', error);
            showInfo('Unable to open PDF viewer. Please make sure the IDMS PDF Editor is installed.');
        }

        /*
        const token = getCookie('authToken');
        const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/marked-page/document/open/${file.key}`, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            responseType: 'arraybuffer'
        });
        const pdfFileData = new Uint8Array(res.data);

        setPdfView(true);
        setVisible(true);
        setPdfBuffer(pdfFileData);
        setisLoading(false);
        */
    };

    const onSelect = async (event: any) => {
        let file = event.node.data;
        if (file.entity_type === 'folder') {
            setisLoading(false);
            return;
        }
        if (file?.is_locked && file?.locked_by?.id !== userId) {
            setisLoading(false);
            showInfo('This file is locked by someone else');
            return;
        }
        const parentNode = findNodeByKey(event.node?.parent_id, currentFolder.children);
        const key = activeKey ? activeKey : selectedListKey;
        const updatedNodeTree = await handlePanelClickRefreshWithoutLoader({ key: key });
        const updatedNode = findNodeByKey(event.node.key, updatedNodeTree.children);
        file = updatedNode.data;

        if (file.entity_type === 'document' && file.page_number) {
            if (parentNode?.data?.is_locked && parentNode?.data?.locked_by?.id !== userId) {
                setisLoading(false);
                showInfo('This file is locked by someone else');
                return;
            }
            setisLoading(true);
            const token = getCookie('authToken');

            const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/marked-page/document/open/${file.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: 'arraybuffer'
            });

            const pdfFileData = new Uint8Array(res.data);
            setPdfView(true);
            setVisible(true);
            setPdfBuffer(pdfFileData);
            setisLoading(false);
        }

        if (file.entity_type === 'document') {
            setFile(file);
            setPdfView(false);
            setVisible(false);

            const pdfTimerId = uuidv4();

            // let is_freeze: boolean = false;

            // if (!file.page_number) {
            //     is_freeze = file?.data?.is_locked && file?.data?.locked_by?.id !== userdata?.id;
            // } else {
            //     is_freeze = parentNode?.data?.is_locked && parentNode?.data?.locked_by?.id !== userdata?.id;
            // }
            const fullPath = !file.page_number
                ? file?.annotations_document_path
                    ? `${sambaUrl}${file.annotations_document_path}?user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${file.id}&display_name=${file?.display_folder_name}&date_time=${convertDateFormat(
                          file.created_at
                      )}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${currentFolder?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${file?.temp_id}`
                    : file.redact_document_path
                    ? `${sambaUrl}${file.redact_document_path}?user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${file.id}&display_name=${file?.display_folder_name}&date_time=${convertDateFormat(
                          file.created_at
                      )}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${currentFolder?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${file?.temp_id}`
                    : `${sambaUrl}${file.folder_path}?user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${file.id}&display_name=${file?.display_folder_name}&date_time=${convertDateFormat(file.created_at)}&account_name=${
                          userdata?.account_name
                      }&timer_id=${pdfTimerId}&is_freeze=${currentFolder?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${file?.temp_id}`
                : parentNode.data.annotations_document_path
                ? `${sambaUrl}${parentNode.data.annotations_document_path}?page_number=${file.page_number}&user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${parentNode?.data?.id}&display_name=${
                      parentNode?.data?.display_folder_name
                  }&date_time=${convertDateFormat(parentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${currentFolder?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                      parentNode?.data?.temp_id
                  }`
                : parentNode.data.redact_document_path
                ? `${sambaUrl}${parentNode.data.redact_document_path}?page_number=${file.page_number}&user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${parentNode?.data?.id}&display_name=${
                      parentNode?.data?.display_folder_name
                  }&date_time=${convertDateFormat(parentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${currentFolder?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                      parentNode?.data?.temp_id
                  }`
                : `${sambaUrl}${parentNode.data.folder_path}?page_number=${file.page_number}&user_id=${userdata?.id}&view_redact=${checkPermission('view_redact')}&doc_id=${parentNode?.data?.id}&display_name=${
                      parentNode?.data?.display_folder_name
                  }&date_time=${convertDateFormat(parentNode?.data?.created_at)}&account_name=${userdata?.account_name}&timer_id=${pdfTimerId}&is_freeze=${currentFolder?.label?.startsWith('Temp') ? true : freezeTree}&temp_id=${
                      parentNode?.data?.temp_id
                  }`;

            setPdfUrl(fullPath);
            await sendTimeToPDFEditor(file, parentNode, pdfTimerId, fullPath);

            try {
                openPdfEditor(fullPath);
                localStorage.setItem('pdfEditorLoading', 'true'); // optional
                window.dispatchEvent(new Event('pdfEditorStartLoading'));
            } catch (error) {
                console.error('Error opening PDF:', error);
                showInfo('Unable to open PDF viewer. Please make sure the IDMS PDF Editor is installed.');
            }
        }
    };

    const handleCopyLinkShare = (text: string) => {
        if (!text) {
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'No link to copy.',
                life: 3000
            });
            return;
        }

        navigator.clipboard
            .writeText(text)
            .then(() => {
                toast.current?.show({
                    severity: 'success',
                    summary: 'Copied',
                    detail: 'URL copied to clipboard!',
                    life: 3000
                });
            })
            .catch((err) => {
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Failed to copy URL.',
                    life: 3000
                });
                console.error('Error copying text: ', err);
            });
    };

    // Reset fields whenever the modal is reopened
    useEffect(() => {
        if (shareVisible) {
            resetFields(); // Reset fields when the modal is shown
        }
    }, [shareVisible]);

    // Function to validate email
    const isValidEmail = (email: string) => {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    };

    const handleEmailChange = (e: any) => {
        const newEmails = e.value || [];
        const lastAddedEmail = newEmails[newEmails.length - 1];

        if (lastAddedEmail && !isValidEmail(lastAddedEmail)) {
            setEmailError(`"${lastAddedEmail}" is not a valid email.`);
        } else {
            setEmailError('');
        }
        setShareEmail(newEmails); // Update state with the new list
    };

    const getFileNavigate = () => {
        setisLoading(true);
        commonService
            .getServices('/file-navigator-options')
            .then((res) => {
                setNavigatorOptions(res?.data);
            })
            .catch((err) => {})
            .finally(() => {
                setisLoading(false);
            });
    };

    const fetchTreeOptions = async () => {
        setisLoading(true);
        const apiCallPromise = commonService
            .getServices(`/file-tree/settings-list-all`)
            .then((res) => {
                const data = res.data;
                // setSettingsData(data);

                const folderSettings = data.find((setting: any) => setting.name === 'Folder Node Appearance')?.file_tree_options || [];
                setSelectedFolderOptions(folderSettings.map((option: any) => option.name));

                const documentSetting = data.find((setting: any) => setting.name === 'Document Node Apperance')?.file_tree_options[0]?.name || '';
                setSelectedDocumentOption(documentSetting);

                const autoExpandSetting = data.find((setting: any) => setting.name === 'Auto Expand Level')?.file_tree_options[0]?.name || '';
                setSelectedAutoExpandOption(autoExpandSetting);
                const filesetting = data.find((setting: any) => setting.name === 'File View')?.file_tree_options[0]?.name || '';
                setSelectedFileOptions(filesetting);
                if (filesetting === 'Tree View') {
                    setTreeView(true);
                }
                setisLoading(false);
            })
            .catch((error) => {
                showError(error.message);
                setisLoading(false);
            });
        await Promise.all([apiCallPromise, delay(500)]);
        // setLoading(false);
    };

    const handleEmailBlur = (e: any) => {
        let inputValue = e.target.value.trim(); // Get the current input value

        if (inputValue) {
            if (isValidEmail(inputValue)) {
                setShareEmail((prevEmails) => [...prevEmails, inputValue]); // Add only valid emails
                setEmailError('');
            } else {
                setEmailError(`"${inputValue}" is not a valid email.`);
            }
        }
        e.target.value = '';
    };

    useEffect(() => {
        getFileNavigate();
        fetchTreeOptions();
        const currentURL = window.location.href; // Get the current URL
        setShareLink(currentURL); // Set it as the input value
    }, []);

    const handleShareSubmit = () => {
        const trimmedMessage = shareMessage.trim();

        if (!shareEmail.length && !trimmedMessage) {
            setEmailError('Email cannot be empty.');
            setMessageError('Message cannot be empty.');
            return;
        }

        if (shareEmail.length == 0) {
            setEmailError('Email cannot be empty.');
            return;
        }

        if (!shareMessage.trim()) {
            setMessageError('Message cannot be empty.');
            return;
        }
        const emailToSend = Array.isArray(shareEmail) ? shareEmail : [shareEmail];
        const requestBody = {
            email: emailToSend,
            link: shareLink,
            message: shareMessage
        };
        setisLoading(true);

        commonService
            .postService(`/folder/share-folder/${folderId}`, requestBody)
            .then((res: any) => {
                showSuccess(res?.message);
                resetFields();
                setisLoading(false);

                setShareVisible(false);
            })
            .catch((err: any) => {
                showError(err?.message);
                // resetFields();
                setisLoading(false);

                // setShareVisible(false);
            });

        // setShareVisible(false);
    };

    const resetFields = () => {
        // setShareLink(''); // Reset shareLink to empty string
        setShareEmail([]); // Reset shareEmail to an empty array
        setShareMessage(''); // Reset shareMessage to an empty string
    };

    const handleCancel = () => {
        resetFields(); // Reset fields when canceling
        setShareVisible(false);
    };

    const shareFooterContent = (
        <div className="grid px-3">
            <div className="col-6">
                <Button className="w-full p-button-secondary" label="Cancel" onClick={handleCancel} />
            </div>
            <div className="col-6">
                <Button className="w-full" label="Send" onClick={handleShareSubmit} />
            </div>
        </div>
    );

    const handleLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setShareLink(e.target.value);
    };

    const FetchMetaData = async (props: any) => {
        let params: any;

        if (props?.data?.file_number || props?.file_number) {
            params = new URLSearchParams({
                // filename: props?.label ? props?.label : props?.folder_name,
                file_number: `${props?.data?.file_number ? props?.data?.file_number : props?.file_number}`,
                temp_id: props?.key ? props?.data?.temp_id : props?.temp_id
            });
        } else {
            params = new URLSearchParams({
                temp_id: props?.key ? props?.data?.temp_id : props?.temp_id
            });
        }

        commonService
            .getServiceWithParams(`/document/extracted-data`, params.toString())
            .then((res) => {
                if ('Confidence_Score' in res?.data) {
                    setIsConfidence(true);
                    setConfidenceScore(res?.data?.Confidence_Score);
                } else {
                    setIsConfidence(false);
                    setConfidenceScore('');
                }
                const outputArray = Object.entries(res?.data).map(([key, value]) => ({ key, value }));

                const inputBoxArray = outputArray?.filter((item) => !Array?.isArray(item?.value));
                const tableArray = outputArray?.filter((item) => Array?.isArray(item?.value));
                setTableArray(tableArray);
                // setMetadata(inputBoxArray);
                const initialFormData: any = {};
                inputBoxArray?.forEach((field: any) => {
                    const id = field?.value?.id || uuidv4();

                    initialFormData[id] = {
                        key: field.value?.key ? field.value?.key : field?.key,
                        type: field?.value?.type ?? null,
                        value: (typeof field?.value?.value === 'string' ? field?.value?.value : null) || (typeof field?.value === 'string' ? field?.value : null)
                    };
                });
                setMetadata(
                    Object.entries(initialFormData).map(([id, meta]: any) => ({
                        id,
                        ...meta
                    }))
                );

                setDynamicFormData(initialFormData);
            })
            .catch((err) => {});
    };

    const handleSelectItem = (event: any, item: any) => {
        setSelectedItem(item);
        handleClickOutside();
        settreeImportKey(item?.key);
        if (!item.data.page_number && item?.data?.entity_setting) {
            getPropertiesData(item);
        }
        const itemId = item.key;
        const is_manual = item.data.is_manual;
        const isCtrl = event?.ctrlKey || event?.originalEvent?.ctrlKey || event?.originalEvent?.metaKey || event?.metaKey;
        const isShift = event?.shiftKey;
        setSelectedItemType(item.data?.entity_type === 'document' ? 'file' : item.data?.entity_type);
        // setFileName(item.label);
        const isFolder = item.data?.entity_type === 'folder' ? true : false;
        if (isFolder) {
            setFolderName(item.data?.folder_name);
            setFile(item);
            setIsFolder(true);
        } else {
            setFileName(item.data?.display_folder_name);
            setFile(item);
            setIsFolder(false);
        }
        setSelectedItems((prevSelected) => {
            const newSelected = new Set(prevSelected);

            if (isCtrl) {
                // Toggle selection
                const existingItem = Array.from(newSelected).find((entry) => entry.id === itemId);

                if (existingItem) {
                    newSelected.delete(existingItem);
                } else {
                    newSelected.add({ id: itemId, is_manual, file_name: item.label });
                }
            } else if (isShift) {
                // Select a range of items
                const currentIndex = currentFolder.children.findIndex((folder: any) => folder.key === itemId);
                const lastSelectedIndex = currentFolder.children.findIndex((folder: any) => Array.from(prevSelected).some((entry) => entry.id === folder.key));

                const start = lastSelectedIndex >= 0 ? Math.min(currentIndex, lastSelectedIndex) : currentIndex;
                const end = lastSelectedIndex >= 0 ? Math.max(currentIndex, lastSelectedIndex) : currentIndex;

                for (let i = start; i <= end; i++) {
                    const folder = currentFolder.children[i];
                    newSelected.add({ id: folder.key, is_manual: folder.data.is_manual, file_name: item.label });
                }
            } else {
                // Single click - Select only this item
                newSelected.clear();
                newSelected.add({ id: itemId, is_manual, file_name: item.label });

                // Trigger single-click actions
                // onSelectionChange({ value: item.key });
                // handleFolderClick(item);
            }
            const uniqueSelected = Array.from(newSelected).reduce((acc: any, currentItem: any) => {
                if (!acc.some((item: any) => item?.id === currentItem.id)) {
                    acc.push(currentItem); // Only add if the id is not already in the accumulator
                }
                return acc;
            }, []);
            return new Set(uniqueSelected);
        });
    };

    const handleRightClickSelectedItem = (event: any, item: any) => {
        const itemId = item.key;
        setSelectedItem(item);
        setSelectedItems((prevSelected: any) => {
            const isAlreadySelected = Array.from(prevSelected).some((entry: any) => entry.id === itemId);

            if (isAlreadySelected) {
                // Do nothing, keep current selection
                return prevSelected;
            }

            // Replace with only the right-clicked item
            const newSelected = new Set();
            newSelected.add({
                id: itemId,
                is_manual: item.data.is_manual,
                file_name: item.label
            });
            return newSelected;
        });
        setRightClickSelectedItem(itemId);
    };

    const handlePaste = async (folder: any) => {
        const copyOrCutItemsArray = Array.from(copyOrCutItems);
        const parent_id: string = treeView ? folder.id : folder.key;
        const body = {
            folders: copyOrCutItemsArray,
            parent_id: parent_id
        };

        const cutItemsParentIds = copyOrCutItemsArray.map((item) => ({
            item,
            parentId: findParentId(treeData, item)
        }));

        setisLoading(true);

        const apiCallPromise = commonService
            .postService(cutMode ? '/folder/move' : '/folder/copy', body)
            .then(async (res) => {
                // Fetch the target folder's current data
                let fetchedChildren = [];
                const fetchedData = await fetchNextLevelData(parent_id);
                fetchedChildren = convertToTreeData1(fetchedData);

                // Handle Cut Logic
                handleSyncWithoutToaster();

                // if (cutMode) {
                //     for (const { item, parentId: cutFolderParentId } of cutItemsParentIds) {
                //         if (cutFolderParentId) {
                //             const cutFolderNode = findNodeByKey(cutFolderParentId, treeData);
                //             let updatedCutChildren: any = [];

                //             // Fetch data only if children are not already present
                //             if (!cutFolderNode.children || cutFolderNode.children.length === 0) {
                //                 const cutFolderData = await fetchNextLevelData(cutFolderParentId);
                //                 updatedCutChildren = convertToTreeData1(cutFolderData);
                //             } else {
                //                 updatedCutChildren = cutFolderNode.children;
                //             }

                //             // Update treeData for cut operation
                //             const treeDataWithUpdatedCutFolder = updateTreeNodeChildren(treeData, cutFolderParentId, updatedCutChildren);
                //             const treeDataWithCutCountUpdated = updateSubFolderCount(treeDataWithUpdatedCutFolder, cutFolderParentId);
                //             setTreeData(treeDataWithCutCountUpdated);

                //             // Update panelData for cut operation
                //             const panelDataWithUpdatedCutFolder = updateTreeNodeChildren(panelData, cutFolderParentId, updatedCutChildren);
                //             const panelDataWithCutCountUpdated = updateSubFolderCount(panelDataWithUpdatedCutFolder, cutFolderParentId);
                //             setPanelData(panelDataWithCutCountUpdated);

                //             // Update currentFolder for cut operation
                //             if (currentFolder.key === cutFolderParentId) {
                //                 setCurrentFolder((prev: any) => ({
                //                     ...prev,
                //                     children: updatedCutChildren
                //                 }));
                //             }
                //         }
                //     }
                // }

                // Update treeData with pasted content (common for cut and copy)
                const cleanedTreeData = cutMode ? copyOrCutItemsArray.reduce((acc, item) => removePreviousChildPreviously(acc, item), treeData) : treeData;
                const treeDataWithPastedContent = replaceTreeNodeChildren(cleanedTreeData, parent_id, fetchedChildren);
                const treeDataWithPasteCountUpdated = updateSubFolderCount(treeDataWithPastedContent, parent_id);
                setTreeData(treeDataWithPasteCountUpdated);

                // Update panelData with pasted content
                const cleanedPanelData = cutMode ? copyOrCutItemsArray.reduce((acc, item) => removePreviousChildPreviously(acc, item), panelData) : panelData;
                const panelDataWithPastedContent = replaceTreeNodeChildren(cleanedPanelData, parent_id, fetchedChildren);
                const panelDataWithPasteCountUpdated = updateSubFolderCount(panelDataWithPastedContent, parent_id);
                setPanelData(panelDataWithPasteCountUpdated);

                // Update currentFolder with pasted content
                const cleanedCurrentFolderChildren = cutMode ? copyOrCutItemsArray.reduce((acc, item) => removePreviousChildPreviously(acc, item), currentFolder.children) : currentFolder.children;
                const currentFolderWithPastedContent = replaceTreeNodeChildren(cleanedCurrentFolderChildren, parent_id, fetchedChildren);
                const currentFolderWithPasteCountUpdated = updateSubFolderCount(currentFolderWithPastedContent, parent_id);
                setCurrentFolder((prev: any) => ({
                    ...prev,
                    children: currentFolderWithPasteCountUpdated
                }));

                // Show success message
                showSuccess(res.message);
                setCopyMode(false);
                setCutMode(false);
                handleClearSelectedItems();
            })
            .catch((error) => {
                showError(error.message);
                setCopyMode(false);
                setCutMode(false);
            });

        // Wait for API call to complete
        await Promise.all([apiCallPromise, delay(500)]);

        // Clear selected items
        setCopyOrCutItems((prevSelected) => {
            const newSelected = new Set(prevSelected);
            newSelected.clear();
            return newSelected;
        });
        setSelectedItems((prevSelected) => {
            const newSelected = new Set(prevSelected);
            newSelected.clear();
            return newSelected;
        });

        setisLoading(false);
    };

    // Helper function to find the parent ID of a node
    const findParentId = (nodes: any[], nodeId: string): string | null => {
        for (const node of nodes) {
            if (node.children?.some((child: any) => child.key === nodeId)) {
                return node.key;
            }
            if (node.children) {
                const parentId = findParentId(node.children, nodeId);
                if (parentId) return parentId;
            }
        }
        return null;
    };

    const handleClickOutside = (event?: any) => {
        if (event) {
            const fileMenuElement = fileMenuWrapperRef.current;
            const folderMenuElement = folderMenuWrapperRef.current;
            const pasteMenuElement = pasteMenuWrapperRef.current;
            const treeFileMenuElement = treeFileMenuWrapperRef.current;
            const treeFolderMenuElement = treeFolderMenuWrapperRef.current;
            const panelMenuElement = panelMenuWrapperRef.current;

            if (
                fileMenuElement &&
                !fileMenuElement.contains(event.target as Node) &&
                folderMenuElement &&
                !folderMenuElement.contains(event.target as Node) &&
                pasteMenuElement &&
                !pasteMenuElement.contains(event.target as Node) &&
                treeFileMenuElement &&
                !treeFileMenuElement.contains(event.target as Node) &&
                treeFolderMenuElement &&
                !treeFolderMenuElement.contains(event.target as Node) &&
                panelMenuElement &&
                !panelMenuElement.contains(event.target as Node)
            ) {
                setIsContextMenuOpen(false);
                fileMenu.current?.hide(event);
                folderMenu.current?.hide(event);
                pasteMenu.current?.hide(event);
                treeFileMenu.current?.hide(event);
                treeFolderMenu.current?.hide(event);
                panelMenu.current?.hide(event);
            }
        } else {
            // Fallback for cases where no event is passed
            setIsContextMenuOpen(false);
            fileMenu.current?.hide(event);
            folderMenu.current?.hide(event);
            pasteMenu.current?.hide(event);
            treeFileMenu.current?.hide(event);
            treeFolderMenu.current?.hide(event);
            panelMenu.current?.hide(event);
        }
    };

    const handleClearSelectedItems = () => {
        setTreeContextMenuOpen(false);
        setSelectedItems((prevSelected) => {
            const newSelected = new Set(prevSelected);
            newSelected.clear();
            return newSelected;
        });
        setCopyOrCutItems((prevSelected) => {
            const newSelected = new Set(prevSelected);
            newSelected.clear();
            return newSelected;
        });
        setRightClickSelectedItem('');
        setCutMode(false);
        setCopyMode(false);
        setIsContextMenuOpen(false);
        setFile(null);
        setFolder(null);
        handleClickOutside();
        setSelectedKey(null);
        setRelatedFilesSelectedKey(null);
    };

    const handleFileClick = (file: any) => {
        if (copyOrCutItems?.has(file.key)) {
            return;
        }

        setSelectedItems((prevSelected) => {
            const updatedSelected = new Set(prevSelected);
            for (const item of Array.from(updatedSelected)) {
                if (item.id === file.key) {
                    updatedSelected.delete(item); // Remove the matching folder
                    break; // Break after removing the matching item
                }
            }
            return updatedSelected;
        });
        const fileData = file.data;
        handleClickOutside();
        setFile(fileData);
        setPdfView(false);
        setVisible(false);

        const fullPath = `${sambaUrl}${file.data.folder_path}?user_id=${userdata?.id}`;
        setPdfUrl(fullPath);
        try {
            openPdfEditor(fullPath);
            localStorage.setItem('pdfEditorLoading', 'true'); // optional
            window.dispatchEvent(new Event('pdfEditorStartLoading'));
        } catch (error) {
            console.error('Error opening PDF:', error);
            showInfo('Unable to open PDF viewer. Please make sure the IDMS PDF Editor is installed.');
        }
    };

    const getPropertiesData = async (detail: any) => {
        try {
            const res = await commonService.getServices(`/folder/${detail?.key ? detail?.key : detail?.id}`);
            // .then(async (res) => {
            setFolderId(res?.data?.id);
            const permissionDetails = await getPermission(res?.data?.entity_setting?.id);

            let folderProperties = res?.data?.folder_properties || {};
            let entityFolderProperties = res?.data?.entity_setting?.folder_properties ? res?.data?.entity_setting?.folder_properties : res?.data?.default_entity_setting?.folder_properties || [];
            // let entityFolderProperties = [];

            // if (res?.data?.default_entity_setting?.folder_properties) {
            //   entityFolderProperties = res.data.default_entity_setting.folder_properties;
            // }
            // else if (res?.data?.entity_setting?.folder_properties) {
            //   entityFolderProperties = res.data.entity_setting.folder_properties;
            // }

            // Map folder_properties to entity_settings.folder_properties
            entityFolderProperties = entityFolderProperties.map((entityProp: any) => {
                const value = folderProperties[entityProp.field_name];
                return {
                    ...entityProp,
                    value: value !== undefined ? value : '' // Assign the value if it exists, otherwise fallback to field_name
                };
            });

            // Prepare output array
            const outputArray = entityFolderProperties.map((item: any) => ({
                id: item?.id,
                key: item?.field_name,
                value: item?.value,
                type: item?.field_type,
                is_mandatory: item?.is_mandatory,
                placeholder: item?.placeholder
            }));
            const inputBoxArray = outputArray?.filter((item: any) => !Array?.isArray(item?.value));
            setPropertiesdata(inputBoxArray);
            const initialFormData: any = {};
            outputArray?.forEach((field: any) => {
                if (Array.isArray(field.value)) {
                    initialFormData[field.key] = field.value.map((item: any) => item.value);
                } else {
                    initialFormData[field.key] = field.value;
                }
            });

            setPropertiesDynamicFormData(initialFormData);
            return permissionDetails;
            // })
        } catch (err: any) {
            showError(err?.message);
        }
    };

    const openPasteContextMenu = (event: React.MouseEvent, folder: any) => {
        event.preventDefault();
        pasteMenu.current?.show(event);
    };

    const pasteItems = [
        {
            label: 'Paste',
            icon: 'pi pi-clone',
            visible: (copyMode || cutMode) && !copyOrCutItems?.has(currentFolder.key),
            command: () => {
                handlePaste(currentFolder);
            }
        }
    ];

    const displayCurrentFolderContents = () => {
        const isSelectedItem = (itemId: string) => {
            return Array.from(selectedItems).some((item) => item.id === itemId);
        };

        const isCopiedOrCutItem = (itemId: string) => {
            return Array.from(copyOrCutItems).some((id) => id === itemId);
        };

        const onAudit_edit = () => {
            setisLoading(true);
            setTimeout(() => {
                setisLoading(false);
                router.push(`/idms/documents/audit-trail/?id=${file?.key}&temp_id=${file?.data?.temp_id}`);
            }, 500);
        };

        const handleFileExport = (file: any) => {
            setFile(file);
            //setRadioSelect(file?.data.type || '');
            // const normalizedType = file?.data.type === 'application/pdf' || file?.data?.type === 'pdf' ? 'pdf' : file?.data.type === 'zip' ? 'zip' : '';
            // setRadioSelect(normalizedType);
            setIsFolder(false);
            setExportVisible(true);
        };

        const collectFileIds = (folder: any): string[] => {
            let fileIds: string[] = [];

            // Collect file IDs from the current folder
            if (folder?.files && folder?.files.length > 0) {
                fileIds = folder?.files.map((file: any) => file.data.temp_id);
            }

            // Recursively collect file IDs from child folders
            if (folder.children && folder.children.length > 0) {
                folder.children.forEach((child: any) => {
                    fileIds = fileIds.concat(collectFileIds(child));
                });
            }

            return fileIds;
        };

        const handleFolderExport = (folder: any) => {
            // Collect all file IDs within the folder
            const fileIds = collectFileIds(folder);
            setFile({
                ...folder,
                data: {
                    ...folder.data,
                    temp_id: fileIds, // Array of file IDs
                    name: `${folder.data.name}` // Ensure ZIP extension for folder download
                }
            });
            setIsFolder(true);
            setRadioSelect('zip'); // Assume folder export is always ZIP
            setExportVisible(true);
        };

        const fileItems = [
            // {
            //     label: 'Open',
            //     icon: 'pi pi-folder-open',
            //     command: () => handleFileClick(file)
            // },
            {
                label: 'Rename',
                icon: 'pi pi-pencil',
                disabled: selectedItems.size !== 1,
                command: () => (!checkFolderFilePermission('edit') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to rename") : setRenameVisible(true))
            },
            {
                label: 'Cut',
                icon: 'pi pi-arrows-alt',
                visible: !currentFolder?.label?.startsWith('Temp') && !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === file?.key),
                command: () => {
                    if (checkFolderFilePermission('edit')) {
                        const ids = Array.from(selectedItems).map((item) => item.id);
                        setCopyMode(false);
                        setCutMode(true);
                        setCopyOrCutItems(new Set(ids));
                    } else {
                        showWarning("You don't have the required access to cut the file");
                    }
                }
            },
            {
                label: 'Copy',
                icon: 'pi pi-copy',
                visible: !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === file?.key),
                command: () => {
                    if (checkFolderFilePermission('edit')) {
                        const ids = Array.from(selectedItems).map((item) => item.id);
                        setCopyMode(true);
                        setCutMode(false);
                        setCopyOrCutItems(new Set(ids));
                    } else {
                        showWarning("You don't have the required access to copy the file");
                    }
                },
                disabled: currentFolder?.label?.startsWith('Temp')
            },
            // {
            //     label: 'Move',
            //     icon: 'pi pi-forward',
            //     disabled: selectedItems.size !== 1,
            //     command: (e: any) => (!checkFolderFilePermission('edit') && currentFolder?.label !== 'Temp' ? showWarning("You don't have the required access to rename") : setMoveVisible(true)),
            //     visible: !file?.page_number
            // },
            {
                label: 'Share',
                icon: 'pi pi-share-alt',
                command: () => (!checkFolderFilePermission('edit') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to share") : setShareVisible(true))
            },
            {
                label: 'Export',
                icon: 'pi pi-download',
                command: () => (!checkFolderFilePermission('download') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to export") : handleFileExport(file)),
                visible: true,
                disabled: selectedItems.size !== 1
            },
            {
                label: 'Audit trail',
                icon: 'pi pi-eye',
                command: () => {
                    !checkPermission('view_audit_file') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view Audit trail") : onAudit_edit();
                },
                disabled: selectedItems.size !== 1
            },
            {
                label: 'Properties',
                icon: 'pi pi-info-circle',
                command: () => {
                    !checkPermission('view_properties') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view properties") : setIsPropertiesOpen(true);
                },
                disabled: selectedItems.size !== 1
            }
            // {
            //     label: 'Open task',
            //     icon: 'pi pi-forward',
            //     command: () => {
            //         showPoppup();
            //     }
            // },

            // {
            //     label: 'Open task',
            //     icon: 'pi pi-check-circle',
            //     command: () => {
            //         router.push(`/idms/tasks/my_tasks`);
            //         dispatch(setFolderDetails(file));
            //     }
            // },
            // {
            //     label: 'Create task',
            //     icon: 'pi pi-plus',
            //     visible: !file?.page_number,
            //     disabled: currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root,

            //     command: () => setShowTask(true)
            // }
        ];

        const folderItems = [
            // {
            //     label: 'Open',
            //     icon: 'pi pi-folder-open'
            // },
            // {
            //     label: 'Rename',
            //     icon: 'pi pi-pencil',
            // disabled: selectedItems.size !== 1,
            //     visible: folder?.data?.is_manual,
            //     command: () => setRenameVisible(true)
            // },
            {
                label: 'Copy',
                icon: 'pi pi-copy',
                visible: !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === folder?.key),
                command: () => {
                    if (checkFolderFilePermission('edit')) {
                        const ids = Array.from(selectedItems).map((item) => item.id);
                        setCopyMode(true);
                        setCutMode(false);
                        setCopyOrCutItems(new Set(ids));
                    } else {
                        showWarning("You don't have the required access to copy the folder");
                    }
                }
            },
            {
                label: 'Cut',
                icon: 'pi pi-arrows-alt',
                visible: !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === folder?.key),
                command: () => {
                    if (checkFolderFilePermission('edit')) {
                        const ids = Array.from(selectedItems).map((item) => item.id);
                        setCopyMode(false);
                        setCutMode(true);
                        setCopyOrCutItems(new Set(ids));
                    } else {
                        showWarning("You don't have the required access to cut the folder");
                    }
                }
            },
            {
                label: 'Paste',
                icon: 'pi pi-clone',
                visible: (copyMode || cutMode) && !copyOrCutItems?.has(folder?.key),
                command: () => {
                    handlePaste(folder);
                }
            },
            {
                label: 'Share',
                icon: 'pi pi-share-alt',
                command: () => (!checkFolderFilePermission('edit') ? showWarning("You don't have the required access to share") : setShareVisible(true))
            },
            {
                label: 'Export',
                icon: 'pi pi-download',
                command: () => (!checkFolderFilePermission('download') ? showWarning("You don't have the required access to export") : handleFolderExport(folder)),
                visible: true,
                disabled: selectedItems.size !== 1
            },
            {
                label: 'Add Related Files',
                icon: 'pi pi-link',
                command: () => (!checkFolderFilePermission('edit') ? showWarning("You don't have the required access to link") : setLinkVisible(true))
            },
            {
                label: 'Properties',
                icon: 'pi pi-info-circle',
                command: () => (!checkPermission('view_properties') ? showWarning("You don't have the required access to view properties") : setIsPropertiesOpen(true)),
                disabled: selectedItems.size !== 1
            },
            {
                label: 'Mark/Unmark',
                icon: 'pi pi-bookmark',
                command: () => {
                    if (checkFolderFilePermission('edit')) {
                        const getPickedFolderRootId = findRootClaimFolder(currentFolder, treeData);
                        if (getPickedFolderRootId) {
                            setFolderIdPicker(getPickedFolderRootId.rootId);
                        }
                        setPickerOpen(true);
                    } else {
                        showWarning("You don't have the required access to mark");
                    }
                }
            }
        ];

        const openContextMenu = (event: React.MouseEvent, type: 'file' | 'folder', data: any) => {
            event.preventDefault();

            if (type === 'file') {
                folderMenu.current?.hide(event);
                fileMenu.current?.show(event);
                setIsFolder(false);
                setFile(data);
                setFileName(data?.data?.display_folder_name); // Need to change the name
                FetchMetaData(data);
                getPropertiesData(data);
            }
            if (type === 'folder') {
                fileMenu.current?.hide(event);
                folderMenu.current?.show(event);
                setIsFolder(true);
                setFolder(data);
                setFolderName(data?.data?.folder_name);
                getPropertiesData(data);
            }

            setIsContextMenuOpen(true);
            setSelectedItemType(type);
        };

        const handleFolderClick = (folder: any) => {
            handleClickOutside();
            if (copyOrCutItems?.has(folder.key)) {
                return;
            }
            setSelectedItems((prevSelected) => {
                const updatedSelected = new Set(prevSelected);
                for (const item of Array.from(updatedSelected)) {
                    if (item.id === folder.key) {
                        updatedSelected.delete(item); // Remove the matching folder
                        break; // Break after removing the matching item
                    }
                }
                return updatedSelected;
            });
            setBreadcrumbs((prev: any) => {
                const folderIndex = prev.findIndex((b: any) => b.key === folder.key);
                if (folderIndex > -1) {
                    // If folder is already in breadcrumbs, truncate everything after it
                    return prev.slice(0, folderIndex + 1);
                }
                return [...prev, { label: folder.label, key: folder.key }];
            });
        };

        const handleFileInfoDetails = () => {
            if (file?.data?.reason && Object.keys(file.data.reason).length > 0) {
                setShowInfoDialog(true);
                let fileInfoData: any = {};
                fileInfoData = file?.data?.reason;
                fileInfoData.created_at = file?.data?.created_at;
                fileInfoData.temp_id = file?.data?.temp_id;
                fileInfoData.loss_type = file?.data?.loss_type;
                fileInfoData.claimant = file?.data?.sub_claimant_name;
                setFileInfoData(fileInfoData);
            }
        };

        return (
            // TODO: Revome inline styles below with tailwind classNames, but they are not working properly. Find out why
            <div
                className="grid p-4"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '3rem 1rem' }}
                onClick={() => {
                    handleClearSelectedItems();
                }}
                onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openPasteContextMenu(e, currentFolder);
                }}
            >
                {currentFolder?.children &&
                    currentFolder.children
                        .filter((folder: any) => folder.key && folder.label)
                        .map((folder: any, index: any) => {
                            const isEmptyFolder = folder.children?.length === 1 && !folder.children[0]?.key;

                            let fullLabel = folder.label;

                            if (folder?.data?.entity_type === 'folder') {
                                fullLabel = folder.label + `\u0020(${folder?.data?.sub_folder_count})`;
                            } else if (folder?.data?.entity_type === 'document') {
                                fullLabel = folder?.data?.display_folder_name;
                            }

                            if (folder?.data?.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder type names') && folder.data.folder_properties?.folder_type && fullLabel.split('-')[0] !== 'File') {
                                fullLabel += ` - ${folder.data.folder_properties?.folder_type}`;
                            }
                            if (folder?.data?.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder last modified date') && folder?.data?.updated_at) {
                                fullLabel += ` - ${convertDateFormat(folder?.data?.updated_at)}`;
                            }
                            if (folder?.data?.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder description') && folder.data.folder_properties?.folder_description) {
                                fullLabel += ` - ${folder.data.folder_properties?.folder_description}`;
                            }

                            if (
                                folder?.data?.entity_type === 'document' &&
                                !folder?.data?.page_number &&
                                selectedDocumentOption?.includes('Date, Type Name, Type Description') &&
                                folder?.data?.created_at &&
                                folder?.data?.folder_properties?.document_type &&
                                folder?.data?.folder_properties?.document_description
                            ) {
                                fullLabel += ` - ${folder.data.folder_properties?.document_type} - ${convertDateFormat(folder?.data?.created_at)} - ${folder?.data.folder_properties?.document_description}`;
                            }
                            if (
                                folder?.data?.entity_type === 'document' &&
                                !folder?.data?.page_number &&
                                selectedDocumentOption?.includes('Date, Type Name, Document Description') &&
                                folder?.data?.created_at &&
                                folder?.data?.folder_properties?.document_type &&
                                folder?.data?.folder_properties?.document_description
                            ) {
                                fullLabel += ` - ${folder.data.folder_properties?.document_type} - ${convertDateFormat(folder?.data?.created_at)} - ${folder?.data.folder_properties?.document_description}`;
                            }
                            if (
                                folder?.data?.entity_type === 'document' &&
                                !folder?.data?.page_number &&
                                selectedDocumentOption?.includes('Date, Document Description') &&
                                folder?.data?.created_at &&
                                folder?.data?.folder_properties?.document_description
                            ) {
                                fullLabel += ` - ${convertDateFormat(folder?.data?.created_at)} - ${folder?.data.folder_properties?.document_description}`;
                            }
                            if (currentFolder?.label?.startsWith('Temp') && folder?.data?.entity_type === 'document' && folder?.data?.created_at) {
                                fullLabel += ` - ${convertDateFormat(folder?.data?.created_at)}`;
                            }

                            return (
                                <>
                                    {folder?.data?.entity_type === 'document' ? (
                                        <div
                                            className={`flex flex-column align-items-center gap-2 cursor-pointer p-3 
                                                ${isSelectedItem(folder.key) && !isCopiedOrCutItem(folder.key) ? 'bg-blue-200 border-blue-500 border-round' : ''} 
                                                ${isCopiedOrCutItem(folder.key) && cutMode ? 'bg-orange-100 border-orange-100 border-round' : ''} 
                                                ${isCopiedOrCutItem(folder.key) && copyMode ? 'bg-green-200 border-green-200 border-round' : ''}

                                            `}
                                            key={folder.key}
                                            onContextMenu={(e) => {
                                                e.stopPropagation();
                                                e.preventDefault();
                                                if (copyOrCutItems?.has(folder.key)) {
                                                    return;
                                                }
                                                handleRightClickSelectedItem(e, folder);
                                                openContextMenu(e, 'file', folder);
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSelectItem(e, folder);
                                            }}
                                            onDoubleClick={() => {
                                                if (!checkFolderFilePermission('view')) {
                                                    showWarning("You don't have required permission for opening folder");
                                                    return;
                                                }
                                                handleFileClick(folder);
                                            }}
                                            style={{ width: '200px' }}
                                        >
                                            <i className={`pi pi-file text-6xl text-yellow-500`}></i>
                                            <div className="flex gap-2">
                                                <div
                                                    title={fullLabel}
                                                    className={`w-full text-center text-black-500`}
                                                    style={{
                                                        maxWidth: '140px',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        userSelect: 'none'
                                                    }}
                                                >
                                                    {fullLabel}
                                                </div>
                                                {currentFolder?.label?.startsWith('Temp') && (
                                                    <div>
                                                        <Tooltip target="#info" position="top" />
                                                        <i
                                                            id="info"
                                                            className="pi pi-info-circle text-primary"
                                                            // style={{ textShadow: "0 0 5px rgb(10, 93, 228)" }}
                                                            onClick={handleFileInfoDetails}
                                                        ></i>
                                                    </div>
                                                )}
                                                {folder?.data?.is_duplicate && (
                                                    <div>
                                                        <Tooltip target="#warning" position="top" />
                                                        <i
                                                            id="warning"
                                                            className="pi pi-exclamation-triangle text-orange-600"
                                                            onClick={(e) => {
                                                                if (folder?.data?.duplicate_files.length !== 0) {
                                                                    setShowDuplicateDialog(true);
                                                                    setDuplicateData(folder?.data?.duplicate_files);
                                                                }
                                                            }}
                                                            // data-pr-tooltip={folder?.data?.duplicate_description ? folder?.data?.duplicate_description : 'No Data'}
                                                        ></i>{' '}
                                                    </div>
                                                )}
                                            </div>
                                            <div></div>
                                        </div>
                                    ) : (
                                        <div
                                            className={`flex flex-column cursor-pointer align-items-center gap-2 p-3  
                                                ${isSelectedItem(folder.key) && !isCopiedOrCutItem(folder.key) ? 'bg-blue-200 border-blue-500 border-round' : ''} 
                                                ${isCopiedOrCutItem(folder.key) && cutMode ? 'bg-orange-100 border-orange-100 border-round' : ''} 
                                                ${isCopiedOrCutItem(folder.key) && copyMode ? 'bg-green-200 border-green-200 border-round' : ''}
                                            `}
                                            key={folder.key}
                                            onContextMenu={(e) => {
                                                e.stopPropagation();
                                                e.preventDefault();
                                                if (copyOrCutItems?.has(folder?.key)) {
                                                    return;
                                                }
                                                handleRightClickSelectedItem(e, folder);
                                                openContextMenu(e, 'folder', folder);
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSelectItem(e, folder);
                                            }}
                                            onDoubleClick={async (e) => {
                                                await getPropertiesData(folder);

                                                e.stopPropagation();
                                                if (!checkFolderFilePermission('view')) {
                                                    showWarning("You don't have required permission for opening folder");
                                                    return;
                                                }
                                                handleFolderClick(folder);
                                                onSelectionChange({ value: folder.key });
                                            }}
                                            style={{ width: '200px' }}
                                        >
                                            <i className="pi pi-folder-open text-6xl text-yellow-600"></i>
                                            <div
                                                title={fullLabel}
                                                className="w-full text-center"
                                                style={{
                                                    maxWidth: '180px',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    userSelect: 'none'
                                                }}
                                            >
                                                {fullLabel}
                                            </div>
                                            <div className="text-sm text-center" style={{ userSelect: 'none' }}>{`${folder?.data?.sub_folder_count} ${folder?.data?.sub_folder_count > 1 ? 'items' : 'item'}`}</div>
                                        </div>
                                    )}
                                </>
                            );
                        })}

                <div ref={fileMenuWrapperRef}>
                    <ContextMenu model={fileItems} ref={fileMenu} />
                </div>
                <div ref={folderMenuWrapperRef}>
                    <ContextMenu model={folderItems} ref={folderMenu} />
                </div>
                {(copyMode || cutMode) && (
                    <div ref={pasteMenuWrapperRef}>
                        <ContextMenu model={pasteItems} ref={pasteMenu} />
                    </div>
                )}
            </div>
        );
    };

    const openScanDialog = () => {
        setShowScanDialog(true);
    };

    const closeScanDialog = () => {
        setShowScanDialog(false);
    };

    const dropdownOptions = {
        scanner: [
            { label: 'Mailroom Scanner1', value: 'Mailroom Scanner1' },
            { label: 'HP Laser Scan', value: 'HP Laser Scan' }
        ],
        location: [
            { label: '/Temp', value: '/Temp' },
            { label: '/1024630', value: '/1024630' }
        ],
        source: [
            { label: 'Document feeder', value: 'Document feeder' },
            { label: 'A-D feeder', value: 'A-D feeder' }
        ],
        output: [
            { label: 'Color', value: 'Color' },
            { label: 'Size', value: 'Size' }
        ],
        resolution: [
            { label: '300 dpi', value: '300 dpi' },
            { label: '400 dpi', value: '400 dpi' }
        ],
        fieldType: [
            { label: 'Text', value: 'text' },
            { label: 'Date', value: 'date' }
        ]
    };

    const handlePreview = () => {
        setShowScanDialog(false);
        setShowPreview(true);
    };

    const handleRescan = () => {
        setShowPreview(false);
        setShowScanDialog(true);
    };

    const handlePreviewCancel = () => {
        setShowPreview(false);
    };

    const handlePreviewSave = () => [setShowPreview(false)];

    const PreviewFooterContent = (
        <div className="flex justify-content-end gap-2">
            <Button label="Cancel" className="p-button-danger" onClick={handlePreviewCancel} />
            <Button label="Re-Scan" className="p-button-secondary" onClick={handleRescan} />
            <Button label="Save" onClick={handlePreviewSave} />
        </div>
    );

    const openLinkDialog = () => {
        setLinkVisible(true);
    };

    const LinkFooter = (
        <div className="flex justify-content-end gap-2">
            <Button label="Cancel" onClick={() => setConfirmLinkOpen(false)} className="p-button-secondary" />
            <Button
                label="Submit"
                onClick={() => {
                    setConfirmLinkOpen(false);
                    setLinkVisible(false);
                    setShowChildNodes(true);
                }}
            />
        </div>
    );

    const openFilterDialog = () => {
        setFilterVisible(true);
    };
    const clearFilterDialog = () => {
        setFilterVisible(false);
    };
    const submitImportDialog = async () => {
        if (selectedFile) {
            const data = await uploadFile(selectedFile, treeView ? (treeView && currentFolder?.label?.startsWith('Temp') ? currentFolder.key : treeimportkey) : currentFolder.key, 'document');
        } else {
        }
    };

    const scanUpload = () => {
        const allowedFormats = ['application/pdf', 'image/png', 'image/tif', 'image/tiff', 'image/jpeg', 'image/jpg'];
        // let validFiles = files.filter((file) => allowedFormats.length === 0 || allowedFormats.includes(file.type));

        // Filter out invalid file formats
        const invalidFiles: any = selectedFile?.filter((file) => !allowedFormats.includes(file.type));
        if (invalidFiles?.length > 0) {
            console.error('No valid files selected. Allowed formats are', allowedFormats.join(', '));
            toast.current?.show({
                severity: 'error',
                summary: 'Invalid File Format',
                detail: 'Please upload only PDF or image files',
                life: 5000
            });
            return;
        } else {
        }

        const formData = new FormData();
        selectedFile?.forEach((file) => {
            formData.append('file', file); // Append each file under the key 'files'
        });
        setLoading(true);

        axios
            .post(`${process?.env?.NEXT_PUBLIC_SCAN_URL}/upload`, formData)
            .then((res) => {
                setShowScanDialog(false);
                setLoading(false);
                setSelectedFile([]);
                showSuccess('File uploaded successfully');
            })
            .catch((err) => {
                // setShowScanDialog(false);
                setLoading(false);
                // setSelectedFile([]);
                showError(err?.response?.data?.message);
            });
    };

    const uploadFile = async (files: File[], parent_id: string, entity_type: string) => {
        const allowedFormats = ['application/pdf'];

        // Filter out invalid file formats
        const invalidFiles = files.filter((file) => !allowedFormats.includes(file.type));
        if (invalidFiles.length > 0) {
            console.error('No valid files selected. Allowed formats are', allowedFormats.join(', '));
            toast.current?.show({
                severity: 'error',
                summary: 'Invalid File Format',
                detail: 'Please upload only PDF files',
                life: 5000
            });
            return;
        } else {
        }

        const formData = new FormData();
        files?.forEach((file) => {
            formData.append('files', file); // Append each file under the key 'files'
        });
        formData.append('parent_id', parent_id ? parent_id : selectedKey);
        formData.append('entity_type', entity_type);
        formData.append('entity_setting', documenttypeid?.id);
        setisLoading(true);
        if (documenttypeid?.id) {
            commonService
                .fileUploadService(`/folder/manual-folder`, formData)
                .then((res: any) => {
                    const convertedChildren = convertToTreeData1(res?.data);

                    if (treeView && !currentFolder?.label?.startsWith('Temp')) {
                        // const updatedTreeData = updateTreeNodeChildren(currentFolder.children, parent_id, convertedChildren);
                        // const countUpdatedTreeData = updateSubFolderCount(updatedTreeData, parent_id);
                        // setCurrentFolder((prev: any) => ({ ...prev, ...currentFolder, children: countUpdatedTreeData }));
                        handleSyncWithoutToaster();

                        showSuccess(res?.message);
                        setImportVisible(false);
                        setisLoading(false);
                    } else {
                        let selectedNode = findNodeByIdInitial(treeData, parent_id ? parent_id : selectedKey);

                        const updatedTreeData = updateNodeChildren(treeData, parent_id ? parent_id : selectedKey, convertedChildren);
                        const countUpdatedTreeData = updateSubFolderCount(updatedTreeData, parent_id ? parent_id : selectedKey);
                        setTreeData(countUpdatedTreeData);

                        const updatedPanelData = updateNodeChildren(panelData, parent_id ? parent_id : selectedKey, convertedChildren);
                        const countUpdatedPanelData = updateSubFolderCount(updatedPanelData, parent_id ? parent_id : selectedKey);
                        setPanelData(countUpdatedPanelData);

                        selectedNode = findNodeByIdInitial(updatedTreeData, parent_id ? parent_id : selectedKey);
                        selectedNode.data.sub_folder_count = selectedNode.data.sub_folder_count + 1;
                        setCurrentFolder(selectedNode);

                        showSuccess(res?.message);
                        setImportVisible(false);
                        setisLoading(false);
                    }
                })
                .catch((err: any) => {
                    showError(err?.message);
                    setImportVisible(false);
                    setisLoading(false);
                });
        } else {
            setImportError('Please select a document type');
            setisLoading(false);
        }
    };

    const filterHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2 ">
            <span className="font-bold white-space-nowrap">Filter</span>
        </div>
    );

    const footerContent = (
        <div className="flex justify-content-end gap-2">
            <Button label="Clear" onClick={clearFilterDialog} className="p-button-secondary" />
            <Button label="Submit" onClick={clearFilterDialog} />
        </div>
    );

    const importHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-3">
            <i className="pi pi-cloud-download text-primary " style={{ fontSize: '1.5rem' }} /> <span className="font-bold white-space-nowrap">Imports</span>
        </div>
    );
    const headerTask = (
        <>
            <Tooltip target=".truncated-folder-name" />

            <span className="font-bold white-space-nowrap">
                Create Task -{' '}
                <span
                    className="truncated-folder-name font-light"
                    data-pr-tooltip={file?.display_folder_name}
                    style={{
                        maxWidth: '350px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        display: 'inline-block',
                        verticalAlign: 'bottom'
                    }}
                >
                    {file?.display_folder_name}
                </span>
            </span>
        </>
    );
    const scanHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <img src="/demo/images/documents/scan.png" alt="scan" width="20px" /> <span className="font-bold white-space-nowrap">Scanner</span>
        </div>
    );

    const importFooterContent = (
        <div className="grid px-3">
            <div className="col-6">
                <Button
                    className="w-full p-button-secondary"
                    label="Cancel"
                    onClick={() => {
                        setImportVisible(false);
                        setSelectedFile(null);
                        setImportError(null);
                    }}
                />
            </div>
            <div className="col-6">
                <Button
                    className="w-full"
                    label="Import"
                    onClick={() => {
                        // setOpenfiletypestructure(true);
                        submitImportDialog();
                    }}
                    disabled={!selectedFile || !selectedFile?.length}
                />
            </div>
        </div>
    );

    const scanFooterContent = (
        <div className="grid px-3">
            <div className="col-6">
                <Button
                    className="w-full p-button-secondary"
                    label="Cancel"
                    onClick={() => {
                        setShowScanDialog(false);
                        setSelectedFile([]);
                    }}
                />
            </div>
            <div className="col-6">
                <Button
                    className="w-full"
                    label="Submit"
                    disabled={!selectedFile || !selectedFile?.length}
                    onClick={() => {
                        scanUpload();
                    }}
                />
            </div>
        </div>
    );
    const onTemplateSelect = (e: any) => {
        const file = e.files;
        setSelectedFile(file);
        let _totalSize = totalSize;
        let files = e.files;

        for (let i = 0; i < files.length; i++) {
            _totalSize += files[i].size || 0;
        }

        setTotalSize(_totalSize);
    };

    const onTemplateUpload = (e: FileUploadUploadEvent) => {
        let _totalSize = 0;

        e?.files.forEach((file) => {
            _totalSize += file.size || 0;
        });

        setTotalSize(_totalSize);
        setImportVisible(false);
        toast.current?.show({ severity: 'info', summary: 'Success', detail: 'File Uploaded' });
    };

    const onTemplateRemove = (file: File, callback: Function) => {
        setTotalSize(totalSize - file.size);
        setSelectedFile((prevFiles: any) => prevFiles.filter((f: any) => f.name !== file.name));
        callback();
    };

    const onTemplateClear = () => {
        setTotalSize(0);
    };

    const headerTemplate = (options: FileUploadHeaderTemplateOptions) => {
        const { className, chooseButton, uploadButton, cancelButton } = options;
        return (
            <div className={className} style={{ backgroundColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {chooseButton}
            </div>
        );
    };

    const itemTemplate = (inFile: object, props: ItemTemplateOptions) => {
        const file = inFile as File;
        return (
            <div className="flex flex-column gap-3">
                <div className="flex align-items-center justify-content-between gap-3">
                    <div className="flex gap-3 align-items-center">
                        <div className={classNames('flex justify-content-center align-items-center border-circle bg-primary-50 text-primary p-3')}>
                            <i className={`pi pi-file`} style={{ fontSize: '2rem' }}></i>
                        </div>
                        <div className="flex flex-column gap-2">
                            <Tooltip target="[data-pr-tooltip]" />
                            <span className="text-left font-bold overflow-hidden text-overflow-ellipsis white-space-nowrap max-w-20rem" data-pr-tooltip={file.name} data-pr-position="top" data-pr-tooltip-options={`{position: 'top'}`}>
                                {file.name}
                            </span>

                            <span className="text-left font-semibold text-600">{props.formatSize}</span>
                        </div>
                    </div>
                    <i className="pi pi-trash cursor-pointer" style={{ fontSize: '2rem' }} onClick={() => onTemplateRemove(file, props.onRemove)}></i>
                </div>
            </div>
        );
    };

    const emptyTemplate = () => {
        return (
            <div className="flex align-items-center flex-column">
                <i className="pi pi-download mt-1 p-3" style={{ fontSize: '3em', borderRadius: '50%', backgroundColor: 'var(--surface-b)', color: 'var(--surface-d)' }}></i>
                <span style={{ fontSize: '1em', fontWeight: 'bold', color: 'var(--text-color-secondary)' }} className="my-5">
                    Choose a file or drag it here.
                </span>
            </div>
        );
    };

    const chooseOptions = {
        label: 'Click to browse',
        className: 'custom-choose-btn p-button-text font-bold'
    };

    const uploadOptions = {
        label: 'Upload',
        className: 'custom-upload-btn p-button-text'
    };

    const cancelOptions = {
        label: 'Cancel',
        className: 'custom-cancel-btn p-button-danger p-button-text'
    };

    // zip
    const submitExportDialog = async () => {
        const folderIds = Array.from(selectedItems);

        const AlteredFolderIds = folderIds?.map((item: any) => {
            return item?.id;
        });

        const selectedItemsArray = Array.from(selectedItems);

        const tempIds = selectedItemsArray.map((item) => {
            return item.id;
        });
        let fileExtension;
        if (isFolder || AlteredFolderIds?.length > 1) {
            fileExtension = '.zip';
        } else {
            fileExtension = '.pdf';
        }

        // ternary are to ensure that the export name doesn't become undefined in both right click export and icon button click export ( select and export )
        const fileNameWithoutExtension = treeView ? (file?.data?.display_folder_name || file?.display_folder_name)?.split('.').slice(0, -1).join('.') : file.data?.display_folder_name?.split('.').slice(0, -1).join('.');
        let FileName = isFolder ? (treeView ? `${file?.data?.folder_name || file?.folder_name}${fileExtension}` : `${file.data?.folder_name}${fileExtension}`) : `${fileNameWithoutExtension}${fileExtension}`;

        if (customFileName && selectedItems.size > 1) {
            FileName = `${customFileName}.zip`;
        }

        const apiEndpoint = isFolder
            ? `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/folder/download-folder` // Use folder API
            : `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/folder/download-file`; // Use file API

        const requestBody: any = {
            //  folderIds: selectedItems.size > 0 ? AlteredFolderIds : tempIdsforRightClick,
            folderIds: tempIds,
            isAnnotations: exportCheckboxStatus
        };
        setLoading(true);
        try {
            const jwtToken = getCookie('authToken');

            const response = await axios.post(apiEndpoint, requestBody, {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwtToken}`
                },
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', FileName); // Append file extension
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setLoading(false);
            setExportVisible(false);
            handleClearSelectedItems();
            setFileName('');
            setFolderName('');
            setFile(null);
            setFolder(null);
            setExportCheckboxStatus(false);
        } catch (error: any) {
            if (error.response && error.response.data) {
                try {
                    // Convert blob error response to JSON
                    const reader = new FileReader();
                    reader.onload = () => {
                        try {
                            const errorData = JSON.parse(reader.result as string);
                            showError(errorData.message || 'An unknown error occurred');
                        } catch (parseError) {
                            showError('Failed to parse error response');
                        }
                    };
                    reader.readAsText(error.response.data);
                    setLoading(false);
                } catch (blobError) {
                    showError('Error processing response');
                    setLoading(false);
                }
            } else {
                showError(error.message || 'Unknown error occurred');
                setLoading(false);
            }
            setLoading(false);
        }
    };

    const exportHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-3">
            <i className="pi pi-upload text-primary text-xl"></i>
            <span className="font-bold white-space-nowrap">Export</span>
        </div>
    );

    const exportFooterContent = (
        <div className="grid px-3">
            <div className="col-6">
                <Button
                    className="w-full p-button-secondary"
                    label="Cancel"
                    onClick={() => {
                        setExportVisible(false);
                        setExportCheckboxStatus(false);
                    }}
                />
            </div>
            <div className="col-6">
                <Button className="w-full" label="Export" onClick={submitExportDialog} disabled={selectedItems.size === 0} />
            </div>
        </div>
    );

    const NewFolderHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-2">
            <span className="font-bold white-space-nowrap">New Folder</span>
        </div>
    );

    const NewFolderFooterContent = (
        <div className="grid px-3">
            <div className="col-6">
                <Button
                    className="w-full p-button-secondary"
                    label="Cancel"
                    onClick={() => {
                        setnewFolderPopup(false);
                        setNewFolderName('');
                        setFolderNameOptions([]);
                    }}
                />
            </div>
            <div className="col-6">
                <Button className="w-full" label="Create" disabled={!selectedFolderName.id} onClick={handleCreateNewFolder} />
            </div>
        </div>
    );

    const freezeTreeAPICall = (isFreezeStatus: any) => {
        updateDepartment(isFreezeStatus, pandelData);
    };

    const updateDepartment = async (newFreezeState: boolean, id: any) => {
        try {
            const res = await commonService?.patchService(`/folder/freeze/${id}`, {
                is_freezed: newFreezeState
            });

            handleFreezeClose();
            showSuccess(res?.message);
            setTimeout(() => {
                setFreezeTree(newFreezeState);
            }, 200);
        } catch (err: any) {
            showError(err?.msg || 'Something went wrong');
        }
    };

    const deleteFreezeDialogFooter = () => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleFreezeClose} className="p-button-text" />
                {freezeTree ? (
                    <Button
                        label={'Unfreeze'}
                        icon="pi pi-lock-open"
                        onClick={() => freezeTreeAPICall(false)} // Proceed with activation
                        autoFocus
                    />
                ) : (
                    <Button
                        label={'Freeze'}
                        icon="pi pi-lock"
                        onClick={() => freezeTreeAPICall(true)} // Proceed with activation
                        autoFocus
                    />
                )}
            </>
        );
    };

    const handleFreezeClose = () => {
        setFreezeConfirmVisible(false);
    };

    const confirmFreezeDialog = () => {
        return (
            <Dialog
                visible={freezeConfirmVisible}
                draggable={false}
                style={{ width: '450px' }}
                header={`Confirmation ${freezeTree ? 'Unfreeze' : 'Freeze'}`}
                modal
                footer={deleteFreezeDialogFooter}
                onHide={handleFreezeClose}
                transitionOptions={{ timeout: 0 }}
            >
                {!freezeTree && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <i className="pi pi-exclamation-triangle" style={{ fontSize: '2.5rem', color: 'orange' }}></i>
                        <p style={{ margin: 0 }}>Move all documents before freezing a file. No actions can be done while the file is frozen.</p>
                    </div>
                )}

                <p style={{ marginLeft: freezeTree ? '0px' : '3rem' }}>{`Are you sure you want to ${freezeTree ? 'Unfreeze' : 'Freeze'} this file?`}</p>
            </Dialog>
        );
    };

    const nodeTemplate = (node: any, options: any) => {
        if (currentFolder?.label?.startsWith('Temp') && node?.data?.entity_type === 'document') {
            setFreezeTree(false);
        }

        let icon = 'pi-file-pdf';
        let formattedColor: string = 'text-yellow-600';
        // let iconClass: string = `pi ${icon} ${node.data?.is_duplicate ? 'text-red-500' : 'text-yellow-500'}`;
        let iconClass: string = `pi ${icon} text-red-400`;

        if (node?.data?.is_marked) {
            const markerColor = node?.data?.page_mark?.marker_color;
            formattedColor = markerColor?.startsWith('#') ? markerColor : `#${markerColor}`;
            iconClass = 'pi pi-circle-fill';
        }

        if (node.data.entity_type === 'folder') {
            icon = options.expanded ? 'pi-folder-open' : 'pi-folder';
            iconClass = `pi ${icon} text-yellow-500`;
        } else if (node?.data?.is_marked) {
            const markerColor = node?.data?.page_mark?.marker_color;
            formattedColor = markerColor?.startsWith('#') ? markerColor : `#${markerColor}`;
            iconClass = 'pi pi-circle-fill'; // Change file icon to circle-fill
        }
        let fullLabel: string;
        let labelParts: { text: string; style: React.CSSProperties }[] = [];
        if (node.data.page_number && !node?.data?.is_marked) {
            icon = 'pi-file';
            iconClass = `pi ${icon}`;
        }
        if (node.data.page_number) {
            const truncatedDisplayName = node?.label.length > 30 ? `${node?.label.substring(0, 30)}...` : node?.label;
            labelParts.push({ text: truncatedDisplayName, style: {} });
            fullLabel = node?.label;
        } else if (node.data.entity_type === 'folder') {
            const truncatedDisplayName = node?.label.length > 30 ? `${node?.label.substring(0, 30)}...` : node?.label;
            labelParts.push({ text: truncatedDisplayName + `\u0020(${node?.data?.pages_count})`, style: { fontWeight: 'bold', fontSize: '15px' } });
            fullLabel = node.label + `\u0020(${node?.data?.pages_count})`;
        } else {
            // labelParts.push({ text: node?.data?.display_folder_name, style: { fontWeight: 'bold' } });
            // fullLabel = node?.data?.display_folder_name;
            const truncatedDisplayName = node?.data?.display_folder_name?.length > 30 ? `${node?.data?.display_folder_name.substring(0, 30)}...` : node?.data?.display_folder_name;

            labelParts.push({ text: truncatedDisplayName, style: { fontWeight: 'bold' } });
            fullLabel = node?.data?.display_folder_name;
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder last modified date') && node?.data?.updated_at) {
            fullLabel += ` - ${convertDateFormat(node?.data?.updated_at)}`;
            labelParts.push({
                text: ` - ${convertDateFormat(node?.data?.updated_at)}`,
                style: {}
            });
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder type names') && node.data.folder_properties?.folder_type && fullLabel?.split('-')[0] !== 'File') {
            fullLabel += ` - ${node.data.folder_properties?.folder_type}`;
            labelParts.push({
                text: ` - ${node.data.folder_properties?.folder_type}`,
                style: {}
            });
        }

        if (node.data.entity_type === 'folder' && selectedFolderOptions?.includes('Show folder description') && node.data.folder_properties?.folder_description) {
            fullLabel += ` - ${node?.data.folder_properties?.folder_description}`;
            labelParts.push({
                text: ` - ${node?.data.folder_properties?.folder_description}`,
                style: { fontWeight: 'bold' }
            });
        }

        const filePattern = /^File-+/;
        const hasFileLabel = labelParts.some((part) => filePattern.test(part.text));

        if (hasFileLabel && currentFolder?.children[0]?.data?.id === node?.data?.id) {
            labelParts.push({
                text: `icon`,
                style: {} // You can customize this style if needed
            });
        }

        if (
            node?.data?.entity_type === 'document' &&
            !node?.data?.page_number &&
            selectedDocumentOption?.includes('Date, Type Name, Type Description') &&
            node?.data?.created_at &&
            node?.data?.folder_properties?.document_type &&
            node?.data?.folder_properties?.document_description
        ) {
            labelParts.push({
                text: `- ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });

            labelParts.push({
                text: ` - ${node.data.folder_properties?.document_type}`,
                style: {}
            });

            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += `- ${convertDateFormat(node?.data?.created_at)} - ${node.data.folder_properties?.document_type} - ${node?.data.folder_properties?.document_description}`;
        }
        if (
            node?.data?.entity_type === 'document' &&
            !node?.data?.page_number &&
            selectedDocumentOption?.includes('Date, Type Name, Document Description') &&
            node?.data?.created_at &&
            node?.data?.folder_properties?.document_type &&
            node?.data?.folder_properties?.document_description
        ) {
            labelParts.push({
                text: `- ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });

            labelParts.push({
                text: ` - ${node.data.folder_properties?.document_type}`,
                style: {}
            });

            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += `- ${convertDateFormat(node?.data?.created_at)} - ${node.data.folder_properties?.document_type} - ${node?.data.folder_properties?.document_description}`;
        }
        if (node?.data?.entity_type === 'document' && !node?.data?.page_number && selectedDocumentOption?.includes('Date, Document Description') && node?.data?.created_at && node?.data?.folder_properties?.document_description) {
            labelParts.push({
                text: ` - ${convertDateFormat(node?.data?.created_at)}`,
                style: {}
            });
            labelParts.push({
                text: `- ${node?.data.folder_properties?.document_description}`,
                style: { fontWeight: 'bold' }
            });
            fullLabel += ` - ${convertDateFormat(node?.data?.created_at)} - ${node?.data.folder_properties?.document_description}`;
        }
        // if (currentFolder?.label?.startsWith('Temp') && node?.data?.entity_type === 'document' && node?.data?.created_at) {
        //     labelParts.push({
        //         text: ` - ${convertDateFormat(node?.data?.created_at)}`,
        //         style: {}
        //     });
        //     fullLabel += ` - ${convertDateFormat(node?.data?.created_at)}`;
        // }
        const truncatedLabel = fullLabel?.length > 35 ? `${fullLabel?.substring(0, 30)}...` : fullLabel;

        // Determine dynamic background color for the node
        const isCut = cutMode && copyOrCutItems.has(node.key);
        const isCopied = copyMode && copyOrCutItems.has(node.key);
        const isSelected = selectedKey?.[node.key] ?? false;

        const backgroundColor = isSelected
            ? isCut
                ? 'rgba(255, 165, 0, 0.2)' // Cut color
                : isCopied
                ? 'rgba(0, 255, 0, 0.2)' // Copied color
                : 'rgba(0, 73, 143, 0.12)' // Default selected color
            : 'transparent';

        const handleFileInfoDetails = () => {
            if (node?.data?.reason && Object.keys(node.data.reason).length > 0) {
                setShowInfoDialog(true);
                let fileInfoData: any = {};
                fileInfoData = node?.data?.reason;
                fileInfoData.created_at = node?.data?.created_at;
                fileInfoData.temp_id = node?.data?.temp_id;
                fileInfoData.loss_type = node?.data?.loss_type;
                fileInfoData.claimant = node?.data?.sub_claimant_name;
                setFileInfoData(fileInfoData);
            }
        };

        return (
            <div
                className="flex items-center w-full h-full"
                style={{
                    backgroundColor, // Unified background color for toggler and content
                    borderRadius: '5px', // Rounded corners
                    padding: '0.5rem' // Spacing within the container
                }}
            >
                <span className={`p-treenode-content flex align-items-center gap-2 py-2 w-full text-black-500`} title={fullLabel}>
                    <i className={iconClass} style={{ color: node?.data?.is_marked ? formattedColor : '#facc15' }}></i>
                    {/* <span>{fullLabel}
                        
                    </span> */}
                    <span>
                        {labelParts.map((part, index) => {
                            return (
                                <>
                                    <span key={index} style={part.style}>
                                        {part.text === 'icon' ? (
                                            // checkPermission('freeze_document') ? (
                                            //     <>
                                            //         <i
                                            //             data-pr-tooltip={freezeTree ? 'Frozen' : 'File is active'}
                                            //             data-pr-position="top"
                                            //             onClick={() => setFreezeConfirmVisible(true)}
                                            //             style={{ marginLeft: '5px', cursor: 'pointer' }}
                                            //             className={`tooltip-icon pi ${freezeTree ? 'pi-lock' : 'pi-lock-open'}`}
                                            //         ></i>
                                            //     </>
                                            // ) : (
                                            //     <>
                                            //         <i
                                            //             style={{ marginLeft: '5px', cursor: 'not-allowed' }}
                                            //             className={`tooltip-icon pi ${freezeTree ? 'pi-lock' : 'pi-lock-open'}`}
                                            //             onClick={() => showWarning('You dont have permission for freeze/unfreeze')}
                                            //         ></i>
                                            //     </>
                                            // )
                                            <></>
                                        ) : (
                                            <span
                                                style={{
                                                    pointerEvents: freezeTree ? 'none' : 'auto',
                                                    opacity: freezeTree ? 0.6 : 1
                                                }}
                                            >
                                                {part.text}
                                            </span>
                                        )}
                                    </span>

                                    {/* Only declare Tooltip once */}
                                    <Tooltip target=".tooltip-icon" />
                                </>
                            );
                        })}
                    </span>

                    {currentFolder?.label?.startsWith('Temp') && node?.data?.entity_type !== 'folder' && !node?.data?.page_number && (
                        <div>
                            <Tooltip target="#info" position="top" />
                            <i
                                id="info"
                                className="pi pi-info-circle text-primary"
                                // style={{ textShadow: "0 0 5px rgb(10, 93, 228)" }}
                                onClick={handleFileInfoDetails}
                            ></i>
                        </div>
                    )}
                    {node.data?.is_duplicate && !node?.data?.page_number && (
                        <div>
                            <Tooltip target="#warning" position="top" />
                            <i
                                id="warning"
                                className="pi pi-exclamation-triangle text-orange-600"
                                onClick={(e) => {
                                    if (node?.data?.duplicate_files.length !== 0) {
                                        setShowDuplicateDialog(true);
                                        setDuplicateData(node?.data?.duplicate_files);
                                    }
                                }}
                            ></i>
                        </div>
                    )}
                </span>
            </div>
        );
    };

    const TreeTogglerTemplate = (node: any, options: any) => {
        // getPropertiesData(node);
        const isCut = cutMode && copyOrCutItems.has(node.key);
        const isCopied = copyMode && copyOrCutItems.has(node.key);
        const isSelected = selectedKey?.[node.key] ?? false;

        const backgroundColor = isSelected
            ? isCut
                ? 'rgba(255, 165, 0, 0.2)' // Cut color
                : isCopied
                ? 'rgba(0, 255, 0, 0.2)' // Copied color
                : 'rgba(0, 73, 143, 0.12)' // Default selected color
            : 'transparent';

        return (
            <div
                className="flex items-center h-full"
                style={
                    {
                        // Unified background color for toggler and content
                        // background: `${backgroundColor}`,
                        // borderRadius: '5px 0 0 5px', // Rounded corners
                        // paddingTop: '0.8rem', // Spacing within the container
                        // paddingBottom: '0.8rem',
                        // paddingLeft: '0.2rem',
                        // paddingRight: '0.2rem'
                    }
                }
            >
                <button
                    type="button"
                    className={`p-tree-toggler p-link p-0 flex align-items-center justify-content-center ${options.expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'}`}
                    style={{
                        backgroundColor: 'transparent',
                        border: 'none',
                        borderRadius: '50%', // Circle appearance for the toggler
                        width: '1.5rem',
                        height: '1.5rem',
                        marginRight: '0.5rem', // Space between toggler and node content
                        cursor: 'pointer'
                    }}
                    // disabled={!checkFolderFilePermission('view')}
                    onClick={options.onClick}
                ></button>
            </div>
        );
    };

    const onTreeSelect = (node: any) => {
        const breadcrumbPath = getBreadcrumbPath(node, treeData); // Recursive function to find the path
        setBreadcrumbs((prev: any) => breadcrumbPath);
    };

    const getBreadcrumbPath = (node: any, data: any[]) => {
        const path = [];
        let currentNode = node;
        while (currentNode) {
            path.unshift({ label: currentNode.label, key: currentNode.key });
            currentNode = data.find((item) => item.key === currentNode.parentKey); // Assuming each node has a parentKey
        }
        return path;
    };

    const handleBreadcrumbClick = (key: string) => {
        // Update selection and breadcrumb trail
        handleClickOutside();
        setBreadcrumbs((prev: any) => prev.slice(0, prev.findIndex((b: any) => b.key === key) + 1));
        onSelectionChange({ value: key }); // Update Tree or folder state if needed
    };

    const SearchHeaderElement = (
        <div className="inline-flex align-items-center justify-content-center gap-3">
            <i className="pi pi-search text-primary text-xl"></i> <span className="font-bold white-space-nowrap">Search</span>
        </div>
    );

    const [panelTree, setPanelTree] = useState<Record<string, CustomTreeNode[]>>({});

    let baseTreeNodes: CustomTreeNode[] = [
        {
            key: uuidv4(),
            label: 'MARKED PAGES',
            is_root: true,
            type: 'marked',
            leaf: false,
            children: [], // Initially empty, to be populated on toggle
            index: '0'
        },
        {
            key: uuidv4(),
            label: 'RELATED FILES',
            is_root: true,
            type: 'related',
            leaf: false,
            children: [], // Initially empty, to be populated on toggle
            index: '1'
        },
        {
            key: uuidv4(),
            label: 'TASKS',
            is_root: true,
            type: 'tasks',
            leaf: false,
            children: [],
            index: '2'
        },
        {
            key: uuidv4(),
            label: 'DUPLICATE CLAIMS',
            is_root: true,
            type: 'duplicates',
            leaf: false,
            children: [],
            index: '3'
        },
        {
            key: uuidv4(),
            label: 'IDENTIFIED TASKS',
            is_root: true,
            type: 'identified_tasks',
            leaf: false,
            children: [],
            index: '4'
        }
    ];

    const gettreeWithoutRelatedfiles = (): CustomTreeNode[] => [
        {
            key: '0',
            label: 'MARKED PAGES',
            type: 'marked',
            leaf: false,
            children: [] // Initially empty, to be populated on toggle
        },

        {
            key: '2',
            label: 'DIARIES',
            type: 'diaries',
            leaf: false,
            children: []
        },
        {
            key: '3',
            label: 'TASKS',
            type: 'tasks',
            leaf: false,
            children: []
        }
    ];

    const getPanelTree = (hideRelatedFiles: boolean, hideMarkedPages: boolean, hideDuplicate: boolean, data: any, hideIdentifiedTasks: boolean): CustomTreeNode[] => {
        const getData = baseTreeNodes
            ?.filter((node) => (!hideRelatedFiles || node.type !== 'related') && (!hideMarkedPages || node.type !== 'marked') && (!hideDuplicate || node.type !== 'duplicates') && (hideIdentifiedTasks || node.type !== 'identified_tasks'))
            .map((node) => ({
                ...node,
                key: uuidv4(),
                data: data?.data
            }));
        return getData;
    };
    // const getPanelTree = (hideRelatedFiles: boolean, hideMarkedPages: boolean, hideDuplicate: boolean, data: any, hideIdentifiedTasks: boolean): CustomTreeNode[] => {
    //     const getData = baseTreeNodes
    //         .filter((node) => {
    //             if (hideRelatedFiles && node.type === 'related') return false;
    //             if (hideMarkedPages && node.type === 'marked') return false;
    //             if (hideDuplicate && node.type === 'duplicates') return false;
    //             if (hideIdentifiedTasks && node.type === 'identified_tasks') return false;

    //             return true;
    //         })
    //         .map((node) => ({
    //             ...node,
    //             key: uuidv4(), // Regenerate key if needed
    //             data: data?.data
    //         }));

    //     return getData;
    // };

    // const ensurePanelTreeInitialized = (panelId: string, data?: any) => {
    //     setPanelTree((prevTreeMap) => {
    //         if (!prevTreeMap[panelId]) {
    //             const hideRelatedFiles = navigatoroptions?.related_files === 'auto_hide' && data?.data?.linked_files?.length === 0;
    //             const hideMarkedPages = navigatoroptions?.marked_pages === 'auto_hide' && data?.data?.marked_page === false;

    //             return {
    //                 ...prevTreeMap,
    //                 [panelId]: getPanelTree(hideRelatedFiles, hideMarkedPages, data)
    //             };
    //         }

    //         return prevTreeMap;
    //     });
    // };

    const ensurePanelTreeInitialized = (panelId: string, data?: any, tasks?: any) => {
        setPanelTree((prevTreeMap) => {
            // forcing reinitialization of panelTree[panelId] if the panel is empty or invalid ( added fix to avoid empty panel on handleRelatedFilesOpen )
            const existingTree = prevTreeMap[panelId];
            const isTreeValid = Array.isArray(existingTree) && existingTree.length > 0;
            if (tasks?.length > 0 || !isTreeValid) {
                const hideRelatedFiles = (navigatoroptions?.related_files === 'auto_hide' && data?.data?.linked_files?.length === 0) || data?.label.startsWith('Temp');
                const hideMarkedPages = navigatoroptions?.marked_pages === 'auto_hide' && data?.data?.marked_page === false;
                const hideDuplicate = data?.label.startsWith('Temp');
                const hideIdentifiedTasks = tasks?.length > 0;

                return {
                    ...prevTreeMap,
                    [panelId]: getPanelTree(hideRelatedFiles, hideMarkedPages, hideDuplicate, data, hideIdentifiedTasks)
                };
            } else {
                const hideRelatedFiles = (navigatoroptions?.related_files === 'auto_hide' && data?.data?.linked_files?.length === 0) || data?.label.startsWith('Temp');
                const hideMarkedPages = navigatoroptions?.marked_pages === 'auto_hide' && data?.data?.marked_page === false;
                const hideDuplicate = data?.label.startsWith('Temp');
                const hideIdentifiedTasks = tasks?.length > 0;

                return {
                    ...prevTreeMap,
                    [panelId]: getPanelTree(hideRelatedFiles, hideMarkedPages, hideDuplicate, data, hideIdentifiedTasks)
                };
            }

            return prevTreeMap;
        });
    };

    const nodeTemplate1 = (node: any, options: TreeNodeTemplateOptions) => {
        let icon = 'pi-file';
        if (node.children) {
            icon = options.expanded ? 'pi-folder-open' : 'pi-folder';
        }

        return (
            <span className="flex align-items-center gap-2 justify-content-between">
                <i className={`pi ${icon} text-yellow-600`}></i>
                <span>{node.label}</span>
                {/* <Badge className="ml-auto" value={2} severity="info" /> */}
            </span>
        );
    };

    const nodeTemplate2 = (node: any, options: TreeNodeTemplateOptions) => {
        let icon = 'pi-file';
        switch (node.type) {
            case 'marked':
                icon = 'pi-pencil';
                break;
            case 'related':
                icon = 'pi-link';
                break;
            case 'diaries':
                icon = 'pi-book';
                break;
            case 'tasks':
                icon = 'pi-list';
                break;
        }
        const isTaskNode = node.startDate && node.name && node.assigned_to;
        return (
            <span
                id={`node-tooltip-${node.key}`} // Unique ID for the tooltip
                className="flex align-items-center gap-2 justify-content-between cursor-pointer hover:text-primary"
            >
                <i className={`pi ${icon} text-yellow-600`}></i>
                <span>{node.label}</span>
                {isTaskNode && (
                    <Tooltip target={`#node-tooltip-${node.key}`}>
                        <p>
                            <span>Flow: </span>
                            ATIC
                        </p>
                        <p>
                            <span>Step: </span>
                            {node?.team}
                        </p>

                        <p>
                            {' '}
                            <span>Priority: </span>
                            {node?.priority}
                        </p>
                        <p>
                            <span>Assigned To: </span>
                            {node?.assigned_to}
                        </p>
                        <p>
                            {' '}
                            <span>From User: </span>
                            {node?.scanned_by}
                        </p>
                    </Tooltip>
                )}
            </span>
        );
    };

    const handleRelatedFilesOpen = async (data: any) => {
        getBasicInfo(data);
        const addData = await fetchOriginalData(data?.data?.id);
        handleAdvancedSearchResult([addData]);
    };

    const getBasicInfo = (data: any) => {
        setClaimNo(data?.data?.folder_name);

        commonService
            .getServices(`/folder/basic-info/${data?.data?.id}`)
            .then((res) => {
                setBasicInfo(res?.data);
            })
            .catch((err) => {});
    };

    const markedpagehighlight = (node: any) => {
        setSelectedKey((prevSelectedKey: any) => {
            const updatedKey = {
                // ...prevSelectedKey,
                [node.key]: true // Add node key to selectedKey
            };

            return updatedKey; // Return the new state correctly
        });

        // setSelectedKey("48497d1a-a1b7-4352-9f9c-890de1fa9d24")
    };

    useEffect(() => {
        // Trigger highlight on mount
        if (identifiedtasks?.length) {
            setHighlight(true);

            const timer = setTimeout(() => {
                setHighlight(false);
            }, 5000); // 2 seconds
            return () => clearTimeout(timer); // Cleanup
        }
    }, [identifiedtasks]);
    const panelTreeTemplate = (node: CustomTreeNode) => {
        let icon = 'pi-file'; // Default icon
        switch (node.type) {
            case 'marked':
                icon = 'pi-pencil';
                break;
            case 'related':
                icon = 'pi-link';
                break;
            case 'diaries':
                icon = 'pi-book';
                break;
            case 'tasks':
                icon = 'pi-list';
                break;
            case 'marked-page': // For individual marked pages
                icon = 'pi-file-pdf';
                break;
            default:
                icon = 'pi-folder';
        }

        let formattedColor: string = '';

        if (node.type === 'marked-page') {
            formattedColor = node?.color?.startsWith('#') ? node.color : `#${node.color}`;
        }
        const markedPageCount = node.type === 'marked' && node?.data?.marked_page ? node?.data?.marked_page : 0;
        const linkedFilesCount = node.type === 'related' && node?.data?.linked_files ? node?.data?.linked_files.length : 0;
        const duplicateCount = node.type === 'duplicates' && node?.data?.duplicate_folder ? node?.data?.duplicate_folder?.length : 0;
        const taskCount = node.type === 'tasks' && node?.data?.tasks_count ? node?.data?.tasks_count : 0;

        const truncatedMarkName = !node.is_root && node?.mark_name?.length > 20 ? `${node.mark_name.substring(0, 18)}...` : node.mark_name;
        let truncatedRelatedFile: string = '';
        let truncatedMarkedFile: string = '';
        if (node.label) {
            truncatedRelatedFile = !node.is_root && node?.label.length > 20 ? `${node.label?.substring(0, 18)}...` : node.label;
            truncatedMarkedFile = !node.is_root && node?.label.length > 20 ? `${node.label?.substring(0, 18)}...` : node.label;
        }
        return (
            <span className={`flex align-items-center gap-2 `}>
                {/* Display the icon */}
                {/* <i className={`pi ${icon} text-yellow-600`}></i> */}

                {/* Display label and color for marked-page */}
                <>
                    {node.type === 'marked-page' ? (
                        <span className="flex align-items-center gap-2 cursor-pointer" style={{ paddingLeft: '2.1rem' }} onClick={() => markedpagehighlight(node)}>
                            <div
                                style={{
                                    width: '16px',
                                    height: '16px',
                                    backgroundColor: formattedColor, // Assuming node.color contains the marker color
                                    borderRadius: '4px',
                                    border: '1px solid #ccc',
                                    marginLeft: '1.5rem'
                                }}
                                title={node.is_root ? undefined : node.mark_name} // Tooltip showing marker name
                            ></div>

                            <span title={node.label}>{node.is_root ? node.label : truncatedMarkedFile}</span>
                        </span>
                    ) : node?.value === 'related-files' ? (
                        <span
                            className="flex align-items-center gap-2"
                            onClick={(e) => {
                                // e.stopPropagation();
                            }}
                            style={{ paddingLeft: '2.1rem' }}
                        >
                            <i className="pi pi-folder text-yellow-600"></i> {/* Folder Icon */}
                            <span title={node.is_root ? undefined : node.label}>{node.is_root ? node.label : truncatedRelatedFile}</span>
                        </span>
                    ) : node?.type === 'task' ? (
                        <span className={`task-tooltip task-tooltip-${node.key} flex align-items-center gap-2 cursor-pointer`} style={{ paddingLeft: '2.1rem' }}>
                            <i className="pi pi-file text-yellow-600 ml-2"></i>
                            {/* Optional: Change to `pi-list` if you want task-specific icon */}
                            <span className="ml-0">{node.label}</span>
                        </span>
                    ) : node?.type === 'duplicate' ? (
                        <span style={{ paddingLeft: '2.1rem' }}>
                            <i className="pi pi-folder text-yellow-600 ml-2"></i>
                            <span className="ml-2">{node?.label}</span>
                        </span>
                    ) : node?.type == 'identified_task' ? (
                        // <span>
                        //     {/* <i className="pi pi-folder text-yellow-600 ml-2"></i> */}
                        //     <span>{node?.label}</span>
                        //     {identifiedtasks?.map((item: any) => (
                        //         <div key={item?.id}>{item?.name}</div>
                        //     ))}
                        // </span>
                        <span className={`task-tooltip task-tooltip-${node.key} flex align-items-center gap-2 cursor-pointer`} style={{ paddingLeft: '2.1rem' }}>
                            <i className="pi pi-file text-yellow-600 ml-2"></i>
                            {/* Optional: Change to `pi-list` if you want task-specific icon */}
                            <span className="ml-0">{node.label}</span>
                        </span>
                    ) : (
                        <span title={node.is_root ? undefined : node.label}>{node.is_root ? node.label : truncatedRelatedFile}</span>
                    )}

                    {node?.type === 'task' && (
                        <Tooltip
                            target={`.task-tooltip-${node.key}`}
                            content={`Flow: ${node.flow || 'N/A'}\n` + `Step: ${node.step || 'N/A'}\n` + `Priority: ${node.priority || 'N/A'}\n` + `Assigned To: ${node.assigned_to || 'N/A'}\n` + `From User: ${node.from_user || 'N/A'}`}
                            position="right"
                            style={{ whiteSpace: 'pre-line', maxWidth: '250px', lineHeight: '2' }}
                        />
                    )}
                    {node?.type === 'identified_task' && (
                        <Tooltip
                            target={`.task-tooltip-${node.key}`}
                            content={`Flow: ${node.flow || 'N/A'}\n` + `Step: ${node.step || 'N/A'}\n` + `Priority: ${node.priority || 'N/A'}\n` + `Assigned To: ${node.assigned_to || 'N/A'}\n` + `From User: ${node.from_user || 'N/A'}`}
                            position="right"
                            style={{ whiteSpace: 'pre-line', maxWidth: '250px', lineHeight: '2' }}
                        />
                    )}
                    {/* Display badges AFTER the correct condition block */}
                    {node.type === 'marked' && <Badge value={markedPageCount} className="ml-2  text-white" />}
                    {node.type === 'related' && linkedFilesCount >= 0 && <Badge value={linkedFilesCount} className="ml-2  text-white" />}
                    {node.type === 'duplicates' && duplicateCount >= 0 && <Badge value={duplicateCount} className="ml-2 text-white" />}
                    {node.type === 'tasks' && taskCount >= 0 && <Badge value={taskCount} className="ml-2  text-white" />}
                </>
            </span>
        );
    };

    const convertToTreeData2 = (nodes: any) => {
        return nodes?.map((node: any) => {
            const result = {
                key: `${node.id}-sub-${uuidv4()}`,
                label: node.folder_name, // First-level folder label
                children: [],
                data: node, // Attach original node data at the top level
                // type: node?.folder_type?.name,
                type: node?.folder_type?.name,
                root: 'sub',
                leaf: true // Top level leaf if no subfolders or files
            };
            return result;
        });
    };

    const togglerTemplate = (node: CustomTreeNode, options: TreeTogglerTemplateOptions, rootId: string) => {
        if (!node || (!node.children && node.type !== 'marked')) return null;
        const expanded = options.expanded;
        const iconClassName = classNames('p-tree-toggler-icon pi pi-fw ', {
            'pi-angle-right': !expanded,
            'pi-angle-down': expanded
        });

        const fetchMarkedPages = async (nodeKey: any, panelId: string) => {
            try {
                if (
                    node.type === 'marked'
                    // && !node.children?.length
                ) {
                    setisLoading(true);
                    let markedPages: any;

                    const apiCallPromise = commonService
                        .getServices(`/folder/marked-page/${panelId}`) // Use panelId for API
                        .then((res) => {
                            markedPages = res.data.map((page: any) => ({
                                key: page.id,
                                label: `${page.page_name}`,
                                color: `${page.page_mark.marker_color}`,
                                mark_name: page.page_mark.marker_label,
                                type: 'marked-page',
                                parent_id: page.folder.id
                            }));
                        })
                        .catch((error) => {
                            if (error.message === 'No Page marked') {
                                showInfo('No marked pages under this claim');
                            } else {
                                showError(error.message);
                            }
                        });

                    await Promise.all([apiCallPromise, delay(500)]);
                    setisLoading(false);
                    const updatedTree = [...(panelTree[panelId] || [])];

                    const targetNode = findNodeByKeyPanel(updatedTree, nodeKey); // Helper to find the node
                    if (targetNode) {
                        targetNode.children = markedPages;
                    }
                    setPanelTree({ ...panelTree, [panelId]: updatedTree });
                }
            } catch (error) {
                console.error('Error fetching marked pages:', error);
            }
        };

        const fetchRelatedFiles = (node: any, panelId: string) => {
            if (
                node.children
                // && node.children?.length === 0
            ) {
                setisLoading(true);
                commonService
                    .getServices(`/folder/${panelId}`)
                    .then((res) => {
                        setLinkedFilesLength(res?.data?.linked_files?.length);

                        const data = convertToTreeData2(res?.data?.linked_files);

                        const groupedData: any = {};
                        data.forEach((node: any) => {
                            const type = node?.type;
                            const updateNode = {
                                ...node,
                                panel_id: panelId,
                                value: 'related-files'
                            };
                            if (!groupedData[type]) {
                                groupedData[type] = [];
                            }
                            groupedData[type].push(updateNode);
                        });

                        let childData: any;
                        if (navigatoroptions?.relatedfiles_type === 'flat_list') {
                            childData = res?.data?.linked_files.map((file: any) => ({
                                key: `${file.id}-sub-${uuidv4()}`, // Unique key for the flat node
                                label: `${file?.folder_name}`, // Display name for the file
                                value: 'related-files', // Add any custom property
                                type: file.type || '', // Include the file type if necessary
                                leaf: true, // Mark as a leaf node
                                data: file,
                                panel_id: panelId
                            }));
                        } else {
                            childData = Object.keys(groupedData).map((type) => ({
                                key: `${panelId}-sub-${type}-${uuidv4()}`,
                                label: type,
                                children: groupedData[type],
                                leaf: false,
                                type: '',
                                root: 'sub'
                            }));
                        }

                        setPanelTree((prevTreeMap) => {
                            const updatedTree = [...(prevTreeMap[panelId] || [])];
                            const targetNode = findNodeByKeyPanel(updatedTree, node.index); // Helper to find the node
                            if (targetNode) {
                                targetNode.children = childData;
                            }
                            return { ...prevTreeMap, [panelId]: updatedTree };
                        });

                        setisLoading(false);
                    })
                    .catch((err) => {
                        setisLoading(false);
                    });
            }
        };

        const fetchTasks = async (nodeKey: any, panelId: string) => {
            try {
                if (node.type === 'tasks') {
                    setisLoading(true);
                    let task: any;

                    const body = {
                        filter: {
                            is_active: true,
                            root_id: activeKey,
                            assigned_to: userId
                        }
                    };

                    const apiCallPromise = commonService
                        .postService(`/task/list-all`, body)
                        .then((res) => {
                            task = res.data.results.map((task: any) => ({
                                data: task,
                                key: task.id,
                                label: `${task?.task_master?.task_name}`,
                                type: 'task',
                                parent_id: task.folder.id,
                                flow: task.department.department_name,
                                step: task.step.step_name,
                                priority: task.priority,
                                assigned_to: task.assigned_to?.user_name,
                                from_user: task.user?.user_name
                            }));
                            setTaskResponse((prevTasks: any) => [task, ...prevTasks]);
                        })
                        .catch((error) => {
                            if (error.message === 'task') {
                                showInfo('No Task under this claim');
                            } else {
                                showError(error.message);
                            }
                        });

                    await Promise.all([apiCallPromise, delay(500)]);
                    setisLoading(false);
                    const updatedTree = [...(panelTree[panelId] || [])];

                    const targetNode = findNodeByKeyPanel(updatedTree, nodeKey); // Helper to find the node
                    if (targetNode) {
                        targetNode.children = task;
                    }
                    setPanelTree({ ...panelTree, [panelId]: updatedTree });
                }
            } catch (error) {
                console.error('Error fetching Tasks:', error);
            }
        };

        const fetchDuplicateClaims = async (nodeKey: any, panelId: string) => {
            setLoading(true);
            let duplicates: any;
            commonService
                .getServices(`/folder/duplicate-folder/${panelId}`)
                .then((res) => {
                    duplicates = res?.data?.map((duplicate: any) => ({
                        data: duplicate,
                        key: duplicate.id,
                        label: `${duplicate?.folder_name}`,
                        type: 'duplicate',
                        leaf: true
                    }));
                    const updatedTree = [...(panelTree[panelId] || [])];
                    const targetNode = findNodeByKeyPanel(updatedTree, nodeKey);

                    if (targetNode) {
                        targetNode.children = duplicates;
                    }

                    setPanelTree({ ...panelTree, [panelId]: updatedTree });
                })
                .catch((err) => {
                    showError(err?.message);
                })
                .finally(() => {
                    setLoading(false);
                });
        };

        const InjectIdentifiedtasks = async (nodeKey: any, panelId: string) => {
            let identifiedTasks = identifiedtasks?.map((identified: any) => ({
                data: identified,
                key: identified.id,
                label: `${identified?.task_master?.task_name}`,
                type: 'identified_task',
                leaf: true,
                flow: identified.department.department_name,
                step: identified.step.step_name,
                priority: identified.priority,
                assigned_to: identified.assigned_to?.user_name,
                from_user: identified.user?.user_name
            }));
            const updatedTree = [...(panelTree[panelId] || [])];
            const targetNode = findNodeByKeyPanel(updatedTree, nodeKey);

            if (targetNode) {
                targetNode.children = identifiedTasks;
            }

            setPanelTree({ ...panelTree, [panelId]: updatedTree });
        };
        const handleClick = async (e: React.MouseEvent) => {
            options.onClick(e); // Default toggle behavior
            // Fetch data only when expanding and for "MARKED PAGES"
            if (!expanded && node.type === 'marked') {
                await fetchMarkedPages(node.index, rootId);
            } else if (!expanded && node.type === 'tasks') {
                fetchTasks(node.index, rootId);
            } else if (!expanded && node.type === 'related') {
                fetchRelatedFiles(node, rootId);
            } else if (!expanded && node.type === 'duplicates') {
                fetchDuplicateClaims(node.index, rootId);
            } else if (!expanded && node.type === 'identified_tasks') {
                // fetchDuplicateClaims(node.index, rootId);
                InjectIdentifiedtasks(node.index, rootId);
                // showWarning('Identified tasks are not available in this version');
            }
        };
        return node.leaf ? null : (
            <div className="flex items-center">
                {/* Toggle Button */}

                <button type="button" className="p-tree-toggler p-link ml-3" tabIndex={-1} onClick={handleClick}>
                    <span className={iconClassName} aria-hidden="true"></span>
                </button>
            </div>
        );
    };

    const getPermission = async (id: any) => {
        // setisLoading(true);
        try {
            const res = await commonService.getServices(`/entity-setting/file-folder/permissions/${id}`);
            setPermissiondata(res?.data);
            // setisLoading(false);
            return res?.data;
        } catch (err) {
            // setisLoading(false);

            return null; // Return something meaningful in case of error
        }
    };
    const fetchIdentifiedTasks = (nodeKey: any, panelId: string) => {
        setLoading(true);
        let identifiedTasks: any;
        commonService
            .getServices(`/folder/document-tasks/${panelId}`)
            .then((res) => {
                setIdentifiedtasks(res?.data);
                if (res?.data?.length === 0) {
                    showWarning('There are no tasks associated with this document');
                }
                ensurePanelTreeInitialized(rootfolder?.rootId, rootfolder.value, res?.data);
            })
            .catch((err) => {});
    };
    const openConfigurationDialog = async () => {
        const structureId = currentFolder.data.structure?.id ? currentFolder.data.structure?.id : file?.data?.structure?.id;
        setLoading(true);
        const folderData = await fetchNextLevelData(file?.key);
        const awaitPromise = commonService
            .getServices(`/folder-structure/${structureId}`)
            .then((res) => {
                const folderNames: folderNameOptions[] = res?.data?.sub_folder.map((item: any) => {
                    return {
                        id: item.id,
                        name: item.folder_name
                    };
                });
                const existingFolders: folderNameOptions[] = folderData?.map((item: any) => {
                    return {
                        id: item.id,
                        name: item.folder_name
                    };
                });

                let uniqueFolders: folderNameOptions[] = [];

                if (existingFolders && existingFolders.length > 0) {
                    uniqueFolders = folderNames.filter((folder) => !existingFolders.some((existing) => existing.name === folder.name));
                }
                // If no folder structure is found, show error toaster
                if (uniqueFolders.length === 0 && folderNames.length === 0) {
                    showError("Sub folder's not found!");
                    setnewFolderPopup(false);
                    return;
                }

                // Set the state conditionally
                setFolderNameOptions((existingFolders && existingFolders.length) > 0 ? uniqueFolders : folderNames);
                setnewFolderPopup(true);
            })
            .catch((err: any) => {
                showError(err?.message);
            });

        await Promise.all([awaitPromise, delay(500)]);
        setVisible(true);
        setLoading(false);
    };

    const onPanelClick = async (key: any, data: any) => {
        setPandelData(key);
        setChronologicalMode(false);
        commonService
            // .getServices(`/folder/list-file-marks/${rootFolderDetails?.rootId}`)
            .getServices(`/folder/list-file-marks/${key}`)
            .then((res) => {
                setFileMarks(res.data);
            })
            .catch((error) => {
                showError(error.message);
            });
        // setBasicInfo(data);
        getBasicInfo(data);
        setCurrentFolder(data);
        setSelectedKey(data.key);
        setActiveKey(data.key);
        updateBreadcrumbs(data);
        setSelectedPanelId(data.key);
        // Merge copyOrCutItems into existing selectedKey
        setSelectedKey((prevSelectedKey: any) => {
            const mergedKeys: any = { ...prevSelectedKey };
            copyOrCutItems.forEach((k) => {
                mergedKeys[k] = true;
            });
            return mergedKeys;
        });
        const selectedNodeTreeSelect = findNodeByKey(key, treeData);
        onTreeSelect(selectedNodeTreeSelect);
        // setManualExpandedKeys({});

        setSelectedItems((prevSelected) => {
            const newSelected = new Set(prevSelected);
            newSelected.clear();
            return newSelected;
        });
        setRightClickSelectedItem('');

        setIsContextMenuOpen(false);
        setFile(null);
        setFolder(null);

        handleClickOutside();
    };

    const onPanelClickSync = async (key: any, data: any) => {
        setChronologicalMode(false);
        setPandelData(data?.data?.id);
        setFreezeTree(data?.data?.is_freezed);
        commonService
            // .getServices(`/folder/list-file-marks/${rootFolderDetails?.rootId}`)
            .getServices(`/folder/list-file-marks/${key}`)
            .then((res) => {
                setFileMarks(res.data);
            })
            .catch((error) => {
                showError(error.message);
            });
        // setBasicInfo(data);
        getBasicInfo(data);
        setCurrentFolder(data);
        setSelectedKey(data.key);
        setActiveKey(data.key);
        updateBreadcrumbs(data);
        setSelectedPanelId(data.key);
        const selectedNodeTreeSelect = findNodeByKey(key, treeData);
        onTreeSelect(selectedNodeTreeSelect);
        // setManualExpandedKeys({});

        setSelectedItems((prevSelected) => {
            const newSelected = new Set(prevSelected);
            newSelected.clear();
            return newSelected;
        });
        setRightClickSelectedItem('');

        // Merge copyOrCutItems into existing selectedKey
        setSelectedKey((prevSelectedKey: any) => {
            const mergedKeys: any = { ...prevSelectedKey };
            copyOrCutItems.forEach((k) => {
                mergedKeys[k] = true;
            });
            return mergedKeys;
        });

        setIsContextMenuOpen(false);
        setFile(null);
        setFolder(null);

        handleClickOutside();
        await handlePanelClickRefresh(data);
    };

    const handlePanelRoute = async (event: any) => {
        setSearchError('');
        // handleChronologicalView();
        setFreezeTree(event?.value?.data?.is_freezed);
        setPandelData(event?.value?.data?.id);
        setPanelClickableName(event?.value?.label);
        let selectedNode = findNodeByIdInitial(treeData, event.value.key);
        if (!selectedNode) {
            console.error('Node not found for id: ', event.value);
            return;
        }
        let updatedTreeData: any = [];
        // Reverse children if it's a Temp node
        if (selectedNode?.label?.startsWith('Temp') && Array.isArray(selectedNode.children)) {
            const reversedChildren = [...selectedNode.children].reverse();

            updatedTreeData = treeData.map((node: any) => {
                if (node.key === selectedNode.key) {
                    return {
                        ...node,
                        children: reversedChildren
                    };
                }
                return node;
            });

            setTreeData(updatedTreeData);
            selectedNode = updatedTreeData.find((node: any) => node.key === selectedNode.key);
        } else {
            updatedTreeData = treeData;
        }
        const rootFolderDetails = findRootClaimFolder(selectedNode, updatedTreeData);
        setSelectedPanelId(rootFolderDetails?.rootId);
        const exists = panelData.some((node: any) => node.key === selectedNode.key);

        if (exists) {
            // If the tree already exists in the panelData, we need to remove its expanded keys and manual expanded keys

            // Step 1: Collect keys to remove from expandedKeys and manualExpandedKeys for this specific node
            const collectKeysToRemove = (node: any, keysToRemove: Set<string>) => {
                keysToRemove.add(node.key); // Add the current node's key
                if (node.children && node.children.length > 0) {
                    node.children.forEach((child: any) => {
                        collectKeysToRemove(child, keysToRemove); // Recursively collect keys from children
                    });
                }
            };

            const keysToRemove = new Set<string>();

            collectKeysToRemove(selectedNode, keysToRemove);

            // Step 2: Remove the keys from expandedKeys and manualExpandedKeys
            setExpandedKeys((prevExpandedKeys: any) => {
                const updatedExpandedKeys = { ...prevExpandedKeys };
                keysToRemove.forEach((key) => {
                    delete updatedExpandedKeys[key]; // Remove the keys related to the selected node
                });
                return updatedExpandedKeys;
            });

            setManualExpandedKeys((prevManualExpandedKeys: any) => {
                const updatedManualExpandedKeys = { ...prevManualExpandedKeys };
                keysToRemove.forEach((key) => {
                    delete updatedManualExpandedKeys[key]; // Remove the keys related to the selected node
                });
                return updatedManualExpandedKeys;
            });
        }

        if (exists && selectedNode?.label?.startsWith('Temp')) {
            setPanelData((prevPanelData: any[]) =>
                prevPanelData.map((node) => {
                    if (node.key === selectedNode.key) {
                        return selectedNode;
                    }
                    return node;
                })
            );
        }

        if (!exists) {
            if (navigatoroptions?.filebar_open === 'open_new_at_the_bottom') {
                setPanelData([...panelData, selectedNode]);
            } else {
                setPanelData([selectedNode, ...panelData]);
            }
            if (rootFolderDetails?.rootId) {
                setRootfolder({
                    rootId: rootFolderDetails?.rootId,
                    value: event.value
                });
                ensurePanelTreeInitialized(rootFolderDetails?.rootId, event.value);
            }
            setIsListVisible(false);
        } else {
            setIsListVisible(false);
        }
        onPanelClick(event.value.key, selectedNode);
    };

    const collectKeysFromPanel = (panel: any, collectedKeys: string[] = []) => {
        // Add the current panel's key to the collected keys
        collectedKeys.push(panel.key);

        // If the panel has children, recursively collect keys from them
        if (panel.children && panel.children.length > 0) {
            panel.children.forEach((child: any) => collectKeysFromPanel(child, collectedKeys));
        }

        return collectedKeys;
    };

    const handlePanelDelete = (e: React.MouseEvent, id: string) => {
        setFreezeTree(false);
        e.stopPropagation();
        setBasicInfo(undefined);
        settreeImportKey(null);
        setActiveKey(undefined);
        const panelToDelete = panelData.find((node: any) => node.key === id);
        let keysToRemove: any[] = [];
        if (panelToDelete) {
            keysToRemove = collectKeysFromPanel(panelToDelete);
        }

        const updatedManualExpandedKeys = { ...manualExpandedKeys };
        const updatedExpandedKeys = { ...expandedKeys };

        // Remove all keys from both expandedKeys and manualExpandedKeys
        keysToRemove.forEach((key: string) => {
            delete updatedManualExpandedKeys[key];
            delete updatedExpandedKeys[key];
        });

        setManualExpandedKeys(updatedManualExpandedKeys);
        setExpandedKeys(updatedExpandedKeys);

        const filteredData = panelData.filter((data: any) => data.key !== id);
        if (filteredData.length === 0) {
            setSearchData('');
            setSearchError('');
            setExpandedKeys({});
            fetchLatestClaimData();
            setPanelData([]);
            setCurrentFolder([]);
            setTreeData([]);
            setFileMarks(null);
            // setChronologicalFilesTreeButtonVisible(false);
            setChronologicalMode(false);
            setChronologicalTreeData([]);
            setSearch(!search);
            setPanelTree({});
            setIdentifiedtasks([]);
        } else {
            setPanelData(filteredData);
            const updateFolder = filteredData[0];
            onPanelClick(updateFolder.key, updateFolder);
        }
    };

    const handlePanelClose = () => {
        setFreezeTree(false);
        setSearchData('');
        setSearchError('');
        settreeImportKey(null);
        setPanelData([]);
        setBasicInfo(null);
        setSearch(!search);
        setAllPanelCloseChange(!allPanelCloseChange);
        setExpandedKeys({});
        setManualExpandedKeys({});
        setPanelTree({});
        setCurrentFolder([]);
        setTreeData([]);
        setPanelData([]);
        // setActiveKey(undefined);
        // Clear all iid values from the URL
        const query = new URLSearchParams(window.location.search);
        query.delete('iid'); // Remove all 'iid' keys
        router.replace(`${window.location.pathname}?${query.toString()}`);
    };

    const headerTemplate1 = (options: any, data: any) => {
        const isSelected = activeKey === data?.key;
        const className = `${options.className} justify-content-space-between ${isSelected ? 'bg-primary font-bold' : ''}`;
        const labelParts = data?.label?.split('-') || [];
        // const number = labelParts.slice(0, labelParts.length - 1).join('-') || '';
        // const name = labelParts[labelParts.length - 1] || '';
        const number = data?.data?.file_number;
        const name = data?.data?.file_name;

        const truncatedNumber = number?.length > 17 ? `${number.substring(0, 15)}...` : number;
        const truncatedLabel = name?.length > 25 ? `${name.substring(0, 20)}...` : name;
        let labelContent;
        // if (labelParts?.length === 1) {
        //     labelContent = labelParts[labelParts.length - 1];
        // } else {
        labelContent = data?.label?.startsWith('Temp')
            ? data?.label
            : navigatoroptions?.filebar_show === 'show_name_first'
            ? // ? `${truncatedLabel !== 'null' ? truncatedLabel.trim() + '-' : ''}  ${truncatedNumber.trim()}`
              // : `${truncatedNumber.trim()} ${truncatedLabel !== 'null' ? '-' + truncatedLabel.trim()
              `${name !== null ? name?.trim() + ' -' : ''}  ${number?.trim()}`
            : `${number?.trim()}  ${name !== null ? '- ' + name?.trim() : ''}`;
        // }

        return (
            <div
                className={className}
                onClick={() => {
                    setRelatedFilesSelectedKey(null);
                    onPanelClickSync(data?.key, data);
                }}
            >
                <div className="flex align-items-center gap-2">
                    {options.togglerElement}
                    <span className="font-bold">{labelContent}</span>
                </div>
                <div
                    onClick={(e) => {
                        handlePanelDelete(e, data.key);
                    }}
                >
                    <i className="pi pi-times"></i>
                </div>
            </div>
        );
    };

    const formatFieldLabel = (key: string): string => {
        const words = key?.split('_');
        const capitalizedWords = words.map((word, index) => {
            if (index === 0) {
                // Capitalize first letter of first word
                return word.charAt(0).toUpperCase() + word.slice(1);
            }
            return word;
        });

        // Join with spaces
        return capitalizedWords.join(' ');
    };
    const validateFields = () => {
        const newErrors: any = {};

        propertiesdata.forEach((field: any) => {
            const value = dynamicPropertiesformData[field.key];

            if (field.is_mandatory) {
                const isEmpty = value === null || value === undefined || (typeof value === 'string' && value.trim() === '') || (value instanceof Date && isNaN(value.getTime()));

                if (isEmpty) {
                    newErrors[field.key] = `${formatFieldLabel(field.key)} is required`;
                }
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePropertiesSubmit = (e: any) => {
        e.preventDefault();
        if (!validateFields()) {
            console.log('validation failed');
            return;
        }
        setisLoading(true);
        commonService
            .patchService(`/folder/${folderId}`, {
                folder_properties: {
                    ...dynamicPropertiesformData
                }
            })
            .then((res) => {
                setIsPropertiesOpen(false);
                setisLoading(false);
                handlePropertiesUpdateSync();
                // handleSync();
                showSuccess(res?.message);
            })
            .catch((err) => {
                setisLoading(false);
                showError(err?.message);
            });
    };

    const handleSubmit = (e?: any) => {
        e.preventDefault(); // Prevent default form submission behavior
        Object?.keys(dynamicformData).forEach((key: any) => {
            if (Array.isArray(dynamicformData[key])) {
                delete dynamicformData[key];
            }
        });

        const convertedObject = tableArray.reduce((obj: any, item: any) => {
            obj[item.key] = item.value;
            return obj;
        }, {});

        let params: any;
        if (file?.data?.file_number || file?.file_number) {
            params = new URLSearchParams({
                // filename: props?.label ? props?.label : props?.folder_name,
                file_number: `${Number(file?.data?.file_number ? file?.data?.file_number : file?.file_number)}`,
                temp_id: file?.key ? file?.data?.temp_id : file?.temp_id
            });
        } else {
            params = new URLSearchParams({
                temp_id: file?.key ? file?.data?.temp_id : file?.temp_id
            });
        }
        setisLoading(true);

        commonService
            .patchServiceWithParams(
                `/document/extracted-data`,
                {
                    extracted_data: { ...dynamicformData, ...convertedObject }
                },
                params.toString()
            )
            .then((res) => {
                setisLoading(false);
                setIsPropertiesOpen(false);
                setMetadata([]);
                setTableArray([]);
                setDynamicFormData({});
                setActiveTabIndex(0);
                showSuccess(res?.message);
            })
            .catch((err) => {
                setisLoading(false);
            });
    };

    const handleSearch = () => {
        setSelectedListKey('');
        const trimmedSearchData = searchData.trim();

        // if (!trimmedSearchData && !selectedKey) {
        //     // setSearch(searchData);
        //     fetchLatestClaimData();
        //     return;
        // }
        if (!trimmedSearchData || (trimmedSearchData.length < 3 && !trimmedSearchData?.startsWith('Temp'))) {
            setSearchError(!trimmedSearchData ? 'Please enter data for search' : 'Search data must be at least 3 characters long or "Temp"');
            setSelectedListKey(listData[0]?.key);

            // if (panelData?.length < 1 && listData[0]?.label !== 'temp') {
            //     fetchLatestClaimData();
            //     setSearchError('');
            // }
            // setIsListVisible(false);
            return;
        }
        if (panelData?.length < 1) {
            setBasicInfo(null);
        }
        // setSearch(!search);
        fetchLatestClaimData();
    };

    const handleSearchChange = (e: any) => {
        setSearchData(e.target.value);
        setSearchError('');

        if (e.target.value?.trim() === '') {
            if (panelData?.length === 0) {
                setSearch(!search);
            }
        }
    };

    const updateNameKey = (nodes: any[], nodeId: string, newKey: string, folder_name: string, folder_path: string): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                const updatedSplittedPage = node.children?.map((child: any, index: number) => ({
                    ...child,
                    label: `${newKey}-Page ${index + 1}`,
                    data: {
                        ...child.data,
                        display_folder_name: `${newKey}-Page ${index + 1}`
                    }
                }));

                return {
                    ...node,
                    label: newKey,
                    children: updatedSplittedPage || [],
                    data: {
                        ...node.data,
                        display_folder_name: newKey,
                        folder_name: folder_name,
                        folder_path: folder_path
                    }
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateNameKey(node.children, nodeId, newKey, folder_name, folder_path)
                };
            }
            return node;
        });
    };

    const updateSubFolderCount = (nodes: any[], nodeId: string): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                const updatedChildren = node.children || [];
                return {
                    ...node,
                    data: {
                        ...node.data,
                        sub_folder_count: updatedChildren.length
                    },
                    leaf: updatedChildren.length === 0
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateSubFolderCount(node.children, nodeId)
                };
            }
            return node;
        });
    };

    const removePreviousChildPreviously = (nodes: any[], id: string): any[] => {
        if (!Array.isArray(nodes) || nodes.length === 0) return nodes;
        return nodes.map((node) => {
            if (node.children && node.children.length > 0) {
                const updatedChildren = node.children.filter((child: any) => child.key !== id);
                node.children = removePreviousChildPreviously(updatedChildren, id);
                node.data = {
                    ...node.data,
                    sub_folder_count: node.children.length
                };
                node.leaf = node.children.length === 0;
            }
            return node;
        });
    };

    const onRenameSubmit = async (fileName: string = '') => {
        setisLoading(true);
        try {
            if (!folder && !file) {
                showError('No file or folder selected.');
                return;
            }

            const isRenamingFolder = isFolder;
            let item = treeView ? (isRenamingFolder ? folder : file) : isRenamingFolder ? folder?.data : file?.data;
            if (!treeView) {
                if (!item || !item?.id) {
                    showError('Invalid selection or missing ID.');
                    return;
                }
            }

            const itemId = item.id;
            let newName = isRenamingFolder ? folderName.trim() : fileName.trim();
            if (!newName || newName.length === 0) {
                const message = isFolder ? 'Folder name cannot be empty' : 'File name cannot be empty';
                showError(message);
                return;
            }
            const requestBody = {
                folder_name: newName
            };
            commonService
                .postService(`/folder/rename/${itemId}`, requestBody)
                .then((res: any) => {
                    showSuccess(res?.message);
                    setRenameVisible(false);
                    const convertedChildren = convertToTreeData1(res?.data);
                    const parent_id = convertedChildren[0]?.data?.parent?.id;
                    const { folder_name, folder_path } = res?.data;

                    const filterDuplicates = (existingChildren: any[], newChildren: any[]) => {
                        return newChildren.filter((newChild) => !existingChildren.some((existingChild) => existingChild.key === newChild.key));
                    };
                    setFileName('');
                    setFolderName('');

                    const recursivelyFilterChildren = (children: any, convertedChildren: any) => {
                        return children
                            .filter((child: any) => !convertedChildren.some((newChild: any) => newChild.key === child.key))
                            .map((child: any) => ({
                                ...child,
                                children: child.children ? recursivelyFilterChildren(child.children, convertedChildren) : []
                            }));
                    };

                    if (treeView) {
                        const updatedTreeData = updateNameKey(currentFolder.children, itemId, newName, folder_name, folder_path);
                        setCurrentFolder((prev: any) => ({ ...prev, ...currentFolder, children: updatedTreeData }));
                        setFolderNameOptions([]);
                        setNewFolderName('');
                        handleClearSelectedItems();
                    } else {
                        let selectedNode = findNodeByIdInitial(treeData, parent_id);
                        const updatedTreeData = updateNameKey(treeData, itemId, newName, folder_name, folder_path);
                        setTreeData(updatedTreeData);
                        const updatedPanelData = updateNameKey(panelData, itemId, newName, folder_name, folder_path);
                        setPanelData(updatedPanelData);
                        selectedNode = findNodeByIdInitial(updatedTreeData, parent_id);
                        setCurrentFolder(selectedNode);
                        setFileName('');
                        setFolderName('');
                        handleClearSelectedItems();
                    }
                    setisLoading(false);
                })
                .catch((err) => {
                    showError(err.message);
                    setisLoading(false);
                });
        } catch (err: any) {
            showError(err?.message);
            setisLoading(false);
        }
    };

    const handleToggleView = () => {
        if (treeView) {
            setChronologicalMode(false);
        }
        setTreeView(() => !treeView);
    };

    const folderTemplate = (option: any) => {
        const isSelected = selectedListKey === option.key;
        const labelParts = option?.label.split('-');
        // const number = labelParts.slice(0, labelParts.length - 1).join('-') || '';
        const number = option?.data?.file_number;
        // const name = labelParts[labelParts.length - 1] || '';
        const name = option?.data?.file_name;
        // Reorder the label based on filebar_show
        let labelContent;
        // if (labelParts?.length === 1) {
        //     labelContent = labelParts[labelParts.length - 1];
        // } else {
        labelContent = navigatoroptions?.filebar_show === 'show_name_first' ? `${name !== null ? name?.trim() + ' -' : ''}  ${number?.trim()}` : `${number?.trim()}  ${name !== null ? '- ' + name?.trim() : ''}`;
        // }
        // Using isTemp to display the bg-color selection only for the first time
        return (
            <div className={`p-2 cursor-pointer ${isSelected ? 'bg-primary font-bold' : ''} flex align-items-center`}>
                <i className="pi pi-folder text-yellow-500 mr-2" />
                {option?.label?.startsWith('Temp') ? <span title={option?.label}>{option?.label}</span> : <span title={labelContent}>{labelContent?.length > 40 ? `${labelContent?.substring(0, 40)}...` : labelContent}</span>}
            </div>
        );

        // <span>{labelContent}</span>}</div>;
    };

    const onAudit_edit = () => {
        router.push(`/idms/documents/audit-trail/?id=${file?.id}&temp_id=${file?.temp_id}`);
    };

    // const onCreateTask = () => {
    //     // onTaskSelect(clickedTask);
    //     showDialog('Create Task', true);
    // };

    // const showPoppup = () => {
    //     onTaskSelect(clickedTask);
    //     showDialog('Task Details', false);
    // };

    const collectFileIds = (folder: any): string[] => {
        let fileIds: string[] = [];

        // Collect file IDs from the current folder
        if (folder?.files && folder?.files.length > 0) {
            fileIds = folder?.files.map((file: any) => file.data.temp_id);
        }

        // Recursively collect file IDs from child folders
        if (folder.children && folder.children.length > 0) {
            folder.children.forEach((child: any) => {
                fileIds = fileIds.concat(collectFileIds(child));
            });
        }

        return fileIds;
    };

    const handleFolderExport = (folder: any) => {
        // Collect all file IDs within the folder
        const fileIds = collectFileIds(folder);
        setFile({
            ...folder,
            data: {
                ...folder.data,
                temp_id: fileIds, // Array of file IDs
                name: `${folder?.folder_name}` // Ensure ZIP extension for folder download
            }
        });
        setIsFolder(true);
        setRadioSelect('zip'); // Assume folder export is always ZIP
        setExportVisible(true);
    };

    const handleExportClick = async (fileOrFolder: string) => {
        if (!selectedItem) return;

        const selectedPanelIdFromTree = activeKey ? activeKey : selectedListKey; // Utility to get panel id

        if (selectedPanelIdFromTree) {
            const result = await handlePanelClickRefreshWithoutLoader({ key: selectedPanelIdFromTree });

            const updatedNode = findNodeByKey(selectedItem.key, result.children);
            if (updatedNode) {
                setSelectedItem(updatedNode);
            }
        }
        setisLoading(false);
        // openExportDialog(); // Now this will use latest `selectedItem`
        if (fileOrFolder === 'folder') {
            handleFolderExport(folder);
        } else {
            setExportVisible(true);
        }
    };

    const findPanelIdByNodeKey = (nodeKey: string): string | null => {
        for (const [panelId, treeNodes] of Object.entries(panelTree)) {
            const found = findNodeByKey(nodeKey, treeNodes);
            if (found) {
                return panelId;
            }
        }
        return null;
    };

    const handleDeleteDocumentOrFolder = () => {
        setLoading(true);
        const fileOrfolderData = file ? file : folder;
        commonService
            .deleteService(`/folder/manual-folder/${fileOrfolderData.id}`)
            .then((res) => {
                showSuccess(res?.message);
                handleSyncWithoutToaster();
            })
            .catch((err) => {
                showError(err?.message);
            })
            .finally(() => {
                setLoading(false);
                setDocumentOrFolderDeleteDialogVisible(false);
            });
    };

    const deleteDocumentOrFolderConfirmDialog = () => {
        const fileOrfolderData = file ? file : folder;

        const deleteDocumentDialogFooter = () => {
            return (
                <div>
                    <Button
                        outlined
                        onClick={() => {
                            setDocumentOrFolderDeleteDialogVisible(false);
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            handleDeleteDocumentOrFolder();
                        }}
                    >
                        Delete
                    </Button>
                </div>
            );
        };

        return (
            <Dialog
                header={<h4>Confirm Delete</h4>}
                onHide={() => {
                    setDocumentOrFolderDeleteDialogVisible(false);
                }}
                visible={documentOrFolderDeleteDialogVisible}
                footer={deleteDocumentDialogFooter}
                style={{ width: '450px' }}
            >
                <p>Are you sure you want to delete {fileOrfolderData?.folder_name} ?</p>
            </Dialog>
        );
    };

    const treeFileItems = [
        // {
        //     label: 'Open',
        //     icon: 'pi pi-file',
        //     // visible: !file?.page_number,
        //     command: () => {
        //         handleFileClick(file);
        //     }
        // },
        {
            label: 'Rename',
            icon: 'pi pi-pencil',
            visible: !file?.page_number,
            disabled: selectedItems.size !== 1,
            command: () => (!checkFolderFilePermission('edit') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to rename") : setRenameVisible(true))
        },
        {
            label: 'Copy',
            icon: 'pi pi-copy',
            visible: !file?.page_number && !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === file?.id),
            command: () => {
                if (checkFolderFilePermission('edit')) {
                    const ids = Array.from(selectedItems).map((item) => item.id);
                    setCopyMode(true);
                    setCutMode(false);
                    setCopyOrCutItems(new Set(ids));
                } else {
                    showWarning("You don't have the required access to copy the file");
                }
            },
            disabled: currentFolder?.label?.startsWith('Temp')
        },
        {
            label: 'Cut',
            icon: 'pi pi-arrows-alt',
            visible: !currentFolder?.label?.startsWith('Temp') && !file?.page_number && !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === file?.id),
            command: () => {
                if (checkFolderFilePermission('edit') || file?.is_manual) {
                    const ids = Array.from(selectedItems).map((item) => item.id);
                    setCopyMode(false);
                    setCutMode(true);
                    setCopyOrCutItems(new Set(ids));
                } else {
                    showWarning("You don't have the required access to cut the file");
                }
            }
        },
        {
            label: 'Move',
            icon: 'pi pi-forward',
            disabled: selectedItems.size !== 1,
            command: () => (!checkFolderFilePermission('edit') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to rename") : setMoveVisible(true)),
            visible: !file?.page_number
            // && currentFolder?.label?.startsWith('Temp')
        },
        {
            label: 'Share',
            icon: 'pi pi-share-alt',
            visible: !file?.page_number,
            // command: () => setShareVisible(true)
            command: () => (!checkFolderFilePermission('edit') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to share") : setShareVisible(true))
        },
        {
            label: 'Export',
            icon: 'pi pi-upload',
            visible: !file?.page_number,
            command: () => (!checkFolderFilePermission('download') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to export") : handleExportClick('file')),
            disabled: selectedItems.size !== 1
        },
        {
            label: 'Identify task',
            icon: 'pi pi-check-circle',
            command: () => {
                // router.push(`/idms/tasks/my_tasks`);
                // dispatch(setFolderDetails(file));
                fetchIdentifiedTasks('4', file?.id);
            },
            visible: !file?.page_number
        },
        {
            label: 'Create task',
            icon: 'pi pi-plus',
            visible: !file?.page_number,
            disabled: selectedItems.size !== 1,
            command: () => {
                dispatch(setTaskDetails(file));
                dispatch(setFolderDetails(currentFolder));
                router.push(`/idms/tasks/create_task/?selected_doc_id=${file?.id}`);
            }
        },
        {
            label: 'Audit trail',
            icon: 'pi pi-eye',
            visible: !file?.page_number,
            command: () => {
                !checkPermission('view_audit_file') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view Audit trail") : onAudit_edit();
            },
            disabled: selectedItems.size !== 1
        },
        {
            label: 'Properties',
            icon: 'pi pi-info-circle',
            visible: !file?.page_number,
            command: () => (!checkPermission('view_properties') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view properties") : setIsPropertiesOpen(true)),
            disabled: selectedItems.size !== 1
        },
        // {
        //     label: 'Add Notes',
        //     icon: 'pi pi-file-edit',
        //     visible: !file?.page_number,
        //     command: () => (!checkPermission('add_note') ? showWarning("You don't have the required access to add note") : openDialog('add')),
        //     disabled: currentFolder?.label?.startsWith('Temp') && currentFolder.data.is_root
        // },

        {
            label: 'Mark Page',
            icon: 'pi pi-pencil',
            visible: markPageOptionVisible,
            command: () => {
                setMarkPageDialogVisible(true);
            }
        },
        {
            label: 'Delete Document',
            icon: 'pi pi-trash',
            visible: checkFolderFilePermission('delete') && !file?.page_number,
            command: () => {
                setDocumentOrFolderDeleteDialogVisible(true);
            },
            disabled: selectedItems.size !== 1
        }
    ];
    const treeFileItemsFrozen = [
        {
            label: 'Audit trail',
            icon: 'pi pi-eye',
            visible: !file?.page_number,
            command: () => {
                !checkPermission('view_audit_file') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view Audit trail") : onAudit_edit();
            },
            disabled: selectedItems.size !== 1
        },
        {
            label: 'Properties',
            icon: 'pi pi-info-circle',
            visible: !file?.page_number,
            command: () => (!checkPermission('view_properties') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view properties") : setIsPropertiesOpen(true)),
            disabled: selectedItems.size !== 1
        }
    ];
    const treeFolderItemsFrozen = [
        {
            label: 'Properties',
            icon: 'pi pi-info-circle',
            visible: !file?.page_number,
            command: () => (!checkPermission('view_properties') && !currentFolder?.label?.startsWith('Temp') ? showWarning("You don't have the required access to view properties") : setIsPropertiesOpen(true)),
            disabled: selectedItems.size !== 1
        },
        {
            label: `${freezeTree ? 'Unfreeze' : 'Freeze'}`,
            icon: `${freezeTree ? 'pi pi-unlock' : 'pi pi-lock'}`,
            command: () => {
                setFreezeConfirmVisible(true);
            },
            visible: checkPermission('freeze_document') && currentFolder?.children?.length && folder?.id === currentFolder?.children[0]?.key
        }
    ];
    const treeFolderItems = [
        // {
        //     label: 'Open',
        //     icon: 'pi pi-folder-open'
        // },
        {
            label: 'Copy',
            icon: 'pi pi-copy',
            visible: !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === folder?.id),
            command: () => {
                if (checkFolderFilePermission('edit')) {
                    const ids = Array.from(selectedItems).map((item) => item.id);
                    setCopyMode(true);
                    setCutMode(false);
                    setCopyOrCutItems(new Set(ids));
                } else {
                    showWarning("You don't have required access to copy the folder");
                }
            }
        },
        {
            label: 'Cut',
            icon: 'pi pi-arrows-alt',
            visible: !(copyMode || cutMode) && Array.from(selectedItems).some((item) => item.id === folder?.id),
            command: () => {
                if (checkFolderFilePermission('edit')) {
                    const ids = Array.from(selectedItems).map((item) => item.id);
                    setCopyMode(false);
                    setCutMode(true);
                    setCopyOrCutItems(new Set(ids));
                } else {
                    showWarning("You don't have required access to cut the folder");
                }
            }
        },
        {
            label: 'Paste',
            icon: 'pi pi-clone',
            visible: (copyMode || cutMode) && !copyOrCutItems?.has(folder?.id),
            command: () => handlePaste(folder)
        },
        {
            label: 'Share',
            icon: 'pi pi-share-alt',
            // command: () => setShareVisible(true)
            command: () => (checkFolderFilePermission('edit') ? setShareVisible(true) : showWarning("You don't have the required access to share"))
        },
        {
            label: 'Export',
            icon: 'pi pi-upload',
            command: () => (checkFolderFilePermission('download') ? handleExportClick('folder') : showWarning("You don't have the required access to download")),
            visible: true,
            disabled: selectedItems.size !== 1
        },
        {
            label: 'Add Related Files',
            icon: 'pi pi-link',
            command: () => (checkFolderFilePermission('edit') ? setLinkVisible(true) : showWarning("You don't have the required access to download")),
            visible: !currentFolder?.label?.startsWith('Temp')
        },
        {
            label: 'Properties',
            icon: 'pi pi-info-circle',
            command: () => (!checkPermission('view_properties') ? showWarning("You don't have the required access to view properties") : setIsPropertiesOpen(true)),
            disabled: selectedItems.size !== 1
        },
        // {
        //     label: 'Add Notes',
        //     icon: 'pi pi-file-edit',
        //     command: () => (!checkPermission('add_note') ? showWarning("You don't have the required access to add note") : openDialog('add')),
        //     disabled: currentFolder?.label?.startsWith('Temp') && currentFolder.data.is_root
        // },

        {
            label: 'Mark/Unmark',
            icon: 'pi pi-bookmark',
            command: () => {
                if (checkFolderFilePermission('edit')) {
                    const getPickedFolderRootId = findRootClaimFolder(currentFolder, treeData);
                    if (getPickedFolderRootId) {
                        setFolderIdPicker(getPickedFolderRootId.rootId);
                    }
                    setPickerOpen(true);
                } else {
                    showWarning("You don't have the required access to mark");
                }
            },
            visible: !currentFolder?.label?.startsWith('Temp')
        },
        {
            label: `${freezeTree ? 'Unfreeze' : 'Freeze'}`,
            icon: `${freezeTree ? 'pi pi-unlock' : 'pi pi-lock'}`,
            command: () => {
                setFreezeConfirmVisible(true);
            },
            visible: checkPermission('freeze_document') && currentFolder?.children?.length && folder?.id === currentFolder?.children[0]?.key
        },
        {
            label: 'Delete Document',
            icon: 'pi pi-trash',
            visible: checkFolderFilePermission('delete'),
            command: () => {
                setDocumentOrFolderDeleteDialogVisible(true);
            },
            disabled: selectedItems.size !== 1
        }
    ];

    const removeChildRecursively = (node: any, id: string) => {
        if (node.children) {
            // Filter children, removing the one whose key matches the id
            node.children = node.children.filter((child: any) => child.key !== id);

            // Recursively call this function on each child to process any nested children
            node.children.forEach((child: any) => {
                removeChildRecursively(child, id);
            });
        }
    };

    const removeChildRecursively2 = (node: any, id: string) => {
        if (node.children) {
            node.children = node.children.filter((child: any) => {
                // Remove the child if its key contains the id
                return !child.key.includes(id);
            });

            node.children.forEach((child: any) => {
                removeChildRecursively2(child, id);
            });
        }
    };

    const handleLinkedFileRemove = (ids: any) => {
        const parent_ids = Object.keys(ids).map((id) => id.replace(/-sub.*$/, ''));

        const update_id = Object.keys(ids);

        setisLoading(true);
        const body = {
            linked_file_id: parent_ids[0]
        };
        commonService
            .patchService(`/folder/remove-linked-folder/${currentFolder.key}`, body)
            .then((res) => {
                const updatedTree = [...(panelTree[currentFolder?.key] || [])];
                const targetNode = findNodeByKeyPanel(updatedTree, '1');

                // const updatemultipleTab = [...(panelTree[parent_ids[0]] || [])];

                if (targetNode) {
                    // Remove the specified child
                    // removeChildRecursively(targetNode, update_id[0]);

                    // Remove children from the group
                    removeChildRecursively(targetNode, update_id[0]);
                    if (navigatoroptions?.relatedfiles_type === 'group_by_type') {
                        targetNode.children = targetNode.children.filter((childGroup: any) => {
                            // Remove groups that have no children
                            return childGroup.children && childGroup.children.length > 0;
                        });
                    }

                    targetNode.data.linked_files = targetNode?.data?.linked_files.filter((file: any) => {
                        return file.id !== parent_ids[0]; // Remove only the matching file
                    });
                    if (targetNode?.data?.linked_files?.length === 0) {
                        setPanelExpandedKeys((prev) => {
                            const updated = { ...prev };
                            delete updated[targetNode.key]; // collapse the node
                            return updated;
                        });
                    }
                }
                parent_ids.forEach((ids) => {
                    const updatemultipleTab = [...(panelTree[ids] || [])];
                    const targetNode1 = findNodeByKeyPanel(updatemultipleTab, '1');
                    if (targetNode1) {
                        // Remove children from the group
                        removeChildRecursively2(targetNode1, currentFolder?.key);
                        if (navigatoroptions?.relatedfiles_type === 'group_by_type') {
                            targetNode1.children = targetNode1.children.filter((childGroup: any) => {
                                // Remove groups that have no children
                                return childGroup.children && childGroup.children.length > 0;
                            });
                        }
                        targetNode1.data.linked_files = targetNode1?.data?.linked_files?.filter((file: any) => {
                            return file.id !== currentFolder?.key;
                        });
                        if (targetNode1?.data?.linked_files?.length === 0) {
                            setPanelExpandedKeys((prev) => {
                                const updated = { ...prev };
                                delete updated[targetNode1.key]; // collapse the node
                                return updated;
                            });
                        }
                    }
                    setPanelTree((prev) => ({
                        ...prev,
                        [currentFolder?.key]: updatedTree,
                        [parent_ids[0]]: updatemultipleTab
                    }));
                });
                showSuccess(res?.message);
                setisLoading(false);
            })
            .catch((err) => {
                setisLoading(false);
                showError(err?.message);
            });
    };

    const panelMenuItems = [
        {
            label: 'Remove',
            icon: 'pi pi-trash',
            command: () => handleLinkedFileRemove(relatedFilesSelectedKey)
        }
    ];

    const openTreeContextMenu = (e: any) => {
        setFirstTreeNodeClickedName(e?.node?.label);
        if (copyOrCutItems.has(e?.node?.key)) {
            return;
        }
        setTreeContextMenuOpen(true);
        const type = e?.node?.data?.entity_type;
        const data = e?.node.data;
        const dataForMarkPage = e?.node;

        if (type === 'document') {
            treeFolderMenu.current?.hide(e.originalEvent);
            treeFileMenu.current?.show(e.originalEvent);
            setIsFolder(false);
            setFile(data);
            setSelectedItemType('file');
            setFileName(data?.display_folder_name); // Need to change the name

            if (!data.page_number) {
                FetchMetaData(data);
                if (data?.entity_setting) {
                    getPropertiesData(data);
                } else if (data.is_manual) {
                }
                // Main document
                // getPermission(data);
            }
            if (data.page_number) {
                setMarkPageOptionVisible(true);
                setPageToMark(dataForMarkPage);
            }
        } else {
            treeFolderMenu.current?.show(e.originalEvent);
            treeFileMenu.current?.hide(e.originalEvent);
            setIsFolder(true);
            setFolder(data);
            setFolderName(data?.folder_name);
            getPropertiesData(data);
            setSelectedItemType('folder');
            // getPermission(data);
        }
    };
    const openPanelContextMenu = (e: any) => {
        const type = e?.node?.value;
        const panel_id = e?.node?.panel_id;
        if (type === 'related-files' && panel_id === activeKey) {
            if (panelMenu.current) {
                panelMenu.current.show(e.originalEvent);
            }
            setRelatedFilesSelectedKey({ [`${e.node.key}`]: true });
        } else {
            if (panelMenu.current) {
                panelMenu.current.hide(e.originalEvent);
            }
        }
    };

    const handleNotesAction = (action: 'add' | 'edit' | 'delete', note: any, newNotes?: any) => {
        let updatedNotes;
        if (action === 'add') {
            setNotes((prev) => [note, ...prev]);
        } else if (action === 'edit') {
            setNotes((prev) => prev.map((data) => (data.id === note.id ? { ...data, content: newNotes } : data)));
        } else {
            updatedNotes = notes.filter((data) => data.id !== note.id);
            setNotes(updatedNotes);
        }
    };

    const handleUpdateMarkers = (updatedMarkers: any) => {
        setFileMarks(updatedMarkers);
    };

    const handleUpdatePageMarker = (data: any, parent_id: any) => {
        setLoading(true);
        const children = {
            key: data?.id,
            label: data?.page_name,
            color: data?.page_mark?.marker_color,
            marker_name: data?.page_mark?.marker_label,
            type: 'marked-page'
        };

        const updatedTree = [...(panelTree[currentFolder?.key] || [])];
        const targetNode = findNodeByKeyPanel(updatedTree, '0');
        if (targetNode) {
            const existingChildIndex = targetNode.children.findIndex((child: { key: any }) => child.key === children.key);
            if (data.page_mark && data.page_mark !== null && data.page_mark !== undefined) {
                if (existingChildIndex !== -1) {
                    targetNode.children[existingChildIndex] = children;
                } else {
                    targetNode.children.push(children);
                    if (targetNode.data?.marked_page !== undefined) {
                        targetNode.data.marked_page += 1;
                    }
                }
            } else {
                targetNode.children = targetNode.children.filter((child: { key: any }) => child.key !== children.key);
                if (targetNode.data?.marked_page !== undefined) {
                    targetNode.data.marked_page -= 1;
                }
            }
            setPanelTree((prev) => ({
                ...prev,
                [currentFolder?.key]: updatedTree
            }));

            commonService
                .getServices(`/marked-page/document/${parent_id}`)
                .then((res) => {
                    const pages = res?.data || [];
                    const convertedPages = pages.map((page: any) => ({
                        key: page.id,
                        label: page.page_name,
                        color: page.page_mark?.marker_color,
                        icon: null,
                        data: { ...page, entity_type: 'document' },
                        leaf: true,
                        parent_id: parent_id
                    }));
                    const updatedTreeData = replaceTreeNodeChildren(currentFolder.children, parent_id, convertedPages);
                    setCurrentFolder({ ...currentFolder, children: updatedTreeData });
                    if (chronologicalMode) {
                        const updateChronologicalData = replaceTreeNodeChildren(chronologicalTreeData, parent_id, convertedPages);
                        setChronologicalTreeData(updateChronologicalData);
                    }
                    setLoading(false);
                })
                .catch((err) => {
                    showError(err.message);
                    setLoading(false);
                });
        }
        setPanelExpandedKeys({});
    };

    // Helper function to update node marker in tree
    const updateNodeMarker = (nodes: any[], nodeId: string, pageMark: any): any[] => {
        return nodes.map((node) => {
            if (node.key === nodeId) {
                return {
                    ...node,
                    data: {
                        ...node.data,
                        is_marked: !!pageMark,
                        page_mark: pageMark || null
                    },
                    children: node.children.map((child: any) => {
                        if (child.key === nodeId) {
                            return { ...child, marker_name: pageMark?.marker_label };
                        }
                        return child;
                    })
                };
            }
            if (node.children) {
                return {
                    ...node,
                    children: updateNodeMarker(node.children, nodeId, pageMark)
                };
            }
            return node;
        });
    };

    const handleLinkedFilesUpdate = async (ids: any) => {
        const responses = await Promise.all(
            ids.map(async (id: any) => {
                const res = await commonService.getServices(`/folder/${id}`);
                return res?.data;
            })
        );

        const data = convertToTreeData2(responses);

        const parentData = await commonService.getServices(`/folder/${currentFolder.key}`);

        const groupedData: any = {};
        data.forEach((node: any) => {
            const type = node?.type;
            const updateNode = {
                ...node,
                value: 'related-files',
                panel_id: activeKey
            };
            if (!groupedData[type]) {
                groupedData[type] = [];
            }
            groupedData[type].push(updateNode);
        });

        const updatedTree = [...(panelTree[currentFolder?.key] || [])];

        const data_id = data.map((item: any) => item.data.id);

        const updatemultipleTab = [...(panelTree[data_id] || [])];

        const targetNode = findNodeByKeyPanel(updatedTree, '1');

        const targetNode1 = findNodeByKeyPanel(updatemultipleTab, '1');

        if (targetNode) {
            targetNode.children = targetNode.children.map((childNode: any) => {
                const groupType = childNode.label;

                if (groupedData[groupType]) {
                    return {
                        ...childNode,
                        children: [...groupedData[groupType], ...childNode.children]
                    };
                }
                return childNode;
            });

            if (targetNode) {
                responses.forEach((res) => {
                    if (res?.linked_files) {
                        if (!Array.isArray(targetNode.data.linked_files)) {
                            targetNode.data.linked_files = [];
                        }
                        targetNode.data.linked_files.push(res);
                    }
                });

                // targetNode.data.linked_files.push(...responses,responses?.linked_files); // Append data
            }

            data_id.forEach((id: any) => {
                const updateMultipleTab = [...(panelTree[id] || [])]; // Get panel tree for each ID
                const targetNode1 = findNodeByKeyPanel(updateMultipleTab, '1'); // Find target node in that panel tree
                targetNode1?.data?.linked_files.push(parentData?.data);

                const updatedPanelTree = { ...panelTree };

                updatedPanelTree[id] = updateMultipleTab;

                setPanelTree((prev) => ({
                    ...prev,
                    ...updatedPanelTree,
                    [currentFolder?.key]: updatedTree,
                    [data?.id]: updatemultipleTab
                }));
            });
        }

        setPanelExpandedKeys({});
    };

    const handleDuplicateFilesUpdate = async (ids: any) => {
        const responses = await Promise.all(
            ids.map(async (id: any) => {
                const res = await commonService.getServices(`/folder/${id}`);
                return res?.data;
            })
        );

        const data = convertToTreeData2(responses);
        const parentData = await commonService.getServices(`/folder/${currentFolder.key}`);

        const groupedData: any[] = [];
        data.forEach((node: any) => {
            const originalType = 'duplicate';
            const updateNode = {
                ...node,
                type: 'duplicate',
                panel_id: activeKey
            };
            // if (!groupedData[originalType]) groupedData[originalType] = [];
            groupedData.push(updateNode);
        });

        const updatedTree = [...(panelTree[currentFolder?.key] || [])];
        const targetNode = findNodeByKeyPanel(updatedTree, '3');

        if (targetNode) {
            targetNode.children.push(groupedData); // <-- replace reference

            // Update duplicate_folder array
            targetNode.data = {
                ...targetNode.data,
                duplicate_folder: [...(Array.isArray(targetNode.data.duplicate_folder) ? targetNode.data.duplicate_folder : []), ...responses.filter((res) => res?.duplicate_files)]
            };

            // Trigger React update
            setPanelTree((prev) => ({
                ...prev,
                [currentFolder?.key]: updatedTree
            }));

            setPanelExpandedKeys({});
        }
    };

    const handleupdateTask = (newTaskId: any) => {
        setLoading(true);

        commonService
            .getServices(`/task/${newTaskId}`)
            .then((res) => {
                const newTaskNode = {
                    // key: res.data.id,
                    label: res?.data?.data?.task_name,
                    icon: 'pi pi-lock',
                    style: { marginLeft: '1.5rem' }
                };

                const updatedTree = [...(panelTree[currentFolder?.key] || [])];
                const targetNode = findNodeByKeyPanel(updatedTree, '2');

                if (targetNode) {
                    if (!targetNode.children) targetNode.children = [];

                    targetNode.children.push(newTaskNode);

                    if (targetNode.data?.task_name !== undefined) {
                        targetNode.data.task_name += 1;
                    }
                }

                setPanelTree((prev) => ({
                    ...prev,
                    [currentFolder?.key]: updatedTree
                }));

                if (chronologicalMode) {
                    const updateChronologicalData = replaceTreeNodeChildren(chronologicalTreeData, newTaskId, [newTaskNode]);
                    setChronologicalTreeData(updateChronologicalData);
                }

                setLoading(false);
            })
            .catch((err) => {
                showError(err?.message);
                setLoading(false);
            });
    };

    const generalheaderTemplate = () => {
        return (
            <div>
                <Tooltip target=".properties" />

                <div className=" flex align-items-center gap-2">
                    <p className="m-0">Properties</p>{' '}
                    {(currentFolder.label?.startsWith('Temp') && currentFolder.data.is_root) || (!checkPermission('edit_properties') && <i data-pr-tooltip="You don't have the required access to edit" className="pi pi-info-circle properties"></i>)}
                </div>
            </div>
        );
    };
    const MoveHeaderTemplate = () => {
        return (
            <div style={{ width: '80%' }}>
                <Tooltip target="#move" content={file?.display_folder_name} position="top" />
                <h4 className="m-0 flex ">
                    <span style={{ margin: '10px 10px 10px 0', height: '30px' }}>Move Document - </span>
                    <div
                        id="move"
                        style={{
                            maxWidth: '400px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 'lighter',
                            margin: '10px 10px 10px 0',
                            height: '30px'
                        }}
                    >
                        {file?.display_folder_name}
                    </div>
                </h4>
            </div>
        );
    };
    // const handleDeleteField = (event: any, key: string) => {
    //     event.preventDefault();
    //     setMetadata((prev: any) => prev.filter((field: any) => field.key !== key));

    //     setDynamicFormData((prev: any) => {
    //         const updatedFormData = { ...prev };
    //         delete updatedFormData[key]; // Rem ove the deleted field's value
    //         return updatedFormData;
    //     });
    // };
    const handleDeleteField = (id: string) => {
        // Remove from metadata list
        setMetadata((prev: any) => prev.filter((field: any) => field.id !== id));

        // Remove from form data
        setDynamicFormData((prev: any) => {
            const updatedFormData = { ...prev };
            delete updatedFormData[id]; // Remove the field by its unique ID
            return updatedFormData;
        });
        setDeleteConfirmVisible(false);
    };
    const deleteConfirmDialogFooter = (rowData: any) => {
        return (
            <>
                <Button label="Cancel" icon="pi pi-times" onClick={handleDeleteClose} className="p-button-text" />
                <Button
                    label="Confirm"
                    icon="pi pi-check"
                    onClick={() => handleDeleteField(dataToDelete)} // Proceed with activation
                    autoFocus
                />
            </>
        );
    };
    const handleDeleteClose = () => {
        setDeleteConfirmVisible(false);
    };

    const handleScannerButtonClick = () => {
        if (!checkPermission('scan_documents')) {
            showWarning("You don't have the required access to scan");
            return;
        }
        launchScanner(); // Open external scanner
        setShowScanDialog(false); // Immediately close scan dialog
    };

    const handleDeleteConfirm = async (event: any, rowData: any) => {
        event.preventDefault();
        setDataToDelete(rowData);
        setDeleteConfirmVisible(true);
    };

    const confirmDeleteDialog = () => {
        return (
            <Dialog visible={deleteConfirmVisible} style={{ width: '450px' }} header="Confirm Delete" modal footer={deleteConfirmDialogFooter} onHide={handleDeleteClose}>
                <p>Do you really need to delete?</p>
            </Dialog>
        );
    };

    const handleMove = (data: any) => {
        setisLoading(true);
        let body: any = {
            id: file?.data?.key ? file?.data?.key : file?.data?.id,
            file_number: data?.claim_number,
            file_name: data?.claimant_name,
            sub_claim_number: data?.sub_claim_number,
            file_type: data?.file_type,
            value: {
                claimant: data?.claimant,
                service_provider: file?.data?.service_provider ? file?.data?.service_provider : null
            }
        };
        if (data.loss_type) {
            body.loss_type = data.loss_type;
        }
        commonService
            .postService(`/folder/move-file`, body)
            .then((res) => {
                SetMoveData(res);
                setisLoading(false);
            })
            .catch((err) => {
                setisLoading(false);
                showError(err?.message);
            });
    };

    const handleRetryOption = (data: any) => {
        setShowInfoDialog(false);
        if (data.file_type && data.claim_number && data.claimant_name && data.claimant && data.sub_claim_number) {
            confirmDialog({
                message: (
                    <div className="flex flex-column align-items-center w-full gap-3">
                        {/* <i className="pi pi-check-circle text-6xl text-primary-500"></i> */}
                        <i
                            className="pi pi-check-circle"
                            style={{
                                color: '#14cf14',
                                fontSize: '2rem', // increased font size
                                fontWeight: 'bold'
                            }}
                        ></i>{' '}
                        <span>Sufficient Information found. Do you want to move the document?</span>
                    </div>
                ),
                // message: 'Sufficient information found, Are you want to this document',
                header: 'Retry Option',
                // icon: 'pi pi-exclamation-circle',
                acceptLabel: 'Move',
                rejectLabel: 'Cancel',
                accept: () => handleMove(data),
                reject: () => {}
            });
        } else {
            confirmDialog({
                message: (
                    <div className="flex flex-column align-items-center w-full gap-3">
                        <i className="pi pi-exclamation-circle text-6xl text-primary-500"></i>
                        <span>No sufficient information found, you can move the document manually.</span>
                    </div>
                ),
                header: 'Retry Option',
                // acceptLabel: 'Close',
                // accept: () => {},
                footer: <></>
            });
        }
    };
    function launchScanner() {
        setisLoading(true);
        window.location.href = 'idms-scanner://launch';
        // setLoading(false)
        // setisLoading(false);
        setTimeout(() => {
            setisLoading(false);
        }, 2000);
    }

    return (
        <div className="flex gap-2" style={{ height: 'calc(100vh - 12rem)' }}>
            {(isloading || forceLoader || fetchLoading) && <Loader />}
            {confirmDeleteDialog()}
            {confirmFreezeDialog()}
            <Toast ref={toast} />
            <Splitter style={{ height: '100%' }} className="w-full">
                <SplitterPanel size={25} minSize={15} className="h-full">
                    <div
                        className="h-full p-3 w-full overflow-y-hidden"
                        style={{
                            scrollbarWidth: 'thin',
                            scrollbarColor: '#aaa transparent'
                        }}
                    >
                        {/* <TabView className="w-full"> */}
                        {/* <TabPanel header={<i className="pi pi-folder text-primary"></i>}> */}
                        <div className="sticky top-0 py-2 shadow-md" style={{ zIndex: run ? 0 : 500 }}>
                            <div className="p-inputgroup">
                                <InputText
                                    placeholder="Enter file number"
                                    // className="bg-yellow-100"
                                    value={searchData}
                                    onChange={handleSearchChange}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleSearch();
                                        }
                                    }}
                                    // onKeyUp={(e) => {
                                    //     // if (e.key === 'Enter') {
                                    //     //     handleSearch();
                                    //     // }
                                    //     if ((e.key === 'Backspace' || e.key === 'Delete') && searchData === '') {
                                    //         fetchLatestClaimData();
                                    //     }
                                    // }}
                                />
                                <span className="p-inputgroup-addon cursor-pointer" onClick={handleSearch}>
                                    <i className="pi pi-search "></i>
                                </span>
                            </div>
                            {searchError && <p className="text-red-500 text-sm mt-2 font-bold">{searchError}</p>}
                        </div>

                        {isListVisible && (
                            <div className="flex-1 overflow-y-auto mt-2">
                                {!fetchLoading && <ListBox value={selectedKey} options={listData} itemTemplate={folderTemplate} className="w-full" optionLabel="label" onChange={(e) => handlePanelRoute(e)} />}
                                {skeletenLoadingListData &&
                                    ['15rem', '18rem', '20rem', '19rem', '14rem', '17rem'].map((width, index) => (
                                        <Skeleton
                                            key={index}
                                            width={width}
                                            height="2rem"
                                            className="mb-2" // spacing between skeletons
                                        />
                                    ))}
                            </div>
                        )}
                        {panelData?.length > 1 && (
                            <div className="text-right mt-2">
                                <Button text onClick={handlePanelClose}>
                                    Close all
                                </Button>
                            </div>
                        )}
                        <ContextMenu model={panelMenuItems} ref={panelMenu} />
                        <div className="grid mt-1 overflow-y-auto " style={{ height: '65vh' }}>
                            {/* style={{ height: '65vh' }} */}
                            <div className="col-12 flex flex-column gap-3">
                                {panelData?.map((data: any) => (
                                    <Panel
                                        ref={ref}
                                        key={data?.key}
                                        // header={data.label}
                                        headerTemplate={(options: any) => headerTemplate1(options, data)}
                                        toggleable={!data?.label?.startsWith('Temp') ? true : false}
                                        expandIcon={<i className="pi pi-angle-right text-yellow-600 hover:text-yellow-500"></i>}
                                        collapseIcon={<i className="pi pi-angle-down text-yellow-600 hover:text-yellow-500"></i>}
                                        className="p-0 cursor-pointer"
                                        onClick={() => {
                                            // onPanelClick(data?.key, data);
                                            setSelectedPanelId(data.key);
                                        }}
                                    >
                                        {/* {!data?.label?.startsWith('Temp') && ( */}
                                        <>
                                            <div className="flex flex-column">
                                                <Tree
                                                    value={panelTree[data?.key]}
                                                    style={{ maxHeight: '300px', overflowY: 'auto' }}
                                                    nodeTemplate={panelTreeTemplate}
                                                    togglerTemplate={(node, options) => togglerTemplate(node, options, data.key)}
                                                    className="w-full p-0 border-none"
                                                    onContextMenuSelectionChange={(e) => {
                                                        setRelatedFilesSelectedKey((prevSelectedKey: any) => ({
                                                            ...prevSelectedKey,
                                                            ...(Array.isArray(e.value) ? e.value.reduce((acc, key) => ({ ...acc, [key]: true }), {}) : { [`${e.value}`]: true })
                                                        }));
                                                    }}
                                                    onContextMenu={openPanelContextMenu}
                                                    contextMenuSelectionKey={relatedFilesSelectedKey}
                                                    selectionMode="multiple"
                                                    selectionKeys={relatedFilesSelectedKey}
                                                    onSelectionChange={(e) => {
                                                        setRelatedFilesSelectedKey(e.value);
                                                    }}
                                                    onSelect={(e: any) => {
                                                        if (e.node.value === 'related-files' || e.node.type === 'duplicate') {
                                                            handleRelatedFilesOpen(e.node);
                                                        }
                                                        else if(e.node.type === 'marked-page') {
                                                            markedPageOpen(e.node);
                                                        }
                                                        else if(e.node.type === 'task') {
                                                            openCreatedTask(e.node)
                                                        }
                                                    }}
                                                    expandedKeys={PanelExpandedKeys}
                                                    onToggle={(e) => setPanelExpandedKeys(e.value)}
                                                />
                                            </div>
                                            {/*<div className="flex items-center" style={{ marginLeft: '29px', marginTop: '6px', gap: '13px' }}>
                                                    <i id="info" className="pi pi-exclamation-triangle text-orange-600" />
                                                    <div className="flex items-center">
                                                        <div>DUPLICATE CLAIM</div>
                                                        <Badge value="coming soon" className="ml-3 text-white" />
                                                    </div>
                                                </div>*/}
                                        </>
                                        {/* )} */}
                                    </Panel>
                                ))}
                            </div>
                        </div>
                    </div>
                </SplitterPanel>

                <SplitterPanel size={75} minSize={50}>
                    <div className="w-full flex flex-column">
                        <div className="flex flex-row justify-content-between">
                            <div className="flex flex-row justify-content-start">
                                {/* <BreadCrumb  model={breadcrumbItems} className="text-base mt-2" /> */}
                                {!treeView && !currentFolder?.label?.startsWith('Temp') && (
                                    <CustomBreadcrumb
                                        items={breadcrumbs?.map((item: any) => ({
                                            label: item.label,
                                            id: item.key,
                                            onClick: () => {
                                                onSelectionChange({ value: item.key });
                                                handleBreadcrumbClick(item?.key);
                                            }
                                        }))}
                                    />
                                )}
                            </div>

                            <div className="w-full flex flex-row justify-content-between align-items-center mt-2 ml-2">
                                {currentFolder?.label?.startsWith('Temp') ? (
                                    <div className=" ">
                                        <h4 className="ml-4 mt-5">Temp Folder</h4>
                                    </div>
                                ) : (
                                    treeView && (
                                        <div className="">
                                            <h4 className=" ml-4 mt-5">Document File Tree </h4>
                                        </div>
                                    )
                                )}
                                <div className="flex flex-row gap-2 mr-3">
                                    {!currentFolder?.label?.startsWith('Temp') &&
                                        treeView &&
                                        (chronologicalMode ? (
                                            <Button
                                                outlined
                                                tooltip="Back to normal view"
                                                tooltipOptions={{ position: 'top' }}
                                                onClick={handleChronologicalView}
                                                disabled={!currentFolder}
                                                style={{
                                                    opacity: !currentFolder ? 0.4 : 1,
                                                    filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                                    backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                                    color: !currentFolder ? '#888' : ''
                                                }}
                                            >
                                                <i className="pi pi-folder" />
                                            </Button>
                                        ) : (
                                            !freezeTree && (
                                                <Button
                                                    id="chronologicalBtn"
                                                    outlined
                                                    tooltip="Files Chronological Order"
                                                    tooltipOptions={{ position: 'top' }}
                                                    onClick={handleChronologicalView}
                                                    disabled={!currentFolder}
                                                    style={{
                                                        opacity: !currentFolder ? 0.4 : 1,
                                                        filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                                        backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                                        color: !currentFolder ? '#888' : ''
                                                    }}
                                                >
                                                    <i className="pi pi-hourglass" />
                                                </Button>
                                            )
                                        ))}

                                    {run && currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root && (
                                        <Button id="chronologicalBtn" outlined tooltip="Files Chronological Order" tooltipOptions={{ position: 'top' }} disabled>
                                            <i className="pi pi-hourglass" />
                                        </Button>
                                    )}

                                    {!freezeTree && (
                                        <Button
                                            id="addNotesBtn"
                                            outlined
                                            tooltip="Add Notes"
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={() => (!checkPermission('add_note') ? showWarning("You don't have the required access to add note") : openDialog('add'))}
                                            disabled={!currentFolder ? true : currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root}
                                            visible={run ? true : !currentFolder?.label?.startsWith('Temp')}
                                            style={{
                                                opacity: !currentFolder ? 0.4 : currentFolder?.label?.startsWith('Temp') ? 0.4 : 1,
                                                filter: !currentFolder ? 'grayscale(100%)' : currentFolder?.label?.startsWith('Temp') ? 'grayscale(100%)' : 'none',
                                                backgroundColor: !currentFolder ? '#f0f0f0' : currentFolder?.label?.startsWith('Temp') ? '#f0f0f0' : '',
                                                color: !currentFolder ? '#888' : currentFolder?.label?.startsWith('Temp') ? '#888' : ''
                                            }}
                                        >
                                            <i className=" pi pi-file-edit" />
                                        </Button>
                                    )}

                                    <Button
                                        id="viewNotesBtn"
                                        outlined
                                        tooltip="View Notes"
                                        tooltipOptions={{ position: 'top' }}
                                        onClick={() => openDialog('view')}
                                        disabled={!currentFolder ? true : currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root}
                                        style={{
                                            opacity: !currentFolder ? 0.4 : currentFolder?.label?.startsWith('Temp') ? 0.4 : 1,
                                            filter: !currentFolder ? 'grayscale(100%)' : currentFolder?.label?.startsWith('Temp') ? 'grayscale(100%)' : 'none',
                                            backgroundColor: !currentFolder ? '#f0f0f0' : currentFolder?.label?.startsWith('Temp') ? '#f0f0f0' : '',
                                            color: !currentFolder ? '#888' : currentFolder?.label?.startsWith('Temp') ? '#888' : ''
                                        }}
                                    >
                                        <i className="pi pi-eye" />
                                    </Button>
                                    {/* <Button outlined tooltip="Toggle" tooltipOptions={{ position: 'top' }} onClick={handleToggleView}>
                                        <i className="pi pi-arrow-right-arrow-left" />
                                    </Button> */}
                                    {/* <Button className="" outlined tooltip="Refresh" tooltipOptions={{ position: 'top' }} onClick={() => window.location.reload()}>
                                        <i className="pi pi-refresh" />
                                    </Button> */}
                                    {!freezeTree && (
                                        <Button
                                            id="syncBtn"
                                            className=""
                                            outlined
                                            tooltip="Sync"
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={() => handleSync()}
                                            disabled={!currentFolder}
                                            style={{
                                                opacity: !currentFolder ? 0.4 : 1,
                                                filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                                backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                                color: !currentFolder ? '#888' : ''
                                            }}
                                        >
                                            <i className="pi pi-sync" />
                                        </Button>
                                    )}

                                    <Button
                                        id="searchBtn"
                                        className=""
                                        outlined
                                        tooltip="Search"
                                        tooltipOptions={{ position: 'top' }}
                                        onClick={() => setSearchVisible(true)}
                                        disabled={!currentFolder}
                                        style={{
                                            opacity: !currentFolder ? 0.4 : 1,
                                            filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                            backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                            color: !currentFolder ? '#888' : ''
                                        }}
                                    >
                                        <i className="pi pi-search" />
                                    </Button>
                                    {!freezeTree && (
                                        <Button
                                            id="linkedbtn"
                                            className=""
                                            outlined
                                            tooltip="Related Files"
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={openLinkDialog}
                                            disabled={!currentFolder ? true : currentFolder?.label?.startsWith('Temp')}
                                            style={{
                                                opacity: !currentFolder ? 0.4 : currentFolder?.label?.startsWith('Temp') ? 0.4 : 1,
                                                filter: !currentFolder ? 'grayscale(100%)' : currentFolder?.label?.startsWith('Temp') ? 'grayscale(100%)' : 'none',
                                                backgroundColor: !currentFolder ? '#f0f0f0' : currentFolder?.label?.startsWith('Temp') ? '#f0f0f0' : '',
                                                color: !currentFolder ? '#888' : currentFolder?.label?.startsWith('Temp') ? '#888' : ''
                                            }}
                                        >
                                            <i className="pi pi-link" />
                                        </Button>
                                    )}
                                    {!freezeTree && (
                                        <Button
                                            id="duplicatebtn"
                                            className=""
                                            outlined
                                            tooltip="Link Duplicates"
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={() => {
                                                setDuplicateLinkVisible(true);
                                            }}
                                            disabled={!currentFolder ? true : currentFolder?.label?.startsWith('Temp')}
                                            style={{
                                                opacity: !currentFolder ? 0.4 : currentFolder?.label?.startsWith('Temp') ? 0.4 : 1,
                                                filter: !currentFolder ? 'grayscale(100%)' : currentFolder?.label?.startsWith('Temp') ? 'grayscale(100%)' : 'none',
                                                backgroundColor: !currentFolder ? '#f0f0f0' : currentFolder?.label?.startsWith('Temp') ? '#f0f0f0' : '',
                                                color: !currentFolder ? '#888' : currentFolder?.label?.startsWith('Temp') ? '#888' : ''
                                            }}
                                        >
                                            <i className="pi pi-copy" />
                                        </Button>
                                    )}

                                    <Button
                                        id="filterBtn"
                                        className=""
                                        outlined
                                        tooltip="Filter"
                                        tooltipOptions={{ position: 'top' }}
                                        onClick={openFilterDialog}
                                        disabled={!currentFolder}
                                        style={{
                                            opacity: !currentFolder ? 0.4 : 1,
                                            filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                            backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                            color: !currentFolder ? '#888' : ''
                                        }}
                                    >
                                        <i className="pi pi-filter" />
                                    </Button>
                                    {!freezeTree && (
                                        <Button
                                            id="scanbtn"
                                            className=""
                                            outlined
                                            // disabled={!currentFolder}
                                            // style={{
                                            //     opacity: !currentFolder ? 0.4 : 1,
                                            //     filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                            //     backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                            //     color: !currentFolder ? '#888' : ''
                                            // }}
                                            tooltip="Scan"
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={() => {
                                                !checkPermission('scan_documents') ? showWarning("You don't have the required access to scan") : openScanDialog();
                                            }}
                                        >
                                            <img src="/demo/images/documents/scan.png" alt="scan" width="17px" />
                                        </Button>
                                    )}

                                    {!freezeTree && (
                                        <Button
                                            id="scanbtn"
                                            className=""
                                            outlined
                                            // disabled={!currentFolder}
                                            // style={{
                                            //     opacity: !currentFolder ? 0.4 : 1,
                                            //     filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                            //     backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                            //     color: !currentFolder ? '#888' : ''
                                            // }}
                                            tooltip="Printer Scan"
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={() => {
                                                !checkPermission('scan_documents') ? showWarning("You don't have the required access to scan") : launchScanner();
                                            }}
                                        >
                                            <i className="pi pi-print" />
                                        </Button>
                                    )}
                                    {!freezeTree && (
                                        <Button
                                            id="importbtn"
                                            className=""
                                            outlined
                                            tooltip="Import"
                                            style={{
                                                opacity: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? 0.4 : 1,
                                                filter: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? 'grayscale(100%)' : 'none',
                                                backgroundColor: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? '#f0f0f0' : '',
                                                color: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? '#888' : ''
                                            }}
                                            tooltipOptions={{ position: 'top' }}
                                            onClick={() => {
                                                checkPermission('import_documents') ? setImportVisible(true) : showWarning("You don't have the required access to import");
                                            }}
                                            visible={run ? true : !currentFolder?.label?.startsWith('Temp')}
                                            disabled={selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root))}
                                        >
                                            <i className="pi pi-cloud-download" />
                                        </Button>
                                    )}
                                    {!freezeTree && (
                                        <Button
                                            id="exportbtn"
                                            className=""
                                            outlined
                                            tooltip="Export"
                                            tooltipOptions={{ position: 'top' }}
                                            // onClick={() => !checkPermission('export_documents') ? showWarning("You don't have the required access to export") : setExportVisible(true)
                                            disabled={!currentFolder}
                                            style={{
                                                opacity: !currentFolder ? 0.4 : 1,
                                                filter: !currentFolder ? 'grayscale(100%)' : 'none',
                                                backgroundColor: !currentFolder ? '#f0f0f0' : '',
                                                color: !currentFolder ? '#888' : ''
                                            }}
                                            onClick={() => {
                                                if (selectedItems.size === 0) {
                                                    showError('Please select a file or folder to export');
                                                } else {
                                                    if (checkFolderFilePermission('download') || (currentFolder?.label?.startsWith('Temp') && currentFolder?.data?.is_root)) {
                                                        setExportVisible(true);
                                                    } else {
                                                        showWarning("You don't have the required access to export the file");
                                                    }
                                                }
                                            }}
                                        >
                                            <i className="pi pi-upload" />
                                        </Button>
                                    )}
                                    {!freezeTree && (
                                        <Button
                                            className=""
                                            visible={currentFolder?.label?.startsWith('Temp') && currentFolder?.data.is_root ? false : true}
                                            label="New Folder+"
                                            onClick={async () => {
                                                if (!checkFolderFilePermission('create')) {
                                                    showWarning("You don't have the required access to create new folder");
                                                    return;
                                                }
                                                await openConfigurationDialog();
                                            }}
                                            style={{
                                                opacity: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? 0.4 : 1,
                                                filter: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? 'grayscale(100%)' : 'none',
                                                backgroundColor: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? '#f0f0f0' : '',
                                                color: selectedItems.size > 1 || (treeView && (!file || Object.keys(file).length === 0 || file?.data?.is_root)) ? '#888' : ''
                                            }}
                                            disabled={selectedItems.size > 1 || !treeView ? currentFolder?.data?.is_root === true : file && Object.keys(file).length > 0 ? file?.data?.is_root : true}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                        <Toast ref={toast} />
                        <Divider layout="horizontal" />
                        {currentFolder?.label?.startsWith('Temp') ? (
                            <p className="ml-4 " style={{ fontSize: '12px' }}>
                                *Holding space for files that couldn&apos;t be auto-processed due to insufficient data and need manual review for placement.
                            </p>
                        ) : (
                            treeView && (
                                <p className="ml-4 " style={{ fontSize: '12px' }}>
                                    *A structured view of documents and folders for easy navigation and management
                                </p>
                            )
                        )}
                        {(!currentFolder || currentFolder?.children?.length === 0) && !loading && !fetchLoading && !isloading && !forceLoader && (
                            <div style={{ height: '25vh', paddingTop: '5rem' }}>
                                <div className="flex align-content-center justify-content-center text-gray-500">
                                    <i className="pi pi-database text-4xl mb-2"></i>
                                    <p className="text-lg font-semibold ml-2 mt-1">No Data</p>
                                </div>
                            </div>
                        )}
                        {treeView ? (
                            <div
                                className="flex justify-between w-full p-3"
                                style={{ height: '80%' }}
                                onClick={() => {
                                    handleClickOutside();
                                    handleClearSelectedItems();
                                }}
                            >
                                {/* <!-- Left Section (Tree) --> */}
                                <div className="flex-1 mr-3 overflow-auto" style={{ height: '100%' }}>
                                    <div onClick={(e) => e.stopPropagation()}>
                                        {/* Skeleton Loader for Tree View */}
                                        {skeletenLoading && (
                                            <div className="p-3">
                                                <Skeleton width="90%" height="1.5rem" className="mb-2" />

                                                <Skeleton width="90%" className="mb-2" />
                                                <Skeleton width="80%" className="mb-2 ml-3" />
                                                <Skeleton width="85%" className="mb-2 ml-3" />
                                                <Skeleton width="60%" className="mb-2 ml-5" />
                                                <Skeleton width="70%" className="mb-2 ml-3" />
                                                <Skeleton width="90%" className="mb-2" />
                                                <Skeleton width="80%" className="mb-2 ml-3" />
                                                <Skeleton width="85%" className="mb-2 ml-3" />
                                                <Skeleton width="60%" className="mb-2 ml-5" />
                                                <Skeleton width="70%" className="mb-2 ml-3" />
                                                <Skeleton width="90%" className="mb-2" />
                                                <Skeleton width="80%" className="mb-2 ml-3" />
                                                <Skeleton width="85%" className="mb-2 ml-3" />
                                                <Skeleton width="60%" className="mb-2 ml-5" />
                                                <Skeleton width="70%" className="mb-2 ml-3" />
                                            </div>
                                        )}

                                        {chronologicalMode ? (
                                            <Tree
                                                value={chronologicalTreeData}
                                                onExpand={onChronologicalTreeExpand}
                                                expandedKeys={chronologicalExpandedKeys}
                                                onToggle={(e) => setChronologicalExpandedKeys(e.value)}
                                                selectionMode="single"
                                                selectionKeys={selectedKey}
                                                onSelectionChange={(e) => setSelectedKey(e.value)}
                                                nodeTemplate={nodeTemplate}
                                                onContextMenuSelectionChange={(e) => {
                                                    setSelectedKey(e.value as string | undefined);
                                                    setMarkPageOptionVisible(false);
                                                }}
                                                onContextMenu={openTreeContextMenu}
                                                onNodeDoubleClick={onSelect}
                                                className="border-none p-0"
                                            />
                                        ) : (
                                            <StyledTreeNodeWrapper>
                                                <Tree
                                                    value={currentFolder?.children}
                                                    onExpand={(e) => onNodeExpand2(e.node)}
                                                    className="border-none p-0"
                                                    selectionMode="multiple"
                                                    selectionKeys={selectedKey}
                                                    contextMenuSelectionKey={treeContextMenuSelectionKey}
                                                    onContextMenuSelectionChange={(e) => {
                                                        setTreeContextMenuSelectionKey(e.value);
                                                        setMarkPageOptionVisible(false);
                                                        // setSelectedKey((prevSelectedKey: any) => ({
                                                        //     ...prevSelectedKey,
                                                        //     ...(Array.isArray(e.value) ? e.value.reduce((acc, key) => ({ ...acc, [key]: true }), {}) : { [`${e.value}`]: true })
                                                        // }));
                                                        setSelectedKey((prevSelectedKey: Record<string, boolean>) => {
                                                            const value = e.value;
                                                            const isArray = Array.isArray(value);

                                                            // Convert to array of strings safely
                                                            const keys = (isArray ? value : [value]).filter((v): v is string => typeof v === 'string');

                                                            const selectedKeysCount = Object.keys(prevSelectedKey || {}).length;
                                                            const isAlreadySelected = keys.every((key) => prevSelectedKey?.[key]);

                                                            if (isAlreadySelected && selectedKeysCount > 1) {
                                                                return prevSelectedKey;
                                                            }

                                                            // Preserve keys from copyOrCutItems
                                                            const preservedKeys: Record<string, boolean> = Array.from(copyOrCutItems || new Set()).reduce((acc: Record<string, boolean>, key: string) => {
                                                                acc[key] = true;
                                                                return acc;
                                                            }, {});

                                                            // Add the currently right-clicked item(s)
                                                            const updatedKeys = keys.reduce<Record<string, boolean>>((acc, key) => {
                                                                acc[key] = true;
                                                                return acc;
                                                            }, preservedKeys);

                                                            return updatedKeys;
                                                        });
                                                        if (e.value && typeof e.value === 'string') {
                                                            const selectedNode = findNodeByKey(e.value, currentFolder.children);
                                                            if (selectedNode) {
                                                                handleRightClickSelectedItem(e, selectedNode);
                                                            }
                                                        }
                                                    }}
                                                    propagateSelectionDown={true}
                                                    propagateSelectionUp={false}
                                                    onContextMenu={openTreeContextMenu}
                                                    nodeTemplate={nodeTemplate}
                                                    togglerTemplate={TreeTogglerTemplate}
                                                    onNodeDoubleClick={onSelect}
                                                    onToggle={handleToggle}
                                                    expandedKeys={expandedKeys}
                                                    onNodeClick={(e) => {
                                                        lastTreeClickEvent.current = e.originalEvent as unknown as MouseEvent;
                                                    }}
                                                    onSelectionChange={(e) => {
                                                        const rawEvent = lastTreeClickEvent.current;
                                                        const isCtrl = rawEvent?.ctrlKey || rawEvent?.metaKey;
                                                        // const isShift = rawEvent?.shiftKey;

                                                        if (treeContextMenuOpen) {
                                                            setTreeContextMenuOpen(false); // Close context menu on first click
                                                            treeFolderMenu.current?.hide(e.originalEvent);
                                                            treeFileMenu.current?.hide(e.originalEvent);
                                                            return; // Don't clear selections
                                                        }

                                                        const newSelection: any = {
                                                            ...(typeof e.value === 'object' ? e.value : { [e.value]: true })
                                                        };

                                                        copyOrCutItems.forEach((key) => {
                                                            newSelection[key] = true;
                                                        });

                                                        setSelectedKey(newSelection);

                                                        // If it's a single selection, find the corresponding node
                                                        if (typeof e.value === 'string') {
                                                            const selectedNode = findNodeByKey(e.value, currentFolder.children);
                                                            if (selectedNode) {
                                                                handleSelectItem({ ...e, ctrlKey: isCtrl }, selectedNode);
                                                            }
                                                        }

                                                        if (typeof e.value === 'object' && !Array.isArray(e.value) && e.value) {
                                                            const selectedNodes = Object.keys(e.value).map((key) => findNodeByKey(key, currentFolder.children));

                                                            if (isCtrl) {
                                                                // Step 2: Remove items in selectedItems but not in e.value (for ctrl unselect)
                                                                Array.from(selectedItems).forEach((item: any) => {
                                                                    const isInSelectedKey = Object.keys(e.value || {}).includes(item.id); // Check if item is in e.value
                                                                    if (!isInSelectedKey) {
                                                                        const nodeToRemove = findNodeByKey(item.id, currentFolder.children);
                                                                        if (nodeToRemove) {
                                                                            handleSelectItem({ ...e, ctrlKey: isCtrl }, nodeToRemove); // Call to remove item from selectedItems
                                                                        }
                                                                    }
                                                                });
                                                            }

                                                            selectedNodes.forEach((node) => {
                                                                if (node) {
                                                                    const nodeKey: string = node.key;
                                                                    if (typeof e.value === 'object' && e.value !== null) {
                                                                        const isInSelectedKey = e.value[nodeKey];
                                                                        const isInSelectedItems = Array.from(selectedItems).some((entry: any) => entry.id === nodeKey);
                                                                        if (isInSelectedKey && !isInSelectedItems && isCtrl) {
                                                                            handleSelectItem({ ...e, ctrlKey: isCtrl }, node);
                                                                        } else if (!isInSelectedKey && isInSelectedItems) {
                                                                            handleSelectItem({ ...e, ctrlKey: isCtrl }, node);
                                                                        } else if (isInSelectedKey && isInSelectedItems && !isCtrl) {
                                                                            handleSelectItem({ ...e, ctrlKey: isCtrl }, node);
                                                                        }
                                                                    }
                                                                }
                                                            });
                                                        }

                                                        if (typeof e.value === 'object' && e.value !== null && !Array.isArray(e.value) && Object.keys(e.value).length === 1 && !isCtrl) {
                                                            const key = Object.keys(e.value)[0];
                                                            const selectedNode = findNodeByKey(key, currentFolder.children);
                                                            const alreadySelected = Array.from(selectedItems).some((entry: any) => entry.id === key);

                                                            if (selectedNode && !alreadySelected) {
                                                                handleSelectItem({ ...e, ctrlKey: false }, selectedNode);
                                                            }
                                                        }
                                                    }}
                                                />
                                            </StyledTreeNodeWrapper>
                                        )}
                                    </div>

                                    <ContextMenu model={freezeTree ? treeFileItemsFrozen : treeFileItems} ref={treeFileMenu} />
                                    <ContextMenu model={freezeTree ? treeFolderItemsFrozen : treeFolderItems} ref={treeFolderMenu} />
                                </div>

                                {currentFolder && currentFolder?.children?.length >= 1 && (
                                    <div className="flex-5 card bg-primary overflow-auto" style={{ height: '100%', width: '33%' }}>
                                        <div className="mb-3">
                                            <span className="font-semibold text-xl">File Info:</span>
                                        </div>
                                        {/* PrimeReact Tooltip - targets the span below */}
                                        <Tooltip target=".folder-tooltip" />

                                        {/* Folder Name with Tooltip */}
                                        <span className="font-semibold text-l cursor-pointer folder-tooltip" data-pr-tooltip={claimNo?.length > 50 ? claimNo : ''} data-pr-position="top">
                                            {claimNo?.length > 50 ? `${claimNo.slice(0, 50)}...` : claimNo}
                                        </span>

                                        {/* {Object.entries(basicInformationFieldAndValue).map(([key, value], index) => ( */}
                                        <div className="flex flex-column mt-3 align-items-start gap-4">
                                            {/* <div className="flex gap-2">
                                                <div className="text-sm text-secondary">Drawer Name :</div>
                                                <Tooltip target=".drawer-tooltip" />
                                                <span className="text-wrap font-semibold cursor-pointer drawer-tooltip" data-pr-tooltip={`${basicInfo?.data?.department?.department_name || '-'} `} data-pr-position="top">
                                                    {basicInfo?.data?.department?.department_name ? `${basicInfo?.data?.department?.department_name.slice(0, 50)}` : '-'}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">Insured Name :</div>
                                                <Tooltip target=".insured-tooltip" />
                                                <span className="text-wrap font-semibold cursor-pointer insured-tooltip" data-pr-tooltip={`${basicInfo?.data?.insured_name || '-'} `} data-pr-position="top">
                                                    {basicInfo?.data?.insured_name ? `${basicInfo?.data?.insured_name.slice(0, 50)}` : '-'}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">Claim :</div>
                                                <span className="text-wrap font-semibold">{basicInfo?.data?.file_number ? basicInfo?.data?.file_number : '-'}</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">File type :</div>
                                                <span className="text-wrap font-semibold">{basicInfo?.data?.folder_type?.name ? basicInfo?.data?.folder_type?.name : '-'}</span>
                                            </div> */}
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">
                                                    {' '}
                                                    Location Name : <span className={`text-wrap font-semibold cursor-pointer`}>IDMS</span>
                                                </div>
                                            </div>
                                            <div className="text-sm text-secondary">
                                                {' '}
                                                Location Type : <span className={`text-wrap font-semibold cursor-pointer`}>ROOT</span>
                                            </div>
                                            {/* {Object.entries(basicInfo || {}).map(([key, value]: [string, any]) => (

                                                <div className="flex gap-2" key={key}>
                                                    <div className="text-sm text-secondary">{key} :</div>
                                                    <Tooltip target={`.${key.replace(/\s+/g, '-').toLowerCase()}-tooltip`} />
                                                    <span
                                                        className={`text-wrap font-semibold cursor-pointer ${key.replace(/\s+/g, '-').toLowerCase()}-tooltip truncate`}
                                                        style={{ maxWidth: '250px', display: 'inline-block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                                        data-pr-tooltip={value?.length > 50 ? value : ''}
                                                        data-pr-position="top"
                                                    >
                                                        {value}
                                                    </span>
                                                </div>

                                            ))} */}
                                            {Object.entries(basicInfo || {})
                                                .filter(([key]) => {
                                                    const excludeKeys = ['File Type', 'Insured Name', 'Drawer Name', 'File Name'];
                                                    const isTemp = currentFolder?.label?.startsWith('Temp');
                                                    return !(isTemp && excludeKeys.includes(key));
                                                })
                                                .map(([key, value]: [string, any]) => (
                                                    <div className="flex gap-2" key={key}>
                                                        <div className="text-sm text-secondary">{key} :</div>
                                                        <Tooltip target={`.${key.replace(/\s+/g, '-').toLowerCase()}-tooltip`} />
                                                        <span
                                                            className={`text-wrap font-semibold cursor-pointer ${key.replace(/\s+/g, '-').toLowerCase()}-tooltip truncate`}
                                                            style={{
                                                                maxWidth: '250px',
                                                                display: 'inline-block',
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis'
                                                            }}
                                                            data-pr-tooltip={value?.length > 50 ? value : ''}
                                                            data-pr-position="top"
                                                        >
                                                            {value}
                                                        </span>
                                                    </div>
                                                ))}
                                        </div>

                                        {/* File Marks Section */}
                                        {fileMarks && !currentFolder?.label?.startsWith('Temp') && (
                                            <div className="mt-5">
                                                <span className="font-semibold text-xl">File Marks:</span>
                                                <div className="flex flex-column mt-3 gap-3" style={{ overflowY: 'auto' }}>
                                                    {fileMarks.length > 0 ? (
                                                        fileMarks.map((mark: any) => (
                                                            <div
                                                                key={mark.id}
                                                                className="flex items-center gap-2 p-2 rounded"
                                                                style={{
                                                                    backgroundColor: 'transparent',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    borderRadius: '4px',
                                                                    minWidth: '150px',
                                                                    justifyContent: 'flex-start'
                                                                    // border: '2px solid black', // Ensure visibility if the background matches the parent
                                                                }}
                                                            >
                                                                {/* Checkbox-like indicator */}
                                                                <ColorPicker
                                                                    value={mark.marker_color} // Set the color as the value
                                                                    style={{
                                                                        width: '24px', // Adjust size if needed
                                                                        height: '24px',
                                                                        marginRight: '10px',
                                                                        borderRadius: '4px',
                                                                        pointerEvents: 'none'
                                                                        // border: '2px solid black', // Optional border for visibility
                                                                    }}
                                                                    // disabled is not used as it will affect the color displayed
                                                                />

                                                                <span style={{ marginTop: '3px' }}>{`${mark.marker_label}`}</span>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="text-sm text-secondary">No File Marks Available</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div
                                className="overflow-y-auto overflow-x-hidden w-full h-full"
                                onClick={(e) => {
                                    if (e.target === e.currentTarget) {
                                        handleClearSelectedItems();
                                    }
                                }}
                                onContextMenu={(e) => {
                                    e.stopPropagation();
                                    openPasteContextMenu(e, currentFolder);
                                }}
                            >
                                {!currentFolder?.label?.startsWith('Temp') && currentFolder && panelData?.length >= 1 && (
                                    <div
                                        className="card bg-primary"
                                        style={{
                                            maxHeight: '200px',
                                            overflowY: 'auto',
                                            display: 'flex', // Ensure horizontal alignment
                                            flexDirection: 'row', // Row layout
                                            justifyContent: 'space-between', // Space out basic info and file marks
                                            padding: '10px'
                                        }}
                                    >
                                        {/* {Object.entries(basicInformationFieldAndValue).map(([key, value], index) => ( */}
                                        <div className="flex flex-column mt-1 align-items-start gap-4">
                                            <Tooltip target=".folder-tooltip" />
                                            <span className="font-semibold text-xl cursor-pointer folder-tooltip" data-pr-tooltip={claimNo?.length > 50 ? claimNo : ''} data-pr-position="top">
                                                {claimNo?.length > 50 ? `${claimNo.slice(0, 50)}...` : claimNo}
                                            </span>
                                            {/* <div className="flex gap-2">
                                                <div className="text-sm text-secondary">Drawer Name :</div>
                                                <Tooltip target=".drawer-tooltip" />
                                                <span
                                                    className="text-wrap font-semibold cursor-pointer drawer-tooltip"
                                                    data-pr-tooltip={basicInfo?.data?.department?.department_name?.length > 50 ? basicInfo?.data?.department?.department_name : undefined}
                                                    data-pr-position="top"
                                                >
                                                    {basicInfo?.data?.department?.department_name?.length > 50 ? `${basicInfo?.data?.department?.department_name.slice(0, 50)}` : basicInfo?.data?.department?.department_name || '-'}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">Insured Name :</div>
                                                <Tooltip target=".insured-tooltip" />
                                                <span className="text-wrap font-semibold cursor-pointer insured-tooltip" data-pr-tooltip={basicInfo?.data?.insured_name?.length > 50 ? basicInfo?.data?.insured_name : undefined} data-pr-position="top">
                                                    {basicInfo?.data?.insured_name?.length > 50 ? `${basicInfo?.data?.insured_name.slice(0, 50)}` : basicInfo?.data?.insured_name || '-'}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">Claim :</div>
                                                <span className="text-wrap font-semibold">{basicInfo?.data?.file_number ? basicInfo?.data?.file_number : '-'}</span>
                                            </div>
                                            <div className="flex gap-2 mb-6">
                                                <div className="text-sm text-secondary">File type :</div>
                                                <span className="text-wrap font-semibold">{basicInfo?.data?.folder_type?.name ? basicInfo?.data?.folder_type?.name : '-'}</span>
                                            </div> */}
                                            <div className="flex gap-2">
                                                <div className="text-sm text-secondary">
                                                    Location Name : <span className={`text-wrap font-semibold cursor-pointer`}>IDMS</span>
                                                </div>
                                            </div>
                                            <div className="text-sm text-secondary">
                                                {' '}
                                                Location Type : <span className={`text-wrap font-semibold cursor-pointer`}>ROOT</span>
                                            </div>
                                            {Object.entries(basicInfo || {}).map(([key, value]: [string, any]) => {
                                                if (key === 'folder_name') return null; // Skip already displayed field

                                                // Tooltip Class
                                                const tooltipClass = `${key.replace(/\s+/g, '-').toLowerCase()}-tooltip`;

                                                return (
                                                    <div className="flex gap-2" key={key}>
                                                        <div className="text-sm text-secondary">{key} :</div>
                                                        <Tooltip target={`.${tooltipClass}`} />
                                                        <span className={`text-wrap font-semibold cursor-pointer ${tooltipClass}`} data-pr-tooltip={typeof value === 'string' && value.length > 50 ? value : undefined} data-pr-position="top">
                                                            {typeof value === 'string' && value.length > 50 ? `${value.slice(0, 50)}...` : value || '-'}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                            <div></div>
                                        </div>

                                        {/* File Marks Section */}
                                        {fileMarks && (
                                            <div className="w-5">
                                                <span className="font-semibold text-xl">File Marks</span>
                                                <div className="flex flex-column mt-3 gap-3 h-10rem" style={{ overflowY: 'auto' }}>
                                                    {fileMarks.length > 0 ? (
                                                        fileMarks.map((mark: any) => (
                                                            <div
                                                                key={mark.id}
                                                                className="flex items-center gap-2 p-2 rounded"
                                                                style={{
                                                                    backgroundColor: 'transparent',
                                                                    color: 'white',
                                                                    fontWeight: 'bold',
                                                                    borderRadius: '4px',
                                                                    minWidth: '150px',
                                                                    justifyContent: 'flex-start'
                                                                }}
                                                            >
                                                                {/* Checkbox-like indicator */}
                                                                <ColorPicker
                                                                    value={mark.marker_color} // Set the color as the value
                                                                    style={{
                                                                        width: '24px', // Adjust size if needed
                                                                        height: '24px',
                                                                        marginRight: '10px',
                                                                        borderRadius: '4px'
                                                                        // border: '2px solid black', // Optional border for visibility
                                                                    }}
                                                                    disabled // Disable interaction (non-clickable)
                                                                />
                                                                <span style={{ marginTop: '3px' }}>{mark.marker_label}</span>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="text-sm text-secondary">No File Marks Available</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {/* {currentFolder ? displayCurrentFolderContents() : !isloading && <p className="ml-3">Select a folder to view its contents.</p>} */}
                                {/* above line is required for folder grid view. But comment for now as it is not used in the project */}
                            </div>
                        )}
                    </div>
                    {pdfView && (
                        <Dialog
                            draggable={false}
                            visible={visible}
                            header={file?.name}
                            modal
                            className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-auto"
                            onHide={() => {
                                if (!visible) return;
                                setVisible(false);
                            }}
                        >
                            <PDFCard fileurl={pdfUrl} fileData={pdfBuffer} />
                        </Dialog>
                    )}
                </SplitterPanel>
            </Splitter>

            {/* Don't remove below item, discuss with Susheela about AI chat bot */}
            {/* <div style={fabStyle} onClick={openAIChat} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} className="hover:scale-110 transition-transform">
                <Image src={`/layout/images/other/ask-me-${isHovered ? 2 : 1}.svg`} alt="AI Chat" width={80} height={80} priority />
            </div> */}

            <Dialog
                // visible={linkVisible}
                visible={false}
                draggable={false}
                modal
                header={filterHeaderElement}
                className="mx-3 sm:mx-0 sm:w-3 md:w-8 lg:w-6 h-full"
                onHide={() => {
                    if (!linkVisible) return;
                    setLinkVisible(false);
                }}
            >
                <div className="p-inputgroup md:w-20rem">
                    <InputText placeholder="Search claim" />
                    <span className="p-inputgroup-addon">
                        <i className="pi pi-search"></i>
                    </span>
                </div>
                <div className="grid p-4 mt-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '3rem 1rem' }}>
                    {treeData?.map((item) => (
                        <div
                            className="flex flex-column align-items-center gap-2"
                            key={item?.id}
                            onClick={() => {
                                setConfirmLinkOpen(true);
                                setFolderName(item?.label);
                            }}
                            style={{ width: '90px' }}
                        >
                            <i className="pi pi-folder-open text-7xl text-yellow-600"></i>
                            <div
                                title={item?.label}
                                className="w-full text-center"
                                style={{
                                    maxWidth: '180px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                {item?.label}
                            </div>
                        </div>
                    ))}
                </div>
            </Dialog>
            {confirmlinkopen && (
                <Dialog
                    visible={confirmlinkopen}
                    modal
                    draggable={false}
                    className="mx-3 sm:mx-0 sm:w-3 md:w-3 lg:w-3 "
                    footer={LinkFooter}
                    onHide={() => {
                        if (!confirmlinkopen) return;
                        setConfirmLinkOpen(false);
                    }}
                >
                    Are you sure you want to link the folder <span className="font-semibold">{folderName}</span>?
                </Dialog>
            )}
            <LinkedFilesDialog linkVisible={linkVisible} setLinkVisible={setLinkVisible} folder={currentFolder} updateLinkedFiles={handleLinkedFilesUpdate} />
            <DuplicateLinkDialog duplicateLinkVisible={duplicateLinkVisible} setDuplicateLinkVisible={setDuplicateLinkVisible} folder={currentFolder} updateDuplicateFiles={handleDuplicateFilesUpdate} />
            <Dialog
                header="Share"
                draggable={false}
                footer={shareFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-3"
                visible={shareVisible}
                onHide={() => {
                    setShareVisible(false);
                    setEmailError('');
                    setMessageError('');
                }}
            >
                {isloading && <Loader />}
                <div className="grid p-3">
                    <div className="col-12 flex flex-column gap-2 w-full">
                        <label htmlFor="share_email" className="text-900 font-semibold">
                            Enter Email
                        </label>
                        <div className="p-fluid">
                            <Chips id="share_email" type="text" className="w-full" value={shareEmail} onChange={handleEmailChange} onBlur={handleEmailBlur} separator="," />
                            {emailError && <p className="text-red-500 text-sm mt-1">{emailError}</p>}
                        </div>
                    </div>
                    <div className="col-12 flex flex-column gap-2">
                        <label htmlFor="share_message" className="text-900 font-semibold">
                            Message
                        </label>
                        <InputTextarea
                            autoResize
                            rows={5}
                            cols={30}
                            value={shareMessage}
                            onChange={(e) => {
                                setShareMessage(e.target.value);
                                setMessageError('');
                            }}
                        />
                        {messageError && <p className="text-red-500 text-sm mt-1">{messageError}</p>}
                    </div>
                    <div className="col-12 flex flex-column gap-2">
                        <label htmlFor="share_email" className="text-900 font-semibold">
                            Share link
                        </label>
                        <div className="flex gap-3 align-items-center">
                            {/* <InputText id="share_link" type="text" className="w-full" placeholder="Enter or paste the link here" value={shareLink} readOnly /> */}
                            <p className="w-full mt-2 p-2 border border-gray-300 rounded-md bg-gray-100">{shareLink}</p>
                            <i className="pi pi-copy cursor-pointer py-3 text-primary" style={{ fontSize: '1.3rem' }} onClick={() => handleCopyLinkShare(shareLink)}></i>
                        </div>
                    </div>
                </div>
            </Dialog>

            <Dialog
                visible={showPreview}
                draggable={false}
                header="Import from Scanner"
                footer={PreviewFooterContent}
                modal
                className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-auto"
                onHide={() => {
                    if (!showPreview) return;
                    setShowPreview(false);
                }}
            >
                <PDFCard fileurl={'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120428460-MV104.pdf'} fileData={undefined} />
            </Dialog>

            {filterVisible && <FilterDialog filterVisible={filterVisible} setFilterVisible={setFilterVisible} onSearchResult={handleAdvancedSearchResult} />}

            <Dialog
                visible={importVisible}
                modal
                draggable={false}
                header={importHeaderElement}
                footer={importFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-7 lg:w-4"
                onHide={() => {
                    if (!importVisible) return;
                    setImportVisible(false);
                    setSelectedFile(null);
                }}
            >
                {isloading && <Loader />}

                <ImportDocument
                    fileUploadRef={fileUploadRef}
                    onTemplateUpload={onTemplateUpload}
                    onTemplateSelect={onTemplateSelect}
                    onTemplateClear={onTemplateClear}
                    itemTemplate={itemTemplate}
                    currentFolder={currentFolder}
                    openFileTypeStructure={openFileTypeStructure}
                    setOpenfiletypestructure={setOpenfiletypestructure}
                    submitImportDialog={submitImportDialog}
                    selectedFile={selectedFile}
                    setisLoading={setisLoading}
                    setDocumentTypeId={setDocumentTypeId}
                    file={file}
                    importerror={importerror}
                    setImportError={setImportError}
                />
            </Dialog>

            <Dialog
                visible={exportVisible}
                modal
                draggable={false}
                header={exportHeaderElement}
                footer={exportFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-7 lg:w-3"
                onHide={() => {
                    if (!exportVisible) return;
                    setExportVisible(false);
                    setExportCheckboxStatus(false);
                    handleClearSelectedItems();
                    setFileName('');
                    setFolderName('');
                    setFile(null);
                    setFolder(null);
                }}
            >
                {loading && <Loader />}
                <div className="grid p-2">
                    <div className="col-12 flex align-items-center justify-content-between">
                        <span className="font-bold white-space-nowrap"> {selectedItemType === 'file' ? 'File Name' : 'Folder Name'}</span>
                        {/* <Button label="Browse Location" link icon="pi pi-plus" className='font-bold'/> */}
                    </div>
                    {selectedItems.size > 1 ? (
                        <div className="col-12">
                            <InputText
                                className="w-full"
                                // placeholder="Enter filename (e.g., MyFiles)"
                                value={customFileName}
                                onChange={(e) => setCustomFileName(e.target.value)}
                            />
                        </div>
                    ) : (
                        <div className="col-12">
                            {selectedItems?.size > 1 ? <InputText className="w-full" placeholder="" value={selectedItemType === 'file' ? fileName : folderName}></InputText> : <p>{selectedItemType === 'file' ? fileName : folderName}</p>}
                        </div>
                    )}

                    <div className="col-12 flex justify-content-between">
                        <div className="flex flex-wrap gap-3"></div>
                        {!currentFolder?.label?.startsWith('Temp') && (
                            <div className="flex align-items-center">
                                <Checkbox
                                    inputId="export_checkbox"
                                    name="export_checkbox"
                                    value={exportCheckboxStatus}
                                    onChange={(e) => {
                                        // setExportCheckboxSelect(e.checked ? e.value : null);
                                        setExportCheckboxStatus(!exportCheckboxStatus);
                                    }}
                                    checked={exportCheckboxStatus}
                                    disabled={selectedItem?.data?.is_annotations === false}
                                />
                                <label htmlFor="export_checkbox" className="ml-2 font-semibold">
                                    Include Annotations
                                </label>
                            </div>
                        )}
                    </div>
                </div>
            </Dialog>

            <RenameDialog
                renameVisible={renameVisible}
                setRenameVisible={setRenameVisible}
                folderName={folderName}
                setFolderName={setFolderName}
                onRenameSubmit={onRenameSubmit}
                isFolder={isFolder}
                fileName={fileName}
                onFileRenameSubmit={onRenameSubmit}
                setFileName={setFileName}
                renameError={renameError}
                setRenameError={setRenameError}
            />

            {/* {showTask && <CreateTask />} */}
            {/* <Dialog visible={showScanDialog} onHide={closeScanDialog} header={<p>Import from Scanner</p>} className="w-3">
                
                <div className="field">
                    <label htmlFor="scanner">Scanner</label>
                    <Dropdown id="scanner" value={scanner} onChange={(e) => setScanner(e.value)} options={dropdownOptions.scanner} placeholder="Select a scanner" className="w-full" />
                </div>

                <div className="field">
                    <label htmlFor="location">Location</label>
                    <Dropdown id="location" value={location} onChange={(e) => setLocation(e.value)} options={dropdownOptions.location} placeholder="Select a location" className="w-full" />
                </div>

                <div className="field">
                    <label htmlFor="source">Source:</label>
                    <Dropdown id="source" value={source} onChange={(e) => setSource(e.value)} options={dropdownOptions.source} placeholder="Select a source" className="w-full" />
                </div>

                <div className="field">
                    <label htmlFor="output">Output:</label>
                    <Dropdown id="output" value={output} onChange={(e) => setOutput(e.value)} options={dropdownOptions.output} placeholder="Select output type" className="w-full" />
                </div>

                <div className="field">
                    <label htmlFor="resolution">Resolution:</label>
                    <Dropdown id="resolution" value={resolution} onChange={(e) => setResolution(e.value)} options={dropdownOptions.resolution} placeholder="Select resolution" className="w-full" />
                </div>

                <div className="flex justify-content-end mt-4 gap-2">
                    <Button label="Cancel" onClick={closeScanDialog} className="p-button-secondary" />
                    <Button label="Scan" onClick={handlePreview} />
                </div>
            </Dialog> */}

            <Dialog
                visible={showScanDialog}
                modal
                draggable={false}
                header={scanHeaderElement}
                footer={scanFooterContent}
                className="mx-3 sm:mx-0 sm:w-3 md:w-7 lg:w-4"
                onHide={() => {
                    if (!showScanDialog) return;
                    setShowScanDialog(false);
                    setSelectedFile([]);
                }}
            >
                {loading && <Loader />}

                <div className="grid p-3">
                    <div className="col-12">
                        <FileUpload
                            ref={fileUploadRef}
                            name="demo[]"
                            url="/upload"
                            accept="image/*,application/pdf"
                            // maxFileSize={20971520}
                            maxFileSize={1073741824}
                            onUpload={onTemplateUpload}
                            onSelect={onTemplateSelect}
                            onError={onTemplateClear}
                            onClear={onTemplateClear}
                            headerTemplate={headerTemplate}
                            itemTemplate={itemTemplate}
                            emptyTemplate={emptyTemplate}
                            chooseOptions={chooseOptions}
                            uploadOptions={uploadOptions}
                            cancelOptions={cancelOptions}
                            multiple
                        />
                    </div>
                </div>
            </Dialog>
            <Dialog
                header={generalheaderTemplate}
                draggable={false}
                className="p-0 lg:w-5 md:w-8 sm:w-7 xs:w-2"
                visible={isPropertiesOpen}
                onHide={() => {
                    setIsPropertiesOpen(false);
                    setSelectedItemType(null);
                    setMetadata([]);
                    setTableArray([]);
                    setPropertiesDynamicFormData([]);
                    setPropertiesdata([]);
                    setPermissiondata(null);
                    setDynamicFormData({});
                    setActiveTabIndex(0);
                    setConfidenceScore(``);
                    setIsConfidence(false);
                }}
            >
                {/* <PropertiesDialog itemType={selectedItemType} /> */}
                {isloading && <Loader />}
                <TabView className="w-full" activeIndex={activeTabIndex} onTabChange={(e) => setActiveTabIndex(e.index)}>
                    <TabPanel header="General">
                        <div className="grid ">
                            <div className="col-12">
                                {propertiesdata?.length > 0 ? (
                                    <div className="grid">
                                        {/* {propertiesdata?.map((field: any) => (
                                            <div className="flex flex-column gap-2 col-6" key={field.id}>
                                                <div className="font-semibold overflow-hidden text-overflow-ellipsis white-space-nowrap">
                                                    <Tooltip target={`#field-${field.id}`} />
                                                    <span id={`field-${field.id}`} data-pr-tooltip={formatFieldLabel(field?.key)}>
                                                        {field.key && formatFieldLabel(field.key)}
                                                    </span>
                                                </div>
                                                {field?.type === 'Textbox' ? (
                                                    <InputTextarea
                                                        id={field.key}
                                                        name={field.key}
                                                        value={dynamicPropertiesformData[field.key] || ''}
                                                        placeholder={field?.placeholder}
                                                        onChange={(e) => handlePropertiesChange(field.key, e.target.value)}
                                                        style={{ resize: 'none' }}
                                                    />
                                                ) : (
                                                    <Calendar
                                                        id={field.key}
                                                        name={field.key}
                                                        value={dynamicPropertiesformData[field.key] ? new Date(dynamicPropertiesformData[field.key]) : null}
                                                        onChange={(e) => handlePropertiesChange(field.key, e.target.value)}
                                                        showIcon
                                                    />
                                                )}
                                            </div>
                                        ))} */}
                                        {propertiesdata?.map((field: any) => (
                                            <div className="flex flex-column gap-2 col-6" key={field.id}>
                                                <div className="font-semibold overflow-hidden text-overflow-ellipsis white-space-nowrap">
                                                    <Tooltip target={`#field-${field.id}`} />
                                                    <span id={`field-${field.id}`} data-pr-tooltip={formatFieldLabel(field?.key)}>
                                                        {field.key && formatFieldLabel(field.key)}
                                                        {field.is_mandatory && <span className="text-red-500 ml-1">*</span>}
                                                    </span>
                                                </div>

                                                {field?.type === 'Textbox' ? (
                                                    <>
                                                        <InputTextarea
                                                            id={field.key}
                                                            name={field.key}
                                                            value={dynamicPropertiesformData[field.key] || ''}
                                                            placeholder={field?.placeholder}
                                                            onChange={(e) => handlePropertiesChange(field.key, e.target.value)}
                                                            style={{ resize: 'none' }}
                                                            className={errors[field.key] ? 'p-invalid' : ''}
                                                        />
                                                        {errors[field.key] && <small className="p-error">{errors[field.key]}</small>}
                                                    </>
                                                ) : (
                                                    <>
                                                        <Calendar
                                                            id={field.key}
                                                            name={field.key}
                                                            value={dynamicPropertiesformData[field.key] ? new Date(dynamicPropertiesformData[field.key]) : null}
                                                            onChange={(e) => handlePropertiesChange(field.key, e.target.value)}
                                                            showIcon
                                                            className={errors[field.key] ? 'p-invalid' : ''}
                                                        />
                                                        {errors[field.key] && <small className="p-error">{errors[field.key]}</small>}
                                                    </>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex justify-content-center flex-wrap">
                                        <div className="flex align-items-center justify-content-center">No Data Found</div>
                                    </div>
                                )}
                                {propertiesdata?.length > 0 && (
                                    <div className="flex justify-content-end gap-3 w-full mt-3">
                                        <Button
                                            className="p-button-secondary"
                                            onClick={() => {
                                                setIsPropertiesOpen(false);
                                                setPropertiesDynamicFormData([]);
                                                setPropertiesdata([]);
                                                setActiveTabIndex(0);
                                            }}
                                        >
                                            Cancel
                                        </Button>

                                        <span className="disabled-general" data-pr-tooltip="Permission needed">
                                            <Button
                                                onClick={(e) => {
                                                    !checkPermission('edit_properties') ? showWarning("You don't have the required access to edit") : freezeTree ? showWarning('Document frozen') : handlePropertiesSubmit(e);
                                                }}
                                            >
                                                Save
                                            </Button>
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabPanel>

                    {(selectedItemType === 'file' || selectedItemType === 'document') && (
                        <TabPanel header="Metadata">
                            <div className="grid ">
                                <div className="col-12">
                                    <div className={isConfidence ? 'flex justify-content-between align-items-center' : 'flex justify-content-end'}>
                                        {isConfidence && (
                                            <div>
                                                <label className="text-700 mb-1 font-semibold">Confidence Score:</label>
                                                <span className={`text-700 mb-1 font-bold ml-2 ${parseFloat(confidenceScore) > 70 ? 'text-green-600' : 'text-orange-500'}`}>{confidenceScore ? `${confidenceScore}%` : 'N/A'}</span>
                                            </div>
                                        )}

                                        <Button
                                            label="Add"
                                            icon="pi pi-plus"
                                            onClick={() => (!checkPermission('edit_properties') ? showWarning("You don't have the required access to edit") : freezeTree ? showWarning('Document frozen') : setMetadataopen(true))}
                                        />
                                    </div>
                                    <form className="mt-5">
                                        {' '}
                                        {metadata?.length > 0 ? (
                                            <>
                                                <div className="grid">
                                                    {metadata?.map((field: any, index: any) => {
                                                        // Check if the field is a date field

                                                        // const isDateField = field?.type ? field?.type === 'date' : field.key.toLowerCase().includes('date') || field.key.toLowerCase().includes('dob');
                                                        const fieldId = `field-${(field.type || field.key).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
                                                        const isDateField = field?.type && field?.type === 'date';
                                                        return (
                                                            <div className="flex flex-column gap-2 col-6" key={field.key}>
                                                                {/* Field Label with Tooltip */}
                                                                {field.key !== 'Confidence_Score' && (
                                                                    <>
                                                                        <div className="flex align-items-center justify-content-between font-semibold overflow-hidden text-overflow-ellipsis white-space-nowrap">
                                                                            <Tooltip target={`#${fieldId}`} style={{ maxWidth: '250px' }} />
                                                                            <span
                                                                                id={fieldId}
                                                                                data-pr-tooltip={formatFieldLabel(field?.key)}
                                                                                data-pr-position="bottom"
                                                                                style={{
                                                                                    display: 'inline-block', // Ensures correct width
                                                                                    maxWidth: '100%', // Restricts width to container
                                                                                    overflow: 'hidden',
                                                                                    textOverflow: 'ellipsis',
                                                                                    whiteSpace: 'nowrap',
                                                                                    verticalAlign: 'middle'
                                                                                }}
                                                                            >
                                                                                {formatFieldLabel(field.key)}
                                                                            </span>
                                                                            {/* <Button
                                                                        icon="pi pi-trash"
                                                                        className="p-button-text p-button-danger p-button-sm"
                                                                        // tooltip="Delete Metadata"
                                                                        tooltipOptions={{ position: 'left' }}
                                                                        onClick={(e) => handleDeleteConfirm(e, index)}
                                                                    /> */}
                                                                            <i className="pi pi-trash cursor-pointer text-sm text-red-600" onClick={(e) => handleDeleteConfirm(e, field?.id)}></i>
                                                                        </div>

                                                                        {/* Conditional Rendering: Calendar for Dates, InputText for others */}
                                                                        {isDateField ? (
                                                                            <Calendar
                                                                                id={field.id}
                                                                                name={field.key}
                                                                                // value={
                                                                                //     dynamicformData[field.key]?.type
                                                                                //         ? dynamicformData[field.key]?.value
                                                                                //             ? new Date(dynamicformData[field.key]?.value)
                                                                                //             : null
                                                                                //         : dynamicformData[field.key]
                                                                                //         ? new Date(dynamicformData[field.key])
                                                                                //         : null
                                                                                // }
                                                                                value={dynamicformData[field.id]?.value ? new Date(dynamicformData[field.id]?.value) : null} // Controlled input
                                                                                onChange={(e) => handleChange(field.id, e.value)}
                                                                                dateFormat="mm-dd-yy"
                                                                                showIcon
                                                                                showButtonBar
                                                                            />
                                                                        ) : (
                                                                            <InputTextarea
                                                                                id={field.id}
                                                                                name={field.id}
                                                                                value={dynamicformData[field.id]?.value || ''} // Controlled input
                                                                                onChange={(e) => handleChange(field.id, e.target.value)} // Update formData
                                                                                style={{ resize: 'none' }}
                                                                            />
                                                                        )}
                                                                    </>
                                                                )}
                                                            </div>
                                                        );
                                                    })}

                                                    <div className="col-12">{tableArray?.length > 0 && <EditableTable outputArray={tableArray} setTableArray={setTableArray} formatFieldLabel={formatFieldLabel} />}</div>
                                                </div>
                                                <div className="flex justify-content-end gap-3 w-full mt-3">
                                                    <Button
                                                        className="p-button-secondary"
                                                        onClick={() => {
                                                            setIsPropertiesOpen(false);
                                                            setDynamicFormData({});
                                                            setMetadata([]);
                                                            setTableArray([]);
                                                            setActiveTabIndex(0);
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>

                                                    <Button
                                                        type="button" // prevent default form submission
                                                        onClick={(e) => {
                                                            if (!checkPermission('edit_properties')) {
                                                                showWarning("You don't have the required access to edit");
                                                            } else {
                                                                handleSubmit(e); // <- CALL the function
                                                            }
                                                        }}
                                                    >
                                                        Save
                                                    </Button>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex justify-content-center flex-wrap">
                                                <div className="flex align-items-center justify-content-center">No Data Found</div>
                                            </div>
                                        )}
                                    </form>
                                </div>
                            </div>
                        </TabPanel>
                    )}

                    <TabPanel header="Permissions">
                        <PermissionsTable permissiondata={permissiondata} />
                    </TabPanel>
                </TabView>
            </Dialog>
            {searchVisible && (
                <Dialog
                    visible={searchVisible}
                    draggable={false}
                    modal
                    header={SearchHeaderElement}
                    // footer={footerContent}
                    className="mx-3 sm:mx-0 sm:w-3 md:w-6 lg:w-8 lg:h-32rem"
                    onHide={() => {
                        if (!searchVisible) return;
                        setSearchVisible(false);
                    }}
                >
                    <Search setSearchVisible={setSearchVisible} onSearchResult={handleAdvancedSearchResult} />
                </Dialog>
            )}

            {deleteDocumentOrFolderConfirmDialog()}

            <FileMarkDialog folderId={folderIdPicker} setPickerOpen={setPickerOpen} pickerOpen={pickeropen} setFolderIdPicker={setFolderIdPicker} existingFileMarks={fileMarks} onUpdateMarkers={handleUpdateMarkers} />
            <MarkPageDialog markPageDialogVisible={markPageDialogVisible} setMarkPageDialogVisible={setMarkPageDialogVisible} pageToMark={pageToMark} setPageToMark={setPageToMark} updatePageMarkerdata={handleUpdatePageMarker} />
            <NotesDialog visible={dialogState.visible} onClose={closeDialog} mode={dialogState.mode} notes={notes} handleNotesAction={handleNotesAction} treeData={treeData} currentFolder={currentFolder} />
            <DuplicateFilesDialog showDuplicateDialog={showDuplicateDialog} setShowDuplicateDialog={setShowDuplicateDialog} duplicateFilesData={duplicateData} />
            <FilesInfoDialog showInfoDialog={showInfoDialog} setShowInfoDialog={setShowInfoDialog} fileData={fileInfoData} callback={handleRetryOption} />
            <Dialog
                visible={newfolderpopup}
                header={NewFolderHeaderElement}
                footer={NewFolderFooterContent}
                draggable={false}
                style={{ width: '30vw' }}
                onHide={() => {
                    setnewFolderPopup(false);
                    setNewFolderName('');
                    setClaimantName('');
                    // setSelectedFolderOptions([]);
                    setSelectedFolderName({ id: '', name: '' });
                }}
            >
                {isloading && <Loader />}

                <div className="grid p-2">
                    <div className="col-12 flex align-items-center justify-content-between">
                        <span className="font-bold white-space-nowrap"> Folder Name</span>
                        {/* <Button label="Browse Location" link icon="pi pi-plus" className='font-bold'/> */}
                    </div>
                    <div className="col-12">
                        <Dropdown
                            value={selectedFolderName}
                            onChange={(e) => {
                                setSelectedFolderName(e.value);
                            }}
                            options={folderNameOptions}
                            optionLabel="name"
                            placeholder="Select a folder"
                            className="w-full"
                        />
                        {selectedFolderName.name === 'Claimant' && (
                            <div className="mt-2">
                                <InputText
                                    value={claimantName}
                                    onChange={(e) => {
                                        setClaimantName(e.target.value);
                                        setError(''); // Clear error on input change
                                    }}
                                    // onChange={(e) => setClaimantName(e.target.value)}
                                    placeholder="Enter Claimant Name"
                                    className="w-full"
                                />
                                {error && <small className="p-error">{error}</small>}
                            </div>
                        )}
                        {selectedFolderName.name === 'Service Provider' && (
                            <div className="mt-2">
                                <InputText
                                    value={claimantName}
                                    onChange={(e) => {
                                        setClaimantName(e.target.value);
                                        setError(''); // Clear error on input change
                                    }}
                                    // onChange={(e) => setClaimantName(e.target.value)}
                                    placeholder="Enter Service Provider Name"
                                    className="w-full"
                                />
                                {error && <small className="p-error">{error}</small>}
                            </div>
                        )}
                    </div>
                </div>
            </Dialog>
            <Dialog
                header="Add New Field"
                visible={metadataopen}
                draggable={false}
                onHide={closeMetaDialog}
                footer={
                    <div>
                        <Button label="Add" onClick={handleAddConfirm} />
                    </div>
                }
                style={{ width: '30vw' }}
            >
                {ConfirmAdd()}
                <div className="flex flex-column gap-3">
                    <div className="flex flex-column gap-1">
                        <label>Label Name </label>
                        <InputText
                            value={newmetaField.key}
                            onChange={(e) => {
                                setNewMetaField({ ...newmetaField, key: e.target.value });
                                setAddMetaFieldError('');
                            }}
                            maxLength={250}
                        />
                        {addmetafielderror && <p className="text-red-500 text-sm mt-1">{addmetafielderror}</p>}
                    </div>
                    <div className="flex flex-column gap-1">
                        <label>Input Type </label>
                        <Dropdown
                            id="source"
                            value={source}
                            onChange={(e) => {
                                setSource(e.value);
                                setTypeError('');
                            }}
                            options={dropdownOptions.fieldType}
                            placeholder="Select Input Type"
                            className="w-full"
                        />
                        {typeError && <p className="text-red-500 text-sm mt-1">{typeError}</p>}
                    </div>
                    {source === 'date' ? (
                        <div className="flex flex-column gap-1">
                            <label>Date</label>

                            <Calendar id="dateValue" name="dateValue" value={newmetaField.value ? new Date(newmetaField.value) : null} onChange={(e) => setNewMetaField({ ...newmetaField, value: e?.value })} showIcon dateFormat="mm-dd-yy" />
                        </div>
                    ) : (
                        <div className="flex flex-column gap-1">
                            <label>Value</label>
                            <InputText value={newmetaField.value} onChange={(e) => setNewMetaField({ ...newmetaField, value: e.target.value })} />
                        </div>
                    )}
                </div>
            </Dialog>
            <Dialog
                header={MoveHeaderTemplate}
                draggable={false}
                visible={moveVisible}
                closeOnEscape={false}
                onHide={() => {
                    setMoveVisible(false);
                    setMetadata([]);
                }}
                style={{ width: '60vw', maxHeight: '80vh' }}
            >
                {/* <TabView className="w-full"> */}
                {/* <TabPanel header="Search"> */}
                <MoveDocumentDialog file={file} SetMoveData={SetMoveData} setMoveVisible={setMoveVisible} metadata={metadata} />
                {/* </TabPanel> */}
                {/* <TabPanel header="New File">
                        {' '}
                        <NewFileMoveDialog file={file} setMoveVisible={setMoveVisible} fetchLatestClaimData={fetchLatestClaimData} />
                    </TabPanel>
                </TabView> */}
            </Dialog>
            <ConfirmDialog />
            <Dialog header={headerTask} draggable={false} visible={showTask} onHide={handleDialogClose} style={{ width: '35vw' }}>
                {/* <CreateTask file={file} activeKey={activeKey} currentFolder={currentFolder}  /> */}

                {/* <CreateTask file={file} activeKey={activeKey} currentFolder={currentFolder} setShowTask={setShowTask} setTaskResponse={setTaskResponse} updateTask={handleupdateTask} setcreatedTaskId={setcreatedTaskId} /> */}
            </Dialog>
        </div>
    );
}

export default Documents;
