import React from 'react';
import { Dialog } from 'primereact/dialog';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

interface ImagePreviewDialogProps {
    visibleImage: boolean;
    onHide: () => void;
}

const ImagePreviewDialog: React.FC<ImagePreviewDialogProps> = ({ visibleImage, onHide }) => {
    return (
        <Dialog header="Document Title Preview" visible={visibleImage} style={{ width: '50vw' }} onHide={onHide}>
            <img src="/demo/images/image.jpeg" alt="Preview" style={{ width: '100%', objectFit: 'contain' }} />
        </Dialog>
    );
};

export default ImagePreviewDialog;
