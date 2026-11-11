const DocLink = ({ href, label }) => {
  return (
    <a
      href={href}
      download
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-[13px] xl:text-[14px] text-[#71829A] 
                 hover:text-black transition-colors group"
    >
      {/* icon */}
      <svg
        className="w-4 h-4 text-[#71829A] group-hover:text-black transition-colors"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M6 2h9l5 5v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5L14 3.5zM8 12h8v2H8v-2zm0 4h8v2H8v-2z" />
      </svg>

      <span className="underline-offset-2 group-hover:underline">
        {label}
      </span>
    </a>
  )
}

export default DocLink