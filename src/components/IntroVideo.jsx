import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play } from 'lucide-react';

const IntroVideo = ({ onComplete }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [showControls, setShowControls] = useState(true);
    const videoRef = useRef(null);

    useEffect(() => {
        // Auto-play when component mounts
        if (videoRef.current) {
            videoRef.current.play().catch(err => {
                console.log("Autoplay prevented:", err);
                // If autoplay is blocked, show play button
                setIsPlaying(false);
            });
            setIsPlaying(true);
        }
    }, []);

    const handleVideoEnd = () => {
        // Smooth transition to main app
        setTimeout(() => {
            onComplete();
        }, 500);
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !videoRef.current.muted;
            setIsMuted(!isMuted);
        }
    };

    const handleSkip = () => {
        onComplete();
    };

    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black flex items-center justify-center"
                onMouseMove={() => setShowControls(true)}
                onMouseLeave={() => setShowControls(false)}
            >
                {/* Video Element */}
                <video
                    ref={videoRef}
                    className="w-full h-full object-contain"
                    muted={isMuted}
                    playsInline
                    onEnded={handleVideoEnd}
                    onClick={handlePlayPause}
                >
                    <source src="/intro-video.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                </video>

                {/* Play Button Overlay (if not playing) */}
                {!isPlaying && (
                    <motion.button
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        onClick={handlePlayPause}
                        className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer group"
                    >
                        <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center group-hover:bg-white/30 group-hover:scale-110 transition-all duration-300">
                            <Play size={40} className="text-white ml-2" fill="white" />
                        </div>
                    </motion.button>
                )}

                {/* Controls Overlay */}
                <AnimatePresence>
                    {showControls && isPlaying && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="absolute bottom-8 left-0 right-0 flex items-center justify-between px-8"
                        >
                            {/* Mute/Unmute Button */}
                            <button
                                onClick={toggleMute}
                                className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300 group"
                            >
                                {isMuted ? (
                                    <VolumeX size={24} className="text-white" />
                                ) : (
                                    <Volume2 size={24} className="text-white" />
                                )}
                            </button>

                            {/* Skip Button */}
                            <button
                                onClick={handleSkip}
                                className="px-6 py-3 rounded-full bg-gradient-to-r from-primary-turquoise to-primary-teal text-white font-semibold hover:shadow-turquoise transition-all duration-300 transform hover:scale-105"
                            >
                                Skip Intro →
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </AnimatePresence>
    );
};

export default IntroVideo;
