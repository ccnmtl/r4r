import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { basicText, basicTextArea, OptionsProps } from './forms';
import { PromptProps, Model } from './utils';
import { useParams } from 'react-router-dom';
import Editor from './editor';
import { ModelSelect, MediaSelect } from './modelSelect';


const tableHeaders = ['ORDER', '#', 'ATTACHED MEDIA', 'REQUIREMENTS', 'ACCESS'];
const moveBtns = [['Move up', '↑'], ['Move down', '↓']];
const colClass = 'p-3';


const generateRow = (data: PromptProps, i: number) => {
    const curr = new Date();
    const access = data.release_date < curr ? 'Open' : 'Closed';
    return <tr key={i} draggable='true' style={{cursor: 'pointer'}}>
        <td className={`${colClass} text-nowrap`}>
            <span className='text-secondary' aria-hidden='true'
                title='Drag to reorder'
                style={{
                    cursor: 'grab',
                    fontSize: '18px',
                    letterSpacing: '-3px'}}
            >⋮⋮</span>
            {moveBtns.map(([label, text], i) =>
                <button className='btn btn-light btn-sm border py-0 px-2 ms-2'
                    key={i} type='button' disabled={true} aria-label={label}
                >{text}</button>
            )}
        </td>
        {[i+1, data.title, data.media.length, access].map((col, i) =>
            <td key={i} className={colClass}>{col}</td>)}
    </tr>;
};


export default function PromptSequence() {
    const { hospitalId } = useParams();
    const [create, setCreate] = useState(false);
    const [rows, setRows] = useState([]);
    const [data, setData] = useState<Model[]>([]);
    const [target, setTarget] = useState<string>();

    const promptForm = [
        {
            label: 'title',
            el: basicText('title'),
            required: true
        },
        {
            label: 'prompt-text',
            el: basicTextArea(
                'Prompt Text', 'What should interns do or answer?'),
            notes: `Markdown supported: **bold**, *italic*, # headings, - 
                bullet lists, 1. numbered lists, > quotes, [link text]
                (https://…). Students see it formatted.`,
            required: true
        },
        {
            label: 'attached-media',
            el: <MediaSelect data={data} type={'prompt'}
                target={target} setData={setData} />,
            required: false
        },
        {
            label: 'quiz',
            el: <ModelSelect data={data} setData={setData} model='quiz' />,
            required: false
        },
        {
            label: 'round',
            el: <ModelSelect data={data} setData={setData} model='round' />,
            required: false
        },
        {
            label: 'restrict-until',
            el: <input className='form-control' type='datetime-local'
                id='fld-release-date' />,
            required: false
        }
    ];

    useEffect(() => console.log('Data:', data), [data]);

    useEffect(() => {
        axios.get(`/api/hospital/${hospitalId}/prompts/`)
            .then(response => setRows(response.data));
    }, []);

    return <section className='d-flex flex-column gap-4 px-0'>
        <div className='card'>
            <div className={`card-header bg-white d-flex 
                justify-content-between align-items center gap-2 py-3`}
            >
                <div className='d-flex align-items-center gap-2'>
                    <h2 className='h6 fw-bold mb-0'>Prompts</h2>
                    <span className={`badge bg-secondary-subtle 
                        text-secondary-emphasis`}>{rows.length}</span>
                </div>
                <button className='btn btn-cta' type='button'
                    onClick={() => setCreate(!create)}
                >
                    Add Prompt
                </button>
            </div>
            {create && <div className='card-body' id='create'>
                <Editor model='prompt' form={promptForm}/>
            </div>}
            <div className='table-responsive'>
                <table className='table table-hover align-middle mb-0'>
                    <thead className='table-light'>
                        <tr>
                            {tableHeaders.map((label, i) =>
                                <th key={i} className={`small text-uppercase 
                                    text-secondary fw-semibold text-nowrap 
                                    px-3`}>{label}</th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length > 0 ?
                            rows.map((row, i) => generateRow(row, i))
                            :
                            <tr >
                                <td colSpan={5} className='text-center'>
                                    <em className='text-secondary'>
                                        There are no prompts.
                                        Click [Add Prompt] to start.
                                    </em>
                                </td>
                            </tr>
                        }
                    </tbody>
                </table>
            </div>
        </div>
    </section>;
}