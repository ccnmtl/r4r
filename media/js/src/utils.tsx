import React, { ReactNode } from 'react';
import { Route } from 'react-router-dom';

export interface TaskProps {
    details: string
}

export interface HospitalProps {
    title: string
}

export interface CourseProps {
    code: string
    created_at: Date
    details: string | ReactNode
    id: number
    is_active: boolean
    hospitals: HospitalProps[]
    title: string
    url: string
}

export interface UserProps {
    first_name: string | undefined
    is_staff: boolean
    is_superuser: boolean
    last_name: string | undefined
    id: number
    username: string
    email: string | undefined
}

export interface TeamProps {
    course_id: number
    members: UserProps[]
}

export interface RouteItem {
    path: string
    el: React.JSX.Element
    children?: RouteItem[]
}

export interface Media {
    id: number
    title: string
    upload: string
    upload_date: Date
}

export interface PromptProps {
    id: string
    title: string
    details: string
    media: Media[]
    next: PromptProps
    release_date: Date
}

export interface Model {
    type: string,
    id: number
}

export interface Data {
    [key: string]: string
}

export function displayDateTime(d: Date) {
    const date = d.toLocaleString().replace(
        /^(\d+)-(\d+)-(\d+)T(\d+:\d+).*$/, '$2 $3, $1 $4');
    const month = +date.slice(0,2);
    return months[month-1] + date.slice(2);
}

export function toTitleCase(text: string) {
    return text
        .replace(/\w+/g, val => val.charAt(0).toUpperCase() + val.substring(1))
        .replace('-', ' ');
}

export function generateNestedRoute({path, el, children}:RouteItem) {
    return <Route path={path} element={el}>
        {children && <>
            <Route index element={children[0].el} />
            {children.map(({path: path2, el: el2, children: children2}, i) =>
                children2 ?
                    generateNestedRoute({
                        path: path2, el: el2, children: children2})
                    :
                    <Route key={i} path={path2} element={el2} />)}</>}
    </Route>;
}

export const authUser = window.r4r.currentUser;


export const initials = (user:UserProps) => {
    if (user.first_name && user.last_name) {
        return user.first_name[0] + user.last_name[0];
    } else if (user.first_name) {
        return user.first_name.slice(0, 2);
    } else if (user.last_name) {
        return user.last_name.slice(0, 2);
    } else {
        return user.username.slice(0, 2);
    }
};

const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];