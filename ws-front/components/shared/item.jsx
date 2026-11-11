const Item = ({ icon: Icon, label }) => {
    return (
        <div className='flex items-center transition hover:bg-secondary rounded-full px-4 py-2 cursor-pointer'>
            <Icon className='w-5 h-5' />
            <span className='pl-2 text-lg opacity-75 whitespace-nowrap'>{label}</span>
        </div>
    )
}

export default Item