/**
 * Calendars, date and time pickers. Keys are `dates.<component>.<name>`.
 * Each component reads only its own groups (`useMessages(enGroup, …)`), so a
 * component bundles only its own English words.
 */

export const enDatesAlarmTimePicker = {
  'dates.alarmTimePicker.addNote': 'Add note.',
  'dates.alarmTimePicker.openAlarmTimePicker': 'Open alarm time picker',
  'dates.alarmTimePicker.setAlarm': 'Set alarm',
  'dates.alarmTimePicker.toggleAlarm': 'Toggle alarm',
  'dates.alarmTimePicker.unitLabel': 'Min',
  'dates.alarmTimePicker.valueSuffix': 'Mins',
} as const;

export const enDatesBookingCalendarBlock = {
  'dates.bookingCalendarBlock.addToCalendar': 'Add to calendar',
  'dates.bookingCalendarBlock.bookedText': 'The invite is on its way to your inbox.',
  'dates.bookingCalendarBlock.bookedTitle': "You're booked",
  'dates.bookingCalendarBlock.change': 'Change',
  'dates.bookingCalendarBlock.changeDay': 'Change day',
  'dates.bookingCalendarBlock.confirmBooking': 'Confirm booking',
  'dates.bookingCalendarBlock.length': 'Length',
  'dates.bookingCalendarBlock.nextFree': 'Next free · {slot}',
  'dates.bookingCalendarBlock.note': 'Note',
  'dates.bookingCalendarBlock.noteLabel': 'Anything {name} should know?',
  'dates.bookingCalendarBlock.notePlaceholder': "A line about what you'd like to cover",
  'dates.bookingCalendarBlock.pickDay': 'Pick a day to see times',
  'dates.bookingCalendarBlock.pickTime': 'Pick a time on {date}',
  'dates.bookingCalendarBlock.reschedule': 'Reschedule',
  'dates.bookingCalendarBlock.slotTaken': '{time}, taken',
  'dates.bookingCalendarBlock.stepDay': 'Pick a day',
  'dates.bookingCalendarBlock.stepNote': 'Add a note and confirm',
  'dates.bookingCalendarBlock.stepOf': 'Step {step} of {total}',
  'dates.bookingCalendarBlock.stepTime': 'Pick a time',
  'dates.bookingCalendarBlock.timeSlot': 'Time slot',
  'dates.bookingCalendarBlock.timeZoneFor': 'Time zone, {zone}',
  'dates.bookingCalendarBlock.timesFree': '{free} of {total} times free',
  'dates.bookingCalendarBlock.when': 'When',
  'dates.bookingCalendarBlock.with': 'With',
  'dates.bookingCalendarBlock.zone': 'Zone',
  'dates.bookingCalendarBlock.weekdayMon': 'MON',
  'dates.bookingCalendarBlock.weekdayTue': 'TUE',
  'dates.bookingCalendarBlock.weekdayWed': 'WED',
  'dates.bookingCalendarBlock.weekdayThu': 'THU',
  'dates.bookingCalendarBlock.weekdayFri': 'FRI',
  'dates.bookingCalendarBlock.weekdaySat': 'SAT',
  'dates.bookingCalendarBlock.weekdaySun': 'SUN',
} as const;

export const enDatesCalendar = {
  'dates.calendar.currentTime': 'Current time {time}',
  'dates.calendar.eventCountMany': '{count} events',
  'dates.calendar.eventCountOne': '{count} event',
  'dates.calendar.filterResults': 'Filter search results',
  'dates.calendar.moreCount': '+{count} more',
  'dates.calendar.dayPicker': 'Day',
  'dates.calendar.bookedDay': 'fully booked',
  'dates.calendar.dayProgress': '{percent}% done',
  'dates.calendar.dayEventsOne': '{count} event: {titles}',
  'dates.calendar.dayEventsMany': '{count} events: {titles}',
  'dates.calendar.showMoreMany': 'Show {count} more events, {date}',
  'dates.calendar.showMoreOne': 'Show {count} more event, {date}',
  'dates.calendar.timeSlots': '{title}: time slots, press Enter to add an event',
} as const;

