import React from 'react'
import { styles } from '../helpers/helpers'

const CartIcon = () => {
    return (
        <div className={`min-w-[60px] h-[60px] group rounded-[15px] bg-[#106FFF] ${styles.active} flex items-center justify-center transition-all duration-300 ease-linear`}>
            <svg width={57} height={57} viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g filter="url(#filter0_f_28_96528)">
                    <path d="M18.5157 18.5C23.0593 18.5 11.8765 20.261 15.0894 22.1364C18.3022 24.0117 15.0894 24.5751 15.0894 27.2273C15.0894 29.8794 33.8424 33.6957 30.6296 35.5711C27.4168 37.4464 23.0593 38.5 18.5157 38.5L15.0894 38.5L15.0894 42.5L18.5157 42.5C24.8767 42.5 30.9772 41.025 35.4752 38.3995C39.9731 35.774 42.5 32.213 42.5 28.5C42.5 24.787 39.9731 21.226 35.4752 18.6005C30.9772 15.975 24.8767 14.5 18.5157 14.5L15.0894 14.5L15.0894 18.5L18.5157 18.5Z" stroke="#106FFF" className='fill-[#71829A] group-hover:fill-[#FF0B66] transition-colors duration-300' />
                </g>
                <path d="M23.25 22.375C23.25 21.2147 23.7109 20.1019 24.5314 19.2814C25.3519 18.4609 26.4647 18 27.625 18C28.7853 18 29.8981 18.4609 30.7186 19.2814C31.5391 20.1019 32 21.2147 32 22.375V23.25H33.75V22.375C33.75 20.7505 33.1047 19.1926 31.956 18.044C30.8074 16.8953 29.2495 16.25 27.625 16.25C26.0005 16.25 24.4426 16.8953 23.294 18.044C22.1453 19.1926 21.5 20.7505 21.5 22.375V23.25H23.25V22.375Z" className='stroke-[#71829A] group-hover:stroke-[#FF0B66] transition-colors duration-300' strokeWidth={2} />
                <foreignObject x="12.25" y="17.5" width="30.3396" height="29.5"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_28_96528_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_28_96528)" data-figma-bg-blur-radius={4}>
                    <path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" fill="url(#paint0_linear_28_96528)" shapeRendering="crispEdges" />
                    <path d="M20.2354 22H34.6025C35.1251 22.0003 35.6292 22.1934 36.0186 22.542C36.4079 22.8906 36.655 23.3703 36.7129 23.8896L38.0762 36.1396C38.1093 36.4367 38.0793 36.7377 37.9883 37.0225C37.8972 37.3071 37.7472 37.5693 37.5479 37.792C37.3486 38.0147 37.1049 38.1935 36.832 38.3154C36.5591 38.4374 36.2628 38.5 35.9639 38.5H18.874C18.5752 38.4998 18.2796 38.4365 18.0068 38.3145C17.7342 38.1924 17.4901 38.0146 17.291 37.792C17.0919 37.5693 16.9416 37.307 16.8506 37.0225C16.7596 36.7378 16.7296 36.4366 16.7627 36.1396L18.123 23.8896C18.181 23.3701 18.4278 22.8896 18.8174 22.541C19.2071 22.1923 19.7124 21.9999 20.2354 22Z" stroke="url(#paint1_linear_28_96528)" shapeRendering="crispEdges" />
                </g>
                <g filter="url(#filter2_di_28_96528)">
                    <circle cx="23.25" cy="26.75" r="1.75" fill="url(#paint2_linear_28_96528)" shapeRendering="crispEdges" />
                </g>
                <g filter="url(#filter3_di_28_96528)">
                    <circle cx={32} cy="26.75" r="1.75" fill="url(#paint3_linear_28_96528)" shapeRendering="crispEdges" />
                </g>
                <defs>
                    <filter id="filter0_f_28_96528" x={0} y={0} width={57} height={57} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                        <feGaussianBlur stdDeviation={7} result="effect1_foregroundBlur_28_96528" />
                    </filter>
                    <filter id="filter1_d_28_96528" x="12.25" y="17.5" width="30.3396" height="29.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                        <feOffset dy={4} />
                        <feGaussianBlur stdDeviation={2} />
                        <feComposite in2="hardAlpha" operator="out" />
                        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_28_96528" />
                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_28_96528" result="shape" />
                    </filter>
                    <clipPath id="bgblur_0_28_96528_clip_path" transform="translate(-12.25 -17.5)"><path d="M17.6259 23.8345C17.6974 23.1925 18.003 22.5994 18.4845 22.1687C18.9659 21.738 19.5892 21.4999 20.2351 21.5H34.6026C35.2483 21.5003 35.8712 21.7386 36.3522 22.1693C36.8332 22.6 37.1387 23.1928 37.2101 23.8345L38.5734 36.0845C38.6142 36.4515 38.5772 36.823 38.4647 37.1747C38.3522 37.5264 38.1668 37.8504 37.9205 38.1256C37.6743 38.4007 37.3727 38.6208 37.0356 38.7715C36.6985 38.9222 36.3334 39.0001 35.9641 39H18.8736C18.5045 38.9998 18.1396 38.9218 17.8027 38.771C17.4658 38.6202 17.1644 38.4001 16.9184 38.1249C16.6723 37.8498 16.487 37.5259 16.3746 37.1743C16.2623 36.8227 16.2253 36.4513 16.2661 36.0845L17.6259 23.8345Z" />
                    </clipPath><filter id="filter2_di_28_96528" x={20} y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                        <feOffset dy={1} />
                        <feGaussianBlur stdDeviation="0.75" />
                        <feComposite in2="hardAlpha" operator="out" />
                        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_28_96528" />
                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_28_96528" result="shape" />
                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                        <feOffset dy={8} />
                        <feGaussianBlur stdDeviation={2} />
                        <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                        <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                        <feBlend mode="normal" in2="shape" result="effect2_innerShadow_28_96528" />
                    </filter>
                    <filter id="filter3_di_28_96528" x="28.75" y="24.5" width="6.5" height="6.5" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                        <feFlood floodOpacity={0} result="BackgroundImageFix" />
                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                        <feOffset dy={1} />
                        <feGaussianBlur stdDeviation="0.75" />
                        <feComposite in2="hardAlpha" operator="out" />
                        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_28_96528" />
                        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_28_96528" result="shape" />
                        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                        <feOffset dy={8} />
                        <feGaussianBlur stdDeviation={2} />
                        <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
                        <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
                        <feBlend mode="normal" in2="shape" result="effect2_innerShadow_28_96528" />
                    </filter>
                    <linearGradient id="paint0_linear_28_96528" x1="12.8991" y1="40.75" x2="32.6488" y2="16.6347" gradientUnits="userSpaceOnUse">
                        <stop stopColor="white" stopOpacity="0.2" />
                        <stop offset={1} stopColor="white" stopOpacity="0.5" />
                    </linearGradient>
                    <linearGradient id="paint1_linear_28_96528" x1="36.3556" y1="40.75" x2="21.6814" y2="18.3754" gradientUnits="userSpaceOnUse">
                        <stop stopColor="white" stopOpacity={0} />
                        <stop offset={1} stopColor="white" />
                    </linearGradient>
                    <linearGradient id="paint2_linear_28_96528" x1="20.975" y1="28.85" x2={25} y2={25} gradientUnits="userSpaceOnUse">
                        <stop stopColor="white" stopOpacity="0.2" />
                        <stop offset={1} stopColor="white" stopOpacity="0.5" />
                    </linearGradient>
                    <linearGradient id="paint3_linear_28_96528" x1="29.725" y1="28.85" x2="33.75" y2={25} gradientUnits="userSpaceOnUse">
                        <stop stopColor="white" stopOpacity="0.2" />
                        <stop offset={1} stopColor="white" stopOpacity="0.5" />
                    </linearGradient>
                </defs>
            </svg>


        </div>)
}

export default CartIcon