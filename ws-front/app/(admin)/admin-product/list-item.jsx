"use client"
import { Pencil, Trash } from "lucide-react"

const ListItem = ({ remove, setRemove, category, setEditId, setEdit, edit }) => {
    return (
        <tr className="model">
            <td>
                <div className="nm">
                    <div>
                        <div style={{display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap'}}>
                            <b>{category?.title}</b>
                            <div style={{display: 'flex', gap: '4px'}}>
                                {category?.isNew && <span className="pill acc">Новинка</span>}
                                {category?.isHit && <span className="pill ok">Хит продаж</span>}
                                {category?.isBt && <span className="pill warn">Б/У</span>}
                            </div>
                        </div>
                        {category?.variants?.length === 1 && (
                            <small>
                                {[
                                    category.variants[0]?.memory?.name?.trim(),
                                    category.variants[0]?.color?.name?.trim(),
                                    category.variants[0]?.simTypes?.map(st => st.simType?.name).filter(Boolean).join(', ')
                                ].filter(Boolean).join(' | ')}
                            </small>
                        )}
                    </div>
                </div>
            </td>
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