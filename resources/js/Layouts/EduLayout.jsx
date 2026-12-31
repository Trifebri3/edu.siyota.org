import React from 'react';
import EduWorkspaceLayout from './EduWorkspaceLayout';

export default function EduLayout({ children, breadcrumb = 'Home', workspace = 'learner' }) {
    return (
        <EduWorkspaceLayout workspace={workspace} breadcrumb={breadcrumb}>
            {children}
        </EduWorkspaceLayout>
    );
}
