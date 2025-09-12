import { Views } from 'react-big-calendar'
import moment from 'moment'

export class QuarterView {
  static title = (date: Date) => {
    const quarter = Math.floor(moment(date).month() / 3) + 1
    const year = moment(date).year()
    return `Q${quarter} ${year}`
  }

  static navigate = (date: Date, action: string) => {
    switch (action) {
      case 'PREV':
        return moment(date).subtract(3, 'months').toDate()
      case 'NEXT':
        return moment(date).add(3, 'months').toDate()
      default:
        return date
    }
  }

  static range = (date: Date) => {
    const quarter = Math.floor(moment(date).month() / 3)
    const startMonth = quarter * 3
    const start = moment(date).month(startMonth).startOf('month').toDate()
    const end = moment(start).add(2, 'months').endOf('month').toDate()
    
    const range = []
    let current = moment(start)
    
    while (current.isSameOrBefore(end, 'day')) {
      range.push(current.toDate())
      current.add(1, 'day')
    }
    
    return range
  }
}

const quarterViewDescriptor = {
  view: 'quarter',
  name: 'Quarter',
  title: QuarterView.title,
  navigate: QuarterView.navigate,
  range: QuarterView.range,
}

export const customViews = {
  quarter: quarterViewDescriptor,
}

export { quarterViewDescriptor }