"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { axiosClient } from "@/http/axios"

export default function ProductsExport() {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)

  // --- ЭКСПОРТ ---
  const handleExport = async () => {
    try {
      const response = await axiosClient.get("/filtr/export", { responseType: "blob" })
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "products.xlsx"
      a.click()
      toast.success("Экспорт успешно завершён ✅")
    } catch (error) {
      toast.error("Ошибка при экспорте ❌")
    }
  }

  // --- ИМПОРТ ---
  const handleImport = async () => {
    if (!file) return toast.error("Пожалуйста, выберите файл!")
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      await axiosClient.post("/filtr/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      toast.success("Импорт успешно выполнен ✅")
      setOpen(false)
    } catch (error) {
      toast.error("Ошибка при импорте ❌")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 grid xl:flex gap-4">
      <Button onClick={handleExport}>📤 Экспортировать в Excel</Button>

      <Button variant="secondary" onClick={() => setOpen(true)}>
        📥 Импортировать из Excel
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Импорт товаров из Excel</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              type="file"
              accept=".xlsx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <Button disabled={loading} onClick={handleImport}>
              {loading ? "Загрузка..." : "Загрузить"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
