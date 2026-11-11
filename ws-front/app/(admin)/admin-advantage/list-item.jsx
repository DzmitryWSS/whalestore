"use client"
import { MoreVertical, Pencil, Trash } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { TableCell, TableRow } from '@/components/ui/table'

const ListItem = ({ remove, setRemove, info, setEditId, setEdit, edit }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  return (
    <TableRow>
      <TableCell className="font-medium">{info?.name}</TableCell>
      <TableCell className="max-w-[300px] truncate">{info?.description}</TableCell>
      <TableCell>{formatDate(info?.createdAt)}</TableCell>
      <TableCell className="flex justify-end group items-center space-x-2">
        <div className="flex items-center space-x-1">
          <Popover>
            <PopoverTrigger className="flex justify-start" asChild>
              <div
                role="button"
                className="p-2 hover:bg-secondary rounded-full transition"
              >
                <MoreVertical className="w-4 h-4" />
              </div>
            </PopoverTrigger>
            <PopoverContent className="px-0 py-2 w-40">
              <div
                className="flex items-center hover:bg-secondary transition py-2 px-4 space-x-2 text-sm"
                role="button"
                onClick={() => {
                  setEdit(!edit)
                  setEditId(info.id)
                }}
              >
                <Pencil className="w-4 h-4" />
                <span>Редактировать</span>
              </div>

              <Separator />

              <div
                className="flex items-center hover:bg-secondary transition py-2 px-4 space-x-2 text-sm"
                role="button"
                onClick={() => {
                  setRemove(!remove)
                  setEditId(info.id)
                }}
              >
                <Trash className="w-4 h-4" />
                <span>Удалить</span>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </TableCell>
    </TableRow>
  )
}

export default ListItem