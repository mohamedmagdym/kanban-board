

import { useCallback, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import useKanbanStore from './store/useKanbanStore'
import { useMoveTask } from './hooks/useTasks'
import Header from './components/Header'
import KanbanBoard from './components/KanbanBoard'
import TaskCard from './components/TaskCard'
import TaskModal from './components/TaskModal'
import DeleteModal from './components/DeleteModal'
import styles from './App.module.css'

export default function App() {
  const { activeTask, setActiveTask, clearActiveTask } = useKanbanStore()
  const moveTask = useMoveTask()

  // DnD sensors — require 8px movement before drag starts (prevents accidental drags)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = useCallback(
    (event) => {
      const { active } = event
      setActiveTask(active.data.current?.task ?? null)
    },
    [setActiveTask]
  )

  const handleDragEnd = useCallback(
    (event) => {
      const { active, over } = event

      clearActiveTask()

      if (!over || !active) return

      const taskId = active.id
      // The "over" could be a column droppable or another card's container
      const targetColumn = over.data.current?.column ?? over.data.current?.task?.column

      if (!targetColumn) return

      const sourceColumn = active.data.current?.task?.column
      if (sourceColumn === targetColumn) return

      // Fire optimistic mutation
      moveTask.mutate({ id: taskId, column: targetColumn })
    },
    [clearActiveTask, moveTask]
  )

  const handleDragCancel = useCallback(() => {
    clearActiveTask()
  }, [clearActiveTask])

  return (
    <div className={styles.app}>
      {/* Skip to content for accessibility */}
      <a href="#board" className={styles.skipLink}>
        Skip to board
      </a>

      <Header />

      <main id="board" className={styles.main}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <KanbanBoard />

          {/* Ghost card shown while dragging */}
          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <TaskCard task={activeTask} isDragOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Modals */}
      <TaskModal />
      <DeleteModal />
    </div>
  )
}
