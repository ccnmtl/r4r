import React from 'react';
import Dashboard from './dashboard';
import TabList from './tabList';
import PromptSequence from './promptSequence';


const quizzes = <section>
    TODO - BUILD OUT STATIC QUIZZES
</section>;

const orderSet = <section>
    TODO - BUILD OUT ORDER SETS
</section>;

const rounds = <section>
    TODO - BUILD OUT ROUNDS
</section>;

const staticMedia = <section>
    TODO - BUILD OUT STATIC MEDIA
</section>;

const urls = <section>
    TODO - BUILD OUT URLS
</section>;

const hospitalTabs = [
    {path: 'prompt-sequence', el: <PromptSequence />},
    {path: 'order-set', el: orderSet},
    {path: 'static-media', el: staticMedia},
    {path: 'urls', el: urls},
    {path: 'rounds', el: rounds},
    {path: 'quizzes', el: quizzes}
];

export const hospitalRoutes = {
    path: 'hospital/:hospitalId',
    el: <Hospital />,
    children: hospitalTabs
};

export default function Hospital({title = 'Hospital'}) {
    return <Dashboard
        detail='Teams, interns and faculty in your hospitals.'
        title={title}
    >
        <TabList tabs={hospitalTabs}/>
    </Dashboard>;
};