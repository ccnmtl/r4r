import React from 'react';
import Dashboard from './dashboard';
import TabList from './tabList';


const faculty = <section>
    TODO - BUILD OUT FACULTY
</section>;

const interns = <section>
    TODO - BUILD OUT INTERNS
</section>;

const teams = <section>
    TODO - BUILD OUT TEAMS
</section>;

const membersTabs = [
    {path: 'teams', el: teams},
    {path: 'interns', el: interns},
    {path: 'faculty', el: faculty}
];

export const membersRoutes = {
    path: 'members',
    el: <Members />,
    children: membersTabs
};

export default function Members() {
    return <Dashboard
        detail='Teams, interns and faculty in your hospitals.'
        title='Members'
    >
        <TabList tabs={membersTabs} />
    </Dashboard>;
};