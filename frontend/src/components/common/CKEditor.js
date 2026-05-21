import React, { useCallback, useEffect, useRef, useState } from 'react';

const CKEditor = ({ value, onChange, placeholder = "Nhập nội dung..." }) => {
    const [editorData, setEditorData] = useState(value || '');
    const [isEditorReady, setIsEditorReady] = useState(false);
    const editorDataRef = useRef(editorData);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        setEditorData(value || '');
    }, [value]);

    useEffect(() => {
        editorDataRef.current = editorData;
        onChangeRef.current = onChange;
    }, [editorData, onChange]);

    const initializeEditor = useCallback(() => {
        if (!window.ClassicEditor) return;

        // Destroy existing editor instance if it exists
        if (window.currentEditorInstance) {
            window.currentEditorInstance.destroy().catch(error => {
                console.error('Error destroying editor:', error);
            });
        }

        // Create new editor instance
        const editorElement = document.getElementById('ckeditor-content');
        if (editorElement) {
            window.ClassicEditor
                .create(editorElement, {
                    placeholder: placeholder,
                    toolbar: [
                        'heading', '|',
                        'bold', 'italic', 'underline', 'strikethrough', '|',
                        'bulletedList', 'numberedList', '|',
                        'outdent', 'indent', '|',
                        'link', 'blockQuote', '|',
                        'insertTable', '|',
                        'undo', 'redo'
                    ],
                    heading: {
                        options: [
                            { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
                            { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                            { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                            { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' }
                        ]
                    }
                })
                .then(editor => {
                    window.currentEditorInstance = editor;

                    // Set initial data
                    editor.setData(editorDataRef.current);

                    // Listen for data changes
                    editor.model.document.on('change:data', () => {
                        const newData = editor.getData();
                        setEditorData(newData);
                        if (onChangeRef.current) {
                            onChangeRef.current(newData);
                        }
                    });
                })
                .catch(error => {
                    console.error('Error initializing CKEditor:', error);
                });
        }
    }, [placeholder]);

    useEffect(() => {
        // Load CKEditor script dynamically
        const script = document.createElement('script');
        script.src = 'https://cdn.ckeditor.com/ckeditor5/39.0.0/classic/ckeditor.js';
        script.async = true;
        script.onload = () => {
            setIsEditorReady(true);
        };
        document.body.appendChild(script);

        return () => {
            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        };
    }, []);

    useEffect(() => {
        if (isEditorReady && window.ClassicEditor) {
            initializeEditor();
        }
    }, [initializeEditor, isEditorReady]);

    return (
        <div>
            <div 
                id="ckeditor-content" 
                style={{ minHeight: '300px' }}
            />
            {!isEditorReady && (
                <div className="form-control" style={{ minHeight: '300px' }}>
                    <textarea
                        className="form-control"
                        value={editorData}
                        onChange={(e) => {
                            setEditorData(e.target.value);
                            if (onChange) {
                                onChange(e.target.value);
                            }
                        }}
                        placeholder={placeholder}
                        style={{ minHeight: '280px', border: 'none', resize: 'none' }}
                    />
                </div>
            )}
        </div>
    );
};

export default CKEditor;
