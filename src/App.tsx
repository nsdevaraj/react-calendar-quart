import React, { useState, useCallback } from 'react'
import { Calendar, momentLocalizer, Views } from 'react-big-calendar'
import moment from 'moment'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from '@phosphor-icons/react'
import { QuarterViewComponent } from '@/components/QuarterViewComponent'
import { EventDialog, CalendarEvent } from '@/components/EventDialog'
import { EventDetailDialog } from '@/components/EventDetailDialog'
import { customViews, QuarterView } from '@/lib/quarter-view'
import { useKV } from '@github/spark/hooks'
import { toast } from 'sonner'

const localizer = momentLocalizer(moment)

type ViewType = 'month' | 'week' | 'day' | 'agenda' | 'quarter'

function App() {
  const [events, setEvents] = useKV<CalendarEvent[]>('calendar-events', [])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [currentView, setCurrentView] = useState<ViewType>('quarter')
  const [selectedDate, setSelectedDate] = useState<Date | undefined>()
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showEventDetail, setShowEventDetail] = useState(false)

  const handleNavigate = (date: Date, view?: ViewType) => {
    setCurrentDate(date)
  }

  const handleViewChange = (view: ViewType) => {
    setCurrentView(view)
  }

  const handleSelectSlot = useCallback(({ start, end }: { start: Date; end: Date }) => {
    setSelectedDate(start)
  }, [])

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event)
    setShowEventDetail(true)
  }, [])

  const handleEventCreate = (eventData: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: Date.now().toString(),
    }
    
    setEvents((currentEvents) => [...currentEvents, newEvent])
    toast.success('Event created successfully!')
    setSelectedDate(undefined)
  }

  const handleEventDelete = (eventId: string) => {
    setEvents((currentEvents) => currentEvents.filter(e => e.id !== eventId))
    toast.success('Event deleted successfully!')
  }

  const navigateToDate = (action: 'PREV' | 'NEXT' | 'TODAY') => {
    let newDate = currentDate

    if (action === 'TODAY') {
      newDate = new Date()
    } else if (currentView === 'quarter') {
      newDate = QuarterView.navigate(currentDate, action)
    } else {
      switch (action) {
        case 'PREV':
          if (currentView === 'month') {
            newDate = moment(currentDate).subtract(1, 'month').toDate()
          } else if (currentView === 'week') {
            newDate = moment(currentDate).subtract(1, 'week').toDate()
          } else if (currentView === 'day') {
            newDate = moment(currentDate).subtract(1, 'day').toDate()
          }
          break
        case 'NEXT':
          if (currentView === 'month') {
            newDate = moment(currentDate).add(1, 'month').toDate()
          } else if (currentView === 'week') {
            newDate = moment(currentDate).add(1, 'week').toDate()
          } else if (currentView === 'day') {
            newDate = moment(currentDate).add(1, 'day').toDate()
          }
          break
      }
    }

    setCurrentDate(newDate)
  }

  const getTitle = () => {
    if (currentView === 'quarter') {
      return QuarterView.title(currentDate)
    }
    
    switch (currentView) {
      case 'month':
        return moment(currentDate).format('MMMM YYYY')
      case 'week':
        return `Week of ${moment(currentDate).startOf('week').format('MMM Do, YYYY')}`
      case 'day':
        return moment(currentDate).format('dddd, MMMM Do, YYYY')
      default:
        return moment(currentDate).format('MMMM YYYY')
    }
  }

  const viewButtons: { key: ViewType; label: string }[] = [
    { key: 'quarter', label: 'Quarter' },
    { key: 'month', label: 'Month' },
    { key: 'week', label: 'Week' },
    { key: 'day', label: 'Day' },
    { key: 'agenda', label: 'Agenda' },
  ]

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <h1 className="text-3xl font-bold text-foreground">Quarter Calendar</h1>
            <div className="flex items-center gap-2">
              <EventDialog selectedDate={selectedDate} onEventCreate={handleEventCreate} />
            </div>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigateToDate('PREV')}
                  >
                    <ChevronLeft size={16} />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigateToDate('TODAY')}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigateToDate('NEXT')}
                  >
                    <ChevronRight size={16} />
                  </Button>
                </div>

                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon size={20} />
                  {getTitle()}
                </CardTitle>

                <div className="flex flex-wrap gap-1">
                  {viewButtons.map(({ key, label }) => (
                    <Button
                      key={key}
                      variant={currentView === key ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleViewChange(key)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              {currentView === 'quarter' ? (
                <QuarterViewComponent
                  date={currentDate}
                  events={events}
                  onSelectSlot={handleSelectSlot}
                  onSelectEvent={handleSelectEvent}
                />
              ) : (
                <div className="h-[600px]">
                  <Calendar
                    localizer={localizer}
                    events={events}
                    date={currentDate}
                    view={currentView as keyof typeof Views}
                    views={['month', 'week', 'day', 'agenda']}
                    onNavigate={handleNavigate}
                    onView={handleViewChange}
                    onSelectSlot={handleSelectSlot}
                    onSelectEvent={handleSelectEvent}
                    selectable
                    popup
                    className="rounded-lg"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <EventDetailDialog
          event={selectedEvent}
          isOpen={showEventDetail}
          onClose={() => setShowEventDetail(false)}
          onDelete={handleEventDelete}
        />
      </div>
    </div>
  )
}

export default App