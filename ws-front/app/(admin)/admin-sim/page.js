"use client"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import ListItem from "./list-item"
import { EditSimtype } from "./edit"
import { AddSimtype } from "./add"
import { RemoveSimtype } from "./remove"
import { $axiosAdmin } from "@/http/axios"

const Simtype = () => {
  const [create, setCreate] = useState(false)
  const [edit, setEdit] = useState(false)
  const [remove, setRemove] = useState(false)
  const [simtypes, setSimtypes] = useState([])
  const [pageSize, setPageSize] = useState(0)
  const [id, setId] = useState("")
  
  const getData = async () => {
    try {
      const { data } = await $axiosAdmin.get(`/simtype`)
      setSimtypes(data)
      setPageSize(data.length)
    } catch (error) {
      console.log(error)
    }
  }
  
  useEffect(() => {
    getData()
  }, [])
  
  return (
    <div className="bg-[#F6F9FC] overflow-y-auto min-h-[90vh] p-4 h-full sm:p-[45px] flex flex-col gap-y-6 sm:pr-[40px]">
      <div className="flex justify-between items-center">
        <h1 className="sm:text-2xl font-semibold text-black">Типы SIM-карт</h1>
        <Button onClick={() => setCreate(!create)} className="w-fit sm:h-12 rounded-full sm:px-6">
          Добавить
        </Button>
      </div>

      {create && (
        <AddSimtype 
          create={create} 
          setCreate={setCreate} 
          getData={getData} 
        />
      )}
      
      {edit && (
        <EditSimtype 
          edit={edit} 
          setEdit={setEdit} 
          getData={getData} 
          id={id} 
        />
      )}
      
      {remove && (
        <RemoveSimtype 
          remove={remove} 
          setRemove={setRemove} 
          getData={getData} 
          id={id} 
        />
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Название</TableHead>
            <TableHead className="text-right">Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {simtypes?.map((simtype) => (
            <ListItem
              key={simtype.id}
              simtype={simtype}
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

export default Simtype