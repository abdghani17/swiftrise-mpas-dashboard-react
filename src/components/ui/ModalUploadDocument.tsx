import { Button, LoadingOverlay, Modal } from "@/components/ui";
import { CloudArrowUpIcon, DocumentIcon, XMarkIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";

interface UploadDocumentProps {
    id?: string; // ID untuk penanda unik component
    selectedFile: File | null;
    onFileChange: (file: File | null) => void;
    maxFileSize?: number; // dalam bytes
    acceptedTypes?: string; // e.g., ".csv,.txt,.xlsx"
    acceptedTypesLabel?: string; // e.g., ".csv, .xlsx (max 5MB)"
    delimiter?: string; // untuk CSV
    title?: string;
    subtitle?: string;
    className?: string;
    height?: string;
    disabled?: boolean;
    multiple?: boolean;
    showFileInfo?: boolean;
    showRemoveButton?: boolean;

    // Modal props - jika ingin menggunakan sebagai modal
    asModal?: boolean;
    open?: boolean;
    onClose?: () => void;
    onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
    loading?: boolean;
    modalTitle?: string;
    submitButtonText?: string;
    cancelButtonText?: string;
    modalWidthClass?: string;
    additionalContent?: React.ReactNode;
    showButtons?: boolean;
    disableSubmit?: boolean; // NEW: Optional prop untuk disable submit button
}

const ModalUploadDocument: React.FC<UploadDocumentProps> = ({
    id, // ID untuk penanda unik
    selectedFile,
    onFileChange,
    maxFileSize = 50 * 1024, // Default 50KB
    acceptedTypes = ".csv,.txt",
    acceptedTypesLabel = ".csv (max 50KB)",
    delimiter,
    title = "Click to upload",
    subtitle,
    className = "",
    height = "h-64",
    disabled = false,
    multiple = false,
    showFileInfo = true,
    showRemoveButton = true,

    // Modal props
    asModal = false,
    open = false,
    onClose,
    onSubmit,
    loading = false,
    modalTitle = "Upload Document",
    submitButtonText = "Upload",
    cancelButtonText = "Cancel",
    modalWidthClass = "w-full sm:max-w-md md:max-w-lg lg:max-w-xl",
    additionalContent,
    showButtons = true,
    disableSubmit = false, // NEW: Default false
}) => {
    const [fileError, setFileError] = useState<string | null>(null);

    // Generate unique input ID menggunakan component id
    const inputId = id ? `upload-file-input-${id}` : "upload-file-input";

    const handleFileChange = (file: File) => {
        if (file.size > maxFileSize) {
            const maxSizeMB = maxFileSize >= 1024 * 1024 ? `${(maxFileSize / (1024 * 1024)).toFixed(1)}MB` : `${(maxFileSize / 1024).toFixed(0)}KB`;
            setFileError(`File too large. Max size is ${maxSizeMB}.`);
            onFileChange(null);
        } else {
            setFileError(null);
            onFileChange(file);
        }
    };

    const handleRemoveFile = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        onFileChange(null);
        setFileError(null);

        // Reset input file dengan ID yang benar
        const fileInput = document.getElementById(inputId) as HTMLInputElement;
        if (fileInput) {
            fileInput.value = "";
        }
    };

    const handleModalClose = () => {
        // Reset file ketika modal ditutup
        onFileChange(null);
        setFileError(null);
        const fileInput = document.getElementById(inputId) as HTMLInputElement;
        if (fileInput) {
            fileInput.value = "";
        }
        onClose?.();
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes >= 1024 * 1024) {
            return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
        }
        return `${(bytes / 1024).toFixed(2)} KB`;
    };

    // NEW: Calculate if submit should be disabled
    const isSubmitDisabled = !selectedFile || loading || disabled || Boolean(fileError) || disableSubmit;

    // Upload area component
    const UploadArea = () => (
        <div className={`w-full ${className}`} data-component-id={id}>
            <label
                htmlFor={inputId}
                className={`flex ${height} w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-white p-6 transition-all duration-200 ease-in-out hover:border-blue-400 hover:bg-blue-50 ${disabled ? "cursor-not-allowed opacity-50" : ""} `}
            >
                <CloudArrowUpIcon className="mb-4 h-12 w-12 text-blue-500" />
                <p className="text-base font-medium text-gray-700">{title}</p>
                <p className="text-sm text-gray-400">Accepted: {acceptedTypesLabel}</p>
                {delimiter && <p className="text-xs text-gray-400">Delimiter: {delimiter}</p>}
                {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}

                <input
                    id={inputId} // Unique ID per component
                    type="file"
                    accept={acceptedTypes}
                    multiple={multiple}
                    className="hidden"
                    disabled={disabled || loading}
                    data-component-id={id} // Data attribute untuk referensi
                    onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                            handleFileChange(file);
                        }
                    }}
                />

                {selectedFile && showFileInfo && (
                    <div className="mx-auto mt-5 flex w-fit items-center justify-center space-x-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
                        <DocumentIcon className="h-6 w-6 text-blue-600" />
                        <div className="flex flex-col">
                            <p className="max-w-[150px] truncate text-sm font-medium text-blue-700">{selectedFile.name}</p>
                            <p className="text-xs text-blue-500">({formatFileSize(selectedFile.size)})</p>
                            {/* Show component ID jika ada */}
                            {id && <p className="text-xs text-gray-400">ID: {id}</p>}
                        </div>
                        {showRemoveButton && (
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleRemoveFile}
                                className="items-center justify-center border-none shadow-none hover:text-blue-500"
                                title={`Remove file from component ${id}`}
                            >
                                <XMarkIcon className="size-4 text-blue-500" />
                            </Button>
                        )}
                    </div>
                )}

                {fileError && <p className="mt-4 text-sm font-medium text-red-600">{fileError}</p>}
            </label>
        </div>
    );

    // Jika digunakan sebagai modal
    if (asModal) {
        return (
            <Modal open={open} onClose={handleModalClose} title={`${modalTitle}`} widthClass={modalWidthClass}>
                <form onSubmit={onSubmit} className="space-y-6">
                    <UploadArea />

                    {additionalContent}

                    {showButtons && (
                        <div className="flex justify-end gap-3">
                            <Button type="button" variant="secondary" onClick={handleModalClose} className="border-none" disabled={loading}>
                                {cancelButtonText}
                            </Button>
                            {/* UPDATED: Use calculated isSubmitDisabled */}
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={isSubmitDisabled}
                                className={`${isSubmitDisabled ? "cursor-not-allowed opacity-50" : ""}`}
                            >
                                {loading ? "Processing..." : submitButtonText}
                            </Button>
                        </div>
                    )}
                    {loading && <LoadingOverlay />}
                </form>
            </Modal>
        );
    }

    // Jika digunakan standalone
    return <UploadArea />;
};

export default ModalUploadDocument;
