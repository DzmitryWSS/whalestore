"use client"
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
      const { data } = await $axiosAdmin.get(`/category`)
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
    <>
      <div className="row" style={{marginBottom: '16px', justifyContent: 'space-between'}}>
        <h2 style={{fontSize: '20px', fontWeight: 600, margin: 0}}>Категории</h2>
        <button onClick={() => setCreate(!create)} className="btn pri">Добавить</button>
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

      <div className="tbl-w">
        <table>
          <thead>
            <tr>
              <th>Категория</th>
              <th className="num">Действия</th>
            </tr>
          </thead>
          <tbody>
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
          </tbody>
        </table>
      </div>
    </>
  )
}

export default Category