export const enDatesCalendarHeader = {
  'dates.calendarHeader.addEventDialog': 'Add event',
  'dates.calendarHeader.calendarView': 'Calendar view',
  'dates.calendarHeader.chooseDate': 'Choose a date',
  'dates.calendarHeader.closeSearch': 'Close search',
  'dates.calendarHeader.comingUp': 'Coming up',
  'dates.calendarHeader.daily': 'Daily',
  'dates.calendarHeader.dayToday': '{date}, today',
  'dates.calendarHeader.dayView': 'Day View',
  'dates.calendarHeader.eventTitle': 'Event title',
  'dates.calendarHeader.filterOn': 'Filter, {count} on',
  'dates.calendarHeader.jumpToToday': ', {label}: jump to today',
  'dates.calendarHeader.manage': 'Manage',
  'dates.calendarHeader.manageCalendars': 'Manage calendars',
  'dates.calendarHeader.monthView': 'Month View',
  'dates.calendarHeader.monthly': 'Monthly',
  'dates.calendarHeader.myCalendars': 'My calendars',
  'dates.calendarHeader.navigateDates': 'Navigate dates',
  'dates.calendarHeader.newEvent': 'New event · {date}',
  'dates.calendarHeader.nextDay': 'Next day',
  'dates.calendarHeader.nextMonth': 'Next month',
  'dates.calendarHeader.nextWeek': 'Next week',
  'dates.calendarHeader.nextYear': 'Next year',
  'dates.calendarHeader.notificationsUnread': 'Notifications, {count} unread',
  'dates.calendarHeader.openSearch': 'Open search',
  'dates.calendarHeader.pickMonth': 'Pick a month',
  'dates.calendarHeader.previousDay': 'Previous day',
  'dates.calendarHeader.previousMonth': 'Previous month',
  'dates.calendarHeader.previousWeek': 'Previous week',
  'dates.calendarHeader.previousYear': 'Previous year',
  'dates.calendarHeader.showOnly': 'Show only',
  'dates.calendarHeader.todayIs': '{label} is {date}',
  'dates.calendarHeader.weekView': 'Week View',
  'dates.calendarHeader.weekly': 'Weekly',
} as const;

export const enDatesDatePicker = {
  'dates.datePicker.label': 'Date picker',
} as const;

export const enDatesDatePickerInput = {
  'dates.datePickerInput.chooseDate': 'Choose date',
  'dates.datePickerInput.label': 'Date',
  'dates.datePickerInput.placeholder': 'DD/MM/YYYY',
} as const;

export const enDatesDayPlannerBlock = {
  'dates.dayPlannerBlock.announceDone': '{task}: completed',
  'dates.dayPlannerBlock.announceLater': '{task}: moved to Later',
  'dates.dayPlannerBlock.announceTodo': '{task}: moved to To do',
  'dates.dayPlannerBlock.completed': 'Completed',
  'dates.dayPlannerBlock.dayProgress': '{percent}% done',
  'dates.dayPlannerBlock.emptyDoneText': 'Tick a task in To do and it lands here.',
  'dates.dayPlannerBlock.emptyDoneTitle': 'Nothing ticked off yet',
  'dates.dayPlannerBlock.emptyLaterText': 'Hover a task and choose Later.',
  'dates.dayPlannerBlock.emptyLaterTitle': 'Nothing put off',
  'dates.dayPlannerBlock.emptyTodoText': 'Every task for this day is ticked off.',
  'dates.dayPlannerBlock.emptyTodoTitle': 'All done',
  'dates.dayPlannerBlock.later': 'Later',
  'dates.dayPlannerBlock.laterFor': 'Later, {task}',
  'dates.dayPlannerBlock.moveBack': 'Move back',
  'dates.dayPlannerBlock.moveBackFor': 'Move back, {task}',
  'dates.dayPlannerBlock.tabCount': '{label}, {count}',
  'dates.dayPlannerBlock.tasks': 'Tasks',
  'dates.dayPlannerBlock.todo': 'To do',
} as const;

export const enDatesDayTile = {
  'dates.dayTile.hasNotifications': 'Has notifications',
} as const;

export const enDatesEventScheduleBlock = {
  'dates.eventScheduleBlock.addEventOn': 'Add an event on {date}',
  'dates.eventScheduleBlock.dayEventsMany': '{date}, {count} events',
  'dates.eventScheduleBlock.dayEventsOne': '{date}, {count} event',
  'dates.eventScheduleBlock.dayIsFree': '{date} is free.',
  'dates.eventScheduleBlock.daysAgo': '{count} days ago',
  'dates.eventScheduleBlock.durationHours': '{hours} h',
  'dates.eventScheduleBlock.durationHoursMinutes': '{hours} h {minutes} min',
  'dates.eventScheduleBlock.durationMinutes': '{minutes} min',
  'dates.eventScheduleBlock.eventCountMany': '{count} events',
  'dates.eventScheduleBlock.eventCountOne': '{count} event',
  'dates.eventScheduleBlock.eventDate': 'Event date',
  'dates.eventScheduleBlock.eventsOn': 'Events on {date}',
  'dates.eventScheduleBlock.free': 'Free · {duration}',
  'dates.eventScheduleBlock.freeAllDay': 'Free all day',
  'dates.eventScheduleBlock.freeSlotAction': '{free}, add an event from {from} to {to}',
  'dates.eventScheduleBlock.inDays': 'In {count} days',
  'dates.eventScheduleBlock.nothingBooked': 'Nothing booked',
  'dates.eventScheduleBlock.optionsFor': 'Options for {title}',
  'dates.eventScheduleBlock.people': '{count} people',
  'dates.eventScheduleBlock.today': 'Today',
  'dates.eventScheduleBlock.tomorrow': 'Tomorrow',
  'dates.eventScheduleBlock.yesterday': 'Yesterday',
} as const;

export const enDatesPopoverTimePicker = {
  'dates.popoverTimePicker.openTimePicker': 'Open time picker',
} as const;

