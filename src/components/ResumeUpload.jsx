import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle2 } from 'lucide-react';
import { apiUrl } from '../api/config';

const ResumeUpload = ({ onAnalysisComplete }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState('');
    const progressTimer = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0] || null;
        if (file) {
            setSelectedFile(file);
            setError('');
        }
    };

    const handleClick = () => {
        document.getElementById('resume-file-input')?.click();
    };

    const startUpload = async () => {
        if (!selectedFile) {
            setError('Please select a PDF or DOCX file.');
            return;
        }

        setError('');
        setIsUploading(true);
        setProgress(5);

        let current = 5;
        progressTimer.current = setInterval(() => {
            current = Math.min(current + Math.random() * 8, 90);
            setProgress(current);
        }, 250);

        try {
            const role = localStorage.getItem('nexusai.role') || 'professional';
            const formData = new FormData();
            formData.append('file', selectedFile);

            const response = await fetch(
                apiUrl(`/api/auto-match?role=${encodeURIComponent(role)}`),
                { method: 'POST', body: formData }
            );

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data?.detail || data?.error || 'Upload failed');
            }

            localStorage.setItem('nexusai.analysisStatus', 'complete');

            setProgress(100);
            setTimeout(() => onAnalysisComplete?.(), 600);
        } catch (err) {
            setError(err.message || 'Upload failed');
        } finally {
            if (progressTimer.current) {
                clearInterval(progressTimer.current);
                progressTimer.current = null;
            }
            setIsUploading(false);
        }
    };

    useEffect(() => {
        return () => {
            if (progressTimer.current) {
                clearInterval(progressTimer.current);
                progressTimer.current = null;
            }
        };
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xl w-full"
            >
                <h2 className="text-4xl font-bold mb-4">Upload Your Resume</h2>
                <p className="text-gray-400 mb-12">Drag and drop your PDF or DOCX file to let our AI analyze your profile.</p>

                <input
                    id="resume-file-input"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file) {
                            setSelectedFile(file);
                            setError('');
                        }
                    }}
                />

                <div
                    onClick={handleClick}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`
            relative group cursor-pointer
            border-2 border-dashed rounded-3xl p-12
            transition-all duration-300
            ${isDragOver
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-white/10 hover:border-blue-500/50 hover:bg-white/5 bg-surface/30'
                        }
          `}
                >
                    <AnimatePresence mode="wait">
                        {!isUploading ? (
                            <motion.div
                                key="upload-state"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center gap-6"
                            >
                                <div className="w-20 h-20 rounded-full bg-surface border border-white/10 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                    <UploadCloud size={40} className="text-blue-400" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-lg font-medium text-white">Click or drag file to upload</p>
                                    <p className="text-sm text-gray-500">
                                        {selectedFile ? selectedFile.name : 'PDF, DOCX (Max 10MB)'}
                                    </p>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="processing-state"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center gap-6"
                            >
                                <div className="relative w-24 h-24">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle
                                            cx="48"
                                            cy="48"
                                            r="40"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                            fill="transparent"
                                            className="text-surface"
                                        />
                                        <circle
                                            cx="48"
                                            cy="48"
                                            r="40"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                            fill="transparent"
                                            strokeDasharray={251.2}
                                            strokeDashoffset={251.2 - (251.2 * progress) / 100}
                                            className="text-blue-500 transition-all duration-300 ease-out"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        {progress === 100 ? (
                                            <CheckCircle2 className="text-emerald-500" size={32} />
                                        ) : (
                                            <span className="text-sm font-bold">{Math.round(progress)}%</span>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-medium mb-1">
                                        {progress === 100 ? 'Analysis Complete' : 'NEXUSAI is decoding your potential'}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        {progress < 30 ? 'Parsing document structure...' :
                                            progress < 60 ? 'Extracting skills and experience...' :
                                                progress < 90 ? 'Matching with market trends...' :
                                                    'Finalizing results...'}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

                <motion.button
                    onClick={startUpload}
                    disabled={isUploading || !selectedFile}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="mt-6 px-6 py-3 bg-gradient-primary text-white font-semibold rounded-xl shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {isUploading ? 'Uploading...' : 'Analyze Resume'}
                </motion.button>
            </motion.div>
        </div>
    );
};

export default ResumeUpload;
