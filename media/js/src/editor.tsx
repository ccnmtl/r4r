import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { EditType } from './forms';
import { toTitleCase, Data } from './utils';

interface EditorProps {
    model: string
    id?: number
    form: EditType[]
    data: Data[]
    setData: React.Dispatch<React.SetStateAction<Data[]>>
}



export default function Editor({model, id, form, data, setData}:EditorProps) {

    useEffect(() => {
        if (id) {
            axios.get(`/api/${model}/${id}`)
                .then(response => setData(response.data));
        } else {
            const newTarget = {} as Data;
            form.forEach(prop => {
                data[prop.label] = '';
            });
            setData(newTarget);
        }
    }, []);

    const handleSubmit = () => {
        if (id) {
            axios.put(`/api/${model}/${id}/`, data,
                {headers: {'X-CSRFToken': window.r4r.csrf}}
            )
                .then(response => {
                    if (response.status !== 200) {
                        console.error(
                            'Error:', response.status, response.statusText);
                    }})
                .catch(error => console.error(error));
        } else {
            axios.post(`/api/${model}/`, data,
                {headers: {'X-CSRFToken': window.r4r.csrf}}
            )
                .then(response => {
                    if (response.status !== 200) {
                        console.error(
                            'Error:', response.status, response.statusText);
                    }})
                .catch(error => console.error(error));
        }
    };

    return <section id='editor' className='card'>
        <div className='card-body p-4'>
            {model ?
                form.map(({label, el, notes, required}, i) =>
                    <div key={i} className='mb-4'>
                        <label id='lbl-title' htmlFor='field-title'
                            className='form-label fw-semibold small'
                        >
                            {toTitleCase(label)}
                            {required &&
                                <span className='text-danger'>*</span>}
                        </label>
                        {el}
                        {notes && <div id={`hint-${label}`}
                            className='form-text'
                        >
                            {notes}
                        </div>}
                    </div>)
                :
                <span>Invalid model</span>}
        </div>
        <div className={`card-footer bg-body-tertiary d-flex 
            align-items-center gap-2 py-3 px-4`}
        >
            <div className='ms-auto d-flex gap-2'>
                <button className='btn btn-outline-secondary'
                >
                    Cancel
                </button>
                <button className='btn btn-cta'
                    onClick={handleSubmit}
                >
                    Submit
                </button>
            </div>
        </div>
    </section>;
}