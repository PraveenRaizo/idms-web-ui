export const panelDataSample = [
    {
        key: '0',
        label: 'MARKED PAGES',
        children: [{ key: '0-0', label: 'Getting Started', url: 'https://reactjs.org/docs/getting-started.html' }],
        type: 'marked'
    },
    {
        key: '1',
        label: 'RELATED FILES',
        children: [{ key: '1-0', label: 'Hello World', url: 'https://reactjs.org/docs/hello-world.html' }],
        type: 'related'
    },
    {
        key: '2',
        label: 'DIARIES',
        children: [{ key: '1-0', label: 'Hello World', url: 'https://reactjs.org/docs/hello-world.html' }],
        type: 'diaries'
    },
    {
        key: '3',
        label: 'TASKS',
        type: 'tasks',
        children: [
            {
                key: 5,
                name: 'BI Mail',
                label: 'BI Mail or Document Type',
                startDate: '05-13-2022',
                endDate: '05-15-2022',
                members: [
                    {
                        name: 'Ioni Bowcher',
                        image: 'ionibowcher.png'
                    }
                ],
                completed: false,
                inProgress: true,
                inReview: false,
                unAssigned: false,
                status: 'Approved',
                file_number: '100023-01',
                priority: 'low',
                assigned_to: 'Christopher Nolen',
                scanned_by: 'Laura Mercy',
                department: 'ATIC',
                team: 'NF Mail'
            },
            {
                key: 6,
                name: 'Summons',
                label: 'BI Summons',
                startDate: '05-16-2022',
                endDate: '05-20-2022',
                members: [
                    {
                        name: 'Onyama Limba',
                        image: 'onyamalimba.png'
                    }
                ],
                completed: false,
                inProgress: false,
                inReview: true,
                unAssigned: false,
                status: 'Waiting',
                file_number: '100024-02',
                priority: 'medium',
                assigned_to: 'Laura Mercy',
                scanned_by: 'Christopher Nolen',
                department: 'ATIC',
                team: 'NF Mail'
            },
            {
                key: 7,
                name: 'BI CD Mail',
                label: 'BI CD Mail',
                startDate: '05-17-2022',
                endDate: '05-18-2022',
                members: [
                    {
                        name: 'Asiya Javayant',
                        image: 'asiyajavayant.png'
                    }
                ],
                completed: false,
                inProgress: true,
                inReview: false,
                unAssigned: false,
                status: 'Approved',
                file_number: '100123-05',
                priority: 'least',
                assigned_to: 'Laura Mercy',
                scanned_by: 'Christopher Nolen',
                department: 'ATIC',
                team: 'NF Mail'
            },
            {
                key: 8,
                name: 'BI Mail - No Claim Number',
                label: 'BI Mail - Add Claim Number',
                startDate: '05-20-2022',
                endDate: '05-22-2022',
                members: [
                    {
                        name: 'Ivan Magalhaes',
                        image: 'ivanmagalhaes.png'
                    }
                ],
                completed: false,
                inProgress: false,
                inReview: false,
                unAssigned: false,
                status: 'Approved',
                file_number: '108023-08',
                priority: 'high',
                assigned_to: 'Christopher Nolen',
                scanned_by: 'Laura Mercy',
                department: 'ATIC',
                team: 'NF Mail'
            },
            {
                key: 9,
                name: 'Release',
                label: 'BI Release',
                startDate: '05-24-2022',
                endDate: '05-26-2022',
                members: [
                    {
                        name: 'Ioni Bowcher',
                        image: 'ionibowcher.png'
                    }
                ],
                completed: false,
                inProgress: false,
                inReview: true,
                unAssigned: false,
                status: 'Waiting',
                file_number: '100823-09',
                priority: 'high',
                assigned_to: 'Laura Mercy',
                scanned_by: 'Christopher Nolen',
                department: 'ATIC',
                team: 'NF Mail'
            }
        ]
    }
];

