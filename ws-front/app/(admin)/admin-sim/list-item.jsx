"use client"
import { MoreVertical, Pencil, Trash } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { TableCell, TableRow } from '@/components/ui/table'

const ListItem = ({ remove, setRemove, simtype, setEditId, setEdit, edit }) => {
  return (
    <TableRow>
      <TableCell className="font-medium">{simtype?.name}</TableCell>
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
            <PopoverContent className="px-0 py-2 w-48">
              <div
                className="flex items-center hover:bg-secondary transition py-2 px-4 space-x-2 text-sm"
                role="button"
                onClick={() => {
                  setEdit(!edit)
                  setEditId(simtype.id)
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
                  setEditId(simtype.id)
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