import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';

window.__YOTA_EDU_BUILD__ = '2027-01-01-v2';

createInertiaApp({
    title: (title) => (title ? `${title} · YOTA EDU` : 'YOTA EDU'),
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
        return pages[`./Pages/${name}.jsx`];
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#144D29',
    },
});
