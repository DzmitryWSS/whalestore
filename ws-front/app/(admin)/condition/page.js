"use client"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import ListItem from "./list-item"
import { EditCategory } from "./edit"
import { AddCategory } from "./add"
import { RemoveCategory } from "./remove"
import { $axiosAdmin } from "@/http/axios"

const Category = () => {
  const [create, setCreate] = useState(false)
  const [edit, setEdit] = useState(false)
  const [remove, setRemove] = useState(false)
  const [category, setCategory] = useState([])
  const [pageSize, setPageSize] = useState(Number)
  const [id, setId] = useState(Number)
  const getData = async () => {
    try {
      const { data } = await $axiosAdmin.get(`/condition`)
      setCategory(data)
      setPageSize(data.length)
    } catch (error) {
      console.log(error)
    }
  }
  
  useEffect(() => {
    getData()
  }, [])
  
  return (
    <div className="bg-[#F6F9FC]  overflow-y-auto min-h-[90vh] p-4 h-full sm:p-[45px] flex flex-col gap-y-6 sm:pr-[40px]">

      <div className="flex justify-between items-center">
        <p1 className="sm:text-2xl font-semibold text-black">Состояние товара</p1>
        <Button onClick={() => setCreate(!create)} className="w-fit sm:h-12 rounded-full sm:px-6">Добавить</Button>
      </div>

      {create && (
        <AddCategory create={create} setCreate={setCreate} getData={getData} />
      )}
      {
        edit && (
          <EditCategory edit={edit} setEdit={setEdit} getData={getData} id={id} />
        )
      }
      {remove && (
        <RemoveCategory remove={remove} setRemove={setRemove} getData={getData} id={id} />
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Состояние товара</TableHead>
            <TableHead className="text-right">Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {category?.map((category) => (
            <ListItem
              key={category.id}
              category={category}
              edit={edit}
              setEdit={setEdit}
              remove={remove}
              setRemove={setRemove}
              setEditId={setId}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default Category