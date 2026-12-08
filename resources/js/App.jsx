import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import SehatYukApp from './SehatYukApp';

const rootElement = document.getElementById('app');

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <SehatYukApp />
        </StrictMode>
    );
}
