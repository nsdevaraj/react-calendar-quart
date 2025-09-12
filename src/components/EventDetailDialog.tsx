import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { CalendarEvent } from './EventDialog'
import moment from 'moment'

interface EventDetailDialogProps {
  event: CalendarEvent | null
  isOpen: boolean
  onClose: () => void
  onDelete: (eventId: string) => void
}

export const EventDetailDialog: React.FC<EventDetailDialogProps> = ({ 
  event, 
  isOpen, 
  onClose, 
  onDelete 
}) => {
  if (!event) return null

  const formatTime = (date: Date) => {
    return moment(date).format('h:mm A')
  }

  const formatDate = (date: Date) => {
    return moment(date).format('MMMM Do, YYYY')
  }

  const handleDelete = () => {
    onDelete(event.id)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{event.title}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Date & Time</h4>
            <p className="text-sm">
              {formatDate(event.start)}
            </p>
            <p className="text-sm">
              {formatTime(event.start)} - {formatTime(event.end)}
            </p>
          </div>

          {event.description && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {event.description}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Event
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}