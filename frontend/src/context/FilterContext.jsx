import { createContext, useContext, useState, useCallback } from 'react';

const FilterContext = createContext();

export function FilterProvider({ children }) {
    const [filters, setFilters] = useState({
        title: '',
        skills: [],
        datePosted: '',
        jobType: '',
        workMode: '',
        location: '',
        minMatchScore: null
    });

    const updateFilter = useCallback((key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const clearFilters = useCallback(() => {
        setFilters({
            title: '',
            skills: [],
            datePosted: '',
            jobType: '',
            workMode: '',
            location: '',
            minMatchScore: null
        });
    }, []);

    // Apply multiple filter actions (from AI assistant)
    const applyActions = useCallback((actions) => {
        if (!actions || actions.length === 0) return;

        setFilters(prev => {
            const newFilters = { ...prev };

            for (const action of actions) {
                switch (action.type) {
                    case 'setWorkMode':
                        newFilters.workMode = action.value;
                        break;
                    case 'setJobType':
                        newFilters.jobType = action.value;
                        break;
                    case 'setLocation':
                        newFilters.location = action.value;
                        break;
                    case 'setSkills':
                        newFilters.skills = Array.isArray(action.value) ? action.value : [action.value];
                        break;
                    case 'setTitle':
                        newFilters.title = action.value;
                        break;
                    case 'setMinMatchScore':
                        newFilters.minMatchScore = action.value;
                        break;
                    case 'clearFilters':
                        return {
                            title: '',
                            skills: [],
                            datePosted: '',
                            jobType: '',
                            workMode: '',
                            location: '',
                            minMatchScore: null
                        };
                    case 'search':
                        newFilters.title = action.value;
                        break;
                }
            }

            return newFilters;
        });
    }, []);

    return (
        <FilterContext.Provider value={{ filters, updateFilter, clearFilters, applyActions }}>
            {children}
        </FilterContext.Provider>
    );
}

export function useFilters() {
    const context = useContext(FilterContext);
    if (!context) {
        throw new Error('useFilters must be used within a FilterProvider');
    }
    return context;
}
