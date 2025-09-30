import React from 'react'

export default function TaskList({ tasks }) {
  if (!tasks.length) return <p>No hay tareas.</p>

  return (
    <div>
      {tasks.map((task) => {
        // Determinar la fuente de la imagen
        const imageSrc =
          task.imageFile instanceof File
            ? URL.createObjectURL(task.imageFile)
            : task.image_url || null

        return (
          <div
            key={task.id || task.localId}
            className="task" // usa la clase de tu CSS mejorado
          >
            <h3>{task.title}</h3>
            <p>{task.description}</p>

            {imageSrc && (
              <img
                src={imageSrc}
                alt="Tarea"
                className="task-img"
              />
            )}

            <small>{new Date(task.created_at).toLocaleString()}</small>
          </div>
        )
      })}
    </div>
  )
}
