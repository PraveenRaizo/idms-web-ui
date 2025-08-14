'use client';
import { useState, useRef } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Card } from 'primereact/card';
import { Avatar } from 'primereact/avatar';

const AIChatPage = () => {
    const [currentState, setCurrentState] = useState(0);
    const [inputText, setInputText] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const chatStates = [
        {
            suggestions: [
                'Get me the Police Report summary of Claim <Claim number>',
                'Get me the bodily injuries of the Claim <Claim number>',
                'Summarize the accord form details of Claim<Claim number>',
                'What is the average claim amount processed for this claim?'
            ]
        },
        {
            message: 'Get me the Police Report summary of Claim 10001-02',
            loading: true
        },
        {
            message: 'Get me the Police Report summary of Claim 10001-02',
            response: {
                name: 'Police report - 10001-02',
                type: 'Police report',
                kind: 'Image',
                location: 'root / 100001 / 100001 - 01 / Police report',
                created: '10 / 10 / 2024 at 06:40 Pm',
                modified: '10 / 10 / 2024 at 06:40 Pm',
                status: 'Data Extraction completed',
                lastOpened: '10 / 10 / 2024 at 06:40 Pm'
            }
        }
    ];

    const handleSend = () => {
        setCurrentState(1);
        setTimeout(() => {
            setCurrentState(2);
        }, 2000);
    };

    const handleSuggestionClick = (suggestion: string) => {
        setInputText(suggestion);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    const renderSuggestions = () => {
        return chatStates[0].suggestions?.map((suggestion, index) => (
            <Card key={index} className="mb-3 cursor-pointer w-full md:w-auto" onClick={() => handleSuggestionClick(suggestion)}>
                {suggestion}
            </Card>
        ));
    };

    const renderLoadingState = () => {
        return (
            <div className="flex flex-column">
                <div className="flex justify-content-end mb-4">
                    <Card className="w-max">{chatStates[1].message}</Card>
                </div>
                <div className="flex align-items-center">
                    <i className="pi pi-spin pi-spinner mr-2" style={{ fontSize: '1.5rem' }}></i>
                    <span>Processing your request...</span>
                </div>
            </div>
        );
    };

    const renderResponse = () => {
        const response = chatStates[2].response;
        if (!response) return null;
        return (
            <div className="flex flex-column">
                <div className="flex justify-content-end mb-4">
                    <Card className="w-max">{chatStates[2].message}</Card>
                </div>
                <div className="flex align-items-start gap-2">
                    <Avatar icon="pi pi-user" shape="circle" className="bg-primary" />
                    <Card className="flex-1">
                        <p className="mb-3">Sure, here is the Summary of the selected document:</p>
                        <div className="grid">
                            {Object.entries(response).map(([key, value]) => (
                                <div key={key} className="col-12 mb-2">
                                    <span className="font-medium">{key}: </span>
                                    <span>{value as string}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-column surface-ground">
            {/* Header - fixed */}
            <div className="flex align-items-center surface-card p-3 border-bottom-1 surface-border">
                <Button icon="pi pi-arrow-left" text className="mr-2" onClick={() => window.history.back()} />
                <span className="text-xl font-medium">AI Assistant</span>
            </div>

            {/* Chat Content - dynamic height based on viewport minus fixed elements */}
            <div className="overflow-y-auto" style={{ height: 'calc(100vh - 20rem)' }}>
                {currentState === 0 ? (
                    <div className="flex flex-column md:flex-row justify-content-center gap-4 align-items-center md:align-items-end h-full pb-5 px-3">{renderSuggestions()}</div>
                ) : (
                    <div className="p-4">
                        {currentState === 1 && renderLoadingState()}
                        {currentState === 2 && renderResponse()}
                    </div>
                )}
            </div>

            {/* Input Area - fixed at bottom */}
            <div className="surface-card p-3 border-top-1 surface-border">
                <div className="flex gap-2">
                    <Button icon="pi pi-paperclip" text />
                    <InputText ref={inputRef} placeholder="Ask me Anything..." className="flex-1" value={inputText} onChange={(e) => setInputText(e.target.value)} />
                    <Button icon="pi pi-send" onClick={handleSend} />
                </div>
            </div>
        </div>
    );
};

export default AIChatPage;
