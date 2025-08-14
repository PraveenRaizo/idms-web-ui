import { createContext, useContext, useEffect, useState } from 'react';
import Joyride, { Step, CallBackProps, STATUS } from 'react-joyride';
import { usePathname, useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { commonService } from '@/app/helpers/common.service';
import { getCookie, setCookie } from '@/app/helpers/cookies';
import { get } from 'http';
interface TourContextProps {
    startTour: () => void;
    run: boolean;
}

const TourContext = createContext<TourContextProps | undefined>(undefined);

export const TourProvider = ({ children }: { children: React.ReactNode }) => {
    const [run, setRun] = useState(false);
    const [tourKey, setTourKey] = useState(0);
    const [isTourSetState, setisTourSetState] = useState<boolean>(false);
    const router = useRouter();
    const path = usePathname();
    const isTourSet: any = getCookie('isTourSet');

    useEffect(() => {
        getprofile();
    }, []);

    const steps: Step[] = [
        {
            target: '#dashboard',
            title: 'Dashboard',
            content: 'Access an overview of system activities and updates.',
            disableBeacon: true
        },
        {
            target: '#documents',
            title: 'Documents',
            content: 'Manage and organize all your files in one place.'
        },
        {
            target: '#chronologicalBtn',
            title: 'Chronological Order',
            content: 'Sort and display documents from the latest to the earliest based on the date captured'
        },
        {
            target: '#addNotesBtn',
            title: 'Add Notes',
            content: 'Attach notes to files for better tracking and collaboration.'
        },
        {
            target: '#viewNotesBtn',
            title: 'View Notes',
            content: 'View all notes added to a selected file.'
        },
        {
            target: '#syncBtn',
            title: 'Sync',
            content: 'Refresh the file structure to reflect the latest changes.'
        },
        {
            target: '#searchBtn',
            title: 'Advance Search',
            content: 'Quickly find files and documents using keywords.'
        },
        {
            target: '#linkedbtn',
            title: 'Related Files',
            content: 'Link related files for easier reference.'
        },
        {
            target: '#filterBtn',
            title: 'Filter',
            content: 'Apply filters to view specific file types or dates.'
        },
        {
            target: '#scanbtn',
            title: 'Scan Document',
            content: 'Add new documents to the system.'
        },
        {
            target: '#importbtn',
            title: 'Import Documents',
            content: 'Import local files to the current location.'
        },
        {
            target: '#exportbtn',
            title: 'Export',
            content: 'Download selected files for external use.'
        },
        {
            target: '#fileprogress',
            title: 'File Progress',
            content: 'Monitor the processing status of uploaded documents.'
        },
        {
            target: '#taskmanagement',
            title: 'Task Management',
            content: "Manage all your tasks and it's history in one place."
        },
        {
            target: '#admin',
            title: 'Administration',
            content: 'Configure user access, permissions, and system settings. View Audit Logs.'
        }
    ];

    const startTour = () => {
        setTourKey((prev) => prev + 1); // Forces Joyride to restart
        setRun(true);
    };
    const getprofile = async () => {
        commonService
            .getServices('/auth/my_profile')
            .then((res) => {
                if (!res?.data?.is_first_login) {
                    setRun(true);
                } else {
                    setRun(false);
                }
                // const setTourData = {
                //     name: res?.data?.user_name,
                //     is_first_login: res?.data?.is_first_login,
                //     ids: res?.data?.id
                // };
                // setCookie('isTourSet', setTourData);
            })
            .catch((err) => {});
    };
    const updateUser = async (userData: any): Promise<void> => {
        try {
            const response = await commonService.patchService(`/accounts/first-login/${userData.ids}`, {
                is_first_login: true
            });
            getprofile();
        } catch (error) {}
    };

    const handleJoyrideCallback = (data: CallBackProps) => {
        if (data?.step?.target === '#documents' && path !== '/idms/documents') {
            router.push('/idms/documents');
        }

        const { status, action }: any = data;

        // if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
        //     setRun(false);
        // }
        if (status === STATUS.SKIPPED || status === STATUS.FINISHED || action === 'close') {
            setRun(false); // Stop the tour
            setTourKey((prevKey) => prevKey + 1); // Force re-render to reset Joyride completely
        }
        if ((status === STATUS.SKIPPED || status === STATUS.FINISHED || action === 'close') && !isTourSet?.is_first_login) {
            updateUser(isTourSet);
        }
    };

    return (
        <TourContext.Provider value={{ startTour, run }}>
            {children}
            <Joyride
                key={tourKey}
                steps={steps}
                run={run}
                continuous={true}
                showProgress={true}
                showSkipButton={true}
                callback={handleJoyrideCallback}
                disableOverlayClose={true}
                disableCloseOnEsc={true} // Ensures Esc still works
                styles={{
                    options: {
                        arrowColor: '#fff',
                        // backgroundColor: '#1E293B', // Dark blue background
                        overlayColor: 'rgba(0, 0, 0, 0.4)', // Dark overlay
                        primaryColor: '#22C55E', // Green next button
                        // textColor: '#fff', // White text
                        zIndex: 1000
                    },
                    buttonNext: {
                        backgroundColor: ` rgba(0, 73, 143, 1)`, // Green Next button
                        color: '#fff',
                        fontSize: '12px'
                    },
                    buttonBack: {
                        // height: '30px',
                        fontSize: '12px',
                        // color: '#fbbf24', // Yellow Back button
                        color: `rgba(0, 73, 143, 1)`,
                        border: '1px solid  rgba(0, 73, 143, 1)',
                        borderRadius: '5px'
                    },
                    buttonSkip: {
                        backgroundColor: ` rgba(0, 73, 143, 1)`,
                        color: '#fff',
                        fontSize: '12px',
                        borderRadius: '3px'
                    },
                    tooltipTitle: {
                        paddingBottom: '5px',
                        textAlign: 'left', // 👈 Left-aligns the title text
                        borderBottom: '1.4px solid #00000063'
                    },
                    tooltipContainer: {
                        textAlign: 'left' // Optional: Aligns content as well
                    }
                }}
                locale={{
                    last: 'Finish' // Change "Last" button to "Finish"
                }}
            />
        </TourContext.Provider>
    );
};

export const useTour = () => {
    const context = useContext(TourContext);
    if (!context) {
        throw new Error('useTour must be used within a TourProvider');
    }
    return context;
};
