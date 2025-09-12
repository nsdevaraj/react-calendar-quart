import React from 'react'
import { Card } from '@/components/ui/card'
import moment from 'moment'

interface QuarterEvent {
  id: string
  title: string
  start: Date
  end: Date
}

interface QuarterViewComponentProps {
  date: Date
  events: QuarterEvent[]
  onSelectEvent?: (event: QuarterEvent) => void
  onSelectSlot?: (slot: { start: Date; end: Date }) => void
}

export const QuarterViewComponent: React.FC<QuarterViewComponentProps> = ({
  date,
  events,
  onSelectEvent,
  onSelectSlot,
}) => {
  const quarter = Math.floor(moment(date).month() / 3)
  const startMonth = quarter * 3
  const year = moment(date).year()

  const months = [
    moment().year(year).month(startMonth),
    moment().year(year).month(startMonth + 1),
    moment().year(year).month(startMonth + 2),
  ]

  const getEventsForMonth = (month: moment.Moment) => {
    return events.filter(event => {
      const eventStart = moment(event.start)
      return eventStart.isSame(month, 'month')
    })
  }

  const renderMonth = (month: moment.Moment) => {
    const monthEvents = getEventsForMonth(month)
    const daysInMonth = month.daysInMonth()
    const firstDay = month.startOf('month').day()
    const days = []

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-20 border border-border bg-muted/20"></div>)
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = moment(month).date(day).toDate()
      const dayEvents = monthEvents.filter(event => 
        moment(event.start).isSame(currentDate, 'day')
      )
      const isToday = moment(currentDate).isSame(moment(), 'day')

      days.push(
        <div
          key={day}
          className={`h-20 border border-border p-1 cursor-pointer hover:bg-muted/40 transition-colors ${
            isToday ? 'bg-accent/10 border-accent' : 'bg-card'
          }`}
          onClick={() => onSelectSlot?.({ start: currentDate, end: currentDate })}
        >
          <div className={`text-xs font-medium mb-1 ${isToday ? 'text-accent-foreground' : 'text-foreground'}`}>
            {day}
          </div>
          <div className="space-y-0.5">
            {dayEvents.slice(0, 2).map(event => (
              <div
                key={event.id}
                className="text-xs bg-primary text-primary-foreground px-1 py-0.5 rounded truncate cursor-pointer hover:bg-primary/90"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectEvent?.(event)
                }}
                title={event.title}
              >
                {event.title}
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-muted-foreground">
                +{dayEvents.length - 2} more
              </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-3 text-foreground">
          {month.format('MMMM YYYY')}
        </h3>
        <div className="grid grid-cols-7 gap-0 border border-border rounded">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(dayName => (
            <div key={dayName} className="bg-secondary text-secondary-foreground font-medium text-xs p-2 text-center border-r border-b border-border last:border-r-0">
              {dayName}
            </div>
          ))}
          {days}
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-6">
      {months.map(month => (
        <div key={month.month()}>
          {renderMonth(month)}
        </div>
      ))}
    </div>
  )
}