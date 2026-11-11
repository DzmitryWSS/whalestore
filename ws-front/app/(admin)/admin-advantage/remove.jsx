"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { $axiosAdmin } from "@/http/axios"
import { useState } from "react"
import { toast } from "sonner"

export function RemoveInfo({ remove, setRemove, getData, id }) {
  const [loading, setLoading] = useState(false)

  const onRemove = async () => {
    setLoading(true)

    const promise = $axiosAdmin
      .delete(`/info/${id}`)
      .then(() => {
        toast.success("Информация успешно удалена")
        setRemove(false)
        getData()
      })
      .catch(() => {
        toast.error("Не удалось удалить информацию")
      })
      .finally(() => setLoading(false))

    toast.promise(promise, {
      loading: "Удаление...",
    })
  }

  return (
    <Sheet open={remove} onOpenChange={setRemove}>
      <SheetContent className="w-full sm:min-w-[30%] px-4 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Удалить информацию</SheetTitle>
        </SheetHeader>
        <div className="space-y-6 mt-6">
          <p>Вы уверены, что хотите удалить эту информацию?</p>
          <div className="flex gap-4">
            <Button onClick={() => setRemove(false)} disabled={loading} variant="outline">
              Отменить
            </Button>
            <Button onClick={onRemove} disabled={loading} variant="destructive">
              {loading ? "Удаление..." : "Удалить"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}