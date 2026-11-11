"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { X } from "lucide-react"

export function SortableImage({ id, file, onRemove }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition
    } = useSortable({ id })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    console.log(file)

    return (
        <div ref={setNodeRef} style={style} className="relative group border rounded-lg overflow-hidden">
            <img
                src={
                    file?.file instanceof File
                        ? URL.createObjectURL(file.file)
                        : file?.path || file?.url || ""
                }
                className="w-full h-24 object-contain cursor-move"
                {...attributes}
                {...listeners}
            />


            <button
                type="button"
                onClick={onRemove}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition"
            >
                <X className="w-3 h-3" />
            </button>
        </div>
    )
}
