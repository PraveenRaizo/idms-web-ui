import React, { useState, useEffect } from 'react';

interface Task {
    name: string;
    id: string;
    description: string;
}

interface Props {
    suggestions: Task[];
    onSearch: (query: string) => void;
}

const ChildAutoComplete: React.FC<Props> = ({ suggestions, onSearch }) => {
    const [inputValue, setInputValue] = useState('');
    const [filteredSuggestions, setFilteredSuggestions] = useState<Task[]>([]);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    useEffect(() => {
        if (inputValue === '') {
            setFilteredSuggestions([]);
        } else {
            const filtered = suggestions.filter((item) => item.name.toLowerCase().includes(inputValue.toLowerCase()));
            setFilteredSuggestions(filtered);
        }
    }, [inputValue, suggestions]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);
        onSearch(value);
    };

    const handleSuggestionClick = (task: Task) => {
        setSelectedTask(task);
        setInputValue(task.name);
        setFilteredSuggestions([]);
    };

    return (
        <div style={{ position: 'relative', width: '100%', marginTop: '1rem' }}>
            <input type="text" value={inputValue} onChange={handleInputChange} placeholder="Search Task Name" style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} />
            {filteredSuggestions.length > 0 && (
                <ul
                    style={{
                        position: 'absolute',
                        zIndex: 10,
                        width: '100%',
                        border: '1px solid #ccc',
                        backgroundColor: '#fff',
                        listStyle: 'none',
                        margin: 0,
                        padding: 0,
                        maxHeight: '150px',
                        overflowY: 'auto'
                    }}
                >
                    {filteredSuggestions.map((task) => (
                        <li
                            key={task.id}
                            onClick={() => handleSuggestionClick(task)}
                            style={{
                                padding: '8px',
                                cursor: 'pointer',
                                borderBottom: '1px solid #eee'
                            }}
                        >
                            {task.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ChildAutoComplete;
