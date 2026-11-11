"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Move } from "lucide-react";
import { NEXT_PUBLIC_URL } from "@/http/axios";
import CustomImage from "@/components/shared/image";
import { styles } from "@/components/helpers/helpers";

export default function ImageGallery({ images = [] }) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [visibleStart, setVisibleStart] = useState(0);
    const visibleCount = 4;
    const [isScrolling, setIsScrolling] = useState(false);
    const [isView, setIsView] = useState(false);
    
    // Zoom va drag uchun yangi state'lar
    const [zoomLevel, setZoomLevel] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const imageRef = useRef(null);
    const modalImageRef = useRef(null);

    useEffect(() => {
        if (!images || images.length === 0) {
            setSelectedIndex(0);
            setVisibleStart(0);
        }
    }, [images]);

    useEffect(() => {
        if (images && images.length > 0) {
            setVisibleStart(Math.max(0, Math.min(selectedIndex - 2, images.length - visibleCount)));
        }
    }, [selectedIndex, images]);

    // Zoom modalni ochganda reset
    useEffect(() => {
        if (isView) {
            setZoomLevel(1);
            setPosition({ x: 0, y: 0 });
        }
    }, [isView]);

    const handleScroll = (event) => {
        if (isScrolling || !images || images.length === 0) return;
        
        setIsScrolling(true);
        setTimeout(() => setIsScrolling(false), 150);

        if (event.deltaY > 0) {
            setSelectedIndex((prevIndex) => (prevIndex < images.length - 1 ? prevIndex + 1 : prevIndex));
        } else {
            setSelectedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : prevIndex));
        }
    };

    // Zoom funksiyalari
    const handleZoomIn = () => {
        setZoomLevel(prev => Math.min(prev + 0.5, 3));
    };

    const handleZoomOut = () => {
        setZoomLevel(prev => Math.max(prev - 0.5, 1));
        if (zoomLevel <= 1) {
            setPosition({ x: 0, y: 0 });
        }
    };

    const handleResetZoom = () => {
        setZoomLevel(1);
        setPosition({ x: 0, y: 0 });
    };

    // Drag funksiyalari
    const handleMouseDown = (e) => {
        if (zoomLevel > 1) {
            setIsDragging(true);
            setDragStart({
                x: e.clientX - position.x,
                y: e.clientY - position.y
            });
        }
    };

    const handleMouseMove = (e) => {
        if (isDragging && zoomLevel > 1) {
            const newX = e.clientX - dragStart.x;
            const newY = e.clientY - dragStart.y;
            
            // Cheklovlar - rasm chegarasidan chiqib ketmasligi uchun
            const maxX = (zoomLevel - 1) * 100;
            const maxY = (zoomLevel - 1) * 100;
            
            setPosition({
                x: Math.max(-maxX, Math.min(maxX, newX)),
                y: Math.max(-maxY, Math.min(maxY, newY))
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // Touch events uchun
    const handleTouchStart = (e) => {
        if (zoomLevel > 1) {
            const touch = e.touches[0];
            setIsDragging(true);
            setDragStart({
                x: touch.clientX - position.x,
                y: touch.clientY - position.y
            });
        }
    };

    const handleTouchMove = (e) => {
        if (isDragging && zoomLevel > 1) {
            const touch = e.touches[0];
            const newX = touch.clientX - dragStart.x;
            const newY = touch.clientY - dragStart.y;
            
            const maxX = (zoomLevel - 1) * 100;
            const maxY = (zoomLevel - 1) * 100;
            
            setPosition({
                x: Math.max(-maxX, Math.min(maxX, newX)),
                y: Math.max(-maxY, Math.min(maxY, newY))
            });
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isView) {
                switch(e.key) {
                    case 'Escape':
                        setIsView(false);
                        break;
                    case '+':
                    case '=':
                        handleZoomIn();
                        break;
                    case '-':
                        handleZoomOut();
                        break;
                    case '0':
                        handleResetZoom();
                        break;
                    case 'ArrowLeft':
                        setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
                        break;
                    case 'ArrowRight':
                        setSelectedIndex(prev => prev < images.length - 1 ? prev + 1 : prev);
                        break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isView, images.length]);

    if (!images || images.length === 0) {
        return (
            <div className="w-full flex items-center bg-white justify-center">
                <div className="flex gap-[7px] w-full flex-col">
                    <div className="w-full h-[364px] md:h-[490px] flex items-center justify-center relative border shadow-sm rounded-[15px] border-[#F5F5F5] bg-gray-100">
                        <div className="text-gray-400 text-lg">Нет изображений</div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="w-full flex items-center bg-white justify-center">
                <div className="flex gap-[7px] w-full flex-col">
                    {/* Asosiy rasm - zoom uchun wrapper */}
                    <div
                        className="w-full h-[364px] md:h-[490px] flex items-center justify-center relative cursor-zoom-in bg-white border shadow-sm rounded-[15px] border-[#F5F5F5] overflow-hidden"
                        onWheel={handleScroll}
                        onClick={() => setIsView(true)}
                    >
                        {images[selectedIndex] && (
                            <div className="relative w-full h-full">
                                <CustomImage
                                    image={`${NEXT_PUBLIC_URL}/${images[selectedIndex].path}`}
                                    alt={`Product image ${selectedIndex + 1}`}
                                    fill
                                    className="w-full h-full object-contain rounded-[10px] xl:rounded-[15px] py-2 xl:py-4 transition-transform duration-200"
                                    priority
                                />
                                
                                {/* Zoom icon */}
                                <div className="absolute bottom-4 right-4 bg-black/50 text-white p-2 rounded-full cursor-pointer hover:bg-black/70 transition-all">
                                    <ZoomIn size={20} />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Thumbnail rasmlar */}
                    <div className="flex w-fit mx-auto md:min-w-[107px] items-center space-y-2 relative">
                        {images.length > 4 && (
                            <button 
                                onClick={() => setVisibleStart((prev) => Math.max(0, prev - 1))}
                                disabled={visibleStart === 0}
                                className={`${styles.active} h-[81px] sm:h-6 w-[22px] sm:w-[81px] md:w-full text-black flex items-center justify-center hover:bg-[#f5f5f5] disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                <ChevronUp size={20} className="md:block hidden" />
                                <ChevronLeft size={20} className="md:hidden" />
                            </button>
                        )}
                        
                        <div className={`flex gap-[5px] sm:gap-2 overflow-hidden sm:w-full items-center justify-center`}>
                            {images.slice(visibleStart, visibleStart + visibleCount).map((img, index) => (
                                <div
                                    key={img.id || index}
                                    className={`shadow-xs md:w-full flex items-center justify-center w-[68px] px-1`}
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => setSelectedIndex(visibleStart + index)}
                                        className={`cursor-pointer bg-white rounded-[10px] border-2 ${selectedIndex === visibleStart + index ? 'border-blue-500' : 'border-transparent'} rounded-md`}
                                    >
                                        <img
                                            src={`${NEXT_PUBLIC_URL}/${img.path}`}
                                            alt={`Thumbnail ${visibleStart + index + 1}`}
                                            className={`w-[53px] h-[60px] md:w-[65px] md:h-[74px] xl:w-[100px] xl:h-[100px] object-contain p-1 rounded`}
                                        />
                                    </motion.div>
                                </div>
                            ))}
                        </div>
                        
                        {images.length > 4 && (
                            <button 
                                onClick={() => setVisibleStart((prev) => Math.min(images.length - visibleCount, prev + 1))}
                                disabled={visibleStart >= images.length - visibleCount}
                                className={`${styles.active} h-[81px] sm:h-6 w-[22px] sm:w-[81px] md:w-full text-black flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                <ChevronDown size={20} className="md:block hidden" />
                                <ChevronRight size={20} className="md:hidden" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Full Screen Modal */}
            <AnimatePresence>
                {isView && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
                        onClick={(e) => e.target === e.currentTarget && setIsView(false)}
                    >
                        <div className="relative w-full h-full flex flex-col">
                            {/* Header controls */}
                            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setIsView(false)}
                                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
                                    >
                                        <X size={24} />
                                    </button>
                                    <span className="text-white text-sm md:text-base">
                                        {selectedIndex + 1} / {images.length}
                                    </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleZoomOut}
                                        disabled={zoomLevel <= 1}
                                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        title="Уменьшить (Клавиша -)"
                                    >
                                        <ZoomOut size={24} />
                                    </button>
                                    
                                    <span className="text-white text-sm px-2">
                                        {Math.round(zoomLevel * 100)}%
                                    </span>
                                    
                                    <button
                                        onClick={handleZoomIn}
                                        disabled={zoomLevel >= 3}
                                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        title="Увеличить (Клавиша +)"
                                    >
                                        <ZoomIn size={24} />
                                    </button>
                                    
                                    <button
                                        onClick={handleResetZoom}
                                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
                                        title="Сбросить масштаб (Клавиша 0)"
                                    >
                                        <Move size={24} />
                                    </button>
                                </div>
                            </div>

                            {/* Main image with zoom */}
                            <div 
                                className="flex-1 flex items-center justify-center overflow-hidden relative"
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onMouseLeave={handleMouseUp}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleMouseUp}
                            >
                                <div className="relative w-full h-full flex items-center justify-center">
                                    <motion.img
                                        ref={modalImageRef}
                                        src={`${NEXT_PUBLIC_URL}/${images[selectedIndex]?.path}`}
                                        alt={`Full screen image ${selectedIndex + 1}`}
                                        className="max-w-full max-h-full object-contain select-none"
                                        style={{
                                            transform: `scale(${zoomLevel}) translate(${position.x}px, ${position.y}px)`,
                                            cursor: zoomLevel > 1 ? 'grab' : 'default',
                                            transition: isDragging ? 'none' : 'transform 0.2s ease'
                                        }}
                                        onMouseDown={handleMouseDown}
                                        onTouchStart={handleTouchStart}
                                        draggable="false"
                                    />
                                    
                                    {/* Zoom hint */}
                                    {zoomLevel > 1 && !isDragging && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm"
                                        >
                                            Перетащите для просмотра деталей
                                        </motion.div>
                                    )}
                                </div>
                            </div>

                            {/* Navigation arrows */}
                            {selectedIndex > 0 && (
                                <button
                                    onClick={() => setSelectedIndex(prev => prev - 1)}
                                    className="absolute left-4 top-1/2 transform -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
                                >
                                    <ChevronLeft size={32} />
                                </button>
                            )}
                            
                            {selectedIndex < images.length - 1 && (
                                <button
                                    onClick={() => setSelectedIndex(prev => prev + 1)}
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
                                >
                                    <ChevronRight size={32} />
                                </button>
                            )}

                            {/* Thumbnail strip */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
                                <div className="flex justify-center gap-2 overflow-x-auto py-2">
                                    {images.map((img, index) => (
                                        <button
                                            key={img.id || index}
                                            onClick={() => setSelectedIndex(index)}
                                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${selectedIndex === index ? 'border-white' : 'border-transparent'}`}
                                        >
                                            <img
                                                src={`${NEXT_PUBLIC_URL}/${img.path}`}
                                                alt={`Thumb ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Keyboard shortcuts hint */}
                            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-lg text-sm text-center hidden md:block">
                                <p>Используйте ← → для навигации, + - для масштаба, 0 для сброса, ESC для выхода</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}