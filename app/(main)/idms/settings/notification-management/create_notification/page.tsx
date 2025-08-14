'use client';

import { Card } from 'primereact/card';
import { TabPanel, TabView } from 'primereact/tabview';
import React, { useState } from 'react';
import Email from './Email';
import Reminder from './Reminder';
import { useRouter } from 'next/navigation';
import Escalation from './Escalation';
import { Button } from 'primereact/button';

const CreateNotification = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [triggerConditiondValues, setTriggerConditiondValues] = useState<any>({});
    const router = useRouter();
    const BacktoNotificationManagement = () => {
        router.push('/idms/settings/notification-management');
    };
    return (
        <div>
            {/* <p className="text-primary">
                <i className="pi pi-arrow-left cursor-pointer" onClick={BacktoNotificationManagement}></i>
                <span className="pl-2 text-md ">Back to Notification Management</span>
            </p> */}
            <Button label="Back to Notification Management " link icon="pi pi-arrow-left" className="cursor-pointer" onClick={BacktoNotificationManagement} />
            <p className="ml-2 text-4xl font-medium">Create Notification</p>
            <Card style={{ height: '100%' }}>
                <div className="card p-0 border-transparent">
                    <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
                        <TabPanel header="E-mail Alert ">
                            <Email />
                        </TabPanel>
                        <TabPanel header="Reminder">
                            <Reminder />
                        </TabPanel>
                        <TabPanel header="Escalation">
                            <Escalation />
                        </TabPanel>
                    </TabView>
                </div>
            </Card>
        </div>
    );
};

export default CreateNotification;