export const notesData = [
    {
        id: 1,
        date_time: '12/30/2024, 6:55:41 PM',
        created_by: 'Carmen Contreras',
        drawer: 'ATIC',
        file_number: '100032',
        content: 'This is the first note. It contains some sample text to demonstrate how notes can be used in the app. You can add more content here.'
    },
    {
        id: 2,
        date_time: '12/30/2024, 6:55:41 PM',
        created_by: 'Carmen Contreras',
        drawer: 'ATIC',
        file_number: '100032',
        content: 'Second note: Another example of note content. Feel free to edit this content or add more information to make the note more detailed.'
    },
    {
        id: 3,
        date_time: '12/30/2024, 6:55:41 PM',
        created_by: 'Carmen Contreras',
        drawer: 'ATIC',
        file_number: '100032',
        content: 'Third note: A shorter note. This one just serves as a placeholder and can be updated with your own text.'
    },
    {
        id: 4,
        date_time: '12/30/2024, 6:55:41 PM',
        created_by: 'Carmen Contreras',
        drawer: 'ATIC',
        file_number: '100032',
        content: 'Fourth note: Yet another note to demonstrate data structure. Notes can vary in length and content based on your needs.'
    }
];
export const folderDataSample = [
    {
        id: 'b564a57d-4c3a-4be7-9c92-7910fab32442',

        folder_name: '1115-Gopinath',

        folder_path: '1115-Gopinath',

        entity_type: 'folder',

        sub_folder_count: 1,

        file_number: '1115',

        sub_claim_number: null,

        is_root: true,

        folder_properties: null,

        created_at: '2024-12-31T12:58:51.967Z',

        updated_at: '2024-12-31T12:58:51.967Z',

        deleted_at: null,

        is_active: true,

        is_deleted: false,

        created_by: {
            id: '895ae8a3-2d53-4192-b913-e27ca31399b1',

            account_name: 'ahil.s',

            user_name: 'ahil.s',

            email: 'ahil.singh@agiratech.com',

            otp: '123456',

            otp_expired_at: '2025-01-02T07:06:06.000Z',

            is_active: true,

            is_deleted: false,

            language: '',

            client: 'agira',

            created_at: '2024-12-27T04:49:44.599Z',

            updated_at: '2025-01-02T07:01:05.000Z',

            deleted_at: null
        },

        sub_folder: [
            {
                id: 'a10ea167-c4f5-4ea7-8681-765607cfc06e',

                folder_name: 'Policy',

                folder_path: '1115-Gopinath/Policy',

                entity_type: 'folder',

                sub_folder_count: 4,

                file_number: '1115',

                sub_claim_number: null,

                is_root: false,

                folder_properties: null,

                created_at: '2024-12-31T12:58:51.984Z',

                updated_at: '2024-12-31T12:58:51.984Z',

                deleted_at: null,

                is_active: true,

                is_deleted: false,

                sub_folder: [
                    {
                        id: '40353804-f81d-47b2-ad90-a0d5c29dcf03',

                        folder_name: 'New mail',

                        folder_path: '1115-Gopinath/Policy/New mail',

                        entity_type: 'folder',

                        sub_folder_count: 2,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.031Z',

                        updated_at: '2024-12-31T12:58:52.031Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false,

                        sub_folder: [
                            {
                                id: '40353804-f81d-47b2-ad90-a0d5c29dcf03',

                                folder_name: 'New mail 2',

                                folder_path: '1115-Gopinath/Policy/New mail',

                                entity_type: 'document',

                                sub_folder_count: 0,

                                file_number: '1115',

                                sub_claim_number: null,

                                is_root: false,

                                folder_properties: null,

                                created_at: '2024-12-31T12:58:52.031Z',

                                updated_at: '2024-12-31T12:58:52.031Z',

                                deleted_at: null,

                                is_active: true,

                                is_deleted: false
                            },
                            {
                                id: '40353804-f81d-47b2-ad90-a0d5c29dcf06',

                                folder_name: 'New mail 1',

                                folder_path: '1115-Gopinath/Policy/New mail',

                                entity_type: 'folder',

                                sub_folder_count: 1,

                                file_number: '1115',

                                sub_claim_number: null,

                                is_root: false,

                                folder_properties: null,

                                created_at: '2024-12-31T12:58:52.031Z',

                                updated_at: '2024-12-31T12:58:52.031Z',

                                deleted_at: null,

                                is_active: true,

                                is_deleted: false,

                                sub_folder: [
                                    {
                                        id: '40353804-f81d-47b2-ad90-a0d5c29dcf02',

                                        folder_name: 'New mail 3',

                                        folder_path: '1115-Gopinath/Policy/New mail',

                                        entity_type: 'folder',

                                        sub_folder_count: 0,

                                        file_number: '1115',

                                        sub_claim_number: null,

                                        is_root: false,

                                        folder_properties: null,

                                        created_at: '2024-12-31T12:58:52.031Z',

                                        updated_at: '2024-12-31T12:58:52.031Z',

                                        deleted_at: null,

                                        is_active: true,

                                        is_deleted: false
                                    }
                                ]
                            }
                        ]
                    },

                    {
                        id: '64dd0c04-009f-4f3b-aef7-143a9946e8d7',

                        folder_name: 'File archive',

                        folder_path: '1115-Gopinath/Policy/File archive',

                        entity_type: 'folder',

                        sub_folder_count: 0,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.020Z',

                        updated_at: '2024-12-31T12:58:52.020Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    },

                    {
                        id: '7ef2a701-6721-4e41-bdd4-adbd4e71cc8d',

                        folder_name: 'Claimant',

                        folder_path: '1115-Gopinath/Policy/Claimant-Arun',

                        entity_type: 'folder',

                        sub_folder_count: 1,

                        file_number: '1115',

                        sub_claim_number: '1111-02',

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:51.995Z',

                        updated_at: '2024-12-31T14:17:10.000Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    },

                    {
                        id: 'c4997291-7070-4c2b-8c43-1fc96da272b2',

                        folder_name: 'Incident detail',

                        folder_path: '1115-Gopinath/Policy/Incident detail',

                        entity_type: 'folder',

                        sub_folder_count: 0,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.008Z',

                        updated_at: '2024-12-31T12:58:52.008Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    }
                ]
            }
        ]
    },
    {
        id: 'b564a57d-4c3a-4be7-9c92-7910fab32443',

        folder_name: '1115-Gopinath',

        folder_path: '1115-Gopinath',

        entity_type: 'folder',

        sub_folder_count: 1,

        file_number: '1115',

        sub_claim_number: null,

        is_root: true,

        folder_properties: null,

        created_at: '2024-12-31T12:58:51.967Z',

        updated_at: '2024-12-31T12:58:51.967Z',

        deleted_at: null,

        is_active: true,

        is_deleted: false,

        created_by: {
            id: '895ae8a3-2d53-4192-b913-e27ca31399b1',

            account_name: 'ahil.s',

            user_name: 'ahil.s',

            email: 'ahil.singh@agiratech.com',

            otp: '123456',

            otp_expired_at: '2025-01-02T07:06:06.000Z',

            is_active: true,

            is_deleted: false,

            language: '',

            client: 'agira',

            created_at: '2024-12-27T04:49:44.599Z',

            updated_at: '2025-01-02T07:01:05.000Z',

            deleted_at: null
        },

        sub_folder: [
            {
                id: 'a10ea167-c4f5-4ea7-8681-765607cfc06e',

                folder_name: 'Policy',

                folder_path: '1115-Gopinath/Policy',

                entity_type: 'folder',

                sub_folder_count: 4,

                file_number: '1115',

                sub_claim_number: null,

                is_root: false,

                folder_properties: null,

                created_at: '2024-12-31T12:58:51.984Z',

                updated_at: '2024-12-31T12:58:51.984Z',

                deleted_at: null,

                is_active: true,

                is_deleted: false,

                sub_folder: [
                    {
                        id: '40353804-f81d-47b2-ad90-a0d5c29dcf03',

                        folder_name: 'New mail',

                        folder_path: '1115-Gopinath/Policy/New mail',

                        entity_type: 'folder',

                        sub_folder_count: 2,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.031Z',

                        updated_at: '2024-12-31T12:58:52.031Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false,

                        sub_folder: [
                            {
                                id: '40353804-f81d-47b2-ad90-a0d5c29dcf03',

                                folder_name: 'New mail 2',

                                folder_path: '1115-Gopinath/Policy/New mail',

                                entity_type: 'document',

                                sub_folder_count: 0,

                                file_number: '1115',

                                sub_claim_number: null,

                                is_root: false,

                                folder_properties: null,

                                created_at: '2024-12-31T12:58:52.031Z',

                                updated_at: '2024-12-31T12:58:52.031Z',

                                deleted_at: null,

                                is_active: true,

                                is_deleted: false
                            },
                            {
                                id: '40353804-f81d-47b2-ad90-a0d5c29dcf06',

                                folder_name: 'New mail 1',

                                folder_path: '1115-Gopinath/Policy/New mail',

                                entity_type: 'folder',

                                sub_folder_count: 1,

                                file_number: '1115',

                                sub_claim_number: null,

                                is_root: false,

                                folder_properties: null,

                                created_at: '2024-12-31T12:58:52.031Z',

                                updated_at: '2024-12-31T12:58:52.031Z',

                                deleted_at: null,

                                is_active: true,

                                is_deleted: false,

                                sub_folder: [
                                    {
                                        id: '40353804-f81d-47b2-ad90-a0d5c29dcf02',

                                        folder_name: 'New mail 3',

                                        folder_path: '1115-Gopinath/Policy/New mail',

                                        entity_type: 'folder',

                                        sub_folder_count: 0,

                                        file_number: '1115',

                                        sub_claim_number: null,

                                        is_root: false,

                                        folder_properties: null,

                                        created_at: '2024-12-31T12:58:52.031Z',

                                        updated_at: '2024-12-31T12:58:52.031Z',

                                        deleted_at: null,

                                        is_active: true,

                                        is_deleted: false
                                    }
                                ]
                            }
                        ]
                    },

                    {
                        id: '64dd0c04-009f-4f3b-aef7-143a9946e8d7',

                        folder_name: 'File archive',

                        folder_path: '1115-Gopinath/Policy/File archive',

                        entity_type: 'folder',

                        sub_folder_count: 0,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.020Z',

                        updated_at: '2024-12-31T12:58:52.020Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    },

                    {
                        id: '7ef2a701-6721-4e41-bdd4-adbd4e71cc8d',

                        folder_name: 'Claimant',

                        folder_path: '1115-Gopinath/Policy/Claimant-Arun',

                        entity_type: 'folder',

                        sub_folder_count: 1,

                        file_number: '1115',

                        sub_claim_number: '1111-02',

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:51.995Z',

                        updated_at: '2024-12-31T14:17:10.000Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    },

                    {
                        id: 'c4997291-7070-4c2b-8c43-1fc96da272b2',

                        folder_name: 'Incident detail',

                        folder_path: '1115-Gopinath/Policy/Incident detail',

                        entity_type: 'folder',

                        sub_folder_count: 0,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.008Z',

                        updated_at: '2024-12-31T12:58:52.008Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    }
                ]
            }
        ]
    },
    {
        id: 'b564a57d-4c3a-4be7-9c92-7910fab32446',

        folder_name: '1115-Gopinath',

        folder_path: '1115-Gopinath',

        entity_type: 'folder',

        sub_folder_count: 1,

        file_number: '1115',

        sub_claim_number: null,

        is_root: true,

        folder_properties: null,

        created_at: '2024-12-31T12:58:51.967Z',

        updated_at: '2024-12-31T12:58:51.967Z',

        deleted_at: null,

        is_active: true,

        is_deleted: false,

        created_by: {
            id: '895ae8a3-2d53-4192-b913-e27ca31399b1',

            account_name: 'ahil.s',

            user_name: 'ahil.s',

            email: 'ahil.singh@agiratech.com',

            otp: '123456',

            otp_expired_at: '2025-01-02T07:06:06.000Z',

            is_active: true,

            is_deleted: false,

            language: '',

            client: 'agira',

            created_at: '2024-12-27T04:49:44.599Z',

            updated_at: '2025-01-02T07:01:05.000Z',

            deleted_at: null
        },

        sub_folder: [
            {
                id: 'a10ea167-c4f5-4ea7-8681-765607cfc06e',

                folder_name: 'Policy',

                folder_path: '1115-Gopinath/Policy',

                entity_type: 'folder',

                sub_folder_count: 4,

                file_number: '1115',

                sub_claim_number: null,

                is_root: false,

                folder_properties: null,

                created_at: '2024-12-31T12:58:51.984Z',

                updated_at: '2024-12-31T12:58:51.984Z',

                deleted_at: null,

                is_active: true,

                is_deleted: false,

                sub_folder: [
                    {
                        id: '40353804-f81d-47b2-ad90-a0d5c29dcf03',

                        folder_name: 'New mail',

                        folder_path: '1115-Gopinath/Policy/New mail',

                        entity_type: 'folder',

                        sub_folder_count: 2,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.031Z',

                        updated_at: '2024-12-31T12:58:52.031Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false,

                        sub_folder: [
                            {
                                id: '40353804-f81d-47b2-ad90-a0d5c29dcf03',

                                folder_name: 'New mail 2',

                                folder_path: '1115-Gopinath/Policy/New mail',

                                entity_type: 'document',

                                sub_folder_count: 0,

                                file_number: '1115',

                                sub_claim_number: null,

                                is_root: false,

                                folder_properties: null,

                                created_at: '2024-12-31T12:58:52.031Z',

                                updated_at: '2024-12-31T12:58:52.031Z',

                                deleted_at: null,

                                is_active: true,

                                is_deleted: false
                            },
                            {
                                id: '40353804-f81d-47b2-ad90-a0d5c29dcf06',

                                folder_name: 'New mail 1',

                                folder_path: '1115-Gopinath/Policy/New mail',

                                entity_type: 'folder',

                                sub_folder_count: 1,

                                file_number: '1115',

                                sub_claim_number: null,

                                is_root: false,

                                folder_properties: null,

                                created_at: '2024-12-31T12:58:52.031Z',

                                updated_at: '2024-12-31T12:58:52.031Z',

                                deleted_at: null,

                                is_active: true,

                                is_deleted: false,

                                sub_folder: [
                                    {
                                        id: '40353804-f81d-47b2-ad90-a0d5c29dcf02',

                                        folder_name: 'New mail 3',

                                        folder_path: '1115-Gopinath/Policy/New mail',

                                        entity_type: 'folder',

                                        sub_folder_count: 0,

                                        file_number: '1115',

                                        sub_claim_number: null,

                                        is_root: false,

                                        folder_properties: null,

                                        created_at: '2024-12-31T12:58:52.031Z',

                                        updated_at: '2024-12-31T12:58:52.031Z',

                                        deleted_at: null,

                                        is_active: true,

                                        is_deleted: false
                                    }
                                ]
                            }
                        ]
                    },

                    {
                        id: '64dd0c04-009f-4f3b-aef7-143a9946e8d7',

                        folder_name: 'File archive',

                        folder_path: '1115-Gopinath/Policy/File archive',

                        entity_type: 'folder',

                        sub_folder_count: 0,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.020Z',

                        updated_at: '2024-12-31T12:58:52.020Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    },

                    {
                        id: '7ef2a701-6721-4e41-bdd4-adbd4e71cc8d',

                        folder_name: 'Claimant',

                        folder_path: '1115-Gopinath/Policy/Claimant-Arun',

                        entity_type: 'folder',

                        sub_folder_count: 1,

                        file_number: '1115',

                        sub_claim_number: '1111-02',

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:51.995Z',

                        updated_at: '2024-12-31T14:17:10.000Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    },

                    {
                        id: 'c4997291-7070-4c2b-8c43-1fc96da272b2',

                        folder_name: 'Incident detail',

                        folder_path: '1115-Gopinath/Policy/Incident detail',

                        entity_type: 'folder',

                        sub_folder_count: 0,

                        file_number: '1115',

                        sub_claim_number: null,

                        is_root: false,

                        folder_properties: null,

                        created_at: '2024-12-31T12:58:52.008Z',

                        updated_at: '2024-12-31T12:58:52.008Z',

                        deleted_at: null,

                        is_active: true,

                        is_deleted: false
                    }
                ]
            }
        ]
    }
];
export const drawerFolderTreeData = [
    {
        id: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
        name: 'ATIC - ATIC Commercial Auto',
        parentId: null,
        files: [],
        children: [
            {
                id: 'c2957cfb-8f41-490e-a221-c3bc097e1110',
                name: 'Temp',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'efa69f40-3114-47d9-9f70-82788573596c',
                        name: 'efa69f40-3114-47d9-9f70-82788573596c.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '988d83aa-5d6a-4c7c-b6d3-f13ae371ca4d',
                        name: '988d83aa-5d6a-4c7c-b6d3-f13ae371ca4d.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'a1b8ee4a-627e-4b22-86aa-9ac037495519',
                        name: 'a1b8ee4a-627e-4b22-86aa-9ac037495519.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '5ea4a4d6-35e3-4ec8-af80-8267abb99f72',
                        name: '5ea4a4d6-35e3-4ec8-af80-8267abb99f72.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '5ea4a4d6-35e3-4ec8-af80-8267abb99f71',
                        name: '5ea4a4d6-35e3-4ec8-af80-8267abb99f71.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'e87bb575-8a63-406c-98dc-ae188b42767d',
                        name: 'e87bb575-8a63-406c-98dc-ae188b42767d.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'aa5c02a4-3dff-44d2-9da8-cffe1507ae90',
                        name: 'aa5c02a4-3dff-44d2-9da8-cffe1507ae90.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '060a9bec-7ceb-4aa0-ae1b-2a581414e912',
                        name: '060a9bec-7ceb-4aa0-ae1b-2a581414e912.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                name: '1028895',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [],
                children: [
                    {
                        id: '5158b5d7-d8f8-472e-ad3b-a2aa819cbefe',
                        name: 'New Mail',
                        parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                        files: [
                            {
                                id: 'c34e0184-7cfb-439e-9c6a-8cd843e4fe30',
                                name: 'Mail - 226925.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            },
                            {
                                id: '24a17c68-0116-49ae-b498-f762b7c5016e',
                                name: 'Mail - 226924.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            },
                            {
                                id: 'c78ee59d-3da5-47bb-a196-3f472b34513d',
                                name: 'Mail - 226923.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            }
                        ],
                        children: []
                    },
                    {
                        id: '6d1f15af-38cb-4fc9-9665-6952c54a840d',
                        name: 'Incident Detail',
                        parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                        files: [
                            {
                                id: '170e9722-4394-469b-b6a8-81235a16237d',
                                name: 'MV104.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120428460-MV104.pdf'
                            },
                            {
                                id: '9c1e8bae-49f4-49dd-b03d-4c9fc24363b7',
                                name: 'Police Report.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120377180-PoliceReport.pdf'
                            },
                            {
                                id: 'c893d1e7-5d32-4fb7-b5c5-97c1fcae3ddd',
                                name: 'Form5.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120464190-Form5.pdf'
                            },
                            {
                                id: 'bff99140-05db-49b3-b3bb-f03cb6d2f289',
                                name: 'First Report.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            },
                            {
                                id: 'e9c41624-5974-46a6-8da4-c68d059dbc96',
                                name: 'Attorney Letter of Representation.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            },
                            {
                                id: '057b5327-72ea-4458-9186-82580f951fbe',
                                name: 'First Report Face Sheet.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            },
                            {
                                id: '76d3d9e9-16ae-4284-b645-cde6a545d6f0',
                                name: 'Coverage Verification.pdf',
                                type: 'pdf',
                                size: 129,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            }
                        ],
                        children: []
                    },
                    {
                        id: 'a7292dfa-84a8-45de-87a7-819add91b8be',
                        name: 'Claimant - F2-> Claimant LAST, FIRST',
                        parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                        files: [],
                        children: [
                            {
                                id: 'a7c18d9b-4130-4760-9ec7-bb621f6b9686',
                                name: 'No Fault - F2-> Claim+SubClaim',
                                parentId: 'a7292dfa-84a8-45de-87a7-819add91b8be',
                                files: [],
                                children: [
                                    {
                                        id: '636959ec-85b4-4517-a63d-eb281389c121',
                                        name: 'Statement of Loss',
                                        parentId: 'a7c18d9b-4130-4760-9ec7-bb621f6b9686',
                                        files: [],
                                        children: [
                                            {
                                                id: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                name: 'Service Provider - Acupuncture Now, PC',
                                                parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                                files: [],
                                                children: [
                                                    {
                                                        id: '8b3eee04-a306-4fb0-84dd-1c85a2dae82b',
                                                        name: 'Medical Bill Package',
                                                        parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                        files: [
                                                            {
                                                                id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                                name: 'EOB.pdf',
                                                                type: 'pdf',
                                                                size: 129,
                                                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                            },
                                                            {
                                                                id: 'cce7a862-1d82-48e5-ab28-b03a8a075e89',
                                                                name: 'Draft.pdf',
                                                                type: 'pdf',
                                                                size: 129,
                                                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                            }
                                                        ],
                                                        children: []
                                                    },
                                                    {
                                                        id: '73f35970-deba-47e7-9319-208a3729dcbc',
                                                        name: 'Medical Bill Package',
                                                        parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                        files: [
                                                            {
                                                                id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                                name: 'EOB.pdf',
                                                                type: 'pdf',
                                                                size: 129,
                                                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                            }
                                                        ],
                                                        children: []
                                                    },
                                                    {
                                                        id: '86fa900a-01c3-4a3c-b75b-3fe2ac3585aa',
                                                        name: 'Medical Bill Package',
                                                        parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                        files: [
                                                            {
                                                                id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                                name: 'EOB.pdf',
                                                                type: 'pdf',
                                                                size: 129,
                                                                url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                            }
                                                        ],
                                                        children: []
                                                    }
                                                ]
                                            },
                                            {
                                                id: 'df796484-dd3d823-8ca1-7050e2edf168',
                                                name: 'Service Provider - Chiropractic, P.C',
                                                parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                                files: [
                                                    {
                                                        id: '7b2e8f91-4c5d-4a6e-b3d2-9f15ac847e31',
                                                        name: 'Service.pdf',
                                                        type: 'pdf',
                                                        size: 126,
                                                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                                    }
                                                ],
                                                children: []
                                            },
                                            {
                                                id: 'df796484-kslflfsdlkfsd-7050e2edf168',
                                                name: 'Service Provider - Service Provider',
                                                parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                                files: [
                                                    {
                                                        id: 'a3d9c456-8e12-4f7b-95a3-1cb8d4e69f25',
                                                        name: 'Service.pdf',
                                                        type: 'pdf',
                                                        size: 126,
                                                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                                    }
                                                ],
                                                children: []
                                            },
                                            {
                                                id: 'df796484-dd3d823sdkfsdlfsdlk-edf168',
                                                name: 'Service Provider - Service Provider',
                                                parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                                files: [
                                                    {
                                                        id: '5f1b3e8c-2d7a-4c90-b6f8-ae4721d8f937',
                                                        name: 'Service.pdf',
                                                        type: 'pdf',
                                                        size: 126,
                                                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                                    }
                                                ],
                                                children: []
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        id: '5434358b-cb9f-46e5-810a-eff8620efde8',
                        name: 'Claimant - MARTINEZ, SORIANO VICTOR',
                        parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                        files: [
                            {
                                id: 'efa69f40-3114-47d9-9f70-1234573596c',
                                name: 'W9 Form.pdf',
                                type: 'pdf',
                                size: 126,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            }
                        ],
                        children: []
                    },
                    {
                        id: '310e4d45-c3a9-4f29-ae2c-281907870680',
                        name: 'Claimant - RUIZ ISIDORO, CRISPIN',
                        parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                        files: [
                            {
                                id: 'efa69f40-3114-47d9-9f70-98989384596c',
                                name: 'NF5.pdf',
                                type: 'pdf',
                                size: 126,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            }
                        ],
                        children: []
                    }
                ]
            },
            {
                id: 'd4c07cf8-c88a-40a8-893c-cc9b9f7d1c14',
                name: '1028894',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'c4e7d2f1-9b83-4a5c-8d16-2e9bf3a51c48',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-813c-cc9b9f7d1c14',
                name: '1028893',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: '8a1f5e9d-3b47-4c6a-90d2-1f8ac4e69b25',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-823c-cc9b9f7d1c14',
                name: '1028892',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'b2c7f4e8-5d91-4a3b-8e67-9d2c1f5a4e38',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-889c-cc9b9f7d1c14',
                name: '1028891',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: '6e9d4c2b-1f8a-4e5d-9b37-2c8f5a4e1d96',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-80cc-cc9b9f7d1c14',
                name: '1028890',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'f1e8d4c7-2b9a-4f5e-8d31-7b2c9f4a5e38',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-89skc-cc9b9f7d1c14',
                name: '1028889',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: '9c4e2f1d-5b8a-4e7c-9d36-1f8b4c7a5e92',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-8j8c-cc9b9f7d1c14',
                name: '1028888',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'd7e9f2c4-1b8a-4d5e-9c37-2f8e4c1a5b96',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-8odc-cc9b9f7d1c14',
                name: '1028887',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'a8e4c2f1-9d5b-4e7a-8c36-1f9b4d7a5e32',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'd4c07cf8-c88a-40a8-8mxc-cc9b9f7d1c14',
                name: '1028886',
                parentId: '6a31ea2a-6b5b-4ad7-bb78-faa4ed3978ba',
                files: [
                    {
                        id: 'e2c7f4d9-1b8a-4e5c-9d37-2f8b4c1a5e96',
                        name: 'Bill.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            }
        ]
    },
    {
        id: '8de12e9e-8def-4f92-b946-79e193ff84a8',
        name: 'ATRMS - ATIC Commercial Auto',
        parentId: null,
        files: [],
        children: [{}]
    },
    {
        id: '63d47641-63d0-4017-9260-46b171d11510',
        name: 'ATRMS - American Transit Risk Management Services',
        parentId: null,
        files: [],
        children: [{}]
    },
    {
        id: 'dd17cd6a-1d24-42cf-89d7-e94326c2d53e',
        name: 'HR - HR',
        parentId: null,
        files: [],
        children: [{}]
    },
    {
        id: '1f5581d0-dc4a-47ff-b2fa-f116eff8b484',
        name: 'Legal - Legal',
        parentId: null,
        files: [],
        children: [{}]
    }
];

export const claimFolderTreeData = [
    {
        id: 'c2957cfb-8f41-490e-a221-c3bc097e1110',
        name: 'Temp',
        file_number: 'TEMP_ATIC_561554',
        file_name: 'Temp',
        parentId: null,
        files: [
            {
                id: 'efa69f40-3114-47d9-9f70-82788573596c',
                name: 'efa69f40-3114-47d9-9f70-82788573596c.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '988d83aa-5d6a-4c7c-b6d3-f13ae371ca4d',
                name: '988d83aa-5d6a-4c7c-b6d3-f13ae371ca4d.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: 'a1b8ee4a-627e-4b22-86aa-9ac037495519',
                name: 'a1b8ee4a-627e-4b22-86aa-9ac037495519.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '5ea4a4d6-35e3-4ec8-af80-8267abb99f72',
                name: '5ea4a4d6-35e3-4ec8-af80-8267abb99f72.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '5ea4a4d6-35e3-4ec8-af80-8267abb99f71',
                name: '5ea4a4d6-35e3-4ec8-af80-8267abb99f71.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: 'e87bb575-8a63-406c-98dc-ae188b42767d',
                name: 'e87bb575-8a63-406c-98dc-ae188b42767d.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: 'aa5c02a4-3dff-44d2-9da8-cffe1507ae90',
                name: 'aa5c02a4-3dff-44d2-9da8-cffe1507ae90.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '060a9bec-7ceb-4aa0-ae1b-2a581414e912',
                name: '060a9bec-7ceb-4aa0-ae1b-2a581414e912.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
        name: '1028895 - James Anderson',
        file_number: '1028895',
        file_name: 'James Anderson',
        parentId: null,
        files: [],
        children: [
            {
                id: '5158b5d7-d8f8-472e-ad3b-a2aa819cbefe',
                name: 'New Mail',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: 'c34e0184-7cfb-439e-9c6a-8cd843e4fe30',
                        name: 'Mail - 226925.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '24a17c68-0116-49ae-b498-f762b7c5016e',
                        name: 'Mail - 226924.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'c78ee59d-3da5-47bb-a196-3f472b34513d',
                        name: 'Mail - 226923.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: '6d1f15af-38cb-4fc9-9665-6952c54a840d',
                name: 'Incident Detail',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: '170e9722-4394-469b-b6a8-81235a16237d',
                        name: 'MV104.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120428460-MV104.pdf'
                    },
                    {
                        id: '9c1e8bae-49f4-49dd-b03d-4c9fc24363b7',
                        name: 'Police Report.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120377180-PoliceReport.pdf'
                    },
                    {
                        id: 'c893d1e7-5d32-4fb7-b5c5-97c1fcae3ddd',
                        name: 'Form5.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120464190-Form5.pdf'
                    },
                    {
                        id: 'bff99140-05db-49b3-b3bb-f03cb6d2f289',
                        name: 'First Report.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'e9c41624-5974-46a6-8da4-c68d059dbc96',
                        name: 'Attorney Letter of Representation.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '057b5327-72ea-4458-9186-82580f951fbe',
                        name: 'First Report Face Sheet.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '76d3d9e9-16ae-4284-b645-cde6a545d6f0',
                        name: 'Coverage Verification.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'a7292dfa-84a8-45de-87a7-819add91b8be',
                name: 'Claimant - F2-> Claimant LAST, FIRST',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [],
                children: [
                    {
                        id: 'a7c18d9b-4130-4760-9ec7-bb621f6b9686',
                        name: 'No Fault - F2-> Claim+SubClaim',
                        parentId: 'a7292dfa-84a8-45de-87a7-819add91b8be',
                        files: [],
                        children: [
                            {
                                id: '636959ec-85b4-4517-a63d-eb281389c121',
                                name: 'Statement of Loss',
                                parentId: 'a7c18d9b-4130-4760-9ec7-bb621f6b9686',
                                files: [],
                                children: [
                                    {
                                        id: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                        name: 'Service Provider - Acupuncture Now, PC',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [],
                                        children: [
                                            {
                                                id: '8b3eee04-a306-4fb0-84dd-1c85a2dae82b',
                                                name: 'Medical Bill Package',
                                                parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                files: [
                                                    {
                                                        id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                        name: 'EOB.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    },
                                                    {
                                                        id: 'cce7a862-1d82-48e5-ab28-b03a8a075e89',
                                                        name: 'Draft.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    }
                                                ],
                                                children: []
                                            },
                                            {
                                                id: '73f35970-deba-47e7-9319-208a3729dcbc',
                                                name: 'Medical Bill Package',
                                                parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                files: [
                                                    {
                                                        id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                        name: 'EOB.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    }
                                                ],
                                                children: []
                                            },
                                            {
                                                id: '86fa900a-01c3-4a3c-b75b-3fe2ac3585aa',
                                                name: 'Medical Bill Package',
                                                parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                files: [
                                                    {
                                                        id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                        name: 'EOB.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    }
                                                ],
                                                children: []
                                            }
                                        ]
                                    },
                                    {
                                        id: 'df796484-dd3d823-8ca1-7050e2edf168',
                                        name: 'Service Provider - Chiropractic, P.C',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [
                                            {
                                                id: '7b2e8f91-4c5d-4a6e-b3d2-9f15ac847e31',
                                                name: 'Service.pdf',
                                                type: 'pdf',
                                                size: 126,
                                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                            }
                                        ],
                                        children: []
                                    },
                                    {
                                        id: 'df796484-kslflfsdlkfsd-7050e2edf168',
                                        name: 'Service Provider - Service Provider',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [
                                            {
                                                id: 'a3d9c456-8e12-4f7b-95a3-1cb8d4e69f25',
                                                name: 'Service.pdf',
                                                type: 'pdf',
                                                size: 126,
                                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                            }
                                        ],
                                        children: []
                                    },
                                    {
                                        id: 'df796484-dd3d823sdkfsdlfsdlk-edf168',
                                        name: 'Service Provider - Service Provider',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [
                                            {
                                                id: '5f1b3e8c-2d7a-4c90-b6f8-ae4721d8f937',
                                                name: 'Service.pdf',
                                                type: 'pdf',
                                                size: 126,
                                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                            }
                                        ],
                                        children: []
                                    }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                id: '5434358b-cb9f-46e5-810a-eff8620efde8',
                name: 'Claimant - MARTINEZ, SORIANO VICTOR',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: 'efa69f40-3114-47d9-9f70-1234573596c',
                        name: 'W9 Form.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: '310e4d45-c3a9-4f29-ae2c-281907870680',
                name: 'Claimant - RUIZ ISIDORO, CRISPIN',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: 'efa69f40-3114-47d9-9f70-98989384596c',
                        name: 'NF5.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            }
        ]
    },
    {
        id: 'd4c07cf8-c88a-40a8-893c-cc9b9f7d1c14',
        name: '1028894 - Jose Hernandez',
        file_number: '1028894',
        file_name: 'Jose Hernandez',
        parentId: null,
        files: [
            {
                id: 'c4e7d2f1-9b83-4a5c-8d16-2e9bf3a51c48',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-813c-cc9b9f7d1c14',
        name: '1028893 - Wei Shen',
        file_number: '1028893',
        file_name: 'Wei Shen',
        parentId: null,
        files: [
            {
                id: '8a1f5e9d-3b47-4c6a-90d2-1f8ac4e69b25',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-823c-cc9b9f7d1c14',
        name: '1028892 - Lucy Liu',
        file_number: '1028892',
        file_name: 'Lucy Liu',
        parentId: null,
        files: [
            {
                id: 'b2c7f4e8-5d91-4a3b-8e67-9d2c1f5a4e38',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-889c-cc9b9f7d1c14',
        name: '1028891 - Maria Gonzalez',
        file_number: '1028891',
        file_name: 'Maria Gonzalez',
        parentId: null,
        files: [
            {
                id: '6e9d4c2b-1f8a-4e5d-9b37-2c8f5a4e1d96',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-80cc-cc9b9f7d1c14',
        name: '1028890 - Emily Johnson',
        file_number: '1028890',
        file_name: 'Emily Johnson',
        parentId: null,
        files: [
            {
                id: 'f1e8d4c7-2b9a-4f5e-8d31-7b2c9f4a5e38',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-89skc-cc9b9f7d1c14',
        name: '1028889 - Alejandro Martinez',
        file_number: '1028889',
        file_name: 'Alejandro Martinez',
        parentId: null,
        files: [
            {
                id: '9c4e2f1d-5b8a-4e7c-9d36-1f8b4c7a5e92',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-8j8c-cc9b9f7d1c14',
        name: '1028888 - Sofia Lopez',
        file_number: '1028888',
        file_name: 'Sofia Lopez',
        parentId: null,
        files: [
            {
                id: 'd7e9f2c4-1b8a-4d5e-9c37-2f8e4c1a5b96',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-8odc-cc9b9f7d1c14',
        name: '1028887 - Miachel Castronova',
        file_number: '1028887',
        file_name: 'Miachel Castronova',
        parentId: null,
        files: [
            {
                id: 'a8e4c2f1-9d5b-4e7a-8c36-1f9b4d7a5e32',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-8mxc-cc9b9f7d1c14',
        name: '1028886 - Michael Brown',
        file_number: '1028886',
        file_name: 'Michael Brown',
        parentId: null,
        files: [
            {
                id: 'e2c7f4d9-1b8a-4e5c-9d37-2f8b4c1a5e96',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    }
];

export const claimFolderTreeDatawithLinked = [
    {
        id: 'c2957cfb-8f41-490e-a221-c3bc097e1110',
        name: 'Temp',
        parentId: null,
        files: [
            {
                id: 'efa69f40-3114-47d9-9f70-82788573596c',
                name: 'efa69f40-3114-47d9-9f70-82788573596c.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '988d83aa-5d6a-4c7c-b6d3-f13ae371ca4d',
                name: '988d83aa-5d6a-4c7c-b6d3-f13ae371ca4d.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: 'a1b8ee4a-627e-4b22-86aa-9ac037495519',
                name: 'a1b8ee4a-627e-4b22-86aa-9ac037495519.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '5ea4a4d6-35e3-4ec8-af80-8267abb99f72',
                name: '5ea4a4d6-35e3-4ec8-af80-8267abb99f72.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '5ea4a4d6-35e3-4ec8-af80-8267abb99f71',
                name: '5ea4a4d6-35e3-4ec8-af80-8267abb99f71.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: 'e87bb575-8a63-406c-98dc-ae188b42767d',
                name: 'e87bb575-8a63-406c-98dc-ae188b42767d.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: 'aa5c02a4-3dff-44d2-9da8-cffe1507ae90',
                name: 'aa5c02a4-3dff-44d2-9da8-cffe1507ae90.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            },
            {
                id: '060a9bec-7ceb-4aa0-ae1b-2a581414e912',
                name: '060a9bec-7ceb-4aa0-ae1b-2a581414e912.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
        name: '1028895',
        parentId: null,
        files: [],
        children: [
            {
                id: '5158b5d7-d8f8-472e-ad3b-a2aa819cbef2',
                name: 'Linked Files',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [],
                children: [
                    {
                        id: 'd4c07cf8-c88a-40a8-893c-cc9b9f7d1c14',
                        name: '1028894',
                        parentId: null,
                        files: [
                            {
                                id: 'c4e7d2f1-9b83-4a5c-8d16-2e9bf3a51c48',
                                name: 'Bill.pdf',
                                type: 'pdf',
                                size: 126,
                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                            }
                        ],
                        children: []
                    }
                ]
            },
            {
                id: '5158b5d7-d8f8-472e-ad3b-a2aa819cbefe',
                name: 'New Mail',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: 'c34e0184-7cfb-439e-9c6a-8cd843e4fe30',
                        name: 'Mail - 226925.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '24a17c68-0116-49ae-b498-f762b7c5016e',
                        name: 'Mail - 226924.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'c78ee59d-3da5-47bb-a196-3f472b34513d',
                        name: 'Mail - 226923.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: '6d1f15af-38cb-4fc9-9665-6952c54a840d',
                name: 'Incident Detail',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: '170e9722-4394-469b-b6a8-81235a16237d',
                        name: 'MV104.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120428460-MV104.pdf'
                    },
                    {
                        id: '9c1e8bae-49f4-49dd-b03d-4c9fc24363b7',
                        name: 'Police Report.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120377180-PoliceReport.pdf'
                    },
                    {
                        id: 'c893d1e7-5d32-4fb7-b5c5-97c1fcae3ddd',
                        name: 'Form5.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120464190-Form5.pdf'
                    },
                    {
                        id: 'bff99140-05db-49b3-b3bb-f03cb6d2f289',
                        name: 'First Report.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: 'e9c41624-5974-46a6-8da4-c68d059dbc96',
                        name: 'Attorney Letter of Representation.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '057b5327-72ea-4458-9186-82580f951fbe',
                        name: 'First Report Face Sheet.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    },
                    {
                        id: '76d3d9e9-16ae-4284-b645-cde6a545d6f0',
                        name: 'Coverage Verification.pdf',
                        type: 'pdf',
                        size: 129,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: 'a7292dfa-84a8-45de-87a7-819add91b8be',
                name: 'Claimant - F2-> Claimant LAST, FIRST',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [],
                children: [
                    {
                        id: 'a7c18d9b-4130-4760-9ec7-bb621f6b9686',
                        name: 'No Fault - F2-> Claim+SubClaim',
                        parentId: 'a7292dfa-84a8-45de-87a7-819add91b8be',
                        files: [],
                        children: [
                            {
                                id: '636959ec-85b4-4517-a63d-eb281389c121',
                                name: 'Statement of Loss',
                                parentId: 'a7c18d9b-4130-4760-9ec7-bb621f6b9686',
                                files: [],
                                children: [
                                    {
                                        id: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                        name: 'Service Provider - Acupuncture Now, PC',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [],
                                        children: [
                                            {
                                                id: '8b3eee04-a306-4fb0-84dd-1c85a2dae82b',
                                                name: 'Medical Bill Package',
                                                parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                files: [
                                                    {
                                                        id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                        name: 'EOB.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    },
                                                    {
                                                        id: 'cce7a862-1d82-48e5-ab28-b03a8a075e89',
                                                        name: 'Draft.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    }
                                                ],
                                                children: []
                                            },
                                            {
                                                id: '73f35970-deba-47e7-9319-208a3729dcbc',
                                                name: 'Medical Bill Package',
                                                parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                files: [
                                                    {
                                                        id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                        name: 'EOB.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    }
                                                ],
                                                children: []
                                            },
                                            {
                                                id: '86fa900a-01c3-4a3c-b75b-3fe2ac3585aa',
                                                name: 'Medical Bill Package',
                                                parentId: 'df796484-d6b3-435a-8ca1-7050e2edf168',
                                                files: [
                                                    {
                                                        id: '1a061651-86f4-4312-8b30-58ed39cac4d0',
                                                        name: 'EOB.pdf',
                                                        type: 'pdf',
                                                        size: 129,
                                                        url: 'https://ehub-dc2-dev.blockchaincloudapps.com/api/static/kyc/492705d0-4fde-44d0-acd8-99633cc71343/17320120327820-MedicalBill.pdf'
                                                    }
                                                ],
                                                children: []
                                            }
                                        ]
                                    },
                                    {
                                        id: 'df796484-dd3d823-8ca1-7050e2edf168',
                                        name: 'Service Provider - Chiropractic, P.C',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [
                                            {
                                                id: '7b2e8f91-4c5d-4a6e-b3d2-9f15ac847e31',
                                                name: 'Service.pdf',
                                                type: 'pdf',
                                                size: 126,
                                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                            }
                                        ],
                                        children: []
                                    },
                                    {
                                        id: 'df796484-kslflfsdlkfsd-7050e2edf168',
                                        name: 'Service Provider - Service Provider',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [
                                            {
                                                id: 'a3d9c456-8e12-4f7b-95a3-1cb8d4e69f25',
                                                name: 'Service.pdf',
                                                type: 'pdf',
                                                size: 126,
                                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                            }
                                        ],
                                        children: []
                                    },
                                    {
                                        id: 'df796484-dd3d823sdkfsdlfsdlk-edf168',
                                        name: 'Service Provider - Service Provider',
                                        parentId: '636959ec-85b4-4517-a63d-eb281389c121',
                                        files: [
                                            {
                                                id: '5f1b3e8c-2d7a-4c90-b6f8-ae4721d8f937',
                                                name: 'Service.pdf',
                                                type: 'pdf',
                                                size: 126,
                                                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                                            }
                                        ],
                                        children: []
                                    }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                id: '5434358b-cb9f-46e5-810a-eff8620efde8',
                name: 'Claimant - MARTINEZ, SORIANO VICTOR',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: 'efa69f40-3114-47d9-9f70-1234573596c',
                        name: 'W9 Form.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            },
            {
                id: '310e4d45-c3a9-4f29-ae2c-281907870680',
                name: 'Claimant - RUIZ ISIDORO, CRISPIN',
                parentId: '483b9ae5-3977-4024-9e2d-b74913eaf5d2',
                files: [
                    {
                        id: 'efa69f40-3114-47d9-9f70-98989384596c',
                        name: 'NF5.pdf',
                        type: 'pdf',
                        size: 126,
                        url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
                    }
                ],
                children: []
            }
        ]
    },
    {
        id: 'd4c07cf8-c88a-40a8-893c-cc9b9f7d1c14',
        name: '1028894',
        parentId: null,
        files: [
            {
                id: 'c4e7d2f1-9b83-4a5c-8d16-2e9bf3a51c48',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-813c-cc9b9f7d1c14',
        name: '1028893',
        parentId: null,
        files: [
            {
                id: '8a1f5e9d-3b47-4c6a-90d2-1f8ac4e69b25',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-823c-cc9b9f7d1c14',
        name: '1028892',
        parentId: null,
        files: [
            {
                id: 'b2c7f4e8-5d91-4a3b-8e67-9d2c1f5a4e38',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-889c-cc9b9f7d1c14',
        name: '1028891',
        parentId: null,
        files: [
            {
                id: '6e9d4c2b-1f8a-4e5d-9b37-2c8f5a4e1d96',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-80cc-cc9b9f7d1c14',
        name: '1028890',
        parentId: null,
        files: [
            {
                id: 'f1e8d4c7-2b9a-4f5e-8d31-7b2c9f4a5e38',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-89skc-cc9b9f7d1c14',
        name: '1028889',
        parentId: null,
        files: [
            {
                id: '9c4e2f1d-5b8a-4e7c-9d36-1f8b4c7a5e92',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-8j8c-cc9b9f7d1c14',
        name: '1028888',
        parentId: null,
        files: [
            {
                id: 'd7e9f2c4-1b8a-4d5e-9c37-2f8e4c1a5b96',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-8odc-cc9b9f7d1c14',
        name: '1028887',
        parentId: null,
        files: [
            {
                id: 'a8e4c2f1-9d5b-4e7a-8c36-1f9b4d7a5e32',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    },
    {
        id: 'd4c07cf8-c88a-40a8-8mxc-cc9b9f7d1c14',
        name: '1028886',
        parentId: null,
        files: [
            {
                id: 'e2c7f4d9-1b8a-4e5c-9d37-2f8b4c1a5e96',
                name: 'Bill.pdf',
                type: 'pdf',
                size: 126,
                url: 'https://amber-mushy-puffin-769.mypinata.cloud/ipfs/QmPcj8qry6Lt5gr58afV6rKtzEmhx2tGogYqpAdXwZcd9F'
            }
        ],
        children: []
    }
];

export const basicInformationFieldAndValue = {
    'Drawer Name': 'ATIC',
    'Insured Name': 'CITY CARTER LEASING INCORPORATED',
    Claim: '1028895',
    'File Type': 'Claim - Claim',
    'NF Team': 'FREEPORT',
    'NF Examiner': 'TAT Lee'
};

export const notes: any = {
    '483b9ae5-3977-4024-9e2d-b74913eaf5d2': [
        {
            title: 'Approval Denied',
            description: 'The approval request for the Document 100002 AV Request has been denied based on Lack of evidence.',
            updatedBy: 'Michael Johnson',
            type: 'delete',
            updatedAt: '06/09/2024'
        },
        {
            title: 'Need Update',
            description: 'This File need to be updated as per the latest review',
            updatedBy: 'Emily Davis',
            type: 'update',
            updatedAt: '06/08/2024'
        },
        {
            title: 'Insurance document remove',
            description: 'Cross check if the file Insurance.pdf is needed and remove it',
            updatedBy: 'Christopher Smith',
            type: 'delete',
            updatedAt: '02/12/2024'
        },
        {
            title: 'Medical bill check',
            description: 'Ensure the medical bill is there in this folder',
            updatedBy: 'Jessica Brown',
            type: 'check',
            updatedAt: '02/27/2024'
        }
    ],
    'd4c07cf8-c88a-40a8-893c-cc9b9f7d1c14': [
        {
            title: 'Need Update',
            description: 'File NF-2.pdf need to be updated as per the latest viewed date 11/22/2024',
            updatedBy: 'Jason Canmore',
            type: 'update',
            updatedAt: '03/16/2024'
        },
        {
            title: 'Data check',
            description: 'Check the fields of the file atrms_insurance.pdf',
            updatedBy: 'Henry Smith',
            type: 'check',
            updatedAt: '03/30/2024'
        },
        {
            title: 'Insurance document remove',
            description: 'Cross check if the file Insurance_2.pdf is needed and remove it',
            updatedBy: 'Edward Kenway',
            type: 'delete',
            updatedAt: '03/27/2024'
        },
        {
            title: 'Medical bill check',
            description: 'Ensure the medical bill is there in this folder',
            updatedBy: 'Arno Dorian',
            type: 'check',
            updatedAt: '04/06/2024'
        }
    ]
};
