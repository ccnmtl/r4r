import React from 'react';
import {
    BrowserRouter as Router, Route, Routes, Outlet
} from 'react-router-dom';
import About from './about';
import CourseList from './courseList';
import { authUser, generateNestedRoute, UserProps } from './utils';
import Contact from './contact';
import { hospitalRoutes } from './hospital';
import { membersRoutes } from './members';
import Insights from './insights';
import { feedbackRoutes } from './feedback';
import StudentDashboard from './studentDashboard';
import StudentHospital from './studentHospital';
import Nav from './nav';

declare global {
    interface Window {
        r4r: {
            staticUrl: string,
            baseUrl: string,
            currentUser: UserProps,
            csrf: string
        }
    }
}

const staff = authUser.is_staff;

const staffRoutes = <Route path='/' element={<Outlet />}>
    <Route index element={<CourseList />} />
    {generateNestedRoute({
        path: 'course/:courseId',
        el: <Nav />,
        children: [
            feedbackRoutes,
            hospitalRoutes,
            membersRoutes,
            {path: 'insights', el: <Insights />},
            {path: 'about', el: <About />},
            {path: 'contact', el: <Contact />}
        ]}
    )}
</Route>;

const studentRoutes = generateNestedRoute({
    path: '/',
    el: <Nav />,
    children: [
        {path: 'dashboard', el: <StudentDashboard />},
        {path: 'about', el: <About />},
        {path: 'contact', el: <Contact />},
        {path: 'hospital', el: <StudentHospital />}
    ]
});

export default function App() {
    return <Router>
        <Routes>
            {staff ? staffRoutes : studentRoutes}
        </Routes>
    </Router>;
};