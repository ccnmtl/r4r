import axios from 'axios';
import React, { useEffect, useState } from 'react';


interface SelectProps {
    target: string
    model: string
}

interface OptionsProps {
    [key: string]: string
    id: string
    title: string
}


export default function ModelSelect({target, model}: SelectProps) {
    const [options, setOptions] = useState<OptionsProps[]>([]);

    useEffect(() => {
        axios.get(`/api/${target}/${model}/`)
            .then(response => setOptions(response.data))
            .catch(() => setOptions(
                [{id: '0', title: 'The model could not be found'}]));
    }, []);

    return <select className='form-select' id={model} aria-invalid='false'>
        <option>-----</option>
        {options.map((option, i) => <option key={i} value={option.id}>
            {option.title}
        </option>)}
    </select>;
}