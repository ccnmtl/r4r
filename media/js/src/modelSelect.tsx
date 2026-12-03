import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Model, Media, displayDateTime } from './utils';


interface Options {
    [key: string]: string
    id: string
    title: string
}

interface SelectProps {
    data: Model[]
    setData: React.Dispatch<React.SetStateAction<Model[]>>
    model: string
}

interface MediaSelectProps {
    type?: string
    target?: string
    data: Model[]
    setData: React.Dispatch<React.SetStateAction<Model[]>>
}


const generateSelect = (
    options: Options[], model: string,
    onChange: React.ChangeEventHandler<HTMLSelectElement, HTMLSelectElement>,
    selected?: number
) =>
    <select className='form-select' id={`${model}-select`}
        aria-invalid='false' onChange={onChange} value={selected}
    >
        <option value=''>Select {model}</option>
        {options.map((option, i) =>
            <option key={i} value={option.id}>
                {option.title}
            </option>)}
    </select>;

export function ModelSelect(
    { data, setData, model }: SelectProps
) {
    const [alert, setAlert] = useState<string>();
    const [options, setOptions] = useState<Options[]>([]);

    const handleData: React.ChangeEventHandler<
        HTMLSelectElement, HTMLSelectElement> = (event) =>
    {
        event.preventDefault();
        // setData([...data, { type: model, id: +event.target.value }]);
    };

    useEffect(() => {
        if (model.length > 0) axios.get(`/api/${model}/`)
            .then(response => {
                if (response.headers['content-type'] === 'application/json') {
                    setOptions(response.data);
                } else {
                    setAlert(`Error ${response.status}: 
                        Options failed to load.`);
                }
            });
    }, [model]);

    return <div id='model-select' className='container p-0'>
        {alert && <div id='media-alert' className='alert alert-danger'>
            {alert}</div>}
        <div className='col-auto'>
            {generateSelect(options, model, handleData)}
        </div>
    </div>;
}

export function MediaSelect({type, target, data, setData}: MediaSelectProps) {
    const [selected, setSelected] = useState<Media[]>([]);
    const [media, setMedia] = useState<Media[]>([]);
    const [alert, setAlert] = useState<string>();


    useEffect(() => {
        if (target) {
            axios.get(`/api/${type}/${target}/media/`)
                .then(response => {
                    if (response.headers['content-type'] === 'application/json'
                    ) {
                        setSelected(response.data);
                    } else {
                        setAlert(`Error: ${response.status}. 
                            Selected failed to load.`);
                    }
                });
        }
        axios.get('/api/media/')
            .then(response => {
                if (response.headers['content-type'] === 'application/json') {
                    setMedia(response.data);
                } else {
                    setAlert(`Error: ${response.status}`);
                }
            });
    }, []);

    const handleMedia: React.ChangeEventHandler<
        HTMLSelectElement, HTMLSelectElement> = (event
    ) => {
        const id = +event.target.value;
        const target = media.find(item => item.id === id);
        const newSelection = [...selected];
        if (target !== undefined) {
            newSelection.push(target);
        }
        setSelected(newSelection);
        event.target.value = '';
    };

    const removeMedia = (target: number) => {
        const updated: Media[] = [];
        selected.forEach((file) => file.id !== target && updated.push(file));
        setSelected(updated);
        // const updatedModels = updated.map(item => {
        //     return {title: item.title, id: item.id};});
        // setData({...data, ...updatedModels});
    };

    return <div className='container p-0'>
        {alert && <div id='media-alert' className='alert alert-danger'>
            {alert}</div>}
        <ul className='list-group mb-2' id='selected-media'>
            {selected.length > 0 ?
                selected.map((file, i) =>
                    <li key={i} className={
                        'list-group-item d-flex gap-2 align-items-center'}
                    >
                        <a href={file.upload} target="_blank">
                            {file.title} -- {displayDateTime(file.upload_date)}
                        </a>
                        <img src={file.upload} height={'100rem'}
                            alt={file.upload.match(/[^/]+$/)?.[0] || file.title}
                            className='me-auto'/>
                        <button className='btn btn-danger'
                            onClick={() => removeMedia(file.id)}
                        >Detach</button>
                    </li>)
                :
                <li className='text-secondary list-group-item'><em>
                    No media attached</em></li>
            }
        </ul>
        <div className='d-flex gap-4 align-items-center justify-conten-between'>
            <div className='col-auto'>
                {generateSelect(
                    media.filter(item => !selected.includes(item)).map<Options>(
                        item => {
                            return {id: `${item.id}`, title: item.title};}),
                    'media',
                    handleMedia
                )}
            </div>
        </div>
    </div>;
}