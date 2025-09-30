import React, { useState, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const videoRef = useRef(null)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const streamRef = useRef(null) // Guardar el stream activo

  // Detectar si es móvil
  const isMobile = /Mobi|Android/i.test(navigator.userAgent)

  const openCamera = async () => {
    try {
      if (isMobile) {
        // En móviles, usamos input con capture para abrir la cámara trasera
        const input = document.getElementById('imageInput')
        input.setAttribute('capture', 'environment')
        input.click()
      } else {
        // Desktop: cerrar stream si ya existe
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
        }

        // Abrir cámara frontal
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' }
        })
        streamRef.current = stream
        setIsCameraOpen(true)

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
        }
      }
    } catch (err) {
      alert('No se pudo abrir la cámara: ' + err)
    }
  }

  const takePhoto = () => {
    if (!videoRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0)

    canvas.toBlob((blob) => {
      setImageFile(new File([blob], 'photo.jpg', { type: 'image/jpeg' }))
    }, 'image/jpeg')

    // Detener cámara
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setIsCameraOpen(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return alert('Escribe un título')

    const localId = uuidv4()
    const task = {
      localId,
      title,
      description,
      imageFile,
      created_at: new Date().toISOString(),
      _synced: false
    }

    const local = JSON.parse(localStorage.getItem('tasks_local') || '[]')
    local.unshift(task)
    localStorage.setItem('tasks_local', JSON.stringify(local))

    onAdd(task)

    setTitle('')
    setDescription('')
    setImageFile(null)
    if (isMobile) document.getElementById('imageInput').value = null
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) setImageFile(file)
  }

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
        <input
          placeholder="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <br />
        <textarea
          placeholder="Descripción"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <br />
        <button type="button" onClick={openCamera}>
          Abrir cámara
        </button>

        {/* Solo mostrar video si es desktop */}
        {!isMobile && isCameraOpen && (
          <>
            <br />
            <video
              ref={videoRef}
              width={300}
              height={200}
              autoPlay
              style={{ display: 'block' }}
            />
            <br />
            <button type="button" onClick={takePhoto}>
              Tomar foto
            </button>
          </>
        )}

        {/* Input solo para móviles */}
        {isMobile && (
          <input
            id="imageInput"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageChange}
          />
        )}

        <br />
        <button type="submit">Agregar tarea</button>
      </form>

      {imageFile && (
        <div>
          <h4>Preview:</h4>
          <img src={URL.createObjectURL(imageFile)} alt="preview" width={200} />
        </div>
      )}
    </div>
  )
}
