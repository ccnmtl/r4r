import React, { ReactNode } from 'react';



export interface EditType {
    label: string
    el: ReactNode
    notes?: string
    required: boolean
}

export interface OptionsProps {
    [key: string]: string
    id: string
    title: string
}

export const basicText = (label: string, placeholder: string = '') =>
    <input id={`fld-${label}`} className='form-control' type='text'
        placeholder={placeholder} aria-invalid='false'
        aria-describedby={`hint-${label}`} />;

export const basicTextArea = (label: string, placeholder: string = '') =>
    <textarea className='form-control' aria-invalid='false'
        id={`fld-${label}`} placeholder={placeholder}
        aria-describedby={`hint-${label}`} rows={4} />;
