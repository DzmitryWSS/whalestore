"use client"
import React from 'react'
import { styles } from '../helpers/helpers'
import { useCatalogModal } from '../store/use-catalog-modal'

const CatalogDropdown = () => {
    const { setOpen, open } = useCatalogModal()
    return ( 
        <>
            <div onClick={() => setOpen(!open)} className={`bg-[#106FFF] min-w-[149px] h-[60px] rounded-[15px] ${styles.active} flex items-center group`}>
                <svg className='w-[71px] h-[60px]' viewBox="0 0 71 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g filter="url(#filter0_f_32_1078)">
                        <path d="M37.2588 24.7017L46.0641 31.7894C46.2535 31.9419 46.4089 32.1486 46.5163 32.391C46.6238 32.6335 46.68 32.9042 46.68 33.1792C46.68 33.4541 46.6238 33.7249 46.5163 33.9673C46.4089 34.2098 46.2535 34.4164 46.0641 34.569L37.2588 41.6583C36.6906 42.1159 36.0229 42.36 35.34 42.36C34.6571 42.36 33.9894 42.1159 33.4212 41.6583L24.6159 34.569C24.4265 34.4164 24.2711 34.2098 24.1637 33.9673C24.0562 33.7249 24 33.4541 24 33.1792C24 32.9042 24.0562 32.6335 24.1637 32.391C24.2711 32.1486 24.4265 31.9419 24.6159 31.7894L33.4212 24.7017C33.9894 24.2441 34.6571 24 35.34 24C36.0229 24 36.6906 24.2441 37.2588 24.7017Z" className='fill-[#71829A] group-hover:fill-[#FF0B66] transition-colors duration-300' />
                    </g>
                    <foreignObject x="18.92" y="20.72" width={32} height="28.3199"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_0_32_1078_clip_path)', height: '100%', width: '100%' }} /></foreignObject><g filter="url(#filter1_d_32_1078)" data-figma-bg-blur-radius={4}>
                        <path d="M36.9505 25.3437L46.2683 31.6438C46.4688 31.7794 46.6332 31.9631 46.7469 32.1787C46.8606 32.3942 46.92 32.6348 46.92 32.8792C46.92 33.1237 46.8606 33.3643 46.7469 33.5798C46.6332 33.7953 46.4688 33.979 46.2683 34.1146L36.9505 40.4163C36.3492 40.823 35.6427 41.04 34.92 41.04C34.1974 41.04 33.4909 40.823 32.8896 40.4163L23.5718 34.1146C23.3713 33.979 23.2069 33.7953 23.0932 33.5798C22.9795 33.3643 22.92 33.1237 22.92 32.8792C22.92 32.6348 22.9795 32.3942 23.0932 32.1787C23.2069 31.9631 23.3713 31.7794 23.5718 31.6438L32.8896 25.3437C33.4909 24.937 34.1974 24.72 34.92 24.72C35.6427 24.72 36.3492 24.937 36.9505 25.3437Z" className='fill-[#71829A] group-hover:fill-[#FF0B66] transition-all duration-1000' />
                    </g>
                    <foreignObject x="18.92" y="14.96" width={32} height="28.3199">
                        <div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: 'blur(2px)', clipPath: 'url(#bgblur_1_32_1078_clip_path)', height: '100%', width: '100%' }} />
                    </foreignObject><g filter="url(#filter2_d_32_1078)" data-figma-bg-blur-radius={4}>
                        <path d="M36.9505 19.5837L46.2683 25.8838C46.4688 26.0194 46.6332 26.2031 46.7469 26.4186C46.8606 26.6342 46.92 26.8748 46.92 27.1192C46.92 27.3636 46.8606 27.6043 46.7469 27.8198C46.6332 28.0353 46.4688 28.219 46.2683 28.3546L36.9505 34.6563C36.3492 35.0629 35.6427 35.28 34.92 35.28C34.1974 35.28 33.4909 35.0629 32.8896 34.6563L23.5718 28.3546C23.3713 28.219 23.2069 28.0353 23.0932 27.8198C22.9795 27.6043 22.92 27.3636 22.92 27.1192C22.92 26.8748 22.9795 26.6342 23.0932 26.4186C23.2069 26.2031 23.3713 26.0194 23.5718 25.8838L32.8896 19.5837C33.4909 19.177 34.1974 18.96 34.92 18.96C35.6427 18.96 36.3492 19.177 36.9505 19.5837Z" fill="url(#paint0_linear_32_1078)" shapeRendering="crispEdges" />
                        <path d="M34.92 19.46C35.5424 19.46 36.1511 19.6471 36.67 19.998L45.9884 26.2979C46.1203 26.3871 46.2292 26.5091 46.3048 26.6523C46.3803 26.7956 46.42 26.9559 46.42 27.1191C46.42 27.2825 46.3804 27.4436 46.3048 27.5869C46.2292 27.7301 46.1202 27.8513 45.9884 27.9404L36.67 34.2422C36.1512 34.5931 35.5423 34.7803 34.92 34.7803C34.2978 34.7803 33.6889 34.5931 33.17 34.2422L23.8517 27.9404C23.7199 27.8513 23.6109 27.7301 23.5353 27.5869C23.4596 27.4436 23.42 27.2825 23.42 27.1191C23.4201 26.9559 23.4598 26.7956 23.5353 26.6523C23.6109 26.5091 23.7198 26.3871 23.8517 26.2979L33.17 19.998C33.689 19.6471 34.2977 19.46 34.92 19.46Z" stroke="url(#paint1_linear_32_1078)" shapeRendering="crispEdges" />
                    </g>
                    <defs>
                        <filter id="filter0_f_32_1078" x={0} y={0} width="70.6801" height="66.36" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                            <feGaussianBlur stdDeviation={12} result="effect1_foregroundBlur_32_1078" />
                        </filter>
                        <filter id="filter1_d_32_1078" x="18.92" y="20.72" width={32} height="28.3199" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_32_1078" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_32_1078" result="shape" />
                        </filter>
                        <clipPath id="bgblur_0_32_1078_clip_path" transform="translate(-18.92 -20.72)"><path d="M36.9505 25.3437L46.2683 31.6438C46.4688 31.7794 46.6332 31.9631 46.7469 32.1787C46.8606 32.3942 46.92 32.6348 46.92 32.8792C46.92 33.1237 46.8606 33.3643 46.7469 33.5798C46.6332 33.7953 46.4688 33.979 46.2683 34.1146L36.9505 40.4163C36.3492 40.823 35.6427 41.04 34.92 41.04C34.1974 41.04 33.4909 40.823 32.8896 40.4163L23.5718 34.1146C23.3713 33.979 23.2069 33.7953 23.0932 33.5798C22.9795 33.3643 22.92 33.1237 22.92 32.8792C22.92 32.6348 22.9795 32.3942 23.0932 32.1787C23.2069 31.9631 23.3713 31.7794 23.5718 31.6438L32.8896 25.3437C33.4909 24.937 34.1974 24.72 34.92 24.72C35.6427 24.72 36.3492 24.937 36.9505 25.3437Z" />
                        </clipPath>
                        <filter id="filter2_d_32_1078" x="18.92" y="14.96" width={32} height="28.3199" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                            <feFlood floodOpacity={0} result="BackgroundImageFix" />
                            <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                            <feOffset dy={4} />
                            <feGaussianBlur stdDeviation={2} />
                            <feComposite in2="hardAlpha" operator="out" />
                            <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                            <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_32_1078" />
                            <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_32_1078" result="shape" />
                        </filter>
                        <clipPath id="bgblur_1_32_1078_clip_path" transform="translate(-18.92 -14.96)"><path d="M36.9505 19.5837L46.2683 25.8838C46.4688 26.0194 46.6332 26.2031 46.7469 26.4186C46.8606 26.6342 46.92 26.8748 46.92 27.1192C46.92 27.3636 46.8606 27.6043 46.7469 27.8198C46.6332 28.0353 46.4688 28.219 46.2683 28.3546L36.9505 34.6563C36.3492 35.0629 35.6427 35.28 34.92 35.28C34.1974 35.28 33.4909 35.0629 32.8896 34.6563L23.5718 28.3546C23.3713 28.219 23.2069 28.0353 23.0932 27.8198C22.9795 27.6043 22.92 27.3636 22.92 27.1192C22.92 26.8748 22.9795 26.6342 23.0932 26.4186C23.2069 26.2031 23.3713 26.0194 23.5718 25.8838L32.8896 19.5837C33.4909 19.177 34.1974 18.96 34.92 18.96C35.6427 18.96 36.3492 19.177 36.9505 19.5837Z" />
                        </clipPath><linearGradient id="paint0_linear_32_1078" x1="19.32" y1="36.912" x2="37.0636" y2="11.9529" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity="0.2" />
                            <stop offset={1} stopColor="white" stopOpacity="0.5" />
                        </linearGradient>
                        <linearGradient id="paint1_linear_32_1078" x1="44.52" y1="36.912" x2="31.6899" y2="14.3753" gradientUnits="userSpaceOnUse">
                            <stop stopColor="white" stopOpacity={0} />
                            <stop offset={1} stopColor="white" />
                        </linearGradient>
                    </defs>
                </svg>

                <p className='text-[14px] laptop:text-[16px] leading-[100%] relative -left-1.5 text-white select-none'>Каталог</p>
            </div>
        </>
    )
}

export default CatalogDropdown