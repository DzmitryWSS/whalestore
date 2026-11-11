"use client"
import { MoreVertical, Pencil, Trash } from "lucide-react"

const ListItem = ({ remove, setRemove, category, setEditId, setEdit, edit }) => {
    return (
        <tr className="model">
            <td>{category?.name}</td>
            <td className="num">
                <div style={{display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
                    <button className="btn sm ghost" onClick={() => {
                        setEdit(!edit)
                        setEditId(category.id)
                    }}>
                        <Pencil size={16} />
                    </button>
                    <button className="btn sm danger ghost" onClick={() => {
                        setRemove(!remove)
                        setEditId(category.id)
                    }}>
                        <Trash size={16} />
                    </button>
                </div>
            </td>
        </tr>
    )
}

export default ListItem