export const enDatesQuickDatePickerBlock = {
  'dates.quickDatePickerBlock.endOfMonth': 'End of month',
  'dates.quickDatePickerBlock.hasSomethingOn': 'has something on',
  'dates.quickDatePickerBlock.inAMonth': 'In a month',
  'dates.quickDatePickerBlock.inAWeek': 'In a week',
  'dates.quickDatePickerBlock.monthsOf': 'Months of {year}',
  'dates.quickDatePickerBlock.nextMonday': 'Next Monday',
  'dates.quickDatePickerBlock.nextYear': 'Next year',
  'dates.quickDatePickerBlock.pickADay': 'Pick a day',
  'dates.quickDatePickerBlock.previousYear': 'Previous year',
  'dates.quickDatePickerBlock.quickPicks': 'Quick picks',
  'dates.quickDatePickerBlock.selected': 'Selected',
  'dates.quickDatePickerBlock.tomorrow': 'Tomorrow',
} as const;

export const enDatesRangePicker = {
  'dates.rangePicker.dayCountMany': '{count} days',
  'dates.rangePicker.dayCountOne': '{count} day',
  'dates.rangePicker.label': 'Date range picker',
  'dates.rangePicker.presets': 'Time filter presets',
} as const;

export const enDatesRangeTimePicker = {
  'dates.rangeTimePicker.addRange': 'Add new range',
  'dates.rangeTimePicker.from': 'From:',
  'dates.rangeTimePicker.range': 'Range {number}',
  'dates.rangeTimePicker.removeRange': 'Remove range {number}',
  'dates.rangeTimePicker.to': 'To:',
} as const;

export const enDatesShared = {
  'dates.shared.addEvent': 'Add Event',
  'dates.shared.allTime': 'All time',
  'dates.shared.decreaseHours': 'Decrease Hours',
  'dates.shared.decreaseMinutes': 'Decrease Minutes',
  'dates.shared.decreaseSeconds': 'Decrease Seconds',
  'dates.shared.hours': 'Hours',
  'dates.shared.hoursName': 'hours',
  'dates.shared.increaseHours': 'Increase Hours',
  'dates.shared.increaseMinutes': 'Increase Minutes',
  'dates.shared.increaseSeconds': 'Increase Seconds',
  'dates.shared.last12Months': 'Last 12 months',
  'dates.shared.last30Days': 'Last 30 days',
  'dates.shared.last3Months': 'Last 3 months',
  'dates.shared.last7Days': 'Last 7 days',
  'dates.shared.minutes': 'Minutes',
  'dates.shared.minutesName': 'minutes',
  'dates.shared.monthToDate': 'Month to date',
  'dates.shared.nameThenAction': '{name}, {action}',
  'dates.shared.nextMonth': 'Next month',
  'dates.shared.previousMonth': 'Previous month',
  'dates.shared.range': 'Range:',
  'dates.shared.searchEvents': 'Search events',
  'dates.shared.seconds': 'Seconds',
  'dates.shared.secondsName': 'seconds',
  'dates.shared.yearToDate': 'Year to date',
} as const;

export const enDatesWeeklyCalendarBlock = {
  'dates.weeklyCalendarBlock.copyLink': 'Copy meeting link',
  'dates.weeklyCalendarBlock.day': 'Day',
  'dates.weeklyCalendarBlock.hasEvents': 'Has events',
  'dates.weeklyCalendarBlock.linkCopied': 'Link copied',
  'dates.weeklyCalendarBlock.nextWeek': 'Next week',
  'dates.weeklyCalendarBlock.optionsFor': 'Options for {title}',
  'dates.weeklyCalendarBlock.people': '{count} people',
  'dates.weeklyCalendarBlock.previousWeek': 'Previous week',
} as const;

export const enDatesWheelDateTimePicker = {
  'dates.wheelDateTimePicker.hour': 'Hour',
  'dates.wheelDateTimePicker.minute': 'Min',
  'dates.wheelDateTimePicker.monthJan': 'Jan',
  'dates.wheelDateTimePicker.monthFeb': 'Feb',
  'dates.wheelDateTimePicker.monthMar': 'Mar',
  'dates.wheelDateTimePicker.monthApr': 'Apr',
  'dates.wheelDateTimePicker.monthMay': 'May',
  'dates.wheelDateTimePicker.monthJun': 'Jun',
  'dates.wheelDateTimePicker.monthJul': 'Jul',
  'dates.wheelDateTimePicker.monthAug': 'Aug',
  'dates.wheelDateTimePicker.monthSep': 'Sep',
  'dates.wheelDateTimePicker.monthOct': 'Oct',
  'dates.wheelDateTimePicker.monthNov': 'Nov',
  'dates.wheelDateTimePicker.monthDec': 'Dec',
  'dates.wheelDateTimePicker.openMonthPicker': 'Open month picker',
  'dates.wheelDateTimePicker.pickDate': 'Pick a date',
  'dates.wheelDateTimePicker.pickTime': 'Pick a time',
  'dates.wheelDateTimePicker.time': 'Time',
  'dates.wheelDateTimePicker.toggleMeridiem': 'Toggle meridiem, currently {meridiem}',
} as const;
