import React, { useEffect, useState } from 'react'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'

const SERVER = (import.meta.env.VITE_API_URL) || 'http://localhost:3000'

function App() {
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    // 1️⃣ Cargar todas las tareas locales
    const local = JSON.parse(localStorage.getItem('tasks_local') || '[]')
    setTasks(local) // cargamos todo, sincronizado o no

    // 2️⃣ Obtener tareas del servidor
    fetch(`${SERVER}/api/tasks`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          setTasks((prev) => {
            // evitar duplicados por id o localId
            const existingIds = new Set(prev.map((t) => t.id || t.localId))
            const newTasks = data.tasks.filter((t) => !existingIds.has(t.id))
            const merged = [...prev, ...newTasks]
            localStorage.setItem('tasks_local', JSON.stringify(merged))
            return merged
          })
        }
      })
      .catch(() => {
        console.log('No se pudo conectar al servidor — modo offline')
      })

    requestNotificationPermission()
    syncPending()
  }, [])

  // Solicitar permisos de notificación
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) return
    if (Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  // Agregar tarea local
  const addTaskLocal = (task) => {
    // solo agregar si no existe localId
    setTasks((prev) => {
      if (prev.some((t) => t.localId === task.localId)) return prev
      const updated = [task, ...prev]
      localStorage.setItem('tasks_local', JSON.stringify(updated))
      return updated
    })

    // mostrar notificación
    if (Notification.permission === 'granted') {
      new Notification('Tarea creada', { body: task.title })
    }

    // subir al servidor solo si no está sincronizada
    uploadTask(task)
  }

  // Subir tarea al servidor
  const uploadTask = async (task) => {
    // verificar en localStorage si ya fue sincronizada
    const local = JSON.parse(localStorage.getItem('tasks_local') || '[]')
    const alreadySynced = local.some((t) => t.localId === task.localId && t._synced)
    if (alreadySynced) return

    try {
      const formData = new FormData()
      formData.append('title', task.title)
      formData.append('description', task.description || '')
      if (task.imageFile) formData.append('image', task.imageFile)

      const res = await fetch(`${SERVER}/api/tasks`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (data.ok) {
        const serverTask = { ...data.task, _synced: true }

        setTasks((prev) => {
          // eliminar duplicados: mismo localId o id del servidor
          const filtered = prev.filter(
            (t) => t.localId !== task.localId && t.id !== serverTask.id
          )
          const updated = [serverTask, ...filtered]
          localStorage.setItem('tasks_local', JSON.stringify(updated))
          return updated
        })
      }
    } catch (err) {
      console.log('Error subiendo tarea, quedará pendiente', err)
    }
  }

  // Sincronizar tareas pendientes (solo tareas locales no sincronizadas)
  const syncPending = async () => {
    const local = JSON.parse(localStorage.getItem('tasks_local') || '[]')
    for (const t of local) {
      if (!t._synced) {
        await uploadTask(t)
      }
    }
  }
  const openSSR = () => {
    window.open('http://localhost:3000/ssr-tasks', '_blank')
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Gestor de Tareas PWA</h1>
            <button onClick={openSSR} style={{ marginBottom: 16 }}>
                Ver tareas (SSR)
            </button>

      <TaskForm onAdd={addTaskLocal} />
      <TaskList tasks={tasks} />
    </div>
  )
}

export default